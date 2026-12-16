const assert=require('node:assert/strict')
const {Session,section}=require('node:module').createRequire(__filename)('node:vm').runInNewContext(require('fs').readFileSync('session.js','utf8').replaceAll('export ','')+'\n;({Session,section})')
function tick(s,n=1,steer=0,drive=0,slide=0,brake=0){
 for(let i=0;i<n;i++)s.step(1/90,{steer,drive,slide,brake})
 assert(Number.isFinite(s.x+s.z+s.vx+s.vz+s.depth+s.water(s.x,s.z)))
}
function caught(seed){
 const s=new Session(seed)
 s.act('KeyR')
 for(let i=0;i<800&&s.state!=='glide';i++)tick(s,1,0,1)
 assert.equal(s.state,'glide')
 tick(s,32)
 s.act('Space')
 assert.equal(s.state,'surf')
 return s
}
for(let n=0;n<40;n++){
 const seed=n*67167
 let s=caught(seed)
 tick(s,82,1);tick(s,70)
 assert(s.standing&&s.x>5)
 // Climb back toward the crest, then snap off the lip.
 tick(s,60,1)
 for(let i=0;i<250&&!s.hint().includes('Off the lip');i++)tick(s)
 s.act('Space');assert(s.kick>0,'lip '+n+' '+s.state+' '+s.hint())
 tick(s,50)
 assert(s.standing&&s.vz<0&&Math.cos(s.h)>.7)
 s=caught(seed)
 tick(s,155,1,1)
 for(let i=0;i<330&&s.state==='surf';i++)tick(s,1,0,1)
 assert.equal(s.state,'air')
 const w=s.wave
 tick(s,110)
 assert(s.z>section(w,s.x).z&&s.state==='paddle','land '+s.state)
 s=caught(seed)
 tick(s,155,1,1)
 for(let i=0;i<330&&s.state==='surf';i++)tick(s,1,0,1)
 tick(s,78,1)
 if(s.state==='fall')tick(s,170)
 assert(['paddle','swim'].includes(s.state))
 s=caught(seed)
 tick(s,60,1,0,1,1)
 assert(s.state==='fall'||s.state==='swim','wipeout '+s.state)
 tick(s,166)
 assert(s.swimming)
 s.act('KeyF');assert.equal(s.state,'paddle')
 const safe=new Session(seed),hit=new Session(seed)
 tick(safe,124,0,1);safe.act('Space')
 tick(safe,180,0,1);tick(hit,304,0,1)
 assert(safe.z>hit.z+1.25,'duck dive '+safe.z+' '+hit.z)
 tick(safe,90*190)
 assert(safe.batch>5&&safe.waves.length<=9)
}
console.log('40 series passed, including takeoff, trim, off the lip, landing behind, wipeout, remount, duck dive and continuous sets')

// Sprint paddling, soft waves, takeoff timing, held breath and aerial tricks.
{
 const {Session:S2}=require('node:module').createRequire(__filename)('node:vm').runInNewContext(require('fs').readFileSync('session.js','utf8').replaceAll('export ','')+'\n;({Session})')
 const I=(o={})=>({steer:0,drive:0,slide:0,brake:0,sprint:0,...o})
 const run=(s,n,o)=>{for(let i=0;i<n;i++)s.step(1/90,I(o))}
 function soft(sprint,lead){
  const s=new S2(4321,undefined,1);s.waves[0].soft=true;s.waves[0].tube=false
  s.act('KeyR');run(s,110);for(const w of s.waves)w.z+=25
  for(let i=0;i<90*20;i++){const c=s.local().coming,go=c&&c.d<lead
   s.step(1/90,I({drive:go?1:0,sprint:go?sprint:0}))
   if(s.state==='glide')return s.wave.soft}
  return false
 }
 assert(!soft(0,3),'soft wave caught without effort')
 assert(soft(1,3),'sprint should catch a soft wave')
 assert(soft(0,9),'long paddling should catch a soft wave')
 const glide=()=>{const s=new S2(4321,undefined,1);s.act('KeyR');for(let i=0;i<1800&&s.state!=='glide';i++)s.step(1/90,I({drive:1}));return s}
 let s=new S2(4321,undefined,1);s.act('KeyR');for(let i=0;i<1800;i++){const c=s.local().coming;if(c&&c.d<9&&c.d>4)break;s.step(1/90,I())}
 s.act('Space');assert.equal(s.state,'sink');run(s,130);assert.equal(s.state,'paddle')
 s=glide();run(s,150);s.act('Space');assert.equal(s.state,'pearl');run(s,70);assert.equal(s.state,'under')
 for(let i=0;i<300&&s.state==='under';i++){s.step(1/90,I());if(i%15===0)s.act('Space')}
 assert.equal(s.state,'swim');assert(!s.drowned)
 s=glide();run(s,150);s.act('Space');run(s,70);run(s,90*6);assert(s.drowned,'should drown without kicking')
 s=glide();run(s,32);s.act('Space');run(s,82,{steer:1});run(s,70);run(s,60,{steer:1})
 for(let i=0;i<400&&!s.hint().includes('Aerial');i++)run(s,1,{drive:1})
 run(s,1,{drive:1});s.act('Space');assert(s.aerial,'aerial launch')
 for(let i=0;i<400&&s.state==='air';i++)run(s,1,{steer:Math.abs(s.spin)<2*Math.PI-.25?1:0})
 assert.equal(s.state,'surf');assert.equal(s.combo.names[0],'Air 360')
}
console.log('Sprint, soft waves, early and late takeoffs, held breath and aerials passed')
