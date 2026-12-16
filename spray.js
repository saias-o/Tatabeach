import * as T from 'three'
import {uniforms} from './ocean.js'
export function spray(scene){
 const g=new T.BufferGeometry(),pts=[]
 for(let i=0;i<16500;i++)pts.push(Math.random(),Math.random(),Math.random())
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 const px={value:700},splash={value:0},air={value:0}
 const particles=new T.Points(g,new T.ShaderMaterial({
  uniforms:{...uniforms,px,splash,air},transparent:true,depthWrite:false,
  vertexShader:`
  uniform float px,splash,time,turn,air,chase;
  uniform vec3 player;
  varying float opacity,seed;
  void main(){
   vec3 r=position;
   seed=r.x;
   float t=time;
   float a=fract(r.x+t*(.92+r.y*.45));
   vec3 pos=player;
   float size;
   if(gl_VertexID<7500){
    float side=sign(r.y-.5);
    float v=fract(r.y*2.);
    float spread=.67+2.35*r.z;
    float force=.51+.79*abs(turn)+splash;
    float h=v*v*(.75+force)*(.48+.52*r.z);
    pos.x+=side*(.14+spread*a*(.44+force*.44))+turn*a*.81;
    pos.z+=-.15+a*5.7+r.z*.57;
    pos.y+=-.026+(h*3.1*a-3.28*a*a)+.14*r.z+a*side*.49;
    size=mix(.012,.139,r.z*r.z)*(1.+a);
    opacity=(1.-a)*(.27+.6*v)*(1.-smoothstep(.0,.32,air));
    if(gl_VertexID<3000){size*=.18;opacity*=2.;pos.y+=a*.56;}
   }else{
    float z=r.z*17.-12.;
    float amp=(.92+.08*sin(.7*z+t))*(1.-smoothstep(5.,29.,-z))*(1.-chase*(.54*smoothstep(-5.,3.,z)+.19*smoothstep(-.4,1.9,player.x)));
    float w=4.35+.46*sin(z*.26+t*.82)+.22*sin(z*.53-t*1.17);
    float k=r.y-.5;
    float u=5.92+k*.77;
    float x=u-amp*smoothstep(2.4,6.45,u)*(5.93+.46*sin(.5*z+t));
    float y=w*exp(-pow(abs((u-5.)/3.18),2.))*(.32+.68*(1.-smoothstep(5.,29.,-z)));
    pos=vec3(x-a*(.65+r.y)+.11*sin(z*9.+t),y+a*(r.y*1.52-1.)-a*a*2.69,z);
    size=.022+.295*fract(r.y*87.);
    opacity=(1.-a)*.94*(1.-.85*chase*smoothstep(-3.,3.,z));
    if(gl_VertexID>13100){
     pos.x+=a*(r.y*2.7+.6);
     pos.y=y+.22+a*(1.9+r.y)-a*a;
     size*=1.6;opacity*=.21;
    }
   }
   vec4 p=viewMatrix*vec4(pos,1.);
   gl_Position=projectionMatrix*p;
   gl_PointSize=clamp(size*px/(-p.z),1.,155.);
  }`,
  fragmentShader:`
   varying float opacity,seed;
   void main(){
    float d=distance(gl_PointCoord,vec2(.5))*2.;
    vec2 uv=gl_PointCoord;
    float wave=sin(21.*uv.x+seed*750.)*sin(16.*uv.y+seed*230.);
    float strength=1.-smoothstep(.12,1.,d+wave*.18);
    strength*=.84+.16*wave;
    gl_FragColor=vec4(mix(vec3(.71,.91,.94),vec3(1.,.992,.921),seed),strength*opacity);
   }`
 }))
 particles.frustumCulled=false;scene.add(particles);return {px,splash,air,particles}
}
