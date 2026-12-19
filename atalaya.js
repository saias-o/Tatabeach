import * as T from 'three'
import {surfaces} from './pbr.js'
import {uniforms} from './ocean.js'
import {kit} from './landmarks.js'

const {PI,cos,sin}=Math
const limestone=1,seaWall=2,cut=3,slab=4,metal=5,glass=6,slate=7,tile=8,wood=9
const grey=0x9b9686,ochre=0xc0ad8e,pale=0xd4c4a8,iron=0x31423f,bronze=0xad8243
const riser=[0xbab5a8,0xbab4a5,0xcac1ab,0xb9b29f,0xafa695]
const rock=[0xb6ab95,0xc9bca1,0xc8b89e,0xbfac8e,0xa99d87]

// All the masonry is sampled in metres, including the walls below the steps.
// Staggered courses have independent joints, stone tones and eroded edges.
// Small tool marks and grain are from the game's CC0 rock and wall scans.
export function atalayaMaterial(lightMapView,townDepth){
 return new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,
 uniforms:{lightMapView:{value:lightMapView},townDepth:{value:townDepth},tex:uniforms.tex,sun:uniforms.sun,...surfaces(5,8,6)},
 vertexShader:`
  attribute float kind,ao;
  attribute vec2 face;
  varying vec2 uvFace;
  varying vec3 p,n,albedo;
  varying float mat;
  void main(){
   p=position;n=normal;mat=kind;uvFace=face;
   albedo=pow(color,vec3(.454545))*ao;
   gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
  }`,fragmentShader:`
  uniform mat4 lightMapView;
  uniform sampler2D townDepth,tex,masonry0,masonry1,masonry2,chips0,chips1,chips2,timber0;
  uniform vec3 sun;
  varying vec2 uvFace;
  varying vec3 p,n,albedo;
  varying float mat;
  float hash(vec2 p){
   vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
  }
  float shade(vec3 N){
   vec3 st=(lightMapView*vec4(p+.054*N,1.)).xyz*.5+.5;
   float shadow=0.;
   for(int i=0;i<4;i++){
    vec2 delta=(vec2(i%2,i/2)-.5)/2048.;
    float depth=texture2D(townDepth,st.xy+delta).r;
    shadow+=.25*smoothstep(.00022,.00074,st.z-depth);
   }
   return shadow;
  }
  void main(){
   vec3 V=normalize(cameraPosition-p),N=normalize(n);
   if(dot(N,V)<0.)N=-N;
   float shadow=shade(N);
   bool top=abs(N.y)>.71;
   vec3 U=top||abs(N.z)>abs(N.x)?vec3(1.,0.,0.):vec3(0.,0.,1.);
   vec3 W=top?vec3(0.,0.,1.):vec3(0.,1.,0.);
   vec2 q=vec2(dot(p,U),dot(p,W));
   float dist=length(cameraPosition-p);
   vec3 col=albedo;
   float spec=.03,gloss=16.,ao=1.;
   if(mat>.5&&mat<4.5){
    vec4 patches=texture2D(tex,q*vec2(.014,.028));
    vec4 grain=texture2D(tex,q*.176);
    vec4 grit=texture2D(tex,q*.55);
    vec2 stoneUV=q*vec2(.394,.327)+.18*patches.ag;
    vec3 chips=texture2D(chips0,stoneUV).rgb;
    vec3 prop=texture2D(chips2,stoneUV).rgb;
    vec3 micro=texture2D(chips1,stoneUV).xyz*2.-1.;
    float age=.61*patches.g+.39*grain.g;
    col*=.67+.55*chips.g+.22*grit.g;
    ao*=.75+.25*prop.r;
    if(mat<2.5&&!top){
     bool sea=mat>1.5;
     // Pick an irregular bond and erode the edges with long cracks and grit.
     vec2 st=q+(sea?.098:.038)*(grain.ag-.5)+(sea?.069:.022)*(grit.ga-.5);
     st.y+=.073*(patches.g-.5);
     float row=st.y/(sea?.417:.335),id=floor(row);
     float dx=mix(.50,.96,hash(vec2(id,3.)))*(sea?1.26:1.);
     float x=st.x/dx+13.*hash(vec2(id,6.));
     vec2 block=vec2(floor(x),id),f=fract(vec2(x,row))-.5;
     float rnd=hash(block),r=hash(block+76.);
     vec2 border=(.5-abs(f))*vec2(dx,sea?.417:.335);
     float gap=min(border.x,border.y)-.016*max(0.,abs(f.x)+abs(f.y)-.73)*4.;
     float aa=min(.026,.43*max(fwidth(q.x),fwidth(q.y)));
     float joint=1.-smoothstep(.004-aa,.017+aa,gap);
     vec2 bevel=sign(f)*(1.-smoothstep(vec2(.003),vec2(.056),border));
     vec2 uv=q*.327+vec2(rnd,r)*.683;
     vec3 stone=texture2D(masonry0,uv).rgb;
     vec3 rough=texture2D(masonry1,uv).xyz*2.-1.;
     float gritAO=texture2D(masonry2,uv).r;
     col*=mix(vec3(.895,.956,1.046),vec3(1.09,1.01,.92),rnd);
     col*=.81+.22*r+.27*(age-.36)+.41*(stone.g-.32);
     col=mix(col,vec3(.49,.464,.42)*(.88+.21*grit.g),.58*joint);
     ao*=(.73+.27*gritAO)*(1.-(sea?.27:.22)*joint);
     micro.xy=.41*micro.xy+.26*rough.xy+.35*bevel;
     if(sea){
      float wet=1.-smoothstep(.67,2.18,p.y+.91*(patches.a-.5)+.46*(grain.g-.4));
      float streak=texture2D(tex,vec2(q.x*.072,q.y*.012)).g;
      float moss=smoothstep(.55,.79,.38*streak+.43*grain.g+.23*patches.a+.33*wet+.08*joint);
      col*=mix(vec3(1.),vec3(.50,.558,.575),wet);
      col=mix(col,col*vec3(.58,.69,.32),moss*(.29+.48*wet));
      col*=1.-.23*smoothstep(.50,.79,streak+.11*age);
      spec+=.086*wet;
     }else{
      col*=.80+.20*smoothstep(6.6,9.5,p.y+patches.a);
      col*=.75+.38*age;
     }
    }else{
     float edge=min(uvFace.x,uvFace.y);
     col*=.81+.22*age+.17*grain.a;
     col*=.81+.19*smoothstep(0.,.019,edge);
     if(mat>3.5){
      col*=top?1.05:.79;
      col*=.65+.35*smoothstep(.1,2.6,p.y+.52*patches.g);
     }
     micro.xy*=.52;
    }
    N=normalize(N+U*micro.x+W*micro.y);
   }else if(mat>4.5&&mat<5.5){
    col*=.87+.28*texture2D(tex,q*.16).g;
    spec=.41;gloss=39.;
   }else if(mat>5.5&&mat<6.5){
    vec2 pane=(q.xy+vec2(q.y,-q.x))*4.8;
    vec2 edge=abs(fract(pane)-.5);
    float lead=smoothstep(.37,.49,max(edge.x,edge.y));
    col*=.74+.5*hash(floor(pane));
    col=mix(col,vec3(.065,.092,.102),.78*lead);
    col+=vec3(.125,.196,.221)*abs(V.y);
    spec=.37;gloss=23.;
   }else if(mat>6.5&&mat<8.5){
    bool red=mat>7.5;
    vec2 tile=vec2(q.x,p.y)*(red?vec2(4.4,6.1):vec2(5.,4.1));
    tile.x+=.5*mod(floor(tile.y),2.);
    col*=.84+.24*hash(floor(tile))-(red?.21:.12)*cos(fract(tile.x)*6.283);
    col*=.75+.25*smoothstep(.0,.13,fract(tile.y));
    col*=.82+.31*texture2D(tex,q*.12).a;
    spec=.08;
   }else if(mat>8.5){
    col*=texture2D(timber0,q.yx*.37).rgb*2.;
    col*=.68+.32*smoothstep(.01,.08,fract(q.x*4.5));
   }
   float diff=max(0.,dot(N,sun))*(1.-shadow);
   vec3 sky=vec3(.586,.656,.741)*(.91+.15*N.y);
   vec3 lit=col*(sky+vec3(.646,.52,.348)*diff)*ao;
   lit+=spec*pow(max(0.,dot(N,normalize(sun+V))),gloss)*diff;
   gl_FragColor=vec4(mix(lit,vec3(.669,.788,.846),.63*smoothstep(43.,217.,dist)),1.);
  }`})
}

