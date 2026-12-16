// Compile CMU marker reconstructions into body-relative directions in TATABEACH coordinates.
const load=require('./capture.cjs'),fs=require('fs')
const {Vector3:V,MathUtils:{clamp}}=require('three')
const clips={}
for(const [name,id,from,to,loop] of [
 ['walk','07_01',52,180,true],['run','09_01',1,90,true],
 ['crawl','125_06',2898,3100,true],['pump','134_05',160,276,false],
 ['right','134_03',26,267,false],['left','134_15',52,185,false]
]){
 const raw=load(id),start=raw[from].Hips,end=raw[to].Hips
 const travel=end.clone().sub(start),length=Math.hypot(travel.x,travel.z)
 const land=name==='walk'||name==='run',water=name==='crawl'
 const spin=Math.PI-(land?Math.atan2(travel.x,travel.z):0),Y=new V(0,1,0)
 const N=Math.round((to-from)/3),poses=[]
 const read=i=>{
  const f=raw[i],delta=(a,b)=>f[a].clone().sub(f[b]).applyAxisAngle(Y,spin)
  const pelvis=f.Hips.clone().sub(start).addScaledVector(travel,-(i-from)/(to-from)).applyAxisAngle(Y,spin)
  const hips=delta('RightUpLeg','LeftUpLeg'),chest=delta('RightArm','LeftArm'),up=delta('Head','Hips')
  const yaw=v=>Math.atan2(-v.z,v.x),roll=v=>Math.asin(clamp(v.y/v.length(),-1,1))
  const a=land?yaw(hips):water?0:yaw(hips),b=water?0:yaw(chest)
  const pitch=water?Math.atan2(up.z,up.y):Math.atan2(up.z*Math.cos(b)+up.x*Math.sin(b),up.y)
  const side=Math.atan2(-up.x*Math.cos(b)+up.z*Math.sin(b),up.y)
  const out=[pelvis.x,land?pelvis.y:f.Hips.y,pelvis.z,0,a,roll(hips),pitch,b,roll(chest),side,up.y,up.z]
  for(const s of ['Left','Right']){
   const arm=delta(s+'ForeArm',s+'Arm').normalize(),lower=delta(s+'Hand',s+'ForeArm').normalize()
   const foot=delta(s+'Foot','Hips'),toe=delta(s+'ToeBase',s+'Foot'),knee=delta(s+'Leg',s+'UpLeg').normalize()
   const hand=delta(s+'FingerBase',s+'Hand').normalize()
   out.push(...arm.toArray(),...lower.toArray(),...hand.toArray(),...foot.toArray(),...knee.toArray(),
     Math.atan2(toe.y,-toe.z),f[s+'ToeBase'].y,f[s+'Foot'].y)
  }
  return out
 }
 for(let i=0;i<=N;i++){
  const t=from+(to-from)*i/N
  const p=read(Math.floor(t)),q=read(Math.ceil(t))
  poses.push(p.map((v,j)=>v+(q[j]-v)*(t%1)))
 }
 if(loop){
  // Subtract capture drift progressively across the seam.
  for(let i=0;i<=N;i++){
   const k=i/N
   poses[i]=poses[i].map((v,j)=>v+(poses[0][j]-poses[N][j])*k*k*(3-2*k))
  }
 }
 if(land){
  const avg=j=>poses.reduce((a,p)=>a+p[j],0)/poses.length
  const means=[avg(0),avg(1),avg(2)]
  for(const p of poses)means.forEach((v,j)=>p[j]-=v)
 }
 const packed=Int16Array.from(poses.flat(),v=>Math.round(v*8000))
 clips[name]={id,length,N,frames:Buffer.from(packed.buffer).toString('base64')}
 console.log(name,length.toFixed(2),N,...[0,1,4,5,6,7,8,9,27,28,29].map(j=>[Math.min(...poses.map(p=>p[j])),Math.max(...poses.map(p=>p[j]))].map(x=>x.toFixed(2)).join('/')))
}
fs.writeFileSync('motions.json',JSON.stringify(clips))
