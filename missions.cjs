const assert=require("node:assert/strict")
const src=['career','session'].map(p=>require('fs').readFileSync(p+'.js','utf8').replaceAll('export ','')).join('\n')
const {Career,Session,boards,spots,journey,missionCount,channelX,lineup,currentAt,coreCount,angle}=require('node:vm').runInNewContext(src+'\n;({Career,Session,boards,spots,journey,missionCount,channelX,lineup,currentAt,coreCount,angle})')
const store={getItem(k){return this[k]},setItem(k,v){this[k]=v}}
let c=new Career(store)
function ride(seed,pass=0){
 const s=new Session(seed,c.board,c.spot),q=c.task,k=q.kind
 s.prepareSet(c.openingSize)
 const key=code=>s.act(code)
 const tick=(n=1,steer=0,drive=0,slide=0,more={})=>{
  for(let i=0;i<n&&!c.done;i++){
   s.step(1/90,{steer,drive,slide,brake:0,...more})
   c.watch(s,1/90)
  }
 }
 if(k==='canard'||k==='deep'){
  tick(111,0,1)
  key('Space')
  if(k==='deep'){tick(20,0,1);key('Space');tick(22,0,1);key('Space')}
  tick(112,0,1);return s
 }
 if(k==='swim'){
  key('KeyF');tick(383,0,1,1);key('KeyF');tick();return s
 }
 if(k==='channel'||k==='escape'){
  const path=currentAt(c.spot,-40,-42).path
  Object.assign(s,{x:path.beach,z:-42.65})
  c.readMap()
  while(!c.done&&s.t<35&&s.z<lineup){
   const z=s.z,heading=Math.PI-Math.atan2(channelX(path,z+2)-channelX(path,z-2),4)
   tick(1,Math.max(-1,Math.min(1,angle(heading-s.h)*5)),1)
  }
  for(let j=0;j<1100&&!c.done;j++)tick(1,Math.max(-1,Math.min(1,angle(Math.PI/2-s.h)*5)),1)
  return s
 }
 if(['tube','rail','touch','bothSides','pumpTube','show','allMoves','longTube','finale','salto'].includes(k)){
  const dir=c.spot===5?1:k==='bothSides'&&pass?1:-1
  let chosen=false
  for(let i=0;i<2700&&!c.done;i++){
   const w=s.local().coming
   if(w?.w.tube&&w.d<12&&s.h===Math.PI)key('KeyR')
   if(s.state==='paddle'&&!w?.w.tube&&w?.d<5&&s.h===Math.PI)key('Space')
   if(s.state==='glide'&&s.t-s.start>.28)key('Space')
   const steer=s.standing&&s.t-s.start<.91/c.board.turn?dir:0
   if(!chosen&&s.canCelebrate){
    key('Digit'+(k==='salto'?3:k==='allMoves'?pass+1:2))
    chosen=true
   }
   const hold=s.inTube&&(k==='rail'||k==='finale'&&s.insideTime<1)
   tick(1,steer,+(!s.standing&&(s.h>Math.PI||!w?.w.tube)),+hold,
     {sprint:c.board.type==='fish'&&s.h>Math.PI&&!s.standing,autoPump:k==='pumpTube'&&s.inTube,touch:s.inTube&&(k==='touch'||k==='finale'&&!hold)})
   if(s.scoredTube&&!s.celebration&&!s.finishedExit)break
  }
  return s
 }
 key('KeyR')
 for(let j=0;j<860&&s.state!=='glide';j++)tick(1,0,1,+(c.board.type==='fish'))
 if(s.state!=='glide')return s
 tick(28);key('Space');tick()
 const side=['fast','left','giant','cruise','fish'].includes(k)?-1:1
 tick(Math.round(82/c.board.turn),side)
 if(['floater','air','grab','rotate','combo'].includes(k)){
  for(let n=0;n<150&&s.trickZone!=='face';n++)tick()
  key('Space')
  if(k==='floater')tick(260)
  else if(k==='combo'){
   tick(238)
   tick(1,0,0,1);key('Space');tick(102,0,0,1);tick(370)
  }else{
   for(let i=0;i<200&&!s.onLip;i++)tick(1,0,1)
   key('Space')
   if(k==='rotate'){
    for(let i=0;i<220&&s.aerial;i++)tick(1,s.spin<Math.PI-.3?1:0)
   }else tick(220,0,0,+(k==='grab'))
  }
 }else if(k==='spin'){
  for(let n=0;n<150&&s.trickZone!=='face';n++)tick()
  tick(1,0,0,1);key('Space');tick(115,0,0,1)
 }else if(k==='slide')tick(200,0,1,1)
 else if(k==='lip'){
  tick(66);tick(60,1)
  for(let j=0;j<250&&!s.atLip;j++)tick()
  key('KeyE');tick(55)
 }else if(k==='cut'){
  tick(56);tick(165,-1);tick(120)
 }else if(['pump','fast','cruise'].includes(k))tick(1050,0,+(k==='fast'),0,{autoPump:true})
 else tick(1050)
 return s
}