// A stair has a continuous stone foundation and individually cut treads.
// The railing follows both flights and the flat landing.
function stairs(k){
 const {box,quad,tube,branch}=k
 const levels=[]
 let z=-53.5
 for(let i=0;i<34;i++){
  const depth=i===16?1.46:.371
  const y=1.04+i*(5.86/33),left=21.93
  const q=(x,h,t)=>[x,h,z+t*depth]
  quad(q(left,-1,0),q(left,-1,1),q(left,y-.16,1),q(left,y-.16,0),grey,seaWall,1,true)
  const split=.95+.26*sin(i*3.97)
  for(const [x,w] of [[left-.075,split],[left-.075+split,2.2-split]]){
   box(x+w/2,y-.101,z+.5*depth-.007,w-.007,.19,depth+.025,riser[(3*i)%5],slab)
   box(x+w/2,y-.026,z-.013,w-.009,.048,.045,riser[(3*i+1)%5],slab)
  }
  levels.push([z+.12,y])
  z+=depth
 }
 // A diagonal run of voussoirs caps the exposed edge of the foundation.
 for(let i=0;i<33;i++){
  const [a,y]=levels[i],[b,h]=levels[i+1]
  const stone=rock[(i*3)%5]
  const mixHeight=u=>y+(h-y)*u
  const P=(u,v)=>[21.9,mixHeight(u)-v,a+(b-a)*u]
  quad(P(0,.37),P(.984,.37),P(.984,.17),P(0,.17),stone,cut,1,true)
 }
 const posts=[0,3,6,9,12,15,16,17,20,23,26,29,32,33]
 for(const i of posts){
  const [a,y]=levels[i]
  tube(22,y-.01,a,.073,.071,.104,8,iron,metal)
  tube(22,y,a,.038,.038,1,8,iron,metal)
  tube(22,y+.9,a,.06,.06,.077,8,bronze,metal)
 }
 for(const i of [0,16,17]){
  const j=i===0?16:i===16?17:33
  for(const h of [.46,.97]){
   const at=n=>new T.Vector3(22,levels[n][1]+h,levels[n][0])
   const r=h<.5?.021:.045
   branch(at(i),at(j),r,r,iron)
  }
 }
 const end=z+(-31.5-z)*.5
 box(22.97,2.48,end,2.09,8.48,-31.5-z,grey,seaWall)
 box(22.97,6.8,end,2.23,.20,-31.5-z+.04,rock[2],slab)
}

