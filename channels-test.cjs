const assert=require('node:assert/strict')
const code=require('node:fs').readFileSync('session.js','utf8').replaceAll('export ','')
const {Session,channels,channelX,currentAt,lineup,waveSpeed,section,curlAt,exitMoves}=
 require('node:vm').runInNewContext(code+'\n;({Session,channels,channelX,currentAt,lineup,waveSpeed,section,curlAt,exitMoves})')
const tick=(s,frames,controls={})=>{
 const input={steer:0,drive:0,slide:0,brake:0,...controls}
 for(let i=0;i<frames;i++)s.step(1/90,input)
}
assert(lineup>14&&waveSpeed>3.65)
for(const [spot,paths] of channels.entries()){
 const s=new Session(71,undefined,spot)
 assert.equal(s.z,lineup)
 for(const path of paths){
  // Place even a nine-metre pitching lip exactly at each sample on the bend.
  for(let z=-38;z<=lineup+18;z+=2)for(const offset of [-.8,0,.8]){
   const x=channelX(path,z)+offset*path.radius
   for(const soup of [false,true]){
    const w={...s.waves[0],size:9,tube:!soup,soup}
    w.z+=z-section(w,x).z
    const p=section(w,x)
    assert(p.h<=.34&&p.broken===0&&curlAt(w,x,p)===0,'breaking in channel '+spot)
   }
  }
  // Follow each bend from the beach on the starter board, without diving.
  const crossing=new Session(71,undefined,spot)
  Object.assign(crossing,{x:path.beach,z:-42.65})
  while(crossing.z<lineup&&crossing.t<35){
   const z=crossing.z
   const heading=Math.PI-Math.atan2(channelX(path,z+2)-channelX(path,z-2),4)
   const steer=Math.max(-1,Math.min(1,(heading-crossing.h)*5))
   crossing.step(1/30,{steer,drive:1,brake:0,slide:0})
   assert(!crossing.lastHit&&!crossing.wash,'channel crossing '+spot)
  }
  assert(crossing.z>=lineup&&Math.abs(crossing.x-path.outlet)<path.radius,'outlet '+spot)
  const drift=new Session(71,undefined,spot)
  drift.x=path.beach;drift.z=-40
  for(let i=0;i<70*30;i++){
   drift.step(1/30,{steer:0,drive:0,brake:0,slide:0})
   assert(!drift.wash&&!drift.lastHit,'hit in channel '+spot)
  }
  assert(drift.z>15)
  if(path.speed>3.5){
   assert(drift.z>lineup+110,'offshore drift '+spot)
   assert(drift.hint().startsWith(Math.round(drift.z-lineup)+' m derrière le pic'))
  }
  const against=new Session(71,undefined,spot)
  Object.assign(against,{x:path.outlet,z:lineup+4,h:0})
  tick(against,720,{drive:1})
  if(path.speed>2.5)assert(against.z>lineup+4,'weak current '+spot)
  if(path.speed<1.6)assert(against.z<lineup-1)
  if(path.speed>3.5){
   // Cross the stream, turn for home and make real headway again.
   against.h=-Math.sign(against.x)*Math.PI/2
   tick(against,1250,{drive:1})
   assert(currentAt(spot,against.x,against.z).channel<.05)
   const start=against.z
   against.h=0;tick(against,360,{drive:1})
   assert(against.z<start-6)
  }
 }
}
function crossing(height,taps){
 const s=new Session(71,undefined,4)
 Object.assign(s.waves[0],{size:height,z:s.z+6,phase:0})
 let passed=0,under=0
 for(let frame=0;frame<270;frame++){
  if(taps.includes(frame))s.act('Space')
  tick(s,1,{drive:1})
  if(s.ducked)passed++
  if(s.dive)under++
 }
 return {passed,under,z:s.z}
}
const baseline=crossing(4,[0])
assert.equal(baseline.passed,1)
for(const h of [4.01,6,9]){
 const deep=crossing(h,[0,21,42])
 assert(deep.passed===1&&deep.under>baseline.under+65&&deep.z>baseline.z+3)
 for(const taps of [[],[0],[0,21],[0,8,59],[69,84,108]]){
  const fail=crossing(h,taps)
  assert(fail.passed===0&&fail.z<lineup)
 }
}
for(const swim of [true,false]){
 const pace=sprint=>{
  const s=new Session(71)
  if(swim)s.act('KeyF')
  s.z=lineup+70
  const start=s.z;tick(s,270,{drive:1,sprint})
  return s.z-start
 }
 assert(pace(0)<(swim?1.76:2.86)*2.6&&pace(1)>pace(0)*1.75)
}
for(const side of [-1,1])for(const [index,move] of exitMoves.entries()){
 const s=new Session(71,undefined,3),w=s.waves[1]
 Object.assign(s,{wave:w,x:w.center,z:lineup-3.5,state:'surf',start:-2,h:side*Math.PI/2,surge:7,vz:-waveSpeed})
 w.z=lineup;w.phase=0
 s.act('Digit1');assert(!s.celebration&&!s.queuedMove)
 tick(s,2);assert(s.inTube)
 tick(s,100,{slide:1,touch:1})
 assert(s.tubeGrab>.98&&!s.slip&&!s.hand&&!s.touchTime)
 if(side>0)s.act('Digit'+(index+1))
 tick(s,45);assert(s.tubeGrab<.01)
 for(let i=0;i<850&&!s.scoredTube;i++)tick(s,1)
 assert.equal(s.scoredTube,w)
 if(side<0)s.act('Numpad'+(index+1))
 assert.equal(s.celebration.kind,move.kind)
 tick(s,Math.floor(90*move.duration)-1)
 assert(s.celebration&&s.state==='surf'&&!s.aerial)
 tick(s,3);s.act('Digit1')
 assert(!s.celebration&&!s.canCelebrate)
}
// Reproduce a full take-off by paddling, popping up and setting the rail.
// Change only the input after entry. Never set the tube flag or board speed.
function takeBarrel(spot,side){
 const s=new Session(71,undefined,spot)
 for(let i=0;i<1650&&!s.inTube;i++){
  const p=s.local().coming
  if(p?.w.tube&&p.d<12&&s.h===Math.PI)s.act('KeyR')
  if(s.state==='paddle'&&!p?.w.tube&&p?.d<5&&s.h===Math.PI)s.act('Space')
  if(s.state==='glide'&&s.t-s.start>.28)s.act('Space')
  tick(s,1,{steer:s.standing&&s.t-s.start<.91?side:0,drive:+(!s.standing&&(s.h>Math.PI||!p?.w.tube))})
 }
 assert(s.inTube)
 return s
}
for(const [spot,side] of [[3,1],[5,-1],[8,-1]]){
 const entry=takeBarrel(spot,side)
 for(const variant of ['trim','slip','fall','grab','release','rescue','pump']){
  // Replay from exactly the same state, including the moving crest.
  const s=Object.assign(Object.create(Session.prototype),structuredClone(entry))
  const wave=s.wave
  let warning,release,grabbed=false
  for(let i=0;i<1000&&s.inTube;i++){
   if(s.tubeWarning)warning??=i
   const react=i>=warning+36
   const pump=variant==='pump'&&react
   const hold=variant==='grab'||variant==='rescue'&&react||variant==='release'&&i<80
   const brake=variant!=='trim'&&!pump&&(variant!=='slip'||i%60<42)
   if(i===91&&['fall','slip','release'].includes(variant))s.act('Digit3')
   tick(s,1,{brake:+brake,slide:+hold,autoPump:pump})
   if(hold&&s.tubeGrab>.95&&s.tubeSpeed<s.tubeLimit){
    assert(s.railLimit<s.tubeSpeed)
    grabbed=true
   }
   if(!hold&&grabbed)release=true
  }
  assert(!s.inTube)
  tick(s,45)
  if(variant==='slip'||variant==='fall'||variant==='release'){
   assert(warning!=null&&!s.tubeExit&&!s.scoredTube&&!s.pendingExit&&!s.queuedMove&&!s.celebration&&!s.canCelebrate)
   if(variant==='release')assert(release)
   if(variant==='slip')assert(s.state==='surf'&&s.lostTube===wave)
   else assert.equal(s.state,'fall')
  }else{
   if(variant==='rescue'||variant==='pump')assert(warning!=null)
   if(variant==='grab'||variant==='rescue')assert(grabbed)
   assert.equal(s.scoredTube,wave,variant+' at '+spot)
  }
  assert.equal(s.tubeRisk,0)
 }
}
console.log('18 channels, drift, escape, swim, sprint, deep dives, six exits and 21 barrel speed scenarios passed')