// Preserve previously purchased tickets and settle partial work exactly once.
for(const n of [6,8,9]){
 const old=new Career(null).data
 delete old.edition;delete old.photos
 for(const key of ['access','stages','active','progress'])old[key].length=n
 old.spot=1;old.access[1]=true;old.stages[1]=2;old.active[1]=true;old.progress[1]=8
 old.stages[0]=4;old.owned=[0,2];old.equipped=2
 const mem={getItem(){return this.value},setItem(k,v){this.value=v},value:JSON.stringify(old)}
 const moved=new Career(mem)
 assert.equal(moved.data.money,50+Math.round(360*8/28))
 assert(moved.data.access[1]&&!moved.assigned&&moved.board===boards[2])
 assert.equal(moved.stage,2)
 assert.equal(moved.total,6)
 assert.equal(moved.data.access.length,9)
 assert(moved.travel(0)&&moved.travel(1))
 assert(moved.data.stages.slice(n).every(t=>!t))
 moved.save()
 assert.deepEqual(new Career(mem).data,moved.data)
}
assert.equal(missionCount,36)
assert.equal(new Set(journey.map(ch=>ch.spot)).size,spots.length)
assert.equal(new Set(journey.flatMap(ch=>ch.missions.map(q=>q.name))).size,missionCount)
assert(!c.travel(1)&&!c.travel(2)&&!c.boardAction(1))
let budget=c.data.money
// Complete the entire main route on Corail with the mission loaners.
// Do not pay for any permanent upgrades until all nine photos are unlocked.
for(const [n,ch] of journey.entries()){
 if(n){
  assert(budget>=ch.fare,'mandatory rewards must cover every fare')
  const before=c.data.money
  assert(c.travel(ch.spot))
  budget-=ch.fare
  assert.equal(c.data.money,before-ch.fare)
  assert(!c.travel(ch.spot))
 }
 const next=journey[n+1]
 for(const q of ch.missions.slice(0,coreCount)){
  assert.equal(c.task,q)
  assert(!c.done&&!c.assigned)
  if(next)assert.equal(c.prerequisite(next.spot),ch)
  c.coach()
  c=new Career(store)
  assert.equal(c.board,boards[q.board??0])
  assert(c.assigned)
  ride(71)
  assert(c.done,q.name+' '+c.count)
  if(next)assert(!c.travel(next.spot),'unclaimed reward')
  const funds=c.data.money
  c=new Career(store)
  assert(c.done)
  c.coach()
  budget+=q.reward
  assert.equal(c.data.money,funds+q.reward)
  assert.equal(c.board,boards[0])
  assert.equal(c.data.owned.length,1)
 }
 assert.equal(c.stamps,n+1)
 assert(c.bonus)
 if(next)assert.equal(c.prerequisite(next.spot),null)
 console.log(spots[ch.spot],ch.theme,'balance without sponsorship',budget)
}
assert.equal(c.total,27)
for(const ch of journey){
 assert(c.travel(ch.spot))
 const q=c.task
 assert.equal(q,ch.missions[coreCount])
 c.coach()
 const passes=q.kind==='bothSides'?2:q.kind==='allMoves'?3:1
 for(let j=0;j<passes;j++){
  ride(71,j)
  assert.equal(c.done,j===passes-1,q.name+' '+c.count)
  if(!c.done){
   const before=c.fraction
   c=new Career(store)
   assert(before>0&&c.fraction===before)
   ride(71,j)
   assert.equal(c.fraction,before,'repeated side or gesture')
  }
 }
 c.coach()
 assert(!c.task)
 const funds=c.data.money
 c.coach()
 assert.equal(c.data.money,funds)
}
assert.equal(c.total,missionCount)
assert.equal(c.stamps,9)
for(let i=1;i<boards.length;i++){
 const before=c.data.money
 assert(c.boardAction(i)&&c.boardAction(0)&&c.boardAction(i))
 assert.equal(c.data.money,before-boards[i].price)
}
c.save()
assert.deepEqual(new Career(store).data,c.data)
console.log('Campaign passed: 27 story missions, 9 optional challenges, 9 photos and all fares')

