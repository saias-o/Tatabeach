const assert=require('node:assert/strict')
const code=require('node:fs').readFileSync('session.js','utf8').replaceAll('export ','')
const {Session,section,waveWidth,waveSpeed,lineup}=require('node:vm').runInNewContext(code+'\n;({Session,section,waveWidth,waveSpeed,lineup})')
const faceZ=lineup+7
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
 Object.assign(s.wave,{size:height,width:waveWidth(height),z:faceZ,phase:0})
 Object.assign(s,{h:dir*Math.PI/2,state:'surf',start:-2,surge:7,vx:dir*7,vz:-waveSpeed,z:faceZ-4.8*s.wave.width})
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
 s.z=faceZ-2;s.h=dir*2.35;s.input={drive:1}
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
for(const dir of [-1,1]){
 const s=face(dir,5)
 s.z=faceZ-2;s.h=dir*2.35;s.surge=9;s.input={drive:1}
 s.act('KeyE')
 assert(s.kick&&!s.aerial&&!s.action)
 run(s,46,{drive:1})
 assert.equal(s.trick.name,'Off the lip')
 const jump=face(dir,5)
 jump.z=faceZ-2;jump.h=dir*2.35;jump.act('Space')
 assert(jump.aerial&&!jump.kick)
}
{
 const s=face(1,4)
 s.act('KeyE')
 assert(!s.kick&&!s.action&&!s.aerial)
 s.act('ControlRight')
 run(s,21)
 assert(s.coil>.99&&!s.extension,'fast crouch')
 run(s,14)
 const before=s.surge
 run(s,1)
 assert(s.surge>before+1.6)
 const first=s.rebound
 run(s,52,{autoPump:1})
 assert(s.extension>.99&&!s.coil,'full extension')
 run(s,50,{autoPump:1})
 assert(s.extension>.3&&s.extension<.6,'settling back into trim')
 assert.equal(s.rebound,first)
 run(s,42)
 assert(!s.rebound&&!s.extension&&!s.coil,'neutral stance at two seconds')
 run(s,36,{autoPump:1})
 assert(s.rebound&&s.boost>.8)
 s.act('Space')
 run(s,23)
 assert(!s.rebound&&s.extension<.05,'let the trick take over')
}
{
 const s=face(1,4)
 s.act('ControlLeft')
 run(s,88)
 const high=s.extension
 assert(high>.99)
 s.act('ControlRight')
 assert(!s.rebound&&s.autoPump&&s.charge===0&&s.extension===high)
 run(s,1)
 assert(s.extension>.97&&s.coil<.02,'restart without snapping to trim')
 run(s,20)
 assert(s.coil>.99&&!s.extension&&s.pumpMultiplier===1.25)
 run(s,15)
 assert.equal(s.boost,1.25)
 run(s,180,{autoPump:1})
 assert.equal(s.pumpMultiplier,1,'held key resets the bonus')
}
{
 const normal=face(1,4),rapid=face(1,4)
 for(let i=0;i<6;i++){
  rapid.act('ControlLeft')
  run(rapid,10)
  assert.equal(rapid.pumpMultiplier,Math.min(2,1+i*.25))
  assert.equal(rapid.boost,0,'no impulse until the last flexion ends')
 }
 run(normal,50)
 normal.act('ControlLeft')
 run(normal,36);run(rapid,26)
 assert.equal(normal.boost,1)
 assert.equal(rapid.boost,2)
 assert(rapid.surge>normal.surge+1&&rapid.surge<=13.6)
 run(rapid,10)
 assert(rapid.boost<2,'single impulse')
 rapid.act('KeyF')
 assert.equal(rapid.pumpMultiplier,1)
}
for(const [speed,pump] of [[.9,true],[.9,false],[.7,true]]){
 const s=new Session(71)
 s.h=0;s.waves[0].z=s.z+4;s.vz=-s.need(s.waves[0])*speed
 s.act('Space')
 assert.equal(s.state,speed>.8?'recover':'sink')
 if(pump)s.act('ControlLeft')
 run(s,32)
 const flex=s.coil
 run(s,20)
 if(speed>.8&&pump){
  assert.equal(s.state,'surf')
  assert(flex>.9&&s.coil<flex&&s.boost>0)
 }else{
  run(s,115)
  assert.equal(s.state,'paddle')
 }
}
const s=face(1,4)
s.z=faceZ-2;s.h=2.3;s.input={slide:1};s.act('KeyE')
assert(s.kick&&!s.trick)
run(s,47);assert.equal(s.trick.name,'Fin-free snap')
s.waterEntry(false);s.lock=0;s.act('KeyF');s.h=0
run(s,45);s.act('Space');assert(s.dive)
console.log('Pumping, both rails, floaters, slides, combo timing, landings, grabs, flips and wipeouts passed')
