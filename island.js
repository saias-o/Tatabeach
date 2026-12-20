import {terrainDetail,grassDetail} from './detail.js'
import {seaside} from './seaside.js'
import {eastCoast} from './eastcoast.js'
import {mundaka} from './mundaka.js'
import {pipeline} from './pipeline.js'
import {torche,nazare} from './landmarks.js'
import {stoneField} from './stones.js'
import {surfaces,slots} from './pbr.js'
import {village} from './village.js'
import {gardens} from './gardens.js'
import * as T from 'three'
import {boards} from './career.js'
import {makeDeck} from './rider.js'
import {localPerson} from './actors.js'
import {palm,batch} from './coast.js'
import {uniforms} from './ocean.js'
import {smooth,clamp,beachCurve,beachGrade} from './session.js'
import {shoreUniforms} from './swash.js'
import {beachSign} from './spot-map.js'
const V=T.Vector3,C=T.Color,{sin,cos,abs,PI}=Math
export const huts=[{x:-15,id:'home',name:'Ma cabane',paint:0x228787},{x:0,id:'coach',name:'Coach',paint:0xde5e32},{x:15,id:'shop',name:'Atelier',paint:0x27618a}]
const camp=huts.map(h=>({...h,x:h.x-47}))
export const beachX=(x,spot)=>spot===2?clamp(x,-54,125):spot===8?clamp(x,-67,22):clamp(x,-97,97)
export const campZ=spot=>spot===2?-87:spot===5?-78:-64
export const campAt=spot=>spot===1?camp:huts
export function elevation(x,z,spot=3){
 // Continue the beach slope at z = -36, easing into the deep sand bed.
 if(z> -36){
  const grade=beachGrade(spot),rise=6.4-8*grade
  return -6.4+rise*Math.exp(-grade*(z+36)/rise)
 }
 const shore=(1-smooth(4,8,abs(z+44)))*beachCurve(x,spot)
 return landHeight(x,z,spot)-shore*beachGrade(spot)
}
function landHeight(x,z,spot){
 if(spot===8){
  const t=-z-44
  const bank=smooth(24,36,t)*3.1+smooth(41,67,t)*(5+.76*sin(x*.13))
  const dune=smooth(22,39,-x)*smooth(9,24,t+2*sin(.24*x))*(1.9+.6*cos(x*.42+.21*z))
  return Math.min(t*.125,1.43)+bank+dune
 }
 if(spot===6||spot===7){
  const t=-z-44,shore=Math.min(t*.125,1.43)
  if(spot===6)return shore+smooth(24,40,t+2*sin(.19*x))*(1.6+.26*sin(.5*x+z*.37))
  const dune=t+2.6*sin(.16*x)+1.2*sin(.38*x)
  const front=smooth(7,19,dune)*(1-smooth(20,33,dune))*smooth(18,26,abs(x))
  return shore+front*(2+.57*cos(x*.21)+.38*sin(x*.31+z*.55))+smooth(23,36,t)*(2.2+.49*cos(x*.22+z*.28))
 }
 if(spot===1){
  const u=Math.min(1,Math.max(0,(-z-70)/11.25))
  const stairs=[-76,-17,27,73].some(a=>abs(a-x)<2.13)
  return Math.min((-z-44)*.125,1.43)+4.27*u+(stairs?0:sin(u*PI)*(.24*sin(x*.37)+.19*cos(x*.61+z*.51)))
 }
 if(spot===5){
  const t=-z-44
  const ridge=smooth(27,41,t+1.6*sin(.14*x))*smooth(19,31,abs(x))
  return Math.min(t*.071,1.43)+ridge*(1.68+.46*sin(.17*x))+.21*sin(.14*x+.09*z)*smooth(5,17,t)*(1-smooth(18,30,t))+smooth(39,53,t)*1.25
 }
 if(spot===4){
  // Praia do Norte: a wide beach backed by dunes and pines. The cliff is a mesh.
  const t=-z-44
  return Math.min(t*.125,1.43)+smooth(26,58,t)*(3.4+.9*sin(x*.07))+smooth(6,30,t)*.8*(.5+.5*sin(x*.19+z*.23))
 }
 const north=spot===0
 const t=-z-44
 const bank=smooth(2,25,abs(x)-19)+smooth(25,42,t)
 const dune=Math.min(t*.125,1.43)+bank*smooth(0,9,t)*(.6+.53*sin(.23*x+.32*z)+.27*cos(x*.61-z*.29))+smooth(32,66,t)*5
 // La Torche: a flat Bigouden coast of low dunes. The granite point is a mesh.
 if(spot===2){
  const edge=t-48+3*sin(.049*x)+1.4*sin(.17*x)
  const drift=1.86*Math.exp(-(((x+36)/6.7)**2+((z+69)/5.7)**2))
  const sand=Math.min(t*.071,1.43)+.055*sin(.27*x+.47*z)*smooth(8,22,t)*(1-smooth(34,40,t))
  return sand+drift+smooth(-4,12,edge)*(3.6+.82*sin(.12*x+.19*z)+.61*sin(.29*x-.38*z)+.23*cos(.53*x))
 }
 if(!north)return dune
 const grade=4.98+.235*sin(x*.249)+.022*(-z-96)
 return dune+(grade-dune)*smooth(78,93,-z)
}
// Bake the silhouettes once per beach. The sand shader needs one texture lookup.
function bakeShade(geo,land,spot,stones,front,marks){
 const canvas=document.createElement('canvas')
 canvas.width=2048;canvas.height=1024
 const c=canvas.getContext('2d',{alpha:false})
 c.fillStyle='#fff';c.fillRect(0,0,2048,1024)
 c.fillStyle='#161616'
 for(const group of land?[geo,land.mesh.geometry]:[geo]){
 const p=group.attributes.position.array
 for(let i=0;i<p.length;i+=9){
  if(Math.abs(p[i])>80)continue
  c.beginPath()
  for(let j=i;j<i+9;j+=3){
   const h=Math.max(0,p[j+1]-elevation(p[j],p[j+2],spot))
   const x=(p[j]+(spot===8?1.13:-.76)*h+80)*12.8,z=(p[j+2]+(spot===8?-1.76:1.42)*h+116)*12.8
   if(j===i)c.moveTo(x,z);else c.lineTo(x,z)
  }
  c.closePath();c.fill()
 }
 }
 for(const mesh of front){
  const p=mesh.geometry.attributes.position,a=mesh.geometry.index.array
  c.fillStyle='#242424'
  for(let i=0;i<a.length;i+=3){
   if(p.getZ(a[i])<-81)continue
   c.beginPath()
   for(let j=i;j<i+3;j++){
    const u=p.getX(a[j]),v=p.getZ(a[j]),h=Math.max(0,p.getY(a[j])-elevation(u,v,spot))
    const x=(u+(spot===8?1.13:-.51)*h+80)*12.8,z=(v+(spot===8?-1.76:.58)*h+116)*12.8
    if(i===j)c.moveTo(x,z);else c.lineTo(x,z)
   }
   c.fill()
  }
 }
 marks?.shadows?.(c)
 stones.shadows(c)
 const tex=new T.CanvasTexture(canvas);tex.flipY=false
 return tex
}
function makeGround(root,spot,shade,mask){
 const cliff=spot===2?1:spot===4?2:0
 const north=spot===0
 // Denser near the waterline and the middle of the beach, sparse in the back dunes.
 const torche=spot===2
 // Two extra rows of LOD tiles share vertices and normals with the beach.
 const cols=torche?420:300,landRows=torche?150:120,seaRows=60
 const g=new T.PlaneGeometry(1,1,cols,landRows+seaRows)
 const pos=g.attributes.position
 for(let i=0;i<pos.count;i++){
  const row=Math.floor(i/(cols+1)),u=2*(i%(cols+1))/cols-1
  const t=Math.max(0,1-row/landRows),v=Math.max(0,(row-landRows)/seaRows)
  const offshore=45*v+225*v**3
  const x=torche?78+225*u:Math.sign(u)*(147*abs(u)**1.3+(spot===5?115*abs(u)**6:0))
  const bend=spot===5?27*smooth(126,260,abs(x)):0
  const z=-36-(torche?125*t:100*t**1.35)+offshore
  const side=torche?smooth(242,302,x)*10:(spot===5?smooth(194,258,abs(x)):spot===8&&x<0?smooth(70,101,-x):smooth(107,145,abs(x)))*14
  const back=torche?smooth(133,161,-z):smooth(112,136,-z)
  pos.setXYZ(i,x,elevation(x,z,spot)-side*(1-smooth(0,50,offshore))-21*back,z-bend)
 }
 g.computeVertexNormals()
 const sand=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...uniforms,...surfaces(0,1,2),shade:{value:shade},mask:{value:mask},north:{value:+north},cliff:{value:cliff}},
 vertexShader:`
  varying vec3 p,n;
  uniform sampler2D sand2,path2;
  void main(){
   p=position;n=normal;
   float wetSand=1.-smoothstep(54.,64.,-p.z);
   float disp=mix(texture2D(path2,p.xz*vec2(.34,-.34)).b,texture2D(sand2,p.xz*vec2(.2,-.2)).b,wetSand);
   p.y+=.028*(disp-.5)*smoothstep(.0,.28,p.y);
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,
 fragmentShader:`
  ${shoreUniforms}
  uniform float north,time,summer,coastal,cliff,pipeline,east,mundaka;
  uniform sampler2D tex,shade,mask;
  ${slots(0,1,2)}
  uniform vec3 player;
  varying vec3 p,n;
  void main(){
   vec2 q=p.xz;
   vec4 a=texture2D(tex,q*.025),b=texture2D(tex,q*.18);
   float path=abs(mod(p.x+7.5,15.)-7.5);
   float grass=smoothstep(.15,.55,a.g+.34*b.g+.031*(-p.z-66.)+.012*abs(p.x)-.58);
   grass*=smoothstep(52.,60.,-p.z)*smoothstep(1.7,3.8,path+max(0.,-p.z-69.)+a.g);
   if(cliff>.5)grass=max(grass,smoothstep(5.,8.,p.y)*smoothstep(.78,.92,n.y));
   if(pipeline>.5)grass=smoothstep(73.,84.,-p.z+1.7*sin(.14*p.x)+4.*(a.g-.5)+b.g)*smoothstep(19.,23.,abs(p.x)+max(0.,-p.z-81.)*3.);
   bool torche=cliff>.5&&cliff<1.5;
   if(cliff>1.5)grass*=smoothstep(66.,83.,-p.z+4.*(a.g-.5));
   if(torche)grass=smoothstep(90.,100.,-p.z+3.*sin(.049*p.x)+1.4*sin(.17*p.x)+6.*(a.g-.5)+2.*b.a);
   vec3 base=mix(vec3(.905,.722,.51),vec3(.785,.72,.585),north);
   if(pipeline>.5)base=vec3(1.,.817,.562);
   if(mundaka>.5){
    base=vec3(.994,.823,.59);
    grass=smoothstep(56.,69.,-p.z+6.*(a.g-.5)+2.*b.g)*smoothstep(20.,32.,abs(p.x)+max(0.,-p.z-66.)*2.);
   }
   if(coastal>.5){
    grass*=smoothstep(68.,77.,-p.z)*.81;
    if(-p.z>81.)grass=0.;
    base=vec3(.99,.835,.602);
   }
   if(east>.5){
    float drift=-p.z+2.6*sin(.16*p.x)+1.2*sin(.38*p.x)+5.*(a.g-.5)+2.*b.g;
    base=east<1.5?vec3(1.,.836,.64):vec3(.923,.8,.632);
    grass=east<1.5?smoothstep(69.,78.,drift):smoothstep(54.,65.,drift)*smoothstep(18.,26.,abs(p.x)+max(0.,-p.z-69.)*3.)*(.63+.34*a.g);
   }
   base*=.79+.18*a.g+.15*b.a+.048*b.r;
   base*=.76+.24*smoothstep(-.05,.74,p.y+.13*a.g);
   base=mix(base,mix(vec3(.18,.31,.152),vec3(.46,.51,.236),a.a),grass);
   base*=.79+.22*n.y-.38*n.x;
   float detailFade=1.-smoothstep(14.,42.,distance(p,cameraPosition));
   float wet=1.-smoothstep(.02,.71,p.y+.13*(a.a-.48));
   vec2 atlas=q*vec2(1.,-1.);
   if(detailFade>.0&&(p.z>-81.||torche)){
    vec3 sand=surface(sand0,sand1,sand2,atlas*.2,p,n,vec3(1.,0.,0.),
      mix(vec3(2.16,2.1,1.92),vec3(1.86,1.9,1.94),north),wet,.009,.91);
    base=mix(base,sand*(.94+.14*a.g),detailFade*.93*(1.-grass));
   }
   if(detailFade>.0&&grass>.01&&(p.z>-81.||cliff>1.5)){
    vec3 field=surface(lawn0,lawn1,lawn2,atlas*.21,p,n,vec3(1.,0.,0.),vec3(.98,1.79,1.46),.0,.008,.68);
    base=mix(base,field,grass*detailFade*.72);
   }
   if(coastal>.5)path=abs(mod(p.x+47.+7.5,15.)-7.5);
   float hutZ=p.z+(torche?85.:pipeline>.5?76.:62.);
   float shadow=(1.-smoothstep(2.85,4.2,path+.18*hutZ))*(1.-smoothstep(3.,4.7,abs(hutZ)))*(1.-step(21.,abs(p.x+47.*coastal)));
   vec2 projected=(q+vec2(80.,116.))/vec2(160.,80.);
   float canopy=(1.-texture2D(shade,projected).r)*(1.-smoothstep(66.,80.,abs(q.x)))*(1.-smoothstep(112.,116.,-q.y));
   base*=1.-max(shadow*.48,canopy*.53);
   base+=vec3(.025,.034,.058)*canopy;
   vec2 ripple=vec2(q.x*.26,q.y*.59)+a.rg*.11;
   base+=.048*(texture2D(tex,ripple).g-.5);
   base*=1.+.066*sin(53.*ripple.y+15.*a.g)*exp(-abs(p.y)*2.6);
   base=mix(base,vec3(.68,.57,.39)*(.65+.4*b.g),north*.57*grass);
   vec4 coarse=texture2D(tex,q*.071);
   vec4 micro=texture2D(tex,q*.326);
   float grain=.174*(coarse.a-.5)+.165*(micro.a-.5)+.16*(micro.r-.5);
   float closeup=1.-smoothstep(8.,32.,distance(cameraPosition,p));
   if(north>.5&&p.z< -72.){
    vec2 track=texture2D(mask,(q+vec2(80.,113.))/vec2(160.,60.)).rg;
    float trail=smoothstep(.22,.76,track.r+.8*(coarse.g-.5)+.37*(micro.a-.5));
    vec3 gravel=vec3(.636,.556,.459);
    vec3 turf=mix(vec3(.21,.267,.119),vec3(.536,.49,.282),.41*b.a+.59*a.g);
    if(detailFade>0.){
     if(trail>.001)gravel=mix(gravel,surface(path0,path1,path2,atlas*.34,p,n,vec3(1.,0.,0.),vec3(1.1,1.28,1.52),.08,.015,1.08),detailFade);
     if(trail<.999)turf=mix(turf,surface(lawn0,lawn1,lawn2,atlas*.21,p,n,vec3(1.,0.,0.),vec3(1.15,1.64,1.67),.0,.012,.76),detailFade*.81);
    }
    vec3 ground=mix(turf,gravel,trail)*(.91+.15*a.g);
    ground*=1.-.52*track.g;
    ground=mix(ground,ground*vec3(.63,.71,.83)+vec3(.021,.023,.039),canopy);
    base=mix(base,ground,smoothstep(72.,81.,-p.z));
   }
   base*=1.+grain*.37*closeup;
   if(torche){
    float strand=1.-smoothstep(49.,62.,-p.z+1.6*a.g+1.8*sin(p.x*.095));
    base*=mix(vec3(1.05,1.09,1.13),vec3(.71,.81,.9),strand*(1.-grass));
    vec2 shift=vec2(1.47*a.g+.41*coarse.a,.78*a.a+.22*b.g);
    float ribs=sin(21.*(p.z+.12*p.x+shift.x)+.93*micro.a);
    base+=.018*ribs*closeup*(1.-grass)*(1.-strand);
    float salt=smoothstep(.18,.72,texture2D(tex,q*.089+shift*.07).a);
    base+=vec3(.055,.032,.011)*(salt-.56)*(1.-grass);
    // Sand caught around the buried concrete, with a damp contact edge.
    vec2 d=q-vec2(-32.,-66.);
    d=abs(mat2(.958,-.286,.286,.958)*d)-vec2(5.24,3.8);
    base*=.74+.26*smoothstep(-.06,.96,max(max(d.x,d.y),.7*(d.x+d.y+.96))+.28*(b.a-.5));
   }
   if(coastal>.5){
    base*=vec3(1.09,1.055,1.);
    base*=1.-.24*smoothstep(69.,73.,-p.z)*(1.-smoothstep(75.,82.,-p.z));
   }
   // Granite at La Torche, layered sandstone under the fort at Nazaré.
   float steep=cliff>.5?1.-smoothstep(.68,.9,n.y+.1*(a.g-.5)):0.;
   if(steep>.001){
    vec2 ru=vec2(p.x+p.z*.7,p.y)*vec2(.085,cliff>1.5?.2:.09);
    vec4 r1=texture2D(tex,ru),r2=texture2D(tex,ru*3.1+.31),r3=texture2D(tex,vec2(p.x-p.z,p.y)*.9);
    // Terraced noise gives blocky faces and ledges; its slope bends the light.
    float tier=floor(r1.g*7.+.5)/7.;
    float gx=texture2D(tex,ru+vec2(.004,0.)).g-r1.g,gy=texture2D(tex,ru+vec2(0.,.004)).g-r1.g;
    vec3 tangent=normalize(cross(vec3(0.,1.,0.),n+vec3(.0001)));
    float relief=cliff>1.5?1.:.45;
    vec3 bump=normalize(n+(tangent*gx*55.+vec3(0.,1.,0.)*gy*40.)*relief);
    vec3 hi=cliff<1.5?vec3(.62,.59,.57):vec3(.7,.62,.53),lo=cliff<1.5?vec3(.41,.4,.41):vec3(.36,.3,.26);
    vec3 rock=mix(lo,hi,clamp(.18+(cliff>1.5?.75:.5)*tier+.3*(r2.a-.5),0.,1.));
    if(cliff>1.5)rock*=.86+.22*smoothstep(.2,.8,sin(p.y*1.9+r1.g*4.));
    else rock+=(texture2D(tex,vec2(p.x-p.z,p.y)*2.7).r-.5)*.16+vec3(.03,.01,0.)*r3.g;
    float lightRock=(cliff>1.5?.42:.56)+(cliff>1.5?.75:.5)*max(0.,dot(bump,normalize(vec3(.48,.59,-.76))))+.16*bump.y;
    rock*=lightRock;
    rock*=.5+.5*smoothstep(.015,.17,r2.b);
    rock=mix(rock,cliff<1.5?vec3(.55,.56,.4):vec3(.33,.4,.22),.42*smoothstep(.58,.78,r1.a)*smoothstep(.35,.7,n.y));
    rock*=.62+.38*smoothstep(.2,2.2,p.y);
    base=mix(base,rock,steep);
   }
   vec2 toFoot=q-player.xz;
   vec2 along=vec2(dot(toFoot,vec2(.88,.47)),dot(toFoot,vec2(-.47,.88)));
   float contact=exp(-dot(toFoot,toFoot)*7.);
   float projectedBody=(1.-smoothstep(.0,.37,abs(along.x)))*smoothstep(-.21,.17,along.y)*(1.-smoothstep(1.55,2.1,along.y));
   base*=1.-max(.71*contact,.39*projectedBody)*(1.-canopy*.29);
   // Wet sand darkens under the sheet, then reflects the sky while draining.
   if(p.y<.92&&p.z> -55.){
    vec4 line=surfRow(p.x,.25);
    float h=p.y+.049*(b.g-.5)+.026*(micro.a-.5);
    float wetMark=1.-smoothstep(line.y-.032,line.y+.074,h);
    float film=1.-smoothstep(line.x-.011,line.x+.148,h);
    float grazing=pow(1.-clamp(dot(normalize(cameraPosition-p),n),0.,1.),3.);
    vec3 sky=mix(vec3(.84,.72,.63),vec3(.69,.85,.96),max(summer,north));
    float pool=.46+.54*smoothstep(.22,.6,coarse.g+.34*(micro.a-.5));
    base*=1.-wetMark*.21-.1*film;
    base=mix(base,sky,(wetMark*pool*(.09+.38*grazing)+film*(.09+.23*grazing))*(1.-smoothstep(.0,.45,-p.y)));
   }
   if(p.y<0.){
    // Retain the sand grain in the shallows. Absorb warm colours with
    // depth and soften the moving caustics with viewing distance.
    float depth=-p.y;
    vec2 uv=q*.023;
    float swell=texture2D(tex,uv+.004*time).g;
    float coral=texture2D(tex,uv*.64+swell*.033).a;
    vec2 drift=.011*(texture2D(tex,q*.077-.009*time).ga-.5);
    float r=texture2D(tex,uv*.81+drift+vec2(.02*swell,.007*time)).b;
    float sparkle=1.-smoothstep(.0,.13,r);
    vec3 seabed=mix(vec3(.016,.175,.213),vec3(.04,.53,.55),.66*swell+.26*coral);
    float water=smoothstep(.0,.82,depth);
    base*=mix(vec3(1.),vec3(.67,.94,.93),water);
    base=mix(base,seabed,smoothstep(.0,5.7,depth));
    base+=vec3(.074,.148,.135)*sparkle*coral*water;
    base=mix(base,vec3(.0,.14,.23),water*smoothstep(8.,34.,distance(p,cameraPosition)));
   }
   gl_FragColor=vec4(mix(base,mix(vec3(.59,.53,.58),vec3(.79,.88,.95),summer),smoothstep(38.,171.,distance(p,cameraPosition))*.8*smoothstep(-1.,0.,p.y)),1.);
  }`}))
 root.add(sand)
 return terrainDetail(g)
}
function sign(root,x,y,z,label,color){
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=144
 const c=canvas.getContext('2d')
 c.fillStyle='#'+new C(color).getHexString();c.fillRect(0,0,768,144)
 c.strokeStyle='#ffecc2';c.lineWidth=4;c.strokeRect(10,10,748,124)
 c.fillStyle='#fff9dc';c.font='900 77px Arial';c.textAlign='center';c.textBaseline='middle'
 c.fillText(label,384,74,710)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const obj=new T.Mesh(new T.PlaneGeometry(3.43,.646),new T.MeshBasicMaterial({map}))
 obj.position.set(x,y,z);root.add(obj)
}
function shadeBlob(r){
 const geo=new T.PlaneGeometry(r*2,r*1.22)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;void main(){gl_FragColor=vec4(.06,.046,.09,.5*(1.-smoothstep(.07,.5,distance(v,vec2(.5)))));}`})
 const shadow=new T.Mesh(geo,m);shadow.rotation.x=-PI/2;return shadow
}
export function makeIsland(spot,renderer){
 const north=spot===0,huts=campAt(spot),tahiti=spot===3
 const lac=spot===1
 const hawaii=spot===5,atlantic=spot<6&&!tahiti&&!north&&!hawaii
 let seed=north?721:495
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const root=new T.Group(),b=batch(),walls=[],locals=[]
 const height=(x,z)=>elevation(x,z,spot)
 const stones=stoneField(root,north)
 let land
 
 function box(x,y,z,w,h,d,color,angle=0){
  const c=new C(color),pts=[]
  for(let i=0;i<8;i++){
   const u=(i&1?.5:-.5)*w,v=(i&2?.5:-.5)*h
   pts.push(new V(x+u*cos(angle)-v*sin(angle),y+u*sin(angle)+v*cos(angle),z+(i&4?.5:-.5)*d))
  }
  for(const [a,f,k,l] of [[4,5,7,6],[1,0,2,3],[0,4,6,2],[5,1,3,7],[6,7,3,2],[0,1,5,4]]){
   b.tri(pts[a],pts[f],pts[k],c);b.tri(pts[a],pts[k],pts[l],c)
  }
 }
 function pole(x,y,z,r,h,col,top=r){b.stem(new V(x,y,z),new V(x,y+h,z),r,top,new C(col),12)}
 const wood=hawaii?0xeedbc1:!tahiti?0xe9dec7:0xab6942,beam=north?0x254557:0x633520,cream=0xffdeb1
 for(const {x,id,paint} of huts){
  const y=1.43,z=campZ(spot)
  const side=(a,h,c,w,v,d,col,r)=>box(x+a,y+h,z+c,w,v,d,col,r)
  for(let i=-9;i<=9;i++)side(i*.312,.055,0,.303,.145,5.6,i%2?0xa16845:0xb5774a)
  for(let i=0;i<16;i++){
   const h=.22+.175*i
   side(0,h,-2.36,5.8,.169,.17,i%3?wood:north||hawaii?0xf9eed6:0xbd794d)
   for(const s of [-1,1])side(s*2.83,h,-.62,.16,.168,3.58,i%3?wood:north||hawaii?0xf9eed6:0xbd794d)
  }
  for(const s of [-1,1]){
   for(const f of [-2.4,1.21,2.52])side(s*2.8,1.48,f,.19,3,.19,beam)
   side(s*2.81,.61,1.88,.18,.13,1.37,cream)
   side(s*1.55,3.63,0,3.56,.19,6.1,north||hawaii?0x273546:0x955523,-s*.43)
   for(let j=0;j<41;j++){
    const zz=j*.15-3
    side(s*1.60,3.68,zz,3.64,.148,.124,north?0x48515e:hawaii?0x557c7b:j%3?0xcc8f4c:0xedb568,-s*.43)
   }
   side(s*1.56,3.66,3.06,3.58,.16,.16,beam,-s*.43)
   side(s*2.42,2.76,2.72,.026,.55,.026,beam)
   side(s*2.42,2.4,2.72,.22,.33,.22,0xffbb4e)
   for(const h of [2.21,2.59])side(s*2.42,h,2.72,.29,.051,.29,beam)
  }
  b.tri(new V(x-3,y+2.94,z+2.96),new V(x+3,y+2.94,z+2.96),new V(x,y+4.32,z+2.96),new C(paint))
  side(0,2.95,2.83,6.52,.265,.29,beam)
  side(0,2.97,-.15,5.91,.145,5.58,beam)
  for(const off of [-2.27,-1.18,0,1.18,2.27])side(off,2.85,0,.127,.148,5.43,beam)
  for(let i=0;i<3;i++)side(0,.098-i*.05,2.91+i*.22,4.52,.086,.22,i%2?0x995d35:0xc78750)
  sign(root,x,y+3.035,z+3.19,id==='coach'?'LE COACH':id==='shop'?'PLANCHES':'CHEZ MOI',paint)
  side(-1,1.73,-2.19,2.21,1.38,.092,cream)
  for(const v of [-1,1])for(const u of [-1,1])side(-1+v*.51,1.73+.316*u,-2.131,.948,.554,.044,0x356275)
  side(1.62,1.26,-2.18,1.3,2.26,.154,paint)
  side(1.18,1.16,-2.09,.1,.1,.1,cream)
  if(id!=='home'){
   side(0,.616,1.52,2.9,.94,.71,paint)
   side(0,1.112,1.52,3.04,.115,.83,cream)
   for(let i=-4;i<=4;i++)side(i*.318,.608,1.88,.047,.9,.03,beam)
   const npc=localPerson(id==='shop')
   npc.root.position.set(x,y+.13,z+.66);root.add(npc.root);locals.push(npc)
   side(.92,1.21,1.5,.51,.076,.39,0x164254)
   side(-.85,1.26,1.51,.19,.24,.18,0xffc054)
   walls.push([x,z+1.16,1.87,1.17])
  }else{
   side(-1.4,.327,-.37,1.54,.46,2.79,beam)
   side(-1.4,.615,-.37,1.53,.22,2.77,cream)
   side(-1.4,.762,-1.27,1.18,.13,.51,0xffffff)
   side(-1.4,.75,.19,1.55,.085,1.52,paint)
   walls.push([x-1.4,z-.37,1.05,1.62])
  }
  for(let j=0;j<(id==='shop'?4:1);j++){
   const model=makeDeck(boards[j])
   model.traverse(m=>{m.castShadow=false});model.getObjectByName('leash').visible=false
   model.rotation.set(PI/2,0,.075)
   model.position.set(x+(id==='shop'?3.52+j*.62:2.16),2.59,z+1.28)
   root.add(model)
   walls.push([model.position.x,model.position.z,.48,.46])
  }
  walls.push([x,z-2.36,3.13,.37],[x+2.81,z,.38,2.79],[x-2.81,z,.38,2.79])
 }
 if(north){
  const x=16,z=-89,y=height(x,z)-.33
  for(let i=0;i<6;i++)pole(x,y+i*1.72,z,1.71-.144*i,1.72,i<4?0xfff2df:0xb73024,1.566-.144*i)
  pole(x,y+10.32,z,1.42,.24,0x233640);pole(x,y+10.56,z,.84,1.21,0xffde78)
  pole(x,y+11.77,z,1.13,1.08,0x273b4a,.09)
  for(let i=0;i<12;i++){
   const a=i*PI/6
   pole(x+1.32*sin(a),y+10.52,z+1.32*cos(a),.04,.72,0x182338)
   if(i%2===0)pole(x+.82*sin(a),y+10.52,z+.82*cos(a),.047,1.3,0x182338)
  }
  pole(x,y+11.23,z,1.36,.063,0x182338)
  for(let i=0;i<4;i++)box(x,y+2.6+i*1.85,z+1.5-i*.16,.37,.79,.18,0x2a3442)
  walls.push([x,z,1.98,1.98])
  land=village(root,height)
  for(const side of [-1,1])for(let i=0;i<22;i++){
   const u=(110+14*sin(.37*i))*side,v=-28+i*3.13,r=4+3.7*(1+sin(.73*i))
   stones.add(u,-.25,v,r)
  }
  for(let j=0;j<25;j++){
   const u=28+j*1.42,v=-70+sin(j*.32)*6
   pole(u,elevation(u,v),v,.083,1.45,0x795b41)
   walls.push([u,v,1.3,.52])
   for(const h of [.45,1.16])box(u+.61,elevation(u,v)+h,v,1.41,.11,.08,0xb9986c)
  }
 }
 const front=[]
 if(atlantic)front.push(seaside(root,spot,height,walls))
 const marks=spot===8?mundaka(root,height,walls,stones,renderer):spot===6||spot===7?eastCoast(root,spot,height,walls,stones):hawaii?pipeline(root,height,walls,stones):spot===2?torche(root,height,walls,stones):spot===4?nazare(root,height,walls,stones):null
 if(marks)front.push(...marks.meshes)
 if(spot<6&&!lac&&!hawaii&&spot!==2)for(let i=0;i<125;i++){
  const x=(rnd()-.5)*217,z=-51-rnd()*53
  if(spot===4&&(x>46||z> -79))continue
  if(!tahiti&&(z<-88||Math.hypot(x-16,z+92)<4))continue
  if(abs(x)<24&&z>-71)continue
  const y=height(x,z)
  if(tahiti&&i<55){
   palm(b,new V(x,y-.15,z),5.5+5*rnd());walls.push([x,z,.44,.44])
  }else{
   const r=.62+rnd()*2.2
   stones.add(x,y,z,r)
   if(north){stones.add(x-r,height(x-r,z+.38*r),z+.38*r,.66*r);walls.push([x-r,z+.38*r,.54*r,.54*r])}
   walls.push([x,z,.84*r,.84*r])
  }
 }
 if(tahiti)for(const x of [-23,-8,8,23]){
  palm(b,new V(x,1.4,-61.7),6+2*rnd());walls.push([x,-61.7,.37,.37])
 }
 if(tahiti){
  // Dense leaves and heliconias between the paths.
  for(const u of [-8,8,-22,22])for(let j=0;j<88;j++){
   const x=u+3.6*(rnd()-.5),z=-64+8*(rnd()-.5)
   const a=rnd()*PI*2,h=.44+1.32*rnd(),p=new V(x,elevation(x,z)-.05,z)
   const axis=new V(cos(a),0,sin(a))
   const q=p.clone().addScaledVector(axis,h*.45);q.y+=.81*h
   const tip=p.clone().addScaledVector(axis,h);tip.y+=h*.62
   for(const side of [-1,1]){
    const edge=q.clone().add(new V(-.124*h*sin(a)*side,-.06,.124*h*cos(a)*side))
    const color=new C(j%11?j%3?0x306124:0x558935:0xff5221).multiplyScalar(.69+rnd()*.59)
    b.tri(p,edge,q,color);b.tri(edge,tip,q,color)
   }
  }
 }
 const grassStart=b.idx.length
 if(spot===7)for(let i=0;i<4200;i++){
  const x=(rnd()-.5)*208,z=-54-22*rnd()+2.6*sin(.16*x)+1.2*sin(.38*x)
  if(abs(x)<22||abs(x+30)<5&&z<-68||sin(x*.6-z*.4)+cos(z*1.1)<-.55)continue
  const p=new V(x,height(x,z)-.06,z)
  for(let j=0;j<7;j++){
   const a=j*2.4,h=.21+rnd()**2*.63
   b.tri(p,p.clone().add(new V(.065*sin(a),.02,.083*cos(a))),p.clone().add(new V(.26*cos(a)+.21*h,h,.24*sin(a))),new C(j%3?0xb7af5f:0x859451).multiplyScalar(.64+.62*rnd()))
  }
 }
 if(spot<6&&!lac&&!hawaii&&spot!==2)for(let i=0;i<3600;i++){
  const x=(rnd()-.5)*204,z=-51-rnd()*40
  if(north&&z<-76||spot===4&&(z> -73||x>46))continue
  if(z>-70&&abs(x)<21&&(z>-56||abs(abs(x)-7.5)>1.65))continue
  const p=new V(x,height(x,z)-.07,z)
  for(let j=0;j<5;j++){
   const a=j*2.4,h=.16+rnd()*.49
   b.tri(p,p.clone().add(new V(.077*sin(a),.02,.09*cos(a))),p.clone().add(new V(.29*cos(a),h,.28*sin(a))),new C(!tahiti?0xb8a35a:0x447731).multiplyScalar(.64+.76*rnd()))
  }
 }
 if(spot===2)for(let i=0;i<5200;i++){
  const x=(rnd()-.5)*226+60,z=-91-rnd()*29
  if(x<-54||x>24&&x<66&&z<-107||Math.abs(x-37)<4&&z>-103)continue
  const p=new V(x,height(x,z)-.05,z)
  for(let j=0;j<6;j++){
   const a=j*1.05+rnd(),h=.38+rnd()*.62
   b.tri(p,p.clone().add(new V(.06*sin(a),.02,.07*cos(a))),p.clone().add(new V(.22*cos(a)+.12,h,.2*sin(a))),new C(j%3?0xc2bd84:0x93a35e).multiplyScalar(.7+.5*rnd()))
  }
 }
 // Tide pools along the margins of the playable beach.
 if(spot<6&&!lac&&!hawaii&&spot!==2&&spot!==4)for(const side of [-1,1])for(const [x,z,r] of [[29,-48,1.53],[31,-47,1.15],[28,-46,.66],[34,-44,1.74],[37,-45,.71],[33,-49,.95],[54,-46,2.1],[55,-44,1.35]]){
  stones.add(side*x,height(side*x,z),z,r)
  walls.push([side*x,z,.82*r,.82*r])
 }
 const scenery=b.finish(true)
 root.add(scenery)
 const terrain=makeGround(root,spot,bakeShade(scenery.geometry,land,spot,stones,front,marks),north?gardens(root,land,height):uniforms.tex.value)
 const shadow=shadeBlob(.74);root.add(shadow)
 const stoneLod=stones.finish(),grass=grassDetail(scenery.geometry,grassStart)
 // Stones, rock masses, building details and pines all pick their detail per frame.
 const updateStones=camera=>{
  const frustum=stoneLod(camera)
  terrain(camera,frustum);grass(camera,frustum);marks?.update(camera,frustum)
 }
 const chart=beachSign(spot,height,marks?.solid)
 root.add(chart.root);walls.push(chart.wall)
 return {root,locals,shadow,walls,sign:chart,wash:marks?.wash,solid:marks?.solid,triangles:marks?.triangles,updateStones}
}
export function floorHeight(x,z,spot=3){
 const hut=campAt(spot).find(h=>abs(h.x-x)<2.95&&abs(z-campZ(spot))<2.8)
 if(spot===1&&z<=-70&&z>=-81.25&&[-76,-17,27,73].some(a=>abs(a-x)<1.9))return 1.43+4.27*Math.ceil((-z-70)/.417)/27
 return elevation(x,z,spot)+(hut?.132:0)
}
export function move(w,walls,dx,dz,dt,spot){
 const clear=(x,z)=>!walls.some(([a,b,r,t])=>abs(a-x)<r&&abs(b-z)<t)
 const mx=beachX(w.x+dx*dt,spot),mz=clamp(w.z+dz*dt,spot===2?-116:-96,-42)
 if(clear(mx,w.z))w.x=mx
 if(clear(w.x,mz))w.z=mz
}

