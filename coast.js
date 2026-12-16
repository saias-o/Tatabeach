import {surfaces,slots} from './pbr.js'
import {fogShader} from './atmosphere.js'
import * as T from 'three'
import {uniforms} from './ocean.js'

// A small, seeded mesh builder batches the whole coastline in a single draw.
const V=T.Vector3, C=T.Color
let state=9751
const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
export function batch(){
 const xyz=[],rgb=[],idx=[]
 function vertex(p,c){
  xyz.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b)
  return xyz.length/3-1
 }
 function tri(a,b,c,col){
  idx.push(vertex(a,col),vertex(b,col),vertex(c,col))
 }
 function stem(a,b,r,s,color,n=6){
  const dir=b.clone().sub(a).normalize()
  const u=new V(0,0,1).cross(dir).normalize(),v=dir.clone().cross(u)
  for(let i=0;i<n;i++){
   const radial=j=>u.clone().multiplyScalar(Math.cos(j*2*Math.PI/n)).addScaledVector(v,Math.sin(j*2*Math.PI/n))
   const f=radial(i),g=radial(i+1)
   const p=a.clone().addScaledVector(f,r),q=a.clone().addScaledVector(g,r),x=b.clone().addScaledVector(f,s),y=b.clone().addScaledVector(g,s)
   tri(p,q,x,color);tri(x,q,y,color)
  }
 }
 function finish(nearby=false){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  const m=new T.ShaderMaterial({uniforms:nearby?{...uniforms,...surfaces(6)}:uniforms,side:T.DoubleSide,vertexColors:true,
   vertexShader:`
    varying vec3 vPos,vCol,vN;
    void main(){
     vPos=(modelMatrix*vec4(position,1.)).xyz;
     vN=mat3(modelMatrix)*normal/vec3(dot(modelMatrix[0].xyz,modelMatrix[0].xyz),1.,1.);
     vCol=color;
     gl_Position=projectionMatrix*viewMatrix*vec4(vPos,1.);
    }`,
   fragmentShader:`
    uniform sampler2D tex;
    uniform float time,coastal,pipeline;
    uniform vec3 sun;
    ${fogShader}
    ${nearby?slots(6):""}
    varying vec3 vPos,vCol,vN;
    void main(){
     vec3 n=normalize(vN);
     if(!gl_FrontFacing)n=-n;
     float dist=length(vPos-cameraPosition);
     float incidence=clamp(dot(n,normalize(vec3(.86,.43,-.21))),0.,1.);
     vec4 textureSW=texture2D(tex,vec2(vPos.x+vPos.z*.31,vPos.y+vPos.z*.4)*.095);
     float forest=smoothstep(50.,68.,dist);
     vec3 col=pow(vCol,vec3(.4545));
     float shade=.56+.57*incidence+.16*n.y;
     col*=shade*mix(1.,.51+textureSW.a*.66+textureSW.g*.38,forest);
     col+=vec3(.22,.086,.013)*incidence*incidence;
     col*=vec3(.94,.87,1.03);
     float fog=clamp(.022+(dist-40.)*.0038,0.,.54);
     col=mix(col,vec3(.575,.397,.498),fog);
     col+=vec3(1.,.56,.29)*(.26*exp(-max(0.,vPos.y)*.19)+.079)*smoothstep(-58.,12.,vPos.x);
     #ifdef VILLAGE
     float hut=1.-smoothstep(3.,3.55,min(abs(vPos.z+64.+14.*pipeline),abs(vPos.z+87.)));
     vec2 st=vec2(vPos.x+vPos.z*.43,vPos.y*5.2+vPos.z*.8);
     float grain=texture2D(tex,st*.074).g;
     float grit=texture2D(tex,st*.285).a;
     float ambient=.94+grain*.19+grit*.12;
     float room=hut*(1.-smoothstep(2.56,4.5,abs(mod(vPos.x+47.*coastal+7.5,15.)-7.5)))*(1.-step(21.,abs(vPos.x+47.*coastal)));
     float ceiling=1.-smoothstep(4.02,4.51,vPos.y);
     float occlusion=room*ceiling*(.15+.48*smoothstep(61.,66.,-vPos.z-14.*pipeline)+.18*smoothstep(3.55,4.35,vPos.y));
     if(room>.02&&dist<27.){
      vec3 tangent=abs(n.x)>.85?vec3(0.,0.,-sign(n.x)):vec3(1.,0.,0.);
      vec2 planks=vec2(dot(vPos,tangent),dot(vPos,cross(n,tangent)));
      vec3 lumber=surface(timber0,timber1,timber2,planks*.47,vPos,n,tangent,3.67*pow(vCol,vec3(.45)),.035,.005,.68);
      col=mix(col,lumber,.74*room*(1.-smoothstep(15.,27.,dist)));
     }
     col*=ambient*(1.-occlusion);
     col+=vec3(.052,.073,.092)*occlusion;
     float bulb=length(vec3(abs(mod(vPos.x+7.5,15.)-7.5)-2.42,vPos.y-3.83,vPos.z+61.28+14.*pipeline));
     col+=vec3(1.,.51,.115)*exp(-bulb*3.1)*room;
     #endif
     gl_FragColor=vec4(seaMist(col,vPos),1.);
    }`
  })
  if(nearby)m.defines={VILLAGE:1}
  return new T.Mesh(geo,m)
 }
 return {idx,vertex,tri,stem,finish}
}
export function palm(b,base,h){
 const lean=(random()-.36)*h*.38
 let p=base
 for(let j=1;j<=7;j++){
  const t=j/7,q=base.clone().add(new V(lean*Math.sin(t*1.6),h*t,h*t*.11))
  b.stem(p,q,h*(.021-.009*t),h*(.019-.009*t),new C(0x56392b))
  p=q
 }
 for(let j=0;j<14;j++){
  const angle=j*2.399+random()*.71,u=new V(Math.cos(angle),0,Math.sin(angle)),side=new V(-u.z,0,u.x)
  const sag=random()*.48,span=.27+random()*.24
  function at(t){return p.clone().addScaledVector(u,h*span*t).addScaledVector(new V(0,1,0),h*(t*.53-(.36+sag)*t*t))}
  const color=new C().setHSL(.206+random()*.04,.49,.032+random()*.086)
  for(let k=0;k<12;k++){
   const t=k/12,a=at(t),c=at(t+1/12)
   for(let s of [-1,1]){
    const f=at(t+.098)
    f.addScaledVector(side,s*h*(.012+.055*Math.sin(t*3.14)))
    f.y-=h*(.018+random()*.058)
    b.tri(a,c,f,color)
   }
  }
 }
}
function cabin(b,x,z,h){
 const wood=new C(0x654132),pale=new C(0xbd8b55),palm=new C(0x8c633e)
 for(let s of [-1,1]){
  const a=new V(x-1.6,h,z+1.15*s),d=new V(x+1.6,h,z+1.15*s)
  b.stem(a,new V(a.x,.2,a.z),.075,.075,wood)
  b.stem(d,new V(d.x,.2,d.z),.075,.075,wood)
  const apex=new V(x,h+1.38,z)
  b.tri(new V(x-2,h,z+s*1.48),new V(x+2,h,z+s*1.48),apex,pale)
  b.tri(new V(x-s*2,h,z-1.48),new V(x-s*2,h,z+1.48),apex,palm)
  for(let j=0;j<14;j++){
   let edge=new V(x-2+j*.29,h,z+s*1.48)
   b.stem(edge,apex,.042,.008,palm,3)
  }
 }
 const box=(x0,y0,z0,w,d,c)=>{
  const a=new V(x0,y0,z0),u=new V(x0+w,y0,z0),v=new V(x0,y0+d,z0),p=new V(x0+w,y0+d,z0)
  b.tri(a,u,v,c);b.tri(v,u,p,c)
 }
 box(x-1.51,h-1.78,z+1,3.02,1.78,wood)
 for(let i=0;i<18;i++)box(x-1.5+i*.166,h-1.74,z+1.01,.14,1.53,new C(0x91634a))
 for(let i=0;i<3;i++){
  box(x-1.29+i*.9,h-1.68,z+1.02,.76,1.48,pale)
  box(x-1.23+i*.9,h-1.63,z+1.03,.64,1.35,new C(0x142932))
 }
 box(x-1.81,h-1.83,z+1.49,3.62,.178,wood)
 box(x-1.81,h-1.08,z+1.5,3.62,.066,pale)
 for(let i=0;i<10;i++)box(x-1.8+i*.397,h-1.71,z+1.51,.073,.68,wood)
 for(let i=0;i<3;i++)b.stem(new V(x-1.6+i*1.6,-.3,z+1.38),new V(x-1.6+i*1.6,h-1.68,z+1.38),.096,.096,wood)
}
export function coast(scene){
 const b=batch()
 // Volcanic spurs, cut by long ravines, with warmer exposed rock on steep faces.
 const grid=340,rows=146
 const peaks=[[-53,-85,27,18],[-33,-88,23,11],[-26,-80,29,8],[-18,-83,19,6],[-8,-89,13,8],[-1,-88,6,6]]
 for(let j=0;j<=rows;j++)for(let i=0;i<=grid;i++){
  const z=-107+j*.365,x=-80+i*.26
  let h=0
  for(const [a,d,y,w] of peaks){
   const f=Math.hypot((x-a+.18*(z-d))/w,(z-d)/17)
   h=Math.max(h,y*Math.exp(-Math.pow(f,1.34)))
  }
  const ridge=x*.97+z*.18+1.2*Math.sin(.51*x+.32*z)+.46*Math.sin(z*.64)
  const n=.058*Math.sin(2.4*ridge)+.113*Math.sin(ridge)+.024*Math.sin(7*ridge)
  h=h*(1+n)*.94+random()*.66-1.04
  const p=new V(x,h,z)
  let col=new C(0x164637).lerp(new C(0x627742),random()*.72)
  if(h>9&&n<-.04)col.lerp(new C(0x3f4547),.76)
  const k=b.vertex(p,col),l=k-grid-1
  if(j&&i)b.idx.push(l-1,k-1,l,l,k-1,k)
 }
 // Sheltered strip of sand, palms and bungalows in front of the ridges.
 for(let j=0;j<=34;j++)for(let i=0;i<=215;i++){
  const x=-55+i*.24,z=-56+j*.54
  const h=2.1-.026*Math.pow(z+49+2*Math.sin(x*.29),2)-.08*Math.pow(Math.max(0,x+12),2)+random()*.26
  let col=new C(h<1.34?0xe4bf7b:0x525d27)
  const k=b.vertex(new V(x,h,z),col),l=k-216
  if(j&&i)b.idx.push(l-1,k-1,l,l,k-1,k)
 }
 for(let i=0;i<60;i++){
  const x=-53+random()*44,z=-51+random()*7
  palm(b,new V(x,.75,z),3.7+random()*5.4)
 }
 for(let i=0;i<6;i++)cabin(b,-12-i*6.37,-40+Math.sin(i*3.8)*2.12,3.94+random()*.47)
 for(let i=0;i<940;i++){
  let x=-51+random()*42,z=-54+random()*10
  const p=new V(x,1.65,z),h=.44+random()**2*3.3
  const c=new C().setHSL(.21+random()*.06,.48,.024+random()*.12)
  b.stem(p,p.clone().add(new V(.23,.72*h,.1)),h*.62,h*.44,c,6)
  b.stem(p.clone().add(new V(.23,.72*h,.1)),p.clone().add(new V(.26,h,.13)),h*.44,.04,c,6)
 }
 const land=b.finish();scene.add(land)
 const boat=batch(),sail=new C(0xfff3ce),orange=new C(0xe65a22),hull=new C(0x372b23)
 boat.stem(new V(-1.9,.38,0),new V(1.7,.38,0),.21,.26,hull)
 boat.stem(new V(-1.9,.58,0),new V(2,.58,0),.06,.08,sail)
 boat.stem(new V(0,0,0),new V(0,5.1,0),.044,.027,hull)
 const A=new V(-1.57,.92,0),B=new V(-.06,.97,0),D=new V(-.06,5,0)
 const P=A.clone().lerp(D,.63),Q=B.clone().lerp(D,.63)
 boat.tri(A,B,P,sail);boat.tri(B,P,Q,sail);boat.tri(P,Q,D,orange)
 boat.tri(new V(.09,1,0),new V(.09,4,0),new V(1.64,.95,.19),sail)
 const craft=boat.finish();scene.add(craft)
 return {land,craft,update(t,run){
  land.position.set(-5.4+3.46*Math.sin(run*.009),0,-28)
  craft.position.set(-6.75+1.85*Math.sin(t*.061),.14+.21*Math.sin(t*1.64),-37+1.2*Math.sin(t*.11))
  craft.rotation.set(.05*Math.cos(t),-.42,.077*Math.sin(t*1.54))
 }
 }
}
