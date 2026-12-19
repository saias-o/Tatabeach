import * as T from 'three'
import {kit} from './landmarks.js'
import {fbm,washMap} from './cliff.js'
import {terrainDetail} from './detail.js'
import {surfaces} from './pbr.js'
import {lettering,shrubs} from './pipeline.js'
import {uniforms} from './ocean.js'
import {urdaibai} from './urdaibai.js'
import {atalaya,atalayaMaterial} from './atalaya.js'
import {smooth,mix} from './session.js'

const {abs,cos,sin,PI}=Math
const plaster=0xfff5dc,stone=0xc6ac8b,trim=0xefd8ae,slate=0x374957
const ink=0x192b35,iron=0x304341,red=0xb03828,green=0x086754,clay=0xc85b35
const roofs=[0xba4d32,0xd97542,0xba5733,0xdc693f,0x96432f]
const colours=[green,0x89332c,0x2d5871,0x58443a,0x295a4c,0xa33626]

// Western shore of the estuary. The promontory reaches out past the harbour
// and turns back towards Bermeo. Use the same contour for rocks and paddling.
const shoreX=z=>106-20*smooth(-12,12,z)-48*smooth(0,68,z)+3.6*sin(.164*z)+1.2*sin(.45*z)+71*smooth(82,115,z)
const headTop=(x,z)=>8.4+2.6*sin(.039*z)+.27*sin(.33*z+.21*x)+
  12*smooth(70,126,x)*smooth(9,43,z)+1.8*smooth(81,115,z)

