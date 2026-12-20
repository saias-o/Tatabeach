const assert=require('node:assert/strict')
const code=require('node:fs').readFileSync('session.js','utf8').replaceAll('export ','')
const {Session,section,curlAt,lineup,waveSpeed,swashAt,beachCurve,beachGrade}=require('node:vm').runInNewContext(code+'\n;({Session,section,curlAt,lineup,waveSpeed,swashAt,beachCurve,beachGrade})')
const opening=lineup+13.5
const samples={normal:new Map(),tube:new Map(),soup:new Map()}
const session=new Session(71,undefined,4)
for(let set=0;set<1500;set++){
 for(const w of session.waves){
  const type=w.soup?'soup':w.tube?'tube':'normal'
  assert(w.size>=1&&w.size<=9)
  assert(!(w.tube&&w.soup))
  const peak=section({...w,z:lineup+1},w.center)
  assert(Math.abs(peak.h-w.size)<1e-6)
  if(!w.soft)samples[type].set(w.size,w)
 }
 session.waves=[];session.fill(opening)
}
const tick=(s,steer=0,drive=0)=>s.step(1/90,{steer,drive,slide:0,brake:0})
for(const [type,heights] of Object.entries(samples)){
 assert.equal(heights.size,81,type)
 for(const h of [1,2.5,5,7.5,9]){
  const s=new Session(321,undefined,4)
  const w=s.waves[0]={...heights.get(h),center:0,z:opening}
  assert.equal(curlAt(w,0),w.tube?1:0)
  s.act('KeyR')
  for(let i=0;i<800&&s.state!=='glide';i++)tick(s,0,1)
  assert.equal(s.state,'glide',type+' '+h+' m')
  for(let i=0;i<30;i++)tick(s)
  s.act('Space')
  for(let i=0;i<82;i++)tick(s,1)
  for(let i=0;i<125;i++)tick(s)
  assert.equal(s.state,'surf',type+' '+h+' m')
  if(w.tube){
   assert(s.inTube,type+' '+h+' m entry')
   const before=s.surge
   s.act('ControlLeft')
   for(let i=0;i<12;i++)tick(s)
   s.act('ControlRight')
   for(let i=0;i<36;i++)tick(s)
   assert(s.inTube&&s.boost===1.25&&s.surge>before,type+' '+h+' m pump')
   for(let i=0;i<1200&&!s.scoredTube;i++)tick(s)
   assert.equal(s.scoredTube,w,type+' '+h+' m exit')
  }
 }
}
console.log('Nazaré: all 81 heights for each family, takeoffs and barrel exits passed')

for(const spot of [0,3,5,6,7,8]){
 const s=new Session(71,undefined,spot),groups=new Map(),heights=new Set()
 const [first,peak]=s.waves
 if(spot===0)assert(Math.abs(peak.size-3.23)<1e-6)
 if(spot===3){
  assert(first.size>=2&&first.size<=3)
  assert(peak.tube&&Math.abs(peak.size-4.845)<1e-6)
 }
 if(spot===5)assert(peak.tube&&peak.size>5.4)
 for(let i=0;i<350;i++){
  for(const w of s.waves){
   if(!groups.has(w.group))groups.set(w.group,[])
   groups.get(w.group).push(w)
   if(w.size>=2&&w.size<=3&&Number.isInteger(10*w.size))heights.add(w.size)
   if(spot===0)assert(!w.tube&&w.size<=.76*4.73)
   if(spot===6)assert(!w.tube&&w.size>1.08&&w.size<2.7)
   if(spot===7)assert(w.size>=2&&w.size<5.83)
   if(spot===8){
    assert(w.left&&w.size>=2&&w.size<=4)
    if(w.tube)assert(!w.soft&&!w.soup)
   }
   if(spot===5)assert(w.size>=2&&w.size<6.05)
  }
  s.waves=[];s.fill(opening)
 }
 const complete=[...groups.values()].slice(0,-1)
 const tubeRate=complete.filter(set=>set[1].tube).length/complete.length
 if(spot===3){
  assert.equal(heights.size,11)
  assert(complete.every(set=>set.some(w=>w.size>=2&&w.size<=3)))
  assert(complete.some(set=>set[1].size>5))
 }
 if(spot===7)assert(tubeRate>.61&&tubeRate<.79)
 if(spot===8){
  const waves=complete.flat(),rate=waves.filter(w=>w.tube).length/waves.length
  assert(first.tube&&peak.tube&&tubeRate===1)
  assert(rate>.77&&rate<.83)
  console.log('Mundaka',waves.length,'waves,',100*rate,'% barrels')
 }
 if(spot===5){
  assert(tubeRate>.74&&tubeRate<.92)
 }
 if(spot===3||spot===5)assert(complete.every(set=>set.every(w=>!w.soup)))
 console.log(['Quiberon','','','Tahiti','','Pipeline','Cocoa Beach','Cape Hatteras','Mundaka'][spot],complete.length,'sets checked')
}

// On the moving left, the opening travels towards Laida and shuts behind us.
for(const dir of [-1,1]){
 const s=new Session(71,undefined,8),w=s.waves[0]
 assert.equal(curlAt({...w,z:lineup+4},0),0)
 assert.equal(curlAt({...w,z:lineup-2},0),1)
 assert.equal(curlAt({...w,z:lineup},-48),0)
 assert.equal(curlAt({...w,z:lineup-25},0),0)
 assert.equal(curlAt({...w,z:lineup-25},-48),1)
 s.act('KeyR')
 for(let i=0;i<800&&s.state!=='glide';i++)tick(s,0,1)
 assert.equal(s.state,'glide')
 for(let i=0;i<30;i++)tick(s)
 s.act('Space')
 for(let i=0;i<82;i++)tick(s,dir)
 for(let i=0;i<1300&&!s.scoredTube;i++)tick(s)
 if(dir<0)assert(s.scoredTube===w&&s.insideTime>5&&s.x< -55)
 else assert(!s.scoredTube&&s.insideTime===0)
}

// Check the water/ground crossing from the last trough through the backwash.
for(let spot=0;spot<9;spot++){
 const s=new Session(71,undefined,spot),x=0
 const margin=()=>s.water(x,-44)-beachGrade(spot)*(-beachCurve(x,spot))
 const sample=t=>{
  s.advanceWaves(t-s.t);s.t=t
  const b=swashAt(s,x)
  assert(b.every(Number.isFinite)&&b[1]>=b[0])
  return {h:margin(),line:b}
 }
 const landfall=(opening+44)/waveSpeed
 const before=sample(landfall-2.35),surge=sample(landfall+1.05),after=sample(landfall+4.9)
 assert(surge.h>0&&surge.h>before.h&&after.h<surge.h,spot+' shore crossing')
 assert(surge.line[3]>.3&&after.line[1]>after.line[0],spot+' foam and wet sand')
 const next=new Session(123,undefined,spot)
 next.carrySea(s)
 for(const x of [-61,0,49])for(const z of [-47,-44,-38,-30,14]){
  assert.equal(next.water(x,z),s.water(x,z))
 }
}
console.log('All nine shores: run-up, foam, drainage and continuity passed')
