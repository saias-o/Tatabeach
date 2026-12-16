import * as T from 'three'
import {uniforms} from './ocean.js'

// A short history of rail contacts in world space. Droplets keep their
// launch velocity when the board changes course or leaves the water.
export function railSpray(scene){
 const capacity=2048
 const g=new T.BufferGeometry()
 function stream(name,size){
  const a=new T.BufferAttribute(new Float32Array(capacity*size),size).setUsage(T.DynamicDrawUsage)
  g.setAttribute(name,a);return a
 }
 const start=stream('position',3),velocity=stream('velocity',3),life=stream('life',4)
 const points=new T.Points(g,new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`
   attribute vec3 velocity;
   attribute vec4 life;
   uniform float time,pixelH;
   varying float opacity,seed;
   void main(){
    float t=time-life.x;
    if(t<0.||t>=life.y){
     gl_Position=vec4(3.,3.,3.,1.);gl_PointSize=1.;return;
    }
    float age=t/life.y;
    vec3 p=position+velocity*t*(1.-age*.21);
    p.y-=4.905*t*t;
    vec4 eye=viewMatrix*vec4(p,1.);
    seed=life.w;
    opacity=(1.-smoothstep(.2,1.,age))*smoothstep(.37,1.56,-eye.z);
    gl_PointSize=clamp(pixelH*life.z*(.8+1.3*age)/max(.1,-eye.z),1.,59.);
    gl_Position=projectionMatrix*eye;
   }`,
  fragmentShader:`
   varying float opacity,seed;
   uniform sampler2D tex;
   void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float grit=texture2D(tex,gl_PointCoord*.32+seed*3.1).a;
    float a=opacity*(1.-smoothstep(.11,.98,dot(p,p)+grit*.41));
    gl_FragColor=vec4(mix(vec3(.59,.82,.89),vec3(.99,1.,1.),grit+.18),a*.79);
   }`
 }))
 points.frustumCulled=false;points.renderOrder=1;points.visible=false
 scene.add(points)
 let last,previous,head=0,debt=0,until=0
 const rand=Math.random
 function update(s){
  if(last!==s){
   last=s;previous=null;debt=head=until=0;g.setDrawRange(0,0)
  }
  const old=previous
  const heading=s.h+s.skid+s.revert
  const now=previous={x:s.x,z:s.z,t:s.t,h:heading,impact:s.impact,surf:s.state==='surf'}
  points.visible=s.standing&&s.t<until
  if(!old||s.t===old.t)return
  const landed=now.impact>old.impact+.19
  const leftWater=old.surf&&s.aerial
  if(!now.surf&&!leftWater)return
  const dt=Math.min(.09,s.t-old.t)
  const rail=s.rail||s.turn,slide=s.slip,spin=s.action?.spin
  const load=Math.min(1.7,.67*Math.abs(rail)+.58*slide+.35*s.boost+(s.kick?.85:0))
  const drive=Math.min(1,s.surge/6)
  debt+=dt*drive*(148+load*1240)+(landed?480*s.impact:leftWater?215:0)
  const n=Math.floor(debt);debt-=n
  if(!n)return
  const delta=Math.atan2(Math.sin(now.h-old.h),Math.cos(now.h-old.h))
  for(let i=0;i<n;i++){
   const k=i/n,angle=old.h+k*delta,sn=Math.sin(angle),cs=Math.cos(angle)
   const splash=landed||leftWater
   const side=splash||spin||rand()>.58+.38*load?(rand()<.5?1:-1):-Math.sign(rail||s.skid||1)
   const tail=(splash?-.4:.23)+rand()*(splash?1.27:.66)
   const x=old.x+(now.x-old.x)*k+side*.21*cs-sn*tail
   const z=old.z+(now.z-old.z)*k+side*.21*sn+cs*tail
   const power=splash?1.19:load
   const fan=side*(.42+rand()*(1.3+3.1*power))
   const drag=.5+rand()*2.2
   const lift=.56+(.74+3.54*power)*rand()
   const vx=.26*s.vx+cs*fan-sn*drag,vz=.26*s.vz+sn*fan+cs*drag
   start.setXYZ(head,x,s.water(x,z)+.046,z)
   velocity.setXYZ(head,vx,lift,vz)
   const radius=rand()<.39?.009+.018*rand():.026+.085*rand()**2
   life.setXYZW(head,s.t-dt*(1-k),.13+.117*lift,radius,rand())
   head=(head+1)%capacity
  }
  start.needsUpdate=velocity.needsUpdate=life.needsUpdate=true
  g.setDrawRange(0,Math.min(capacity,g.drawRange.count+n))
  points.visible=true;until=s.t+.95
 }
 return {points,update}
}