function estuary(root,k){
 const patches=[urdaibai(root,k)]
 const material=new T.ShaderMaterial({uniforms:{...uniforms,...surfaces(7)},side:T.DoubleSide,
  vertexShader:`
   varying vec3 p,n;
   attribute float rockFace;
   varying float outcrop;
   void main(){
    p=position;n=normal;outcrop=rockFace;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   varying vec3 p,n;
   uniform vec3 sun;
   varying float outcrop;
   uniform sampler2D tex,cliff0,cliff1,cliff2;
   void main(){
    vec3 N=normalize(n);
    vec2 uv=vec2(p.x-.27*p.z,p.z-.77*p.y);
    vec4 a=texture2D(tex,uv*.0046),b=texture2D(tex,uv*.035+.024*a.ag);
    vec4 c=texture2D(tex,uv*.141),d=texture2D(tex,uv*.35);
    float slope=1.-abs(N.y);
    float light=max(0.,dot(normalize(N+.27*(b.gag-.5)+.2*(c.gga-.5)),sun));
    float meadow=smoothstep(.59,.71,a.g+.18*b.a-.19*slope);
    vec3 land=mix(vec3(.041,.123,.095),vec3(.246,.417,.17),smoothstep(.23,.76,a.a+.42*(b.g-.5)));
    land=mix(land,vec3(.54,.635,.248),meadow*.82);
    float leaf=.78*(b.a-.46)+.73*(c.g-.52)+.49*(d.a-.5);
    land*=.53+.89*light+leaf*(1.-.56*meadow);
    float cliff=max(outcrop,1.-smoothstep(1.4,4.,p.y+2.*a.a));
    if(cliff>.001){
     vec2 wall=vec2(p.z+.7*p.x,p.y+.09*p.x-.17*p.z)*vec2(.067,.093);
     wall+=.015*(b.ga-.5);
     vec3 stone=texture2D(cliff0,wall).rgb;
     vec3 relief=texture2D(cliff1,wall).xyz*2.-1.;
     vec3 shade=texture2D(cliff2,wall).rgb;
     float sunlit=max(.0,dot(sun,normalize(N+.74*relief.yxy)));
     vec3 rock=mix(stone,vec3(dot(stone,vec3(.33))),.52)*vec3(1.29,1.22,1.09);
     rock*=(.76+.89*sunlit+.39*(c.a-.5))*(.43+.58*shade.r+.34*shade.b);
     rock*=.52+.48*smoothstep(.09,3.8,p.y+.5*b.g);
     land=mix(land,rock,clamp(cliff+.61*(b.g-.5),0.,1.));
    }
    if(outcrop<-.5){
     vec3 sand=vec3(.94,.786,.533)*(.77+.21*c.g+.13*b.a);
     land=mix(land,sand,1.-smoothstep(2.1,3.8,p.y+.83*b.g));
    }
    float fog=smoothstep(67.,342.,distance(p,cameraPosition));
    vec3 air=mix(vec3(.794,.839,.824),vec3(.51,.694,.812),smoothstep(0.,75.,p.y));
    gl_FragColor=vec4(mix(land,air,.045+.71*fog),1.);
   }`})
 // Each patch shares the beach's tiled distance culling.
 function patch(cols,rows,sample,reflect=false){
  const g=new T.PlaneGeometry(1,1,cols,rows),p=g.attributes.position
  const mask=new Float32Array(p.count)
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const [x,y,z,face=0]=sample(i/cols,j/rows),k=j*(cols+1)+i
   p.setXYZ(k,x,y,z);mask[k]=face
  }
  g.setAttribute('rockFace',new T.BufferAttribute(mask,1))
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,material)
  if(reflect)mesh.layers.enable(1)
  root.add(mesh);patches.push(terrainDetail(g,[70,194,365]))
 }
 // The near bank rises steeply through tilted beds to a grassy shelf.
 patch(60,210,(u,v)=>{
  const z=-54+194*v,edge=shoreX(z),t=Math.min(1,u/.29)
  const y=mix(-4,headTop(edge,z),t)
  const rough=fbm(z*.29,y*.28,0,54,3)-.5
  const x=edge-2.6+6.8*t+3.6*rough+Math.max(0,u-.29)*165
  const high=headTop(x,z)+3.8*(fbm(.09*x,0,.09*z,34)-.5)*smooth(.34,.62,u)
  return [x,mix(y,high,smooth(.24,.38,u))-38*smooth(.91,1,v),z,1-smooth(.22,.31,u+.07*rough)]
 },true)
 // The pale sand spit at Laida is visible through the opening of the barrel.
 patch(60,90,(u,v)=>{
  const z=-113+174*v
  const x=-130-51*u-19*sin(.047*z)+2*sin(z*.23)
  const height=5.1*smooth(.0,.75,u)+.75*sin(z*.13+3*u)+.37*sin(.5*z)
  const edge=smooth(.0,.1,v)*(1-smooth(.83,1,v))
  return [x,-1.47+edge*(height+.94),z,-1]
 })
 // Cape Ogoño to the east and the much lower, elongated island of Izaro.
 for(const cape of [true,false])patch(180,60,(u,v)=>{
  const a=(1-u)*PI*2,t=Math.min(1,v/.58)
  const r=(1+.09*sin(3*a)+.055*cos(7*a)+.018*sin(19*a))*(1-smooth(.47,1,v))
  const x=(cape?-169:15)+(cape?53:34)*r*sin(a)
  const z=(cape?118:170)+(cape?75:10)*r*cos(a)+.21*(x-(cape?-169:15))
  const grain=fbm(.14*x,.14*z,v*4,7)-.5
  const h=cape?31+6*sin(x*.1)+7*cos(z*.06):8+2*sin(.17*x)
  return [x+4*grain,-4+t*(h+6*grain)+smooth(.58,1,v)*(cape?14:3),z+3*grain,1-smooth(.48,.64,v)]
 })
 return (camera,frustum)=>patches.forEach(update=>update(camera,frustum))
}

// Arched openings can be set on the seaward wall or around the corner.
function arch(k,x,y,z,width,height,colour,angle=0){
 const turn=k.turn(x,z,angle),r=width/2
 const at=(u,h)=>turn([x+u,y+h,z])
 k.quad(at(-r,0),at(r,0),at(r,height-r),at(-r,height-r),colour)
 const spring=at(0,height-r)
 for(let i=0;i<10;i++){
  const p=j=>at(r*cos(PI*j/10),height-r+r*sin(PI*j/10))
  k.quad(p(i),p(i+1),spring,spring,colour,0,1,true)
 }
}


