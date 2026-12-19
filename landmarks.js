import * as T from 'three'
import {uniforms} from './ocean.js'
import {coastalScrub} from './gardens.js'
import {pineForest} from './pines.js'
import {surfaces} from './pbr.js'
import {sitio,reef,ridge,granitePoint,washMap} from './cliff.js'

// Landmarks for La Torche and Nazaré, lit by the scene lights like the boulders.
// Kinds: 0 paint, 1 lime plaster, 2 stone masonry, 3 slates, 4 glass, 5 timber,
// 6 barrel tiles, 7 concrete, 8 azulejos, 9 striped canvas, 10 paving.
const lin=v=>Math.pow(v/255,2.2)
export function kit(ground){
 const buffer=()=>({xyz:[],rgb:[],face:[],kind:[],ao:[],idx:[]})
 // Large faces stay in one mesh. Small ones (merlons, frames, pickets, steps)
 // go to 32 m cells that are hidden beyond 90 m.
 const main=buffer(),cells=new Map()
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
 const S=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
 function quad(a,b,c,d,paint,type=0,light=1,keep=false){
  const w=dist(a,b),h=dist(a,d)
  let B=main
  if(!keep&&w*h<.6){
   const key=Math.floor((a[0]+c[0])/64)+','+Math.floor((a[2]+c[2])/64)
   if(!cells.has(key))cells.set(key,buffer())
   B=cells.get(key)
  }
  const o=B.kind.length
  for(const p of [a,b,c,d]){
   B.xyz.push(...p);B.kind.push(type)
   B.rgb.push(lin(paint>>16),lin((paint>>8)&255),lin(paint&255))
   // Contact darkening near the ground under every wall.
   B.ao.push(light*(.42+.58*S(0,2.6,p[1]-ground(p[0],p[2]))))
  }
  B.face.push(0,0,w,0,w,h,0,h)
  B.idx.push(o,o+1,o+2,o,o+2,o+3)
 }
 const turn=(cx,cz,a)=>p=>[cx+(p[0]-cx)*Math.cos(a)-(p[2]-cz)*Math.sin(a),p[1],cz+(p[0]-cx)*Math.sin(a)+(p[2]-cz)*Math.cos(a)]
 function frustum(x,y,z,wb,db,wt,dt,h,col,type=0,ang=0,dx=0,dz=0,cap=true){
  const R=turn(x,z,ang)
  const B=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>R([x+u*wb/2,y,z+v*db/2]))
  const P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>R([x+dx+u*wt/2,y+h,z+dz+v*dt/2]))
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(B[i],B[j],P[j],P[i],col,type)}
  if(cap)quad(P[3],P[2],P[1],P[0],col,type,1)
 }
 const box=(x,y,z,w,h,d,col,type=0,ang=0)=>frustum(x,y-h/2,z,w,d,w,d,h,col,type,ang)
 function tube(x,y,z,r0,r1,h,n,col,type=0,cap=true){
  for(let i=0;i<n;i++){
   const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,p=(r,t,yy)=>[x+Math.cos(t)*r,yy,z+Math.sin(t)*r]
   quad(p(r0,a,y),p(r0,b,y),p(r1,b,y+h),p(r1,a,y+h),col,type)
   if(cap&&r1>.001)quad(p(r1,a,y+h),p(r1,b,y+h),[x,y+h,z],[x,y+h,z],col,type)
  }
 }
 function dome(x,y,z,r,h,n,col,type=0){
  const rings=6
  for(let k=0;k<rings;k++){
   const a0=k/rings*Math.PI/2,a1=(k+1)/rings*Math.PI/2
   tube(x,y+h*Math.sin(a0),z,r*Math.cos(a0),r*Math.cos(a1)+.001,h*(Math.sin(a1)-Math.sin(a0)),n,col,type,false)
  }
 }
 function gable(x,y,z,w,d,h,over,col,type,wall,wallType,ang=0){
  const R=turn(x,z,ang),W=w/2+over,D=d/2+over
  quad(...[[-W,y-over*.4,D],[W,y-over*.4,D],[W,y+h,0],[-W,y+h,0]].map(([u,v,t])=>R([x+u,v,z+t])),col,type)
  quad(...[[W,y-over*.4,-D],[-W,y-over*.4,-D],[-W,y+h,0],[W,y+h,0]].map(([u,v,t])=>R([x+u,v,z+t])),col,type)
  const top=h*(1-over/(d/2+over))
  for(const s of [-1,1])quad(...[[s*w/2,y,d/2],[s*w/2,y,-d/2],[s*w/2,y+top,0],[s*w/2,y+top,0]].map(([u,v,t])=>R([x+u,v,z+t])),wall,wallType)
 }
 function hip(x,y,z,w,d,h,col,type=6,ang=0){
  const R=turn(x,z,ang),r=Math.max(0,(w-d)/2)
  const c=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([u,v])=>R([x+u,y,z+v]))
  const a=R([x-r,y+h,z]),b=R([x+r,y+h,z])
  quad(c[3],c[2],b,a,col,type);quad(c[1],c[0],a,b,col,type)
  quad(c[2],c[1],b,b,col,type);quad(c[0],c[3],a,a,col,type)
 }
 function mesh(range=90){
  const make=B=>{
   const g=new T.BufferGeometry()
   for(const [k,n] of [['xyz',3],['rgb',3],['face',2],['kind',1],['ao',1]])g.setAttribute({xyz:'position',rgb:'color'}[k]||k,new T.Float32BufferAttribute(B[k],n))
   g.setIndex(B.idx);g.computeVertexNormals();g.computeBoundingBox()
   return new T.Mesh(g,material())
  }
  const group=new T.Group(),whole=make(main),parts=[...cells.values()].map(make)
  group.add(whole,...parts)
  group.userData={shadow:whole,triangles:[whole,...parts].reduce((n,m)=>n+m.geometry.index.count/3,0),
   update(camera){for(const m of parts)m.visible=m.geometry.boundingBox.distanceToPoint(camera.position)<range}}
  return group
 }
 function branch(a,b,r,s,color){
  const axis=b.clone().sub(a).normalize()
  const u=new T.Vector3(0,0,1).cross(axis).normalize(),v=axis.clone().cross(u)
  const point=(p,w,t)=>p.clone().addScaledVector(u,w*Math.cos(t)).addScaledVector(v,w*Math.sin(t)).toArray()
  for(let i=0;i<7;i++){
   const t=i*Math.PI*2/7,q=(i+1)*Math.PI*2/7
   quad(point(a,r,t),point(a,r,q),point(b,s,q),point(b,s,t),color,0,.81+.19*Math.cos(t),true)
  }
 }
 return {quad,frustum,box,tube,dome,gable,hip,mesh,turn,branch}
}
let shared
function material(){
 if(shared)return shared
 const maps=surfaces(3,4,5,6)
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0,side:T.DoubleSide})
 m.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,maps,{tex:uniforms.tex,pipeline:uniforms.pipeline,mundaka:uniforms.mundaka})
  sh.vertexShader='attribute float kind,ao;attribute vec2 face;varying float vKind,vAo;varying vec2 vFace;varying vec3 vW;\n'+
   sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vKind=kind;vAo=ao;vFace=face;vW=(modelMatrix*vec4(transformed,1.)).xyz;')
  sh.fragmentShader=`uniform float pipeline,mundaka;uniform sampler2D lime0,lime1,masonry0,masonry1,slates0,slates1,timber0,tex;
   varying float vKind,vAo;varying vec2 vFace;varying vec3 vW;
   vec2 uvK;float rough,metal,bumpK;vec3 tileN;
   vec3 lin3(vec3 c){return pow(c,vec3(2.2));}
   float hsh(vec2 p){return fract(sin(dot(mod(p,251.),vec2(12.54,34.41)))*1576.1);}
   vec3 perturbK(vec3 eye,vec3 N,vec3 mapN,vec2 uv){
    vec3 q0=dFdx(eye),q1=dFdy(eye);vec2 s0=dFdx(uv),s1=dFdy(uv);
    vec3 q1p=cross(q1,N),q0p=cross(N,q0);
    vec3 Tt=q1p*s0.x+q0p*s1.x,B=q1p*s0.y+q0p*s1.y;
    float det=max(dot(Tt,Tt),dot(B,B)),sc=det==0.?0.:inversesqrt(det);
    return normalize(Tt*(mapN.x*sc)+B*(mapN.y*sc)+N*mapN.z);
   }
  `+sh.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>
   vec3 base=diffuseColor.rgb;uvK=vFace;rough=.86;metal=0.;bumpK=0.;tileN=vec3(0.,0.,1.);
   vec4 g1=texture2D(tex,vW.xz*.031+vW.y*.017),g2=texture2D(tex,vec2(vW.x+vW.z,vW.y)*.11);
   float grime=.86+.2*g1.g+.12*(g2.a-.5);
   float k=vKind;
   if(k<.5)rough=.76;
   else if(k<1.5){base*=lin3(min(texture2D(lime0,uvK*.37).rgb*vec3(2.05,2.2,2.6),vec3(1.)));rough=.92;bumpK=.55;}
   else if(k<2.5){vec3 st=lin3(min(texture2D(masonry0,uvK*.62).rgb*vec3(1.9,2.05,2.35),vec3(1.)));base*=mix(vec3(dot(st,vec3(.33))),st,.5)*1.15;rough=.9;bumpK=1.;}
   else if(k<3.5){base=lin3(min(texture2D(slates0,uvK*.28).rgb*vec3(.85,1.05,1.35),vec3(1.)));rough=.55;bumpK=1.1;}
   else if(k<4.5){base*=.5;rough=.06;metal=.1;}
   else if(k<5.5){base*=lin3(min(texture2D(timber0,uvK.yx*.53).rgb*2.3,vec3(1.)))*1.4;rough=.72;}
   else if(k<6.5){
    vec2 f=uvK*vec2(3.7,2.9);f.x+=mod(floor(f.y),2.)*.5;vec2 l=fract(f);
    float barrel=cos((l.x-.5)*3.1416),lap=smoothstep(.8,.98,l.y);
    base*=(.62+.42*barrel-.32*lap)*(.85+.3*hsh(floor(f)));
    base=mix(base,base*vec3(.55,.62,.45),.32*smoothstep(.55,.85,g1.a));
    tileN=normalize(vec3(-sin((l.x-.5)*3.1416)*.9,-lap*1.4,1.));rough=.62;
   }else if(k<7.5){
    vec3 surfaceN=abs(normalize(cross(dFdx(vW),dFdy(vW))));
    vec2 weather=surfaceN.y>.72?vW.xz:vec2(surfaceN.x>surfaceN.z?vW.z:vW.x,vW.y);
    vec4 stain=texture2D(tex,weather*vec2(.09,.042));
    float crack=(1.-smoothstep(.0,.027,texture2D(tex,weather*.034).b))*smoothstep(.39,.66,g2.g);
    vec4 grit=texture2D(tex,weather*.68);
    float holes=1.-smoothstep(.015,.095,grit.b);
    base*=.73+.46*grit.a-.14*smoothstep(.52,.75,stain.g)-.24*holes;
    base*=1.-.28*(1.-smoothstep(.01,.07,abs(fract(weather.y*2.7)-.5)))*grit.g;
    base*=.79+.21*smoothstep(1.55,2.4,vW.y+.28*g2.a);
    base=mix(base,vec3(.19,.132,.066),.42*smoothstep(.56,.72,stain.a+g2.a*.22));
    base*=(.68+.5*texture2D(tex,weather*.11).g)*(1.-.35*crack);rough=.95;uvK=weather*.63;bumpK=.72;
   }else if(k<8.5){
    vec2 q=fract(uvK*2.4)-.5;
    float motif=smoothstep(.06,.03,abs(length(q)-.3))+smoothstep(.05,.02,abs(abs(q.x)-abs(q.y)))*step(length(q),.25);
    float joint=1.-smoothstep(.0,.03,min(.5-abs(q.x),.5-abs(q.y)));
    base=mix(vec3(.86,.88,.84),vec3(.03,.08,.36),clamp(motif,0.,1.))*(1.-.3*joint);rough=.18;
   }else if(k<9.5){
    base=mix(base,vec3(.92,.9,.84),step(.5,fract(uvK.x*1.25)));rough=.8;
   }else if(k>11.5){
    // Double spiral painted continuously around the tapered brick shaft.
    vec2 r=vW.xz-vec2(-30.,-74.);
    float a=atan(r.x,r.y)/3.14159265;
    vec2 wall=vec2(23.*a,vW.y*5.4);
    wall.x+=.5*mod(floor(wall.y),2.);
    vec2 joint=abs(fract(wall)-.5);
    float stripe=sin(6.2831853*(a-vW.y/8.9));
    float bw=smoothstep(-.05,.05,stripe);
    base=mix(vec3(.009,.013,.018),vec3(.96,.922,.826),bw);
    base*=.96+.08*hsh(floor(wall))-.14*smoothstep(.42,.5,max(joint.x,joint.y));
    base*=.77+.39*texture2D(tex,vec2(a,vW.y*.045)).g;
    rough=.83;
   }else if(k>10.5){
    vec2 straw=vec2(vW.x+vW.z,vW.y);
    float stalk=texture2D(tex,straw*vec2(.39,.066)).a;
    float layer=fract(straw.y*3.2+.42*stalk);
    base*=.46+.76*stalk+.28*layer+.28*hsh(floor(straw*vec2(45.,3.2)));
    rough=1.;
   }else{
    vec2 f=uvK*1.6;vec2 l=fract(f+.5*step(.5,fract(f.y*.5)));
    base*=.78+.3*hsh(floor(f))-.25*(1.-smoothstep(.0,.06,min(min(l.x,1.-l.x),min(l.y,1.-l.y))));rough=.8;
   }
   if(k<3.5||k>6.5)base*=grime;
   if(k>1.5&&k<2.5&&vW.x>80.&&vW.y>7.){
    vec2 weather=vec2(vW.x+vW.z,vW.y);
    vec4 wear=texture2D(tex,weather*vec2(.068,.022));
    vec4 salt=texture2D(tex,weather*.27);
    base*=.43+.64*wear.g+.44*(salt.a-.42);
    base*=1.-.5*smoothstep(.54,.78,wear.g+salt.g*.17)*smoothstep(11.,16.8,vW.y);
    base=mix(base,vec3(.49,.39,.27),.26*smoothstep(.59,.87,salt.g+.11*wear.a));
   }
   diffuseColor.rgb=base*vAo;
  `)
  .replace('#include <normal_fragment_maps>',`
   if(bumpK>0.){
    vec3 mapN=(vKind<1.5||vKind>6.5?texture2D(lime1,uvK*.37):vKind<2.5?texture2D(masonry1,uvK*.62):texture2D(slates1,uvK*.28)).xyz*2.-1.;
    mapN.xy*=bumpK;
    normal=perturbK(-vViewPosition,normal,mapN,uvK);
   }else if(vKind>5.5&&vKind<6.5)normal=perturbK(-vViewPosition,normal,tileN,uvK);
  `)
  // Sky bounce keeps whitewash white on the shaded side, as in the other villages.
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vec3(.3,.31,.34);')
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=rough;')
  .replace('#include <metalnessmap_fragment>','float metalnessFactor=metal;')
  .replace('#include <colorspace_fragment>',`#include <colorspace_fragment>
   if(mundaka>.5)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.68,.791,.84),.6*smoothstep(44.,219.,length(vViewPosition)));
   else if(pipeline>.5)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.64,.79,.87),.5*smoothstep(40.,195.,length(vViewPosition)));
   else if(vW.x>80.&&vW.y>7.)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.64,.69,.74),.68*smoothstep(42.,224.,length(vViewPosition)));
   else gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.59,.53,.58),.8*smoothstep(38.,171.,length(vViewPosition)));`)
 }
 return shared=m
}
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const insideAny=masses=>(x,z)=>masses.some(m=>m.userData.inside(x,z))
// La Torche: a low granite point of slabs and boulders on a flat dune coast,
// the blockhouse and the dolmen on top, pentys and a calvary inland.
export function torche(root,height,walls,stones){
 const rnd=rng(2911)
 const point=granitePoint(),pointTop=point.userData.top
 root.add(point)
 const ground=(x,z)=>Math.max(pointTop(x,z),height(x,z))
 const k=kit(ground),{box,frustum,gable,quad}=k
 const granite=0xb7b0a6,lichen=0xa9a796,lime=0xf6f3ea,slate=0x56606f,blue=0x2d5d8c,concrete=0xa09d95
 // Rows of wave-cut slabs follow the joints in the bedrock. Bury their
 // inland ends in the same surface used for the heath and the buildings.
 const skerries=[]
 for(let i=0;i<17;i++){
  const a=-.28+i*.211
  const length=3+Math.floor(rnd()*5),start=.53+.19*rnd()
  for(let j=0;j<length;j++){
   const radius=start+j*.084
   const z=-54+31*radius*Math.sin(a)+rnd()*2
   const x=-87+36*radius*Math.cos(a)-.32*(z+54)+rnd()*2
   const y=pointTop(x,z)
   if(y< -2.2||y>7.5||x>-56)continue
   const r=(1.35+2.55*rnd())*(1-.36*j/length)
   stones.add(x,Math.max(-.51,y)-.12,z,r,false,true)
   if(y<1.6)skerries.push([x,z,.83*r])
  }
 }
 for(const [x,z,r] of [[-98,-18,3.8],[-95,-21,2.4],[-87,-20,1.9],[-91,-18,1.2],[-68,-29,3.2],[-72,-27,1.8],[-60,-37,2.9],[-111,-22,2.7],[-113,-19,1.5]]){
  stones.add(x,-.45,z,r,false,true);skerries.push([x,z,r])
 }
 // Blockhouse, half buried in the heath, its slit facing the sea.
 {
  const x=-83,z=-46,y=pointTop(x,z)-1.4
  frustum(x,y,z,8,6.6,7.3,6,3.5,concrete,7)
  box(x,y+3.65,z,7.6,.32,6.3,0xa9a69e,7)
  box(x,y+2.3,z+3.19,4.8,.44,.3,0x1b1d20)
  box(x+3.77,y+2.3,z,.3,.44,3.3,0x1b1d20)
  box(x,y+3.87,z,7.1,.22,5.9,0x797448)
  box(x-2,y+1.2,z-3.1,1.4,2.1,.3,0x25282a)
  for(const s of [-1,1])frustum(x+s*4.3,y-.5,z,1.8,6.8,.4,5.8,2.7,0x9a978e,7)
 }
 // Dolmen: uprights under a tilted capstone.
 {
  const x=-76,z=-56,y=pointTop(x,z)-.25
  for(const [u,v,a] of [[-1.3,-.75,.1],[1.15,-.85,-.08],[-1.2,.82,-.12],[1.3,.8,.06],[0,-1.05,.03]])frustum(x+u,y,z+v,.95,.6,.72,.45,1.85,0x9c968a,7,a)
  frustum(x,y+1.8,z,4.1,2.6,3.6,2.2,.66,0xa19b8f,7,.12,.1,0)
 }
 // A second, listing blockhouse half swallowed by the beach. The sand
 // drift is part of elevation(), so feet and shadows follow it too.
 {
  const x=-32,z=-66,az=.29
  const at=(u,h,v)=>[x+u*Math.cos(az)-v*Math.sin(az),1.43+h+.105*u+.055*v,z+u*Math.sin(az)+v*Math.cos(az)]
  const ring=[[-3.65,3.8],[3.65,3.8],[5.3,2.1],[5.3,-2.8],[4.3,-3.8],[-4.3,-3.8],[-5.3,-2.8],[-5.3,2.1]]
  const rim=(h,k)=>ring.map(([u,v])=>at(k*u,h,k*v))
  const bands=[[-1.9,1.08],[1.24,1],[1.78,1],[2.46,1.035],[2.96,.955]].map(([h,k])=>rim(h,k))
  for(let i=0;i<8;i++){
   const j=(i+1)%8
   for(let b=0;b<4;b++){
    const lower=bands[b],upper=bands[b+1]
    if(i===0&&b===1)continue
    quad(lower[i],lower[j],upper[j],upper[i],b===3?0xb7af9b:0x938e82,7)
   }
   quad(bands[4][i],bands[4][j],at(0,2.96,0),at(0,2.96,0),0xaba690,7)
  }
  for(const s of [-1,1]){
   const edge=s*3.65,lip=s*2.7
   quad(at(edge,1.24,3.8),at(lip,1.24,3.8),at(lip,1.78,3.8),at(edge,1.78,3.8),0x938e82,7)
   quad(at(lip,1.24,3.8),at(lip*.8,1.36,3.24),at(lip*.8,1.68,3.24),at(lip,1.78,3.8),0x58544e,7)
  }
  for(const [h,y] of [[1.24,1.36],[1.78,1.68]])
   quad(at(-2.7,h,3.8),at(2.7,h,3.8),at(2.16,y,3.24),at(-2.16,y,3.24),0x666154,7)
  quad(at(-2.16,1.36,3.24),at(2.16,1.36,3.24),at(2.16,1.68,3.24),at(-2.16,1.68,3.24),0x100e0b,7)
  for(let i=-5;i<=5;i++)walls.push([x+i,z+i*Math.tan(az),.94,Math.abs(i)===5?3.1:4.39])
 }
 // Granite calvary on the dune path.
 {
  const cx=-22,cz=-104,cy=height(cx,cz)
  for(let i=0;i<3;i++)box(cx,cy+.2+i*.4,cz,3.4-i*.9,.4,3.4-i*.9,lichen,2)
  frustum(cx,cy+1.2,cz,.5,.5,.32,.32,4.2,lichen,2)
  box(cx,cy+4.6,cz,2.1,.3,.3,lichen,2)
  for(const s of [-1,0,1])box(cx+s*.8,cy+(s?4.1:5),cz+.2,.28,s?.7:.8,.22,0x9a988b,2)
  walls.push([cx,cz,1.8,1.8])
 }
 // Pentys: low whitewashed houses, granite quoins and gable chimneys, slate roofs.
 for(const [x,z,w] of [[30,-113,9.5],[44.5,-115.5,8],[59,-111.5,10]]){
  const y=height(x,z)-.1,H=3.3,D=6
  box(x,y+H/2,z,w,H,D,lime,1)
  gable(x,y+H,z,w,D,2.9,.3,slate,3,lime,1)
  for(const s of [-1,1]){
   for(let j=0;j<7;j++)box(x+s*(w/2-.15),y+.25+j*.47,z+D/2-.18,j%2?.55:.35,.45,j%2?.35:.55,granite,2)
   frustum(x+s*(w/2-.4),y+H+1.4,z,.9,1.1,.8,.95,2.2,granite,2)
   box(x+s*(w/2-.4),y+H+3.7,z,.95,.18,1.1,0x8d897e,2)
  }
  box(x,y+1.1,z+D/2+.04,1,2.1,.1,blue,5)
  box(x,y+2.2,z+D/2+.06,1.35,.25,.18,granite,2)
  for(const u of [-.3,.3]){
   const px=x+u*w
   box(px,y+1.6,z+D/2+.04,.9,1.1,.08,0x2b3d4c,4)
   box(px,y+1.6,z+D/2+.06,1.12,1.32,.05,granite,2)
   for(const s of [-1,1])box(px+s*.72,y+1.6,z+D/2+.09,.45,1.1,.05,blue,5)
  }
  box(x+w*.15,y+H+.85,z+D/2-.35,1.4,1.5,1.2,lime,1)
  gable(x+w*.15,y+H+1.6,z+D/2-.35,1.2,1.4,.7,.12,slate,3,lime,1,Math.PI/2)
  walls.push([x,z,w/2+.4,D/2+.4])
 }
 // Surf school shack, its board rack and flag.
 {
  const x=37,z=-100,y=height(x,z)
  box(x,y+1.5,z,6,3,3.8,0x8c6a49,5)
  box(x,y+3.1,z+.3,6.8,.2,4.7,0xe9e2d0,1)
  box(x,y+2.4,z+1.93,5.2,.55,.06,0x1f6f8b)
  box(x-1.2,y+1.1,z+1.93,1.1,2.1,.06,0x3a2a1c,5)
  for(let i=0;i<6;i++)box(x+.8+i*.42,y+1.15,z+2.3,.08,2.3,.5,[0xf0e8d0,0xff7043,0x4fc3f7,0xffd54f,0x81c784,0xe57373][i])
  box(x+3.6,y+3,z+1.6,.09,6,.09,0xe6e6e6)
  box(x+4.3,y+5.5,z+1.6,1.4,.9,.03,0xe4572e,9)
  walls.push([x,z,3.4,2.4])
 }
 // Ganivelles: chestnut pickets bound with wire along the dune front.
 for(const [a,b] of [[22,52],[-52,-24]]){
  for(let x=a;x<b;x+=.14){
   if(Math.abs(x-37)<4||Math.abs(x+38)<2.6)continue
   const z=-94.5+.6*Math.sin(x*.21),y=height(x,z),h=.92+.14*Math.sin(x*7.1)+.06*rnd()
   box(x,y+h/2-.15,z,.06,h,.045,0x9b7b55,5,.08*(rnd()-.5))
  }
  for(const h of [.22,.7])for(let x=a;x<b-1;x+=1){
   const p=[x,height(x,-94.5)+h,-94.5+.6*Math.sin(x*.21)],q=[x+1,height(x+1,-94.5)+h,-94.5+.6*Math.sin((x+1)*.21)]
   quad(p,q,[q[0],q[1]+.03,q[2]],[p[0],p[1]+.03,p[2]],0x3a3a36)
  }
  walls.push([(a+b)/2,-94.5,(b-a)/2,.7])
 }
 {const x=66,z=-103,y=height(x,z)-.3;frustum(x,y,z,1.3,.9,.55,.45,4.4,0x9d978a,7,.3,.1,.05);walls.push([x,z,.9,.9])}
 const m=k.mesh();root.add(m)
 walls.push([-87,-55,32,30])
 return {meshes:[m.userData.shadow,point],
  solid:(x,z)=>point.userData.inside(x,z)||skerries.some(([u,v,r])=>(x-u)**2+(z-v)**2<r*r),
  triangles:m.userData.triangles+point.userData.triangles,
  update(camera,frustum){m.userData.update(camera);point.userData.update(camera,frustum)}}
}

// Praia do Norte from the north beach. Keep the bare skyline between the
// inland ridge and the low sea fort (photo references in README).
export function nazare(root,height,walls,stones){
 const rnd=rng(7741)
 const main=sitio(),spur=reef()
 root.add(main,spur)
 const scrub=coastalScrub(root,main.geometry,rng(368))
 const ground=(x,z)=>main.userData.inside(x,z)?ridge(x,z):height(x,z)
 const k=kit(ground),{box,frustum,tube,dome,hip,quad,turn}=k
 const cut=0xb69b77,cap=0xd1bb93,iron=0x302d28,red=0xe3161a
 // Angular bastions with battered faces, stone string courses, sunken
 // courtyard and a flat inspection terrace on the seaward side.
 const wall=(ring,base,top,paint,terrace=false)=>{
  for(let i=0;i<ring.length;i++){
   const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
   const L=Math.hypot(u-x,v-z),ang=Math.atan2(v-z,u-x)
   if(terrace&&i>=2&&i<=6){paint=0xb6a284;top=17.1}
   else if(terrace){paint=0x8e7962;top=16.75}
   const mx=(u+x)/2,mz=(v+z)/2
   frustum(mx,base,mz,L+.87,1.56,L+.54,.89,top-base,paint,2,ang)
   box(mx,top-.78,mz,L+.67,.17,1.26,cap,2,ang)
   box(mx,top+.035,mz,L+.6,.14,1.04,cut,2,ang)
   // Coping and a recessed stone surround around each rain outlet.
   for(let j=1;j<L-1;j+=3.8){
    const X=x+(u-x)*j/L,Z=z+(v-z)*j/L
    box(X,top-.49,Z,.25,.17,1.08,iron,0,ang)
   }
  }
 }
 const fort=[[87,-28],[87,-23],[89,-21.5],[87.6,-14],[91,-13],[92,-8.6],[100,-10],[101,-18],[104,-21],[102,-29],[97,-31],[93,-30]]
 wall([[86,-27],[85,-19],[86,-14],[91,-8],[96,-5.7],[102,-8],[105,-17],[106,-27],[100,-33],[90,-32]],8.1,12.64,0x928165)
 wall(fort,11.1,16.75,0x978064,true)
 box(95,15.92,-17.4,10.7,.6,7.3,0x978775,10)
 box(96,15.91,-12.3,6.6,.6,5.25,0x978775,10,-.17)
 box(95.6,14.4,-25,9.7,.3,7.7,0xa69172,10)
 box(89.45,14.4,-25.3,4.2,3.8,5.2,cut,2)
 box(101,14.3,-24.4,3.4,3.9,6.4,cut,2)
 for(let j=0;j<3;j++){
  const z=-19.75+j*2.35
  const x=89-.187*(z+21.5)-.62
  box(x,14.45,z,.17,1.51,.85,cap,2,.185)
  box(x-.094,14.45,z,.12,1.21,.57,0x232226,0,.185)
  box(x-.16,13.8,z,.29,.12,.87,cut,2,.185)
 }
 // A handful of visitors along the lookout give the waves a human scale.
 for(const [x,z,coat,h] of [[89.1,-15.8,0x233640,1.74],[89.2,-16.6,0x6a3b2b,1.63],
   [89.6,-19.2,0x212933,1.82],[97.4,-10.9,0x373835,1.78],[98.2,-11,0x232736,1.66]]){
  const y=16.22
  for(const s of [-1,1]){
   tube(x,y,z+s*.102,.083,.1,h*.5,5,0x1e2732)
   tube(x-.03,y+h*.56,z+s*.21,.061,.071,h*.22,5,coat)
  }
  tube(x,y+h*.44,z,.21,.23,h*.35,7,coat)
  tube(x,y+h*.79,z,.23,.09,h*.068,7,coat)
  tube(x-.041,y+h*.837,z,.105,.127,h*.111,7,0xa77b5d)
  dome(x-.038,y+h*.932,z,.142,h*.073,7,0x302822)
 }
 // Red gallery and glazed lantern on a circular plinth.
 const x=94.4,z=-11.2,y=16.22
 tube(x,y,z,1.72,1.68,.78,24,cut,2)
 tube(x,y+.78,z,1.83,1.83,.17,24,red)
 tube(x,y+.95,z,1.02,.97,1.51,24,red)
 tube(x,y+2.46,z,1.05,1.05,.1,24,iron)
 tube(x,y+2.56,z,.91,.91,.94,20,0x8ac0d0,4)
 tube(x,y+3.5,z,1.17,1.17,.105,24,red)
 dome(x,y+3.6,z,1.12,.83,24,red)
 tube(x,y+4.4,z,.15,.13,.24,10,red)
 dome(x,y+4.63,z,.155,.16,10,red)
 tube(x,y+4.79,z,.027,.014,.77,6,iron)
 for(let j=0;j<12;j++){
  const a=j*Math.PI/6
  box(x+.93*Math.cos(a),y+3.04,z+.93*Math.sin(a),.068,1,.068,red)
  box(x+1.68*Math.cos(a),y+1.44,z+1.68*Math.sin(a),.046,1.06,.046,red)
 }
 for(const h of [1.32,1.91])tube(x,y+h,z,1.7,1.7,.057,24,red,0,false)
 // Rails follow the grade of the access road as it rises inland.
 for(const side of [-1,1]){
  const verge=z=>[96+side*2.24+1.6*Math.sin(z*.11),z]
  for(let j=0;j<29;j++){
   const [a,b]=verge(-32-j*2.6),[u,v]=verge(b-2.6)
   const Y=ridge(a,b),V=ridge(u,v)
   box(a,Y+.11,b,.11,2.03,.11,0x75614a,5)
   if(j===28)continue
   for(const h of [.48,.93])quad([a,Y+h,b],[u,V+h,v],[u,V+h+.07,v],[a,Y+h+.07,b],0x8a7455,5)
  }
 }
 // Angular rock falls beneath the exposed beds, with open sand between.
 for(const [a,b,r] of [[64,-43,1.4],[72,-33,1.8],[79,-19,1.35],[84,-6,1.96],[89,1,1.5],[101,1,2.4],[102,7,1.48],[90,13,.83]]){
  for(let i=0;i<5;i++){
   const X=a+4*(rnd()-.5),Z=b+5*(rnd()-.5)
   stones.add(X,Math.max(-.55,height(X,Z))-.24,Z,r*(i?.23+.36*rnd():1),true,true)
  }
 }
 for(let z=-96;z<=-42;z+=2){
  let x=40
  while(x<97&&!main.userData.inside(x,z))x+=.5
  if(x<97)walls.push([(x+107)/2,z,(107-x)/2+1.45,1.1])
 }
 // Praia do Norte: dunes and pines behind the sand, boats, drying racks, tents.
 const pines=[]
 for(let i=0;i<330&&pines.length<119;i++){
  const x=-104+rnd()*146,z=-87-rnd()*24+3*Math.sin(.17*x)
  if(Math.abs(x+4*Math.sin(z*.18))<3||pines.some(([u,v])=>(x-u)**2+(z-v)**2<12))continue
  const h=6+8*rnd()+1.9*Math.sin(x*.15)+.09*(-z-90)
  pines.push([x,z,h]);walls.push([x,z,.4,.4])
 }
 const forest=pineForest(root,pines,height)
 const palette=[[0x1d5fa8,0xf2c230,0xc4271c],[0x2e7d4f,0xf7f3e8,0x1d5fa8],[0xc4271c,0xf2c230,0x1d5fa8],[0xf2c230,0x1d5fa8,0x2e7d4f]]
 const boats=[[-72,-60,.3],[-63,-63,-.2],[-54,-59.5,.15],[-84,-63,.5]]
 boats.forEach(([bx,bz,ang],i)=>{
  const [top1,band,base]=palette[i%4],R=turn(bx,bz,ang),y0=height(bx,bz)
  const N=14,len=7.6,beam=1.15
  const at=(t,side,part)=>{
   const half=beam*Math.pow(Math.max(0,1-t*t),.6),sheer=1.05+1.5*Math.pow(Math.abs(t),6)
   const p=part===0?[side*half,sheer]:part===1?[side*half*.86,.45]:[0,.05+.25*Math.pow(Math.abs(t),4)]
   return R([bx+t*len/2,y0+p[1],bz+p[0]])
  }
  for(let j=0;j<N;j++){
   const t0=-1+2*j/N,t1=-1+2*(j+1)/N
   for(const side of [-1,1]){
    const a=at(t0,side,0),b=at(t1,side,0),c=at(t1,side,1),d=at(t0,side,1),e=at(t1,side,2),f=at(t0,side,2)
    quad(a,b,c,d,top1,0);quad(d,c,e,f,base,0,.8)
    const m=(p,q,s)=>p.map((v,i2)=>v+(q[i2]-v)*s)
    quad(m(a,d,.2),m(b,c,.2),m(b,c,.34),m(a,d,.34),band,0)
   }
   quad(at(t0,-1,0),at(t1,-1,0),at(t1,1,0),at(t0,1,0),0x8a6a46,5,.85)
  }
  for(const s of [-1,1]){const eye=at(.82,s,0);box(eye[0],eye[1]-.25,eye[2],.22,.22,.05,0xffffff,0,ang)}
  walls.push([bx,bz,4,1.5])
 })
 for(let r=0;r<3;r++){
  const x=11+r*4.6,z=-80,y=height(x,z)
  for(const s of [-1,1])box(x+s*2,y+.75,z,.1,1.5,.1,0x7a5a3a,5)
  for(const h of [1,1.45])box(x,y+h,z,4.1,.05,.05,0x6a4a2a,5)
  quad([x-2,y+1.45,z],[x+2,y+1.45,z],[x+2,y+.55,z+.4],[x-2,y+.55,z+.4],0x3b4447,0,.8)
  for(let f=0;f<14;f++)box(x-1.8+f*.27,y+1.18,z+.18,.07,.32,.05,0xc9d3d6,4)
  walls.push([x,z,2.2,.5])
 }
 const stripe=[0xd8452f,0x1f6fb8,0x2e8b57,0xe5a92d]
 for(let i=0;i<9;i++){
  const x=-98+i*4.2,z=-72,y=height(x,z)
  box(x,y+.9,z,2.4,1.8,2.4,stripe[i%4],9)
  hip(x,y+1.8,z,2.6,2.6,.9,stripe[i%4],9)
 }
 walls.push([-81,-72,19,1.5])
 const m=k.mesh(176);root.add(m)
 return {meshes:[m,main,spur].map(g=>g.userData.shadow),solid:insideAny([main,spur]),
  triangles:scrub+[m,main,spur].reduce((n,g)=>n+(g.userData.triangles?.[0]??g.userData.triangles),0),
  shadows:forest.shadows,wash:washMap(main.userData.shoreline.concat(spur.userData.shoreline)),
  update(camera,frustum){
   m.userData.update(camera)
   main.userData.update(camera,frustum);spur.userData.update(camera,frustum)
   forest.update(camera,frustum)
  }}
}