function terrace(k){
 const {box,tube}=k
 const base=(x,z,w,d,y)=>{
  box(x,(y-2.2)/2,z,w,y+1.85,d,grey,seaWall)
  box(x,y-.22,z,w+.14,.12,d+.14,0x726f61,cut)
  box(x,y-.09,z,w+.25,.18,d+.25,rock[1],slab)
 }
 base(35,-55,22,47,6.9)
 base(45,-51,9,38,5.25)
 stairs(k)
 // Coping stones and low ironwork above the sea.
 for(let i=0;i<19;i++){
  const x=22.58+i*1.17
  box(x,7.19,-31.77,1.17,.61,.62,0xaea694,limestone)
  box(x,7.55,-31.77,1.163,.149,.77,rock[i%5],cut)
  if(i%2===0){
   box(x,7.81,-31.77,.36,1.14,.47,ochre,cut)
   box(x,8.37,-31.77,.49,.136,.6,pale,cut)
  }else for(let j=-3;j<=3;j++)tube(x+j*.287,7.62,-31.77,.022,.022,.67,6,iron,metal)
 }
 for(const y of [7.73,8.29])box(33.1,y,-31.77,21.14,.066,.066,iron,metal)
 for(let i=0;i<22;i++){
  const z=-32.31-1.81*i
  if(z> -39.3)continue
  box(24.26,7.15,z,.58,.54,1.808,grey,seaWall)
  box(24.26,7.48,z,.71,.13,1.802,rock[i%5],cut)
 }
 // Down to the boats. A wet lower flight is exposed above the waterline.
 for(let i=0;i<22;i++){
  const z=-31.88+i*.35,y=5.24-.244*i
  box(46,(y-1.28)*.5,z,2.53,y+.94,.35,grey,seaWall)
  box(46,y-.096,z,2.64,.188,.386,riser[i%5],slab)
  if(i%3===0)tube(47.19,y,z,.041,.041,.97,7,iron,metal)
 }
 k.branch(new T.Vector3(47.19,6.21,-31.88),new T.Vector3(47.19,1.086,-24.53),.046,.046,iron)
}