function chapel(k){
 const x=50,z=75,y=headTop(x,z)-.66
 const {box,hip,frustum}=k
 box(x,y-.88,z,15.4,1.8,12.8,stone,2)
 box(x,y+2.8,z,11.4,5.6,8.5,stone,2)
 hip(x,y+5.6,z,12.4,9.5,2.42,clay)
 box(x,y+1.63,z,15.2,3.26,12.5,trim,2)
 frustum(x,y+3.26,z,16.32,13.6,11.5,8.5,1.2,clay,6)
 for(const s of [-1,1]){
  for(let i=-2;i<=2;i++)arch(k,x+2.93*i,y+.35,z+s*6.28,2.26,2.54,ink)
  for(let i=-1;i<=1;i++){
   arch(k,x+s*7.64,y+.35,z+i*3.48,2.72,2.53,ink,PI/2)
   box(x+s*7.68,y+1.35,z+i*3.48,.06,1.93,1.86,0x443d35)
  }
 }
 box(x-5.45,y+7.37,z,.84,3.69,3.53,stone,2)
 arch(k,x-5.89,y+6.97,z,1.18,1.9,ink,PI/2)
 k.tube(x-5.94,y+7.13,z,.44,.22,.93,9,0xc89042)
 hip(x-5.45,y+9.2,z,4.2,1.6,.96,clay,6,PI/2)
 box(x-5.45,y+10.66,z,.13,1.6,.13,iron);box(x-5.45,y+10.9,z,.14,.14,1.03,iron)
}

// Narrow houses step up the slope from the quay. Alternate glazed galleries,
// painted shutters and open balconies on the same three metre storey grid.
function house(k,rand,x,y,z,w,floors,a,near){
 const {box,quad,gable,hip}=k,R=k.turn(x,z,a)
 const d=7.6+rand()*2.2,h=3*floors
 const pick=list=>list[Math.floor(rand()*list.length)]
 const wall=pick([plaster,0xfffaeb,0xecc5a6,0xffefcb,0xe49e77,0xf6d68d,plaster])
 const paint=pick(colours),tile=pick(roofs),gallery=rand()<.38,balcony=rand()<.74
 const at=(u,v,t)=>R([x+u,y+v,z+d/2+t])
 const beam=(u,v,t,W,H,D,c,type=0)=>box(...at(u,v,t),W,H,D,c,type,a)
 const face=(u,v,t,W,H,c,type=0)=>quad(at(u-W/2,v-H/2,t),at(u+W/2,v-H/2,t),at(u+W/2,v+H/2,t),at(u-W/2,v+H/2,t),c,type,1,true)
 box(x,y+h/2-1.6,z,w,h+3.2,d,wall,1,a)
 beam(0,h-.19,.06,w+.21,.32,.28,paint)
 if(rand()<.46)hip(x,y+h,z,w+.96,d+1,2.1,tile,6,a)
 else gable(x,y+h,z,w,d,2.16,.52,tile,6,wall,1,a)
 beam(.31*w,h+1.62,-.54*d,.64,2.74,.81,wall,1)
 beam(.31*w,h+3.03,-.54*d,.79,.19,.91,tile)
 const cols=Math.max(2,Math.round(w/2.95)),bay=w/cols
 for(let floor=0;floor<floors;floor++){
  const b=floor*3,level=b+1.43,rail=balcony&&floor>0&&near
  for(let i=0;i<cols;i++){
   const u=bay*(i+.5)-w/2
   if(!floor){
    face(u,1.19,.04,bay*.71,2.38,i===0?paint:ink)
    if(near)face(u,1.36,.06,bay*.57,1.51,i===0?0x453636:0x577079,4)
   }else if(gallery&&near){
    beam(u,level,.31,bay-.02,2.58,.78,paint)
    for(let j=-1;j<=1;j++){
     face(u+j*bay*.29,level+.24,.73,bay*.25,1.67,0x597789,4)
     face(u+j*bay*.29,level+.6,.75,bay*.26,.08,plaster)
    }
    face(u,level-.94,.73,bay*.81,.38,wall)
   }else{
    face(u,level,.026,1.36,2.12,paint)
    face(u,level,.049,1.08,1.86,pick([0x3e5b6b,0x69818a,0x435462]),4)
    if(near){
     face(u,level,.067,.079,1.88,plaster)
     face(u,level+.43,.071,1.12,.08,plaster)
     for(const side of [-1,1])face(u+.94*side,level,.054,.4,2,paint)
     if(!rail)beam(u,b+.39,.13,1.59,.16,.32,trim)
    }
   }
  }
  if(rail||gallery&&floor>0&&near){
   beam(0,b+.21,.44,w-.18,.2,.96,plaster)
   beam(0,b+.078,.44,w-.19,.105,.95,paint)
   if(!gallery){
    for(const v of [.43,1.22])beam(0,b+v,.85,w-.27,.096,.088,paint)
    for(let j=0;j<=4*cols;j++)face((j/(4*cols)-.5)*(w-.32),b+.77,.85,.066,.89,iron)
    if(rand()<.65){
     beam(-.19*w,b+1.02,.92,1.65,.31,.3,clay)
     for(let j=-3;j<=3;j++)face(-.19*w+.21*j,b+1.23+rand()*.16,.98,.28,.21,j%2?green:0xe8352f)
    }
   }
  }
  // Side windows appear between the staggered roofs and along the alleys.
  for(const s of [-1,1])for(const t of [-d*.26,-d*.68]){
   const side=(v,l)=>at(s*(w/2+.033),level+v,t+l)
   quad(side(-.85,-.54),side(-.85,.54),side(.85,.54),side(.85,-.54),0x466370,4)
   if(near){
    beam(s*(w/2+.065),level,t,.07,1.72,.064,plaster)
    beam(s*(w/2+.065),level+.25,t,.07,.065,1.1,plaster)
    beam(s*(w/2+.09),level-.91,t,.215,.13,1.34,trim)
   }
  }
 }
 if(near&&rand()<.7){
  const L=.47*w
  quad(at(-L,2.69,.06),at(L,2.69,.06),at(L,2.23,1.25),at(-L,2.23,1.25),paint,9)
  face(0,2.11,1.26,L*2,.24,paint,9)
 }
}

