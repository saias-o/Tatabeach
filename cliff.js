import * as T from 'three'
import {rockTextures} from './stones.js'
import {terrainDetail} from './detail.js'
import {surfaces} from './pbr.js'
import {uniforms} from './ocean.js'

// Reproducible terrain noise in world space.
const hash=(x,y,z,s)=>{
 let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1274126177)+Math.imul(s,1442695041)|0
 h=Math.imul(h^h>>>13,1274126177)
 return ((h^h>>>16)>>>0)/4294967296
}
function noise(x,y,z,s){
 const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=x-X,v=y-Y,w=z-Z
 const a=u*u*(3-2*u),b=v*v*(3-2*v),c=w*w*(3-2*w)
 const l=(p,q,t)=>p+(q-p)*t
 return l(l(l(hash(X,Y,Z,s),hash(X+1,Y,Z,s),a),l(hash(X,Y+1,Z,s),hash(X+1,Y+1,Z,s),a),b),
          l(l(hash(X,Y,Z+1,s),hash(X+1,Y,Z+1,s),a),l(hash(X,Y+1,Z+1,s),hash(X+1,Y+1,Z+1,s),a),b),c)
}
export function fbm(x,y,z,s,octaves=4){
 let sum=0,norm=0,amp=.5,f=1
 for(let i=0;i<octaves;i++){sum+=amp*noise(x*f,y*f,z*f,s+i*17);norm+=amp;f*=2.07;amp*=.5}
 return sum/norm
}
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}