// Local coordinates are along the façade, up and outwards. The same stone
// dressing can run across a nave or wrap around the four sides of the tower.
function wall(k,x,y,z,a=0){
 const point=(u,h,d=0)=>[x+u*cos(a)-d*sin(a),y+h,z+u*sin(a)+d*cos(a)]
 const beam=(u,h,d,w,H,t,c=ochre,m=cut)=>k.box(...point(u,h,d),w,H,t,c,m,a)
 const ring=(u,h,d,r,w,c,m=cut,segments=32)=>{
  const at=(i,t)=>point(u+t*cos(i*2*PI/segments),h+t*sin(i*2*PI/segments),d)
  for(let i=0;i<segments;i++)k.quad(at(i,r),at(i+1,r),at(i+1,r-w),at(i,r-w),c,m,1,true)
 }
 return {point,beam,ring}
}

// True openings in the arcade and belfry. Each stone has a front, a return
// and an inner surface, with a second, narrower moulding set back inside.
function vault(k,plane,u,h,r,spring,style){
 const {point,beam,ring}=plane
 const pane=style==='window',bell=style==='bell'
 const a=h+spring,bow=pane?.55:0,R=bow+1,theta=Math.acos(bow/R)
 const rise=r*Math.sqrt(1+2*bow),cap=a+rise+.34
 const curve=(t,d,depth)=>{
  const angle=(1-Math.abs(t))*theta
  const side=Math.sign(t)
  return point(u+side*((r*R+d)*cos(angle)-r*bow),a+(r*R+d)*sin(angle),depth)
 }
 const blocks=pane?14:12
 const sill=pane?.025:-.58
 const front=pane?.265:.195
 for(let i=0;i<blocks;i++){
  const start=2*i/blocks-1,end=2*(i+1)/blocks-1
  const c=rock[(i*3+2)%5],size=i===blocks/2||i===blocks/2-1?.237:.18
  const P=(d,t=front)=>curve(start,d,t),Q=(d,t=front)=>curve(end,d,t)
  const yTop=point(0,cap)[1],upper=p=>[p[0],yTop,p[2]]
  if(!pane)k.quad(P(0,0),Q(0,0),upper(Q(0,0)),upper(P(0,0)),ochre,limestone,1,true)
  k.quad(P(0),Q(0),Q(size),P(size),c,cut,1,true)
  k.quad(P(size),Q(size),Q(size,0),P(size,0),c,cut,.87,true)
  k.quad(P(0),Q(0),Q(0,sill),P(0,sill),c,cut,.68,true)
  k.quad(P(0,front-.05),Q(0,front-.05),Q(-.059,front-.119),P(-.059,front-.119),pale,cut,.84,true)
  if(pane){
   const centre=point(u,a,.027)
   k.quad(P(0,.027),Q(0,.027),centre,centre,0x354956,glass,1,true)
  }
 }
 for(const s of [-1,1]){
  const v=u+s*(r+.09)
  beam(v,h+spring/2,(front+sill)*.5,.18,spring,front-sill,rock[2],cut)
  beam(v,a-.035,.087,.28,.136,.42,pale)
  beam(v,h+.075,.087,.25,.16,.41,rock[0])
  beam(u+s*(r-.031),h+spring/2,front-.103,.066,spring,.079,rock[0])
 }
 if(pane){
  beam(u,h+spring/2,.017,2*r,spring,.018,0x384b53,glass)
  beam(u,h-.05,.157,2*r+.62,.17,.48,pale)
  beam(u,h+spring/2,.127,.089,spring,.15,pale)
  for(let i=1;i<=5;i++)beam(u,h+i*spring/5,.044,2*r,.035,.046,0x252f35,metal)
  // Two lancets and an oculus under the pointed head.
  for(const s of [-1,1]){
   const at=(i,radius)=>point(u+s*r/2+radius*cos(i*PI/10),a+radius*sin(i*PI/10),.153)
   for(let j=0;j<10;j++)k.quad(at(j,r*.51),at(j+1,r*.51),at(j+1,r*.41),at(j,r*.41),pale,cut,1,true)
  }
  ring(u,a+r*.799,.157,r*.313,.067,pale)
  ring(u,a+r*.799,.119,r*.234,r*.234,0x795b36,glass)
 }else if(bell){
  beam(u,h+1.63,-.44,1.48,.21,.23,0x725239,wood)
  for(const [dy,b,t,H] of [[.55,.47,.35,.15],[.70,.35,.258,.49],[1.19,.258,.125,.18],[1.37,.091,.091,.31],[.395,.064,.06,.24]]){
   k.tube(...point(u,h+dy,-.44),b,t,H,12,bronze,metal)
  }
  k.tube(...point(u,h+.305,-.44),.111,.108,.13,9,iron,metal)
  for(const height of [.21,.48])beam(u,h+height,-.02,r*2,.056,.075,iron,metal)
 }
}

