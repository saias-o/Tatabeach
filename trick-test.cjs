const assert=require('node:assert/strict')
const code=require('node:fs').readFileSync('session.js','utf8').replaceAll('export ','')
const {Session,section,waveWidth}=require('node:vm').runInNewContext(code+'\n;({Session,section,waveWidth})')
function run(s,frames,controls={},done=()=>false){
 const input={steer:0,drive:0,brake:0,slide:0,...controls}
 for(let i=0;i<frames&&!done();i++){
  s.step(1/90,input)
  assert(Number.isFinite(s.h+s.x+s.z+s.surge+s.rail+s.lift))
 }
}
function face(dir,height){
 const s=new Session(71,undefined,4)
 s.wave=s.waves[0]
 Object.assign(s.wave,{size:height,width:waveWidth(height),z:21,phase:0})
 Object.assign(s,{h:dir*Math.PI/2,state:'surf',start:-2,surge:7,vx:dir*7,vz:-3.65,z:21-4.8*s.wave.width})
 return s
}
for(const dir of [-1,1])for(const height of [1,3.5,6,9]){
 const s=face(dir,height)
 run(s,42,{pump:1})
 assert.equal(s.pumpPower,1)
 const before=s.surge
 run(s,1)
 assert(s.surge>before+1.6)
 s.act('Space')
 assert(s.action&&!s.action.spin&&!s.combo)
 run(s,Math.ceil(s.action.climb*90)+10)
 assert((section(s.wave,s.x).z-s.z)/s.wave.width<.9)
 run(s,160,{},()=>!s.action)
 assert.equal(s.combo.names[0],'Floater')
 run(s,23)
 run(s,1,{slide:1});s.act('Space')
 assert(s.action.spin)
 const time=s.combo.until-s.t
 run(s,45,{slide:1})
 assert(Math.abs(s.skid)>2.7&&Math.abs(time-(s.combo.until-s.t))<.001)
 run(s,51)
 assert.equal(s.combo.names[1],'360 glissé')
 assert.equal(s.combo.mult,2)
 const earned=s.trick.points
 run(s,20);run(s,1,{slide:1});s.act('Space');run(s,90)
 assert.equal(s.combo.mult,2)
 assert(s.trick.points<earned*.6)
 const total=s.combo.points*2
 run(s,320)
 assert.equal(s.banked.total,total)
}
for(const dir of [-1,1])for(const height of [3.5,6,9]){
 const s=face(dir,height)
 s.act('Space')
 run(s,20,{drive:1});s.act('Space')
 assert(!s.aerial&&!s.combo)
 run(s,140,{drive:1},()=>s.onLip)
 assert(s.onLip)
 s.act('Space')
 assert(s.aerial&&!s.action&&s.combo.names[0]==='Floater')
 run(s,230,{slide:1},()=>!s.aerial)
 assert.equal(s.state,'surf')
 assert.equal(s.combo.mult,2)
 assert.equal(s.trick.name,'Air Method')
}
for(const dir of [-1,1])for(const kind of ['spin','front','back','crash','plain']){
 const s=face(dir,5)
 s.z=19;s.h=dir*2.35;s.input={drive:1}
 s.trickDone('Floater',400)
 s.combo.until=.17
 s.act('Space')
 assert(s.aerial)
 if(kind==='spin')run(s,79,{steer:dir,slide:1})
 if(kind==='back')run(s,92,{brake:1})
 if(kind==='front'){run(s,4);run(s,92,{drive:1})}
 if(kind==='crash')run(s,47,{brake:1})
 run(s,200,{},()=>!s.aerial)
 if(kind==='crash'){
  assert.equal(s.state,'fall');assert(!s.combo&&s.banked.lost&&!s.best)
 }else{
  assert.equal(s.state,'surf');assert(s.impact>.5);assert.equal(s.combo.mult,2)
  assert.equal(s.trick.name,{spin:dir>0?'Air 360 Indy':'Air 360 Stalefish',front:'Frontflip',back:'Backflip',plain:'Air'}[kind])
  assert.equal(s.trick.quality,'Réception parfaite')
 }
}
const s=face(1,4)
s.z=19;s.h=2.3;s.input={slide:1};s.act('Space')
assert(s.kick&&!s.trick)
run(s,47);assert.equal(s.trick.name,'Fin-free snap')
s.waterEntry(false);s.lock=0;s.act('KeyF');s.h=0
run(s,45);s.act('Space');assert(s.dive)
console.log('Pumping, both rails, floaters, slides, combo timing, landings, grabs, flips and wipeouts passed')
