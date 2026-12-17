const assert=require("node:assert/strict")
const src=['career','session'].map(p=>require('fs').readFileSync(p+'.js','utf8').replaceAll('export ','')).join('\n')
const {Career,Session,boards}=require('node:vm').runInNewContext(src+'\n;({Career,Session,boards})')
const store={getItem(k){return this[k]},setItem(k,v){this[k]=v}}
let c=new Career(store)
assert(!c.travel(1)&&!c.travel(3)&&!c.boardAction(1))
function ride(seed){
 const s=new Session(seed,c.board,c.spot)
 const tick=(n=1,steer=0,drive=0,slide=0)=>{
  for(let i=0;i<n;i++){
   s.step(1/90,{steer,drive,slide,brake:0})
   c.watch(s,1/90)
  }
 }
 if(['tube','touch'].includes(c.task[1])){
  for(let i=0;i<2060&&!c.done;i++){
   const w=s.local().coming
   if(w?.w.tube&&w.d<12&&s.h===Math.PI)s.act('KeyR')
   if(s.state==='paddle'&&!w?.w.tube&&w?.d<5&&s.h===Math.PI)s.act('Space')
   if(s.state==='glide'&&s.t-s.start>.28)s.act('Space')
   s.step(1/90,{drive:+(!s.standing&&(s.h>Math.PI||!w?.w.tube)),brake:0,steer:+(s.standing&&s.t-s.start<.91),slide:0,touch:s.inTube&&c.task[1]==='touch'})
   c.watch(s,1/90)
  }
  return
 }
 if(c.task[1]==='canard'){
  tick(149,0,1);s.act('Space');tick(120,0,1)
  return
 }
 s.act('KeyR')
 for(let j=0;j<800&&s.state!=='glide';j++)tick(1,0,1)
 assert.equal(s.state,'glide')
 tick(32);s.act('Space');tick(1)
 tick(82,1)
 if(['floater','grab'].includes(c.task[1])){
  s.act('Space')
  for(let i=0;i<200&&!s.onLip;i++)tick(1,0,1)
  if(c.task[1]==='grab'){
   assert(s.onLip)
   s.act('Space');tick(220,0,0,1)
  }else tick(180)
 }
 else if(c.task[1]==='slide')tick(260,0,1,1)
 else if(c.task[1]==='trim')tick(240)
 else{
  tick(70)
  tick(60,1)
  for(let j=0;j<250&&!s.hint().includes('Off the lip');j++)tick()
  assert(s.hint().includes('Off the lip'))
  s.act('KeyE');tick(55)
  assert.equal(s.trick?.name,'Off the lip')
 }
}
for(let i=0;i<6;i++){
 if(i){
  assert(c.travel(i))
  assert(!c.travel(i))
 }
 while(c.task){
  const name=c.task[0],reward=c.task[3]
  c.coach()
  for(let t=0;t<6&&!c.done;t++)ride(4432*t+77)
  console.log(name,c.count,c.data.money)
  assert(c.done,name)
  const funds=c.data.money
  c.coach()
  c=new Career(store)
  assert.equal(c.data.money,funds+reward)
 }
}
assert(c.travel(0)&&c.travel(1))
assert(!c.task)
for(let i=1;i<boards.length;i++){
 const before=c.data.money
 assert(c.boardAction(i)&&c.boardAction(0)&&c.boardAction(i))
 assert.equal(c.data.money,before-boards[i].price)
}
c.save()
assert.deepEqual(new Career(store).data,c.data)
console.log('Campaign passed',c.data)


// A falling surfer, a short stay and a short touch must not earn the bonus.
for(const situation of ['fall','brief','tap','safe']){
 const model=new Career(null)
 model.data.spot=1;model.data.stages[1]=1;model.coach()
 const s=new Session(71,undefined,1)
 const w=s.waves[1];assert(w.tube)
 s.wave=w;s.state='surf';s.t=3;s.start=1;s.h=Math.PI/2;s.x=w.center
 w.z=0;s.z=-3.48
 const frame=touch=>{s.t+=1/90;s.tubeExit=null;s.barrel(1/90,{touch});model.watch(s,1/90)}
 for(let i=0;i<(situation==='brief'?60:126);i++)frame(situation!=='tap'||i<24)
 assert(s.inTube&&!model.done)
 s.z=-5.4;frame(false)
 if(situation==='fall')s.waterEntry(true)
 for(let i=0;i<50;i++)frame(false)
 assert.equal(!!model.done,situation==='safe')
}
assert(!new Session(11,undefined,0).waves.some(w=>w.tube))
console.log('Exit, timing, wipeout and save tests passed')