// Short rides, falls, invalid sequences and a new take-off cannot be
// combined into a successful single-wave mission.
function activeAt(spot,stage){
 const model=new Career(null)
 model.data.spot=spot;model.data.stages[spot]=stage;model.coach()
 return model
}
{
 const model=activeAt(0,2)
 for(let i=0;i<2;i++){
  const s=new Session(71)
  Object.assign(s,{state:'surf',wave:s.waves[0],h:Math.PI/2,vx:8,t:2,start:0})
  model.watch(s,1)
  assert(!model.done&&model.fraction>.5)
 }
 const lost=activeAt(6,2)
 const s=new Session(71,undefined,6)
 s.trickDone('Floater',400);s.trickDone('360 glissé',600)
 lost.watch(s,1/90)
 assert(!lost.done)
 s.waterEntry(true);lost.watch(s,1/90)
 assert(!lost.done)
}
for(const situation of ['fall','brief','tap','safe']){
 const model=activeAt(3,2)
 const s=new Session(71,undefined,3)
 const w=s.waves[1];assert(w.tube)
 s.wave=w;s.state='surf';s.t=3;s.start=1;s.h=-Math.PI/2;s.x=w.center
 w.z=0;s.z=-3.48
 const frame=touch=>{s.t+=1/90;s.tubeExit=null;s.barrel(1/90,{touch});model.watch(s,1/90)}
 for(let i=0;i<(situation==='brief'?60:126);i++)frame(situation!=='tap'||i<24)
 assert(s.inTube&&!model.done)
 s.z=-5.4;frame(false)
 if(situation==='fall')s.waterEntry(true)
 for(let i=0;i<50;i++)frame(false)
 assert.equal(model.done,situation==='safe')
}
{
 const model=activeAt(8,2),s=new Session(71,undefined,8)
 const wave=s.waves[0]
 Object.assign(s,{wave,state:'surf',tubeExit:{wave,sequence:false,rail:true,touch:true}})
 model.watch(s,1/90)
 s.finishedExit={wave,kind:'cheer'};s.tubeExit=null
 model.watch(s,1/90)
 assert(!model.done,'touch before the grab')
 s.finishedExit=null;s.tubeExit={wave,sequence:true};model.watch(s,1/90)
 s.tubeExit=null;s.finishedExit={wave:s.waves[1],kind:'cheer'};model.watch(s,1/90)
 assert(!model.done,'gesture on another wave')
}
assert(!new Session(11,undefined,0).waves.some(w=>w.tube))
console.log('Exit, timing, wipeout and save tests passed')