function flag(root,k,x,y,z){
 k.tube(x,y,z,.075,.05,6.6,8,plaster)
 const cloth=new T.Mesh(new T.PlaneGeometry(1,1,25,5),new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{time:uniforms.time},
  vertexShader:`
   uniform float time;
   varying vec2 st;
   varying float shade;
   void main(){
    st=uv;
    float a=uv.x*9.-time*3.+uv.y;
    vec3 p=vec3(-3.2*uv.x,1.95*uv.y-.25*uv.x+.14*uv.x*sin(a),uv.x*(.52*sin(a)+.98));
    shade=.91+.16*cos(a);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   varying vec2 st;
   varying float shade;
   void main(){
    vec2 p=abs(st-.5);
    vec3 c=abs(p.x-p.y)<.087?vec3(.01,.52,.264):vec3(.9,.093,.088);
    if(p.x<.043||p.y<.069)c=vec3(1.);
    gl_FragColor=vec4(c*shade,1.);
   }`
 }))
 cloth.position.set(x,y+4.47,z);root.add(cloth)
}

// Fishing boats sit in the lee of the breakwater. A single batch of curved
// hulls and gunwales shares the gentle chop in the basin.
function boats(root,obstacles){
 const k=kit(()=>-3),{quad,box,tube}=k
 const paint=[red,green,0x1a75a0,0xe1aa3a]
 for(let i=0;i<12;i++){
  const x=44+(i%6)*6.5,z=-21.8+Math.floor(i/6)*10+1.76*sin(4*i)
  const a=-1.24+.56*sin(i*7.7),R=k.turn(x,z,a),len=2+.64*(i%3)/2
  const at=(u,h,t)=>R([x+u,h,z+t])
  const hull=(j,s,b,h)=>{
   const u=j/6
   return at(len*u*b,h+.28*u*u,.92*s*b*(1-u*u)*(.9-.09*u))
  }
  for(let j=-6;j<6;j++){
   const p=(s,b,h)=>hull(j,s,b,h),q=(s,b,h)=>hull(j+1,s,b,h)
   for(const s of [-1,1]){
    quad(p(s,.7,-.39),q(s,.7,-.39),q(s,1,.43),p(s,1,.43),paint[i%4])
    quad(p(s,1,.43),q(s,1,.43),q(s,1.04,.61),p(s,1.04,.61),plaster)
   }
   quad(p(-1,1.04,.61),q(-1,1.04,.61),q(1,1.04,.61),p(1,1.04,.61),0xd6c6a9)
  }
  if(i%3!==1){
   box(...at(.38,1.01,0),1.48,.97,1.29,plaster,0,a)
   box(...at(.38,1.29,0),1.5,.4,1.31,slate,4,a)
   box(...at(.38,1.58,0),1.75,.12,1.5,paint[i%4],0,a)
   tube(x,1.59,z,.046,.023,1.62,6,plaster)
   for(const s of [-1,1]){
    for(const w of [-.26,.39,1.02])box(...at(w,1.3,s*.66),.09,.46,.07,plaster,0,a)
    box(...at(.38+.76*s,1.3,0),.08,.46,.076,plaster,0,a)
    for(const u of [-.7,.67])tube(...at(u,.27,s*.83),.105,.096,.43,6,0xf5a445)
   }
   box(x,2.42,z,.84,.063,.078,iron,0,a)
   if(i%2)tube(...at(-.68,.64,0),.053,.028,5.6,6,ink)
  }else for(const v of [-1,0,1])box(...at(v,.74,0),.34,.12,1.38,0x875337,5,a)
  obstacles.push([x,z,1.72,2.58])
 }
 const fleet=k.mesh(103)
 root.add(fleet)
 fleet.traverse(m=>m.layers.enable(1))
 return fleet
}