function clockFace(){
 const canvas=document.createElement('canvas'),s=384
 canvas.height=canvas.width=s
 const c=canvas.getContext('2d')
 c.translate(s/2,s/2)
 const enamel=c.createRadialGradient(-56,-39,30,0,0,191)
 enamel.addColorStop(0,'#fffae7');enamel.addColorStop(.82,'#e1d3ac');enamel.addColorStop(1,'#968769')
 c.fillStyle=enamel;c.fillRect(-192,-192,s,s)
 c.strokeStyle=c.fillStyle='#242729';c.textAlign='center';c.textBaseline='middle'
 for(const r of [102,175,182]){
  c.beginPath();c.arc(0,0,r,0,PI*2);c.lineWidth=r===182?9:3;c.stroke()
 }
 c.font='bold 43px Georgia,serif'
 const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
 for(let i=0;i<60;i++){
  const main=i%5===0
  c.fillRect(main?-4:-1.6,-173,main?8:3.2,main?15:7)
  if(main)c.fillText(roman[i/5],0,-130,65)
  c.rotate(PI/30)
 }
 for(const [angle,r,w] of [[-.95,94,12],[.952,149,8]]){
  c.save();c.rotate(angle)
  c.beginPath();c.moveTo(0,-r);c.lineTo(w,-.6*r);c.lineTo(.64*w,34);c.lineTo(-.64*w,34);c.lineTo(-w,-.6*r);c.fill()
  c.restore()
 }
 c.beginPath();c.arc(0,0,16,0,PI*2);c.fill()
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({map})
}

