const assert=require('node:assert/strict')
const src=['career','session'].map(name=>require('node:fs').readFileSync(name+'.js','utf8').replaceAll('export ','')).join('\n')
const {boards,Career,Session,section,waveWidth,waveSpeed}=require('node:vm').runInNewContext(src+'\n;({boards,Career,Session,section,waveWidth,waveSpeed})')
const [basic,long,fish,gun]=boards
assert.deepEqual(Array.from(boards,b=>b.type),['basic','longboard','fish','gun'])
function run(s,frames,controls={}){
 const input={steer:0,drive:0,brake:0,slide:0,...controls}
 for(let i=0;i<frames;i++)s.step(1/90,input)
}
// Repeat the same approach on each board. Stop at this crest even if a
// second, easier one is on its way.
function approach(board,size,{lead=10,x=0,angle=0,soft=false,soup=false}={}){
 const s=new Session(71,board,4),w=s.waves[0]
 Object.assign(s,{x,h:angle})
 Object.assign(w,{size,soft,soup,width:waveWidth(size),phase:0})
 w.z+=lead-(section(w,x).z-s.z)
 return s
}
function start(board,size,options={}){
 const s=approach(board,size,options),w=s.waves[0]
 for(let i=0;i<620&&s.state==='paddle'&&s.local().coming?.w===w&&!s.wash;i++)
  run(s,1,{drive:1,sprint:!!options.sprint})
 if(s.state==='glide'){
  assert.equal(s.wave,w)
  run(s,Math.round((options.delay??.3)*90))
  s.act('Space')
 }
 return s.state
}
for(let i=10;i<=90;i++){
 const size=i/10
 for(const b of boards)assert.equal(start(b,size,{sprint:b===fish}),'surf',b.name+' '+size+' m')
 assert.equal(start(fish,size,{lead:6,soup:true}),'surf','whitewater '+size+' m')
}
for(const size of [1,3,4,6,9]){
 assert.equal(start(fish,size,{lead:6}),'paddle')
 assert.equal(start(fish,size,{lead:6,soft:true,angle:.5,sprint:true}),'surf')
 assert.equal(start(long,size,{lead:5,sprint:true}),'paddle')
 assert.equal(start(long,size,{soft:true}),'surf')
}
for(const options of [{x:14},{angle:.6},{delay:1.2}]){
 assert.equal(start(basic,3,options),'surf')
 assert.equal(start(basic,9,options),options.delay?'pearl':'paddle')
 for(const b of [long,fish,gun])assert.equal(start(b,9,{...options,sprint:b===fish}),'surf')
}
assert.equal(start(gun,9,{lead:3}),'surf')
assert.equal(start(basic,9,{lead:3}),'paddle')
const interrupted=approach(long,5,{lead:9})
run(interrupted,70,{drive:1})
run(interrupted,6)
run(interrupted,120,{drive:1})
assert.equal(interrupted.state,'paddle')
assert.match(interrupted.hint(),/tôt/)
const foam=approach(fish,3,{lead:4,soup:true})
assert.match(foam.hint(),/mousse/)
run(foam,80,{drive:1})
assert.equal(foam.state,'glide')
assert.equal(foam.stamina,1)
assert(foam.popRemaining>0&&foam.popRemaining<1)
foam.act('Space')
run(foam,Math.round(84/fish.turn),{steer:1,drive:1})
run(foam,126,{drive:1})
assert.equal(foam.state,'surf')
assert(foam.x>8)
const lazy=approach(fish,3,{lead:4})
run(lazy,45,{drive:1})
assert(!lazy.canRecover(lazy.local().coming))
lazy.act('Space')
assert.equal(lazy.state,'sink')

function face(b,d=1.6){
 const s=approach(b,5,{lead:7})
 s.wave=s.waves[0]
 Object.assign(s,{h:Math.PI/2,state:'surf',start:-2,surge:8,vx:8,vz:-waveSpeed,z:section(s.wave,s.x).z-d*s.wave.width})
 return s
}
for(const b of boards){
 const allowed=b!==long
 for(const state of ['paddle','swim']){
  const s=new Session(71,b)
  s.state=state
  for(let i=0;i<3;i++){s.act('Space');run(s,10)}
  assert.equal(s.deep,allowed)
  assert.equal(s.dive>0,allowed)
 }
 const lip=face(b)
 assert(lip.atLip)
 assert.equal(lip.canLaunch,allowed)
 lip.act('Space')
 assert.equal(lip.aerial,allowed)
 const floater=face(b,4.8)
 floater.act('Space')
 assert(floater.action&&!floater.action.spin)
 run(floater,Math.ceil(floater.action.climb*90)+3)
 assert(floater.onLip)
 assert.equal(floater.canLaunch,allowed)
 floater.act('Space')
 assert.equal(floater.aerial,allowed)
 if(!allowed){
  floater.launch()
  run(floater,150)
  assert.equal(floater.state,'surf')
  assert.equal(floater.combo.names[0],'Floater')
 }
 for(const code of ['Digit1','Digit2','Digit3','Numpad3']){
  const s=face(b)
  s.inTube=true;s.insideTime=1.5
  s.act(code)
  assert.equal(!!s.queuedMove,allowed||!code.endsWith('3'))
  s.inTube=false;s.exitUntil=s.t+2
  s.act(code)
  assert.equal(!!s.celebration,allowed||!code.endsWith('3'))
 }
}
const career=new Career()
career.data.money=150
assert(career.boardAction(1))
assert.match(career.boardNote,/canard/)
career.coach()
assert.equal(career.board,basic)
assert.equal(career.data.equipped,1)
career.data.spot=7
assert.equal(career.boardNote,'')
career.data.stages[7]=2
assert.match(career.boardNote,/longboard/)
assert(career.boardAction(0))
assert.equal(career.boardNote,'')
console.log('Four board families, 81 heights, foam, take-off timing, dives, aerials and tube exits passed')