function harbour(root,k,rand,stones,obstacles,shoreline){
 const {box,tube,frustum}=k
 const quay=(x,z,w,d,h,c)=>{
  box(x,h/2-2,z,w,h+4,d,c,2)
  box(x,.31,z,w+.12,1.43,d+.12,0x535348,2)
  box(x,h,z,w+.32,.37,d+.32,trim,2)
  obstacles.push([x,z,w/2+.5,d/2+.5])
 }
 obstacles.push([35,-55,11.5,24],[45,-51,5,19.5],[46,-28,1.79,4.38],[23,-36,1.43,4])
 flag(root,k,41,6.9,-32.8)
 for(let i=0;i<44;i++){
  const x=i<24?23.67+rand()*.9:24+(i-24)*.97
  const z=i<24?-54+i:-31.54+rand()
  const r=.9+2.42*rand()
  stones.add(x,.51,z,r,false,true)
  shoreline.push(i<24?[x-r,z]:[x,z+r])
  if(i>=8)obstacles.push([x,z,.91*r,1.06*r])
 }
 // Recessed basin and two short arms, each with a navigation light.
 quay(68,-55,40,47,3.21,0xac9881)
 quay(91,-24,14,41,3.21,0xb5a490)
 quay(67,-4.6,36,3.1,2.14,0xb3a99a)
 quay(39,-24,3.3,17,2.08,0xb9ae9d)
 for(const [x,z,c] of [[50,-4.6,red],[39,-16.6,green]]){
  tube(x,2.3,z,.94,.87,.6,12,stone,2)
  tube(x,2.9,z,.63,.39,3.64,12,plaster)
  for(const h of [3.1,5.11])tube(x,h,z,.71-(h-3)*.06,.64-(h-3)*.06,.89,12,c)
  tube(x,6.54,z,.73,.73,.25,12,ink)
  tube(x,6.79,z,.34,.34,.62,12,0xffdb85)
  tube(x,7.41,z,.53,.04,.45,10,c)
 }
 for(let i=0;i<13;i++){
  const x=51+i*2.6
  tube(x,3.38,-32.4,.15,.23,.39,7,iron)
  if(i%3===0){
   tube(x,3.38,-33.16,.085,.06,3.68,6,iron)
   tube(x,7.06,-33.16,.18,.31,.53,6,0xffdb94)
   tube(x,7.59,-33.16,.39,.025,.36,6,iron)
  }
 }
 for(let i=0;i<32;i++){
  const x=52+i,z=-3.52+rand()*.8,r=.76+rand()*.94
  stones.add(x,.14,z,r,true)
  shoreline.push([x,z+r])
  obstacles.push([x,z,r,r])
 }
 // The port turns the corner and climbs behind the church.
 for(let i=0;i<5;i++){
  house(k,rand,52+i*7.54,3.4,-41-rand()*.62,7.36,3+i%3,.012*sin(i*5),true)
  if(i<3)house(k,rand,95,3.4,-27+i*10,9.78,4+i%2,PI/2,true)
 }
 for(let j=0;j<3;j++)for(let i=0;i<8;i++){
  const x=29+i*10.4-2.6*j,y=6.9+j*2.65
  house(k,rand,x,y,-58-j*13-2*rand(),9.97,3+Math.floor(rand()*3),.08*sin(i),j===0)
 }
 // Low masonry ramparts under the houses climbing the west bank.
 box(35,3.77,-73,28,6.51,20,stone,2)
 box(76,4.33,-66,53,4.95,42,stone,2)
 for(let i=0;i<6;i++)frustum(115,1.1,-58+i*12,32,14,31,14,12-i*1.1,stone,2)
}