const insideOf=outline=>(x,z)=>{
 let c=false
 for(let i=0,j=outline.length-1;i<outline.length;j=i++){
  const [xi,zi]=outline[i],[xj,zj]=outline[j]
  if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c
 }
 return c
}
// The Praia do Norte face is a continuous strip, from the submerged shelf
// over the undercut beds to the inland ridge. Each station sets x,z,rim height.
const shore=[
 [137,-208,-3],[148,-153,12],[137,-104,19],[122,-62,14],[118,-40,10],
 [114,-32,7],[114,-25,9],[109,-20,10],[110,-14,8],[107,-7,7],
 [104,-6,9],[102,-2,8],[96,.4,8.7],[93,-1.7,10],[89,-2,9.3],
 [86,-5,9.6],[85,-10,10.6],[82,-12,9.6],[81,-16,10.4],[83,-21,8.9],
 [81,-25,9.8],[76,-29,9.2],[75,-31,10],[71,-33,9.4],[70,-36,8.1],
 [72,-40,7.2],[68,-44,7.8],[63,-45,6.6],[61,-49,7.5],[59,-52,7],
 [60,-56,6],[56,-60,5],[56,-67,4.7],[51,-74,3.8],[49,-93,4.5],
 [35,-112,4],[12,-152,1],[-28,-208,-3]
]
const mix=(a,b,t)=>a+(b-a)*t
export function ridge(x,z){
 const t=Math.max(0,-z-29)
 return 12.35+.117*t+2.7*smooth(38,88,t)+.8*Math.sin(.084*t)
  +smooth(35,90,t)*3.2*(fbm(.03*x,0,.03*z,17,3)-.5)-39*smooth(122,177,t)
}
export function sitio(){
 const n=420,m=60
 const g=new T.PlaneGeometry(1,1,n,m),p=g.attributes.position
 const field=[],path=[0],shoreline=[]
 // Spend the bulk of the tessellation budget on the exposed seaward end.
 for(let i=1;i<shore.length;i++){
  const [x,z]=shore[i],[u,v]=shore[i-1]
  path.push(path[i-1]+Math.hypot(x-u,z-v)*(z< -96?.24:z< -55?.64:1))
 }
 function sample(i){
  const u=Math.min(1,Math.max(0,i/n))*path.at(-1)
  let a=0
  while(a<path.length-2&&path[a+1]<u)a++
  return shore[a].map((x,j)=>mix(x,shore[a+1][j],(u-path[a])/(path[a+1]-path[a])))
 }
 for(let i=0;i<=n;i++){
  const [x,z,H]=sample(i),a=sample(i-3),b=sample(i+3)
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
  const nx=Math.sin(angle),nz=-Math.cos(angle)
  const L=Math.hypot(x-96,Math.max(0,z+19))
  const inland=smooth(51,94,-z)
  const cracks=fbm(x*.13,0,z*.13,82)-.5
  const joint=(1-smooth(.02,.23,Math.abs(Math.sin(.48*x-.61*z+cracks))))*(.48+cracks)
  const cave=3.4*Math.exp(-(((z+46)/3.7)**2))+.95*Math.exp(-(((z+13)/2.6)**2))
  const rim=H+cracks*(1.9-1.42*inland)
  let rx,rz
  for(let j=0;j<=m;j++){
   const k=i+j*(n+1)
   let X,Y,Z,soil,occlusion
   if(j<=36){
    const t=j/36
    Y=mix(-4,rim,t)
    const bed=Y*.73-.083*z+.026*x+.4*cracks+.18*Math.sin(.32*z)
    const part=bed-Math.floor(bed)
    const ledge=smooth(.03,.24,part)*(1-smooth(.77,1,part))
    const fold=fbm(x*.21,Y*.33,z*.21,43,3)-.5
    const cut=cave*(1-smooth(1.3,4.5,Y))
    const d=2.6*cracks+1.31*fold-2.1*joint-cut+
     .58*ledge*(.54+.53*Math.sin(Math.floor(bed)*2.1)+.67*cracks)+1.9*(1-smooth(-1,1.3,Y))-1.55*smooth(.85,1,t)
    X=x+nx*d;Z=z+nz*d*(1-smooth(.71,1,t)*smooth(24,46,-z))
    soil=.21*smooth(.92,1,t)
    occlusion=(.81+.18*ledge+.26*fold)*(1-.58*joint)*(1-.74*smooth(.3,3,cut))
    if(j===11)shoreline.push([X,Z])
    if(j===36){rx=X;rz=Z}
   }else{
    const t=(j-36)/24
    X=mix(rx,96,t);Z=mix(rz,Math.min(z,-19),t)
    const u=smooth(0,mix(Math.min(.93,Math.max(8,Math.min(34,-z*.41))/L),1,inland),t)
    const rough=(fbm(X*.107,0,Z*.107,82,4)-.5)*2.38
    Y=mix(rim,ridge(X,Z),u)+rough*Math.sin(Math.PI*t)*(.39+.61*inland)
    Y-=inland*4.6*smooth(.06,.48,t)*(1-smooth(.5,.91,t))
    // Smooth out the narrow folds between the rock rim and the back dunes.
    const slope=smooth(0,1,(X-44)/52)
    if(X<96)Y=mix(Y,mix(4.4,ridge(X,Z),slope)+rough*.53,
     inland*smooth(0,.27,t)*(1-smooth(.83,1,t)))
    soil=smooth(.01,.22,t)*.79+.21
    occlusion=.81+.19*u
   }
   field[k*2]=soil;field[k*2+1]=occlusion
   p.setXYZ(k,X,Y,Z)
  }
 }
 g.setAttribute('geology',new T.Float32BufferAttribute(field,2));g.computeVertexNormals()
 // Blend small triangles on the distant dune to the grade of the ridge.
 const normal=g.attributes.normal,v=new T.Vector3(),grade=new T.Vector3()
 for(let i=0;i<p.count;i++){
  const t=smooth(62,107,-p.getZ(i))*smooth(.32,.93,field[2*i])
  if(t===0)continue
  grade.set(p.getX(i)<96?-.43:.37,1,.12).normalize()
  v.fromBufferAttribute(normal,i).lerp(grade,t).normalize()
  normal.setXYZ(i,v.x,v.y,v.z)
 }
 const mesh=new T.Mesh(g,limestone()),update=terrainDetail(g,[32,114,340])
 mesh.userData={update,inside:insideOf(shoreline),shoreline,shadow:mesh,triangles:g.index.count/3}
 return mesh
}
// Detached, wave-cut reef off the lighthouse. The two lobes lean seawards.
export function reef(){
 const n=90,m=30,g=new T.PlaneGeometry(1,1,n,m),p=g.attributes.position
 const field=[],outline=[]
 for(let i=0;i<=n;i++){
  const a=-i/n*2*Math.PI,x=Math.sin(a),z=Math.cos(a)
  const r=1+.09*Math.sin(5*a)+.06*Math.sin(9*a)
  for(let j=0;j<=m;j++){
   const k=i+j*(n+1),t=j/m
   const y=-3+7.3*Math.min(t/.82,1)
   const f=fbm(x*2,y*.39,z*3,88)-.5
   const w=(r+.16*f+.068*Math.sin(3*y)+.18*(1-smooth(-2,1,y)))*(1-smooth(.62,1,t))
   const X=95+x*w*5.25+z*w*.9,Z=11.8+z*w*6.4
   const Y=y+(1.14*f+.8*Math.sin(.82*Z)+.26*(11.8-Z)+.25*(X-95))*smooth(0,4,y)*(1-smooth(.83,1,t))
   p.setXYZ(k,X,Y,Z)
   field[k*2]=0;field[k*2+1]=.78+f*.42
   if(j===10)outline.push([X,Z])
  }
 }
 g.setAttribute('geology',new T.Float32BufferAttribute(field,2));g.computeVertexNormals()
 const mesh=new T.Mesh(g,limestone()),update=terrainDetail(g,[32,114,340])
 mesh.userData={update,inside:insideOf(outline),shoreline:outline,shadow:mesh,triangles:g.index.count/3}
 return mesh
}
// A 32 KiB distance mask evaluated once at beach creation. Both the foam and
// the collision check use the same low-water contour, independent of LOD.
export function washMap(rocks){
 const data=new Uint8Array(128*256)
 for(const rock of rocks)for(const [x,z] of rock.userData.shoreline){
  const u=(x-56)*2,v=(z+56)*2
  for(let j=Math.max(0,Math.floor(v)-16);j<=Math.min(255,v+16);j++)
   for(let i=Math.max(0,Math.floor(u)-16);i<=Math.min(127,u+16);i++){
    const weight=255-16*Math.hypot(i+.5-u,j+.5-v)
    data[i+j*128]=Math.max(data[i+j*128],weight)
   }
 }
 const tex=new T.DataTexture(data,128,256,T.RedFormat)
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}
// CC0 Cliff Side scan. Project onto the three world axes so that steep
// bedding, overhangs and the upper shelf keep their texel density.
let bedrock
function limestone(){
 if(bedrock)return bedrock
 const mat=new T.MeshStandardMaterial({roughness:.92})
 const maps=surfaces(7,8)
 mat.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,{grain:uniforms.tex,...maps})
  const vary='varying vec3 site,slope;varying vec2 layers;\n'
  sh.vertexShader=vary+'attribute vec2 geology;uniform sampler2D cliff2;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   site=position;slope=normal;layers=geology;
   vec3 axis=pow(abs(normal),vec3(4.));
   axis/=max(.001,axis.x+axis.y+axis.z);
   vec3 p=position*vec3(.068,.086,.068);
   float disp=textureLod(cliff2,p.zy,0.).b*axis.x+textureLod(cliff2,p.xz,0.).b*axis.y+textureLod(cliff2,p.xy,0.).b*axis.z;
   transformed+=normal*(disp-.5)*1.45*(1.-layers.x);
  `)
  sh.fragmentShader=vary+`uniform sampler2D grain,cliff0,cliff1,cliff2,chips0,chips1,chips2;
   vec3 sampledN;float damp,cover,roughRock;
   void sampleCliff(vec2 uv,vec3 t,vec3 b,float weight,inout vec3 albedo,inout vec3 micro,inout vec3 arm){
    vec3 n=texture2D(cliff1,uv,-.65).rgb*2.-1.;
    vec3 prop=texture2D(cliff2,uv).rgb;
    vec3 c=texture2D(cliff0,uv,-.65).rgb;
    micro+=weight*(t*n.x+b*n.y);
    arm+=weight*prop;
    albedo+=weight*c;
   }
  `+sh.fragmentShader.replace('#include <map_fragment>',`
   vec3 N=normalize(slope),w=pow(abs(N),vec3(5.));w/=max(.001,w.x+w.y+w.z);
   vec2 wall=vec2(site.x*.7+site.z,site.y);
   vec4 stains=texture2D(grain,wall*.009);
   vec4 grit=texture2D(grain,wall*vec2(.041,.15));
   vec4 heath=texture2D(grain,site.xz*.014);
   float bed=site.y*.73-.083*site.z+.026*site.x+.18*sin(site.z*.32)+.33*(stains.g-.5);
   vec3 q=site*vec3(.068,.086,.068);
   q.y+=.004*site.x-.009*site.z+.024*(stains.g-.5);
   vec3 X=vec3(1.,0.,0.),Y=X.zxy,Z=X.yzx;
   vec3 alb=vec3(0.),arm=vec3(0.),micro=vec3(0.);
   sampleCliff(q.zy,Z,Y,w.x,alb,micro,arm);
   sampleCliff(q.xz,X,Z,w.y,alb,micro,arm);
   sampleCliff(q.xy,X,Y,w.z,alb,micro,arm);
   // Use a second scan at an oblique angle. Iron staining follows the
   // large cracks, while salt bleaches the protruding upper edges.
   vec2 worn=vec2(.71*site.x+site.z,.83*site.y-.12*site.z+.08*site.x)*.158;
   worn+=.033*(stains.ga-.5);
   vec3 iron=texture2D(chips0,worn,-.65).rgb;
   vec3 crag=texture2D(chips2,worn,-.65).rgb;
   vec3 chipN=texture2D(chips1,worn,-.65).rgb*2.-1.;
   vec2 fine=(abs(N.y)>.71?q.xz:abs(N.x)>abs(N.z)?q.zy:q.xy)*3.91+.32;
   vec3 fineColor=texture2D(cliff0,fine).rgb;
   vec3 veins=texture2D(cliff1,fine).rgb*2.-1.;
   vec3 fineN=abs(N.y)>.71?veins.xzy:abs(N.x)>abs(N.z)?veins.zyx:veins;
   micro+=.47*fineN+.82*vec3(.71*chipN.x,chipN.y,chipN.x);
   sampledN=micro-N*dot(micro,N);
   float salt=smoothstep(.22,.82,.59*stains.g+.35*grit.g+.14*sin(floor(bed)*3.76)+.48*(arm.b-.5));
   float toe=site.y+.9*grit.g+stains.g-.8;
   damp=1.-smoothstep(.65,3.8,toe);
   vec3 tinted=mix(alb,vec3(dot(alb,vec3(.33))),.67)*vec3(1.05,1.015,.99);
   float oxide=smoothstep(.21,.56,iron.g+.24*(grit.a-.5));
   tinted=mix(tinted,mix(iron,vec3(dot(iron,vec3(.33))),.56),.35);
   vec3 chalk=pow(max(tinted,vec3(.01)),vec3(2.2));
   chalk*=(.86+.76*oxide)*(.42+.58*crag.r)*(.56+.87*crag.b);
   chalk+=vec3(.134,.107,.079)*smoothstep(.41,.69,iron.g+.29*(arm.b-.5))*smoothstep(.32,.68,grit.g);
   chalk*=mix(vec3(.83,.65,.52),vec3(1.74,1.63,1.42),salt);
   chalk*=mix(.54,1.72,dot(fineColor,vec3(.33)))*(.23+.82*arm.r)*(.53+.94*arm.b);
   chalk*=mix(vec3(1.),vec3(.19,.21,.23),damp);
   vec4 brush=texture2D(grain,site.xz*.052);
   float growth=heath.g+.42*(heath.a-.5)+.37*(brush.g-.5)+.24*(brush.a-.5);
   cover=smoothstep(.24,.68,layers.x+.86*(growth-.5))*smoothstep(.21,.56,N.y);
   vec3 turf=mix(vec3(.022,.035,.01),vec3(.17,.18,.039),smoothstep(.24,.63,growth));
   turf=mix(turf,vec3(.36,.245,.097),smoothstep(.57,.84,growth));
   turf*=.31+.46*texture2D(grain,site.xz*.09).a+.52*brush.a+.34*(fineColor.g-.55);
   sampledN=mix(sampledN,veins.xzy*.74,cover);
   float track=abs(site.x-96.-1.6*sin(site.z*.11));
   turf=mix(turf,vec3(.39,.29,.198),.74*(1.-smoothstep(1.25,2.1,track+.45*heath.a))*step(site.z,-30.));
   diffuseColor.rgb=mix(chalk,turf,cover)*layers.y;
   roughRock=mix(clamp(arm.g,.58,.96),.39,damp);
  `).replace('#include <normal_fragment_maps>',`
   normal=normalize(normal+mat3(viewMatrix)*sampledN*(1.45-.94*cover));
  `).replace('#include <roughnessmap_fragment>','float roughnessFactor=roughRock;')
    .replace('#include <opaque_fragment>',`
   outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.28,.6,.12)))*vec3(1.26,.98,.79),.49);
   #include <opaque_fragment>
  `).replace('#include <colorspace_fragment>',`#include <colorspace_fragment>
   gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.64,.69,.74),(.55+.01*cover)*smoothstep(59.,220.,length(vViewPosition)));`)
 }
 return bedrock=mat
}
// A single sloping surface from the dune saddle down to the intertidal
// shelves. Intersecting ridges expose long, tilted seams of granite.
export function granitePoint(){
 const g=new T.PlaneGeometry(90,90,150,150)
 g.rotateX(-Math.PI/2);g.translate(-89,0,-55)
 const top=(x,z)=>{
  const u=x+87,v=z+54
  const shoulder=fbm(x*.053,0,z*.055,31,3)-.5
  const r=Math.hypot((u+.32*v)/36,v/31)+shoulder*.18
  const joint=(u*.52+v*.28)+1.55*shoulder
  const ridge=Math.abs(Math.sin(joint))
  const gullies=1-smooth(.02,.48,ridge)
  const flank=smooth(.41,.78,r)
  const y=8.3+1.32*Math.sin(.11*u-.07*v)+2.6*shoulder
   -smooth(.38,1.12,r)*9.4-smooth(.95,1.18,r)*3
   +flank*(1.62*ridge-1.9*gullies+1.5*(fbm(.19*x,0,.19*z,744,3)-.5))
  return Math.min(y,8.5-12*smooth(38,45,Math.max(Math.abs(x+89),Math.abs(z+55))))
 }
 const p=g.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,top(p.getX(i),p.getZ(i)))
 g.computeVertexNormals()
 const mesh=new T.Mesh(g,rockMaterial('granite')),update=terrainDetail(g)
 mesh.userData={inside:(x,z)=>x>-134&&x<-44&&z>-100&&z<-10&&top(x,z)>.12,
  top,update,triangles:g.index.count/3}
 return mesh
}
const materials={}
function rockMaterial(kind){
 if(materials[kind])return materials[kind]
 const granite=kind==='granite'
 const m=new T.MeshStandardMaterial({roughness:.92,metalness:0,color:0xffffff})
 m.customProgramCacheKey=()=>kind
 m.onBeforeCompile=sh=>{
  sh.uniforms.noiseMap=uniforms.tex
  if(granite)sh.uniforms.stoneMap={value:rockTextures(1).map}
  sh.vertexShader='varying vec3 vW,vN;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vW=(modelMatrix*vec4(transformed,1.)).xyz;vN=normalize(mat3(modelMatrix)*objectNormal);')
  sh.fragmentShader=`uniform sampler2D noiseMap,stoneMap;varying vec3 vW,vN;
   vec3 tw;float flatTop,wet;
   // Height of the rock surface: broad lumps, fine grain, recessed cracks.
   float relief(vec2 p){
    vec4 a=texture2D(noiseMap,p*.045),b=texture2D(noiseMap,p*.19+.37);
    float crack=1.-smoothstep(.0,.16,texture2D(noiseMap,p*.075+.11).b);
    return .62*a.g+.3*b.a+.12*b.g-.17*crack;
   }
   vec3 plane(vec2 p,out float h){
    h=relief(p);
    float e=.06;
    return vec3(h-relief(p+vec2(e,0.)),h-relief(p+vec2(0.,e)),.0)/e;
   }
  `+sh.fragmentShader
  .replace('#include <map_fragment>',`
   vec3 wn=normalize(vN);
   tw=pow(abs(wn),vec3(4.));tw/=tw.x+tw.y+tw.z;
   ${granite?'vec2 sc=vec2(1.);':'vec2 sc=vec2(1.,1.9);'}
   // Skip the projections a face barely uses: most walls need one or two.
   float hx=0.,hy=0.,hz=0.;vec3 gx=vec3(0.),gy=vec3(0.),gz=vec3(0.);
   if(tw.x>.02)gx=plane(vW.zy*sc,hx);
   if(tw.y>.02)gy=plane(vW.xz,hy);
   if(tw.z>.02)gz=plane(vW.xy*sc,hz);
   float h=hx*tw.x+hy*tw.y+hz*tw.z;
   vec4 big=texture2D(noiseMap,vW.xz*.006+vW.y*.004);
   ${granite
    ?`vec3 scan=texture2D(stoneMap,vW.zy*.21).rgb*tw.x+texture2D(stoneMap,vW.xz*.21).rgb*tw.y+texture2D(stoneMap,vW.xy*.21).rgb*tw.z;
      vec3 rock=mix(scan,vec3(dot(scan,vec3(.333))),.57)*vec3(.75,.85,.98)*(.5+.73*h);
      rock*=.62+.44*smoothstep(.02,.38,texture2D(noiseMap,vW.xz*.009+vW.y*.004).b);`
    :'vec3 rock=mix(vec3(.1,.068,.045),vec3(.38,.27,.17),smoothstep(.05,.85,h+.3*big.g));rock*=.82+.3*smoothstep(-.4,.6,sin(vW.y*1.15+big.g*5.+h*2.));'}
   // Lichen and salt stains, a darker wet foot, short turf where it is flat.
   rock=mix(rock,${granite?'vec3(.3,.29,.19)':'vec3(.26,.24,.15)'},.35*smoothstep(.62,.8,big.a+.3*h)*smoothstep(3.,8.,vW.y));
   rock=mix(rock,rock*vec3(.7,.72,.78),.4*(1.-smoothstep(.2,.5,h)));
   ${granite?'rock=mix(rock,vec3(.34,.15,.025),.55*smoothstep(.68,.86,texture2D(noiseMap,vW.xz*.13+vW.y*.21).a)*smoothstep(2.5,6.,vW.y));':''}
   flatTop=smoothstep(.62,.85,wn.y+.25*(big.g-.5));
   ${granite?'flatTop*=smoothstep(3.,7.,vW.y+1.8*(big.g-.5));':''}
   vec3 grass=mix(${granite?'vec3(.07,.09,.03),vec3(.2,.17,.07)':'vec3(.09,.11,.035),vec3(.24,.21,.09)'},big.r)*(.75+.5*h);
   ${granite?'vec4 heath=texture2D(noiseMap,vW.xz*.038);grass=mix(vec3(.055,.078,.024),vec3(.29,.25,.093),heath.g)*(.58+.84*h);grass=mix(grass,vec3(.46,.29,.031),smoothstep(.59,.82,heath.a+.37*heath.g));grass=mix(grass,vec3(.23,.067,.11),.78*smoothstep(.61,.79,texture2D(noiseMap,vW.xz*.06+.5).g));':''}
   wet=1.-smoothstep(.2,2.6,vW.y+.6*(big.g-.5));
   rock*=mix(1.,.45,wet);
   diffuseColor.rgb*=mix(rock,grass,flatTop);
  `)
  .replace('#include <normal_fragment_maps>',`
   float bumpS=${granite?'.55':'.8'};
   vec3 tx=normalize(vec3(gx.xy*bumpS,1.)),ty=normalize(vec3(gy.xy*bumpS,1.)),tz=normalize(vec3(gz.xy*bumpS,1.));
   vec3 nW=normalize(vec3(tx.xy+wn.zy,abs(tx.z)*wn.x).zyx*tw.x+vec3(ty.xy+wn.xz,abs(ty.z)*wn.y).xzy*tw.y+vec3(tz.xy+wn.xy,abs(tz.z)*wn.z)*tw.z);
   nW=normalize(mix(nW,wn,.5*flatTop));
   normal=normalize((viewMatrix*vec4(nW,0.)).xyz);
  `)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.9,.97,flatTop),.4,wet);')
  .replace('#include <colorspace_fragment>',`#include <colorspace_fragment>
   gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.59,.53,.58),.8*smoothstep(38.,171.,length(vViewPosition)));`)
 }
 return materials[kind]=m
}