function santaMaria(k){
 const {box,hip,tube,frustum,branch}=k
 const x=30.22,z=-41,y=6.9
 const stone=0xc4b197,slates=0x46525b,tiles=0xb75c3c
 // Buttresses, projecting cornice, leaded windows and the sea-facing porch.
 box(38.65,y+5.73,z,13.83,11.46,10.25,stone,limestone)
 hip(38.65,y+11.51,z,14.93,11.47,3.04,tiles,tile)
 for(const [h,w,d,t,c] of [[11.44,14.63,11.04,.26,pale],[11.17,14.33,10.69,.13,rock[2]],[11,14.02,10.5,.16,ochre]]){
  box(38.65,y+h,z,w,t,d,c,cut)
 }
 const north=wall(k,0,y,z+5.13)
 for(let i=0;i<4;i++){
  const X=33.55+3.89*i
  for(const [h,width,depth,H] of [[0,1.02,1.85,4.1],[4.12,.876,1.4,3.41],[7.54,.718,1.02,3.1]]){
   box(X,y+h+.5*H,z+5.25,width,H,depth,stone,limestone)
   frustum(X,y+h+H-.19,z+5.25,width+.18,depth+.26,width-.02,depth-.08,.36,pale,cut)
  }
  if(i<3)vault(k,north,X+1.945,4.4,.84,3.97,'window')
 }
 const portico=wall(k,0,y,z+7.61)
 hip(39.15,y+3.37,z+6.32,14.2,3.55,.95,tiles,tile)
 box(39.15,y+3.26,z+6.34,13.93,.23,3.41,rock[3],cut)
 for(let i=0;i<8;i++){
  const X=32.64+i*1.86
  box(X,y+1.6,z+7.19,.55,3.2,.88,ochre,limestone)
  if(i<7){
   vault(k,portico,X+.93,0,.697,2.13,'portico')
   box(X+.93,y+1.195,z+5.16,1.36,2.39,.12,0x5c4235,wood)
  }
 }
 // The belfry stops at an open gallery above the clock.
 box(x,y+7.11,z,6.35,14.22,6.35,0xc0ad94,limestone)
 box(x,y+15.99,z,3.66,3.85,3.66,0x362f2b,limestone)
 for(const [h,w,t,c] of [[.46,6.96,.92,grey],[1,6.76,.18,pale],[5.41,6.58,.15,rock[3]],[10.61,6.61,.14,rock[3]],[10.83,6.81,.224,pale],[14,6.69,.18,rock[1]],[14.22,6.91,.236,pale],[17.71,6.46,.65,rock[1]],[18.06,6.77,.16,rock[2]],[18.27,7.02,.261,pale]]){
  box(x,y+h,z,w,t,w,c,cut)
 }
 for(const sx of [-1,1])for(const sz of [-1,1]){
  for(let i=0;i<38;i++){
   const w=i%2?.54:.77
   box(x+sx*(3.28-w*.5),y+.236+i*.468,z+sz*(3.28-(1.31-w)*.5),w,.461,1.31-w,rock[(i*3+(sx+1))%5],cut)
  }
  const u=x+sx*2.821,v=z+sz*2.821
  box(u,y+15.89,v,.85,3.13,.85,stone,limestone)
  box(u,y+18.74,v,.83,.76,.83,stone,cut)
  box(u,y+19.15,v,.93,.17,.93,pale,cut)
  tube(u,y+19.25,v,.575,.048,2.18,8,slates,slate)
  tube(u,y+21.4,v,.063,.029,.42,8,bronze,metal)
 }
 for(let side=0;side<4;side++){
  const a=side*PI/2
  const f=wall(k,x-sin(a)*3.175,y,z+cos(a)*3.175,a)
  const {beam,ring}=f
  if(side!==3){
   ring(0,12.41,.054,1.35,1.35,rock[2])
   ring(0,12.41,.076,1.255,1.255,0x584c38,metal)
   ring(0,12.41,.107,1.16,.11,bronze,metal)
   ring(0,12.41,.123,1.085,.06,0x282e29,metal)
  }
  if(side===1||side===2){
   vault(k,f,0,6.28,.55,2.73,'window')
   beam(0,2.47,.05,1.91,3.64,.13,0x584033,wood)
   beam(0,4.36,.1,2.32,.27,.54,pale)
  }
  for(const [u,w] of [[-2.27,1.08],[0,.524],[2.27,1.08]])beam(u,15.92,-.396,w,3.24,.8,stone,limestone)
  for(const s of [-1,1])vault(k,f,s,14.32,.75,2.084,'bell')
  for(let i=-6;i<=6;i++)beam(i*.472,17.92,.109,.19,.3,.26,rock[3])
 }
 hip(x,y+18.4,z,6.73,6.73,2.15,slates,slate)
 tube(x,y+19.15,z,2.41,1.77,1.14,8,slates,slate)
 tube(x,y+20.29,z,1.77,.06,8.07,8,slates,slate)
 for(let i=0;i<8;i++){
  const a=i*PI/4
  const v=(h,r)=>new T.Vector3(x+r*cos(a),y+h,z+r*sin(a))
  branch(v(20.24,1.81),v(28.34,.06),.041,.019,iron)
 }
 tube(x,y+28.27,z,.178,.12,.34,10,bronze,metal)
 box(x,y+29.33,z,.135,2.1,.135,iron,metal)
 for(const a of [0,PI/2])box(x,y+29.63,z,1.08,.124,.119,iron,metal,a)
 return {x,y:y+12.41,z}
}

export function atalaya(root){
 const k=kit(()=>-10)
 terrace(k)
 const tower=santaMaria(k)
 const dial=clockFace(),face=new T.CircleGeometry(1.055,48)
 for(let side=0;side<3;side++){
  const a=side*PI/2,mesh=new T.Mesh(face,dial)
  mesh.position.set(tower.x-sin(a)*3.312,tower.y,tower.z+cos(a)*3.312)
  mesh.rotation.y=-a;mesh.layers.enable(1);root.add(mesh)
 }
 return k.mesh(112)
}