// The village never moves. Bake the light's view once, including all the small
// balcony rails and eaves, instead of drawing a second town every frame.
function sunlight(group,church,renderer){
 const bake=new T.Scene(),eye=new T.OrthographicCamera(-120,120,110,-110,1,400)
 const centre=new T.Vector3(16,8,-39)
 eye.position.copy(centre).addScaledVector(uniforms.sun.value,200);eye.lookAt(centre)
 const target=new T.WebGLRenderTarget(2048,2048,{format:T.RedFormat,depthTexture:new T.DepthTexture(2048,2048)})
 const old=renderer.getRenderTarget()
 bake.add(group,church)
 bake.overrideMaterial=new T.MeshBasicMaterial({side:T.DoubleSide})
 renderer.setRenderTarget(target);renderer.render(bake,eye);renderer.setRenderTarget(old)
 bake.overrideMaterial.dispose()
 const matrix=new T.Matrix4().multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
 const original=group.userData.shadow.material,paint=original.clone()
 paint.onBeforeCompile=shader=>{
  original.onBeforeCompile(shader)
  shader.uniforms.lightMapView={value:matrix}
  shader.uniforms.townDepth={value:target.depthTexture}
  shader.fragmentShader='uniform mat4 lightMapView; uniform sampler2D townDepth;\n'+shader.fragmentShader
   .replace('#include <opaque_fragment>',`
    vec3 uvz=(lightMapView*vec4(vW,1.)).xyz*.5+.5;
    float shadow=0.;
    for(int i=0;i<4;i++){
     vec2 offset=vec2(i%2,i/2)-.5;
     float depth=texture2D(townDepth,uvz.xy+offset/2048.).r;
     shadow+=.25*smoothstep(.00045,.00127,uvz.z-depth);
    }
    if(any(greaterThan(abs(uvz.xy-.5),vec2(.499))))shadow=0.;
    outgoingLight*=mix(vec3(.8,.81,.865),vec3(.293,.38,.49),shadow);
    #include <opaque_fragment>`)
 }
 for(const mesh of group.children)mesh.material=paint
 const mason=atalayaMaterial(matrix,target.depthTexture)
 for(const mesh of church.children)mesh.material=mason
}

export function mundaka(root,height,walls,stones,renderer){
 let seed=9034
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const k=kit(height),{box,tube}=k,obstacles=[],shoreline=[]
 const hills=estuary(root,k),bush=shrubs(root,rand)
 harbour(root,k,rand,stones,obstacles,shoreline)
 const fleet=boats(root,obstacles)
 chapel(k)
 // A lane of fishing houses continues behind the camp, above the sandy cove.
 for(let i=0;i<8;i++){
  const x=-43+i*9.04,z=-82+sin(i*.86)
  house(k,rand,x,4.72,z,8.91,3+(i*3%5>2?1:0),.032*cos(i),true)
 }
 for(let i=0;i<15;i++){
  const x=-69+i*11
  house(k,rand,x,10+rand()*2,-103-rand()*6,10.36,2+i%4,.17*sin(i*2),false)
 }
 box(-10,1.48,-73.8,68,5.63,1.27,0xb7a88e,2)
 box(-10,4.36,-73.8,68,.32,1.6,trim,2)
 box(-10,4.36,-76.3,68,.29,4.8,0xbca88e,10)
 for(let i=0;i<35;i++)tube(-44+i*2,4.49,-73.26,.05,.05,1.11,6,iron)
 for(const y of [4.85,5.59])box(-10,y,-73.26,68,.069,.069,iron)
 walls.push([-10,-74,34.4,1.17],[-10,-86,34.4,12])
 // Dune path, town sign, hedges and groups of wind-shaped broadleaf trees.
 for(const x of [6.9,10.3]){
  tube(x,1.2,-59,.075,.075,2.52,7,0x73452c,5)
  walls.push([x,-59,.42,.42])
 }
 lettering(root,8.6,3.24,-58.89,4.15,1.02,['MUNDAKA'],'#095547','#fff8e4')
 walls.push([8.6,-59,2.32,.37])
 function tree(x,y,z,h){
  tube(x,y-.4,z,.034*h,.019*h,.64*h,6,0x614435)
  for(let i=0;i<5;i++){
   const a=2.4*i,r=i?.24*h:0
   bush.tuft(x+r*sin(a),y+(i?.34:.53)*h,z+r*cos(a),h*.7,h*.63,i%4)
  }
 }
 for(let i=0;i<31;i++){
  const x=-67+rand()*23,z=-69-rand()*38
  tree(x,height(x,z),z,4+6*rand());walls.push([x,z,.56,.56])
 }
 for(const x of [-35,-24,-8,8,21]){
  tree(x,height(x,-70),-70,6+3*rand());walls.push([x,-70,.72,.72])
 }
 for(const [x,z,h] of [[26,-49,6.4],[27,-34,5.3],[86,-35,7.9],[83,-36,5.4]]){
  tree(x,x>80?3.4:6.82,z,h)
 }
 for(let i=0;i<110;i++){
  const x=-58+rand()*164,h=8+rand()*10
  bush.tuft(x,4,-94-27*rand(),.93*h,h,i%4)
 }
 for(let i=0;i<65;i++){
  const z=-36-rand()*33,h=1+rand()*1.36
  bush.tuft(24.95+rand()*.68,6.66,z,h*1.48,h,i%4)
 }
 for(let i=0;i<120;i++){
  const z=-92+rand()*116,x=-167-19*sin(.047*z)
  bush.tuft(x,1.69,z,6+rand()*5,3+rand()*4,i%4)
 }
 for(let i=0;i<210;i++){
  const x=-69+rand()*91,z=(x< -27?-57:-68)-rand()*6,h=.76+2.13*rand()
  bush.tuft(x,height(x,z)-.35,z,h*1.78,h,i%4)
 }
 for(let i=0;i<270;i++){
  const z=4+rand()*92,x=shoreX(z)+6+rand()*35
  if(abs(x-50)<12&&abs(z-75)<10)continue
  const h=3+rand()*6
  bush.tuft(x,headTop(x,z)-2,z,h*1.52,h,i%4)
 }
 for(let i=0;i<89;i++){
  const z=-3+i*1.2,x=shoreX(z)-.83,r=1.27+rand()*2.13
  stones.add(x,.31,z,r,false,true)
  shoreline.push([x-r,z])
  obstacles.push([x,z,.91*r,1.11*r])
 }
 const foliage=bush.finish(),group=k.mesh(116),church=atalaya(root)
 sunlight(group,church,renderer)
 root.add(group,church)
 church.userData.shadow.layers.enable(1)
 group.userData.shadow.layers.enable(1)
 const wash=washMap(shoreline,15,-41)
 return {meshes:[group.userData.shadow,church.userData.shadow],wash,triangles:group.userData.triangles+church.userData.triangles+fleet.userData.triangles+foliage,
  solid(x,z){
   if(x<18)return false
   return x>shoreX(z)||obstacles.some(([u,v,w,d])=>abs(u-x)<w&&abs(v-z)<d)
  },
  update(camera,frustum){
   fleet.position.y=.069*sin(1.47*uniforms.time.value)
   fleet.userData.update(camera)
   group.userData.update(camera)
   church.userData.update(camera)
   hills(camera,frustum)
  }
 }
}
