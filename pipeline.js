import * as T from 'three'
import {terrainDetail} from './detail.js'
import {fbm} from './cliff.js'
import {uniforms} from './ocean.js'
import {kit} from './landmarks.js'
import {smooth} from './session.js'

const {sin,cos,PI}=Math
const V=T.Vector3
const seed=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)

// Low, fluted volcanic foothills behind the narrow strip of houses.
// The second range curves out to meet the horizon beyond the end of the beach.
function foothills(root){
 const hills=[]
 for(const far of [false,true]){
  const g=new T.PlaneGeometry(1,1,far?180:300,far?60:90)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const u=p.getX(i),v=.5-p.getY(i)
   const x=u*(far?580:425)
   const z=(far?-264:-199)+(far?79:101)*v+(.00084*x*x)+(far?0:5*sin(.038*x))
   const ridge=fbm(x*.014,v*.85,0,45,5)
   const ridgeLine=(far?62:42)+15*sin(.022*x+.24)+8*sin(.061*x+1.6)+31*(ridge-.5)
   const ribs=fbm(.066*x+.6*sin(3*v+x*.021),v*2.7,.3,184,4)
   const ravine=(1-Math.abs(2*ribs-1))*smooth(.2,.52,v)
   const depth=1-smooth(.19,.99,v+.38*(ribs-.5)+.076*ravine)
   const elevation=(ridgeLine-8*ravine+4.8*(fbm(.23*x,.19*z,0,921)-.5))*depth
   const y=-6+elevation*smooth(0,.24,v)*(1-smooth(far?217:145,far?284:209,Math.abs(x)))
   p.setXYZ(i,x,y,z)
  }
  g.computeVertexNormals()
  const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
   vertexShader:`
    varying vec3 q,n;
    void main(){q=position;n=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}
   `,
   fragmentShader:`
    varying vec3 q,n;uniform sampler2D tex;uniform vec3 sun;
    void main(){
     vec2 uv=vec2(q.x,q.z-q.y);
     vec4 a=texture2D(tex,uv*.0043),b=texture2D(tex,uv*.029),c=texture2D(tex,uv*.088);
     float slope=1.-abs(n.y);
     float valley=a.g+.28*(b.g-.5);
     float light=max(0.,dot(normalize(n+.28*(b.gar-.5)),sun));
     vec3 grove=mix(vec3(.048,.151,.118),vec3(.39,.5,.186),smoothstep(.18,.84,valley));
     grove=mix(grove,vec3(.33,.24,.167),smoothstep(.58,.93,slope+.41*(a.a-.48)));
     grove*=.42+.96*light+.58*(c.g-.52)+.76*(b.a-.5);
     float haze=smoothstep(64.,305.,distance(q,cameraPosition));
     gl_FragColor=vec4(mix(grove,vec3(.625,.789,.89),.06+.59*haze),1.);
    }`
  })
  const mesh=new T.Mesh(g,mat)
  root.add(mesh);hills.push(terrainDetail(g,[48,far?299:246,395]))
 }
 return (camera,frustum)=>hills.forEach(update=>update(camera,frustum))
}

// Build an alpha atlas once. Individual leaflets follow the curve of
// the coconut frond, leaving daylight between the split tips.
function leafAtlas(){
 const rand=seed(734)
 const canvas=document.createElement('canvas')
 canvas.width=2048;canvas.height=1024
 const c=canvas.getContext('2d')
 for(let j=0;j<2;j++){
  c.save();c.translate(j*1024,0)
  c.beginPath();c.rect(0,0,1024,1024);c.clip()
  for(let i=0;i<130;i++){
   const t=i/130,x=25+t*900
   for(const s of [-1,1]){
    const len=(.61+.39*rand())*Math.pow(sin(.07+3*t),.59)
    if(rand()<.078)continue
    const u=x+len*(65+130*rand())+50*t,v=512+s*len*495
    const mid=512+s*len*390
    const l=21+rand()*19+(j?2:0)
    const paint=c.createLinearGradient(x,512,u,v)
    paint.addColorStop(0,'hsl(105,60%,'+l*.47+'%)')
    paint.addColorStop(.7,'hsl('+(70+rand()*33)+',57%,'+l+'%)')
    paint.addColorStop(1,'hsl(57,60%,'+(l+(j?18:7))+'%)')
    c.fillStyle=paint;c.beginPath();c.moveTo(x,512)
    c.quadraticCurveTo(x+len*41,mid,u,v)
    c.quadraticCurveTo(x+len*68,mid,x+14,512)
    c.fill()
   }
  }
  c.fillStyle='#849140';c.beginPath();c.moveTo(0,486);c.lineTo(1024,512);c.lineTo(0,538);c.fill()
  c.restore()
 }
 const map=new T.CanvasTexture(canvas);map.anisotropy=4;return map
}
function crownAtlas(){
 const rand=seed(321)
 const canvas=document.createElement('canvas')
 canvas.width=2048;canvas.height=512
 const c=canvas.getContext('2d')
 for(let i=0;i<4;i++){
  c.save();c.translate(i*512+256,256);c.beginPath();c.rect(-255,-255,510,510);c.clip()
  const clusters=[]
  for(let j=0;j<156;j++){
   const a=rand()*PI*2,r=196*Math.sqrt(rand())
   clusters.push([cos(a)*r,sin(a)*r,24+rand()*39])
  }
  for(const [x,y,r] of clusters.sort((a,b)=>b[1]-a[1])){
   const shade=16+rand()*10-y*.042
   for(let j=0;j<124;j++){
    const a=rand()*PI*2,d=Math.sqrt(rand())*r
    const l=shade-9*sin(a)*d/r+rand()*10-8
    c.fillStyle='hsl('+(i===2?79+rand()*16:91+rand()*38)+',42%,'+l+'%)'
    c.beginPath();c.ellipse(x+d*cos(a),y+d*sin(a),3+rand()*6,3+rand()*11,rand()*3,0,PI*2);c.fill()
   }
  }
  c.restore()
 }
 const map=new T.CanvasTexture(canvas);map.anisotropy=2;return map
}

function leaves(root,map){
 const xyz=[],uv=[],rgb=[],idx=[]
 function add(p,u,v,c){
  xyz.push(p.x,p.y,p.z);uv.push(u,v);rgb.push(c)
  return rgb.length-1
 }
 function bridge(i){idx.push(i,i+1,i+2,i+1,i+3,i+2)}
 function finish(){
  const g=new T.BufferGeometry()
  for(const [key,data,size] of [['position',xyz,3],['uv',uv,2],['tone',rgb,1]])g.setAttribute(key,new T.Float32BufferAttribute(data,size))
  g.setIndex(idx)
  const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{foliage:{value:map},time:uniforms.time},
   vertexShader:`
    attribute float tone;uniform float time;varying float shade,fog;varying vec2 st;
    void main(){
     st=uv;vec3 p=position;
     p.x+=.09*sin(p.z*.73+p.y*.63+time*1.72)*smoothstep(3.,16.,p.y);
     fog=smoothstep(23.,192.,distance(p,cameraPosition));
     shade=tone;
     gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
   fragmentShader:`
    varying vec2 st;varying float shade,fog;uniform sampler2D foliage;
    void main(){
     vec4 a=texture2D(foliage,st);
     if(a.a<.32-.125*fog)discard;
     vec3 c=a.rgb*shade/max(.58,a.a);
     gl_FragColor=vec4(mix(c,vec3(.615,.772,.864),.42*fog),1.);
    }`
  })
  root.add(new T.Mesh(g,m));return idx.length/3
 }
 return {add,bridge,finish}
}

let shrubAtlas
export function shrubs(root,rand){
 const crowns=leaves(root,shrubAtlas??=crownAtlas())
 function tuft(x,y,z,w,h,kind){
  const a=PI*rand(),tone=.76+.49*rand()
  for(let i=0;i<3;i++){
   const u=cos(a+i*PI/3)*w*.5,v=sin(a+i*PI/3)*w*.5
   for(const top of [0,1])for(const side of [-1,1]){
    const p=new V(x+side*u,y+top*h,z+v*side)
    const id=crowns.add(p,(kind+(side===1?.998:.002))*.25,top,(top?1.18:.51)*tone)
    if(top&&side===1)crowns.bridge(id-3)
   }
  }
 }
 return {tuft,finish:crowns.finish}
}

export function grove(root,height,walls,k,layout){
 const rand=seed(92834),fronds=leaves(root,leafAtlas()),{tuft,finish}=shrubs(root,rand)
 const shade=[]
 function palm(x,z,h){
  const y=height(x,z)-.23,lean=(rand()-.47)*h*.52,blow=h*(.04+rand()*.16)
  const base=t=>new V(x+lean*sin(t*1.52),y+h*t,z+blow*t*t)
  let p=base(0)
  for(let j=1;j<=9;j++){
   const t=j/9,q=base(t)
   k.branch(p,q,.205-.102*t,.194-.097*t,j%3?0x88755d:0x78634e)
   p=q
  }
  walls.push([x,z,.44,.44]);shade.push([p.x-h*.48,p.z+h*.54,3.8,2.4])
  for(let j=0;j<17;j++){
   const a=j*2.399+rand()*.41,l=3.1+rand()*1.59
   const down=j/17,w=l*(.118+.066*rand()),s=sin(a),c=cos(a)
   const light=(1.34-.5*down)*(.77+.47*rand())
   const skew=(rand()-.5)*1.4
   for(let i=0;i<=7;i++){
    const t=i/7,r=l*t*(.69+.41*sin(PI*down))
    const y=l*t*(1.12-.98*down-(.67+.26*down)*t)
    for(const side of [-1,1]){
     const v=new V(p.x+c*r-s*w*side,p.y+y+side*w*skew*t,p.z+s*r+c*w*side)
     const id=fronds.add(v,((j%2)+.002+.996*t)/2,side>0?1:0,light*(.67+.56*t))
     if(i&&side===1)fronds.bridge(id-3)
    }
   }
  }
 }
 function tree(x,z,h){
  const y=height(x,z)
  const a=new V(x,y-.25,z),b=new V(x+.35,y+h*.52,z)
  k.branch(a,b,h*.045,h*.024,0x584837)
  if(z> -98)walls.push([x,z,.57,.57])
  shade.push([x-2,z+2,h*.67,h*.48])
  for(let j=0;j<5;j++){
   const u=j*2.4,r=j?.27*h:0
   const top=new V(x+r*cos(u),y+h*(j?.71:.88),z+r*sin(u))
   k.branch(b,top,.147,.05,0x544238)
   tuft(top.x,top.y-h*.21,top.z,h*(.46+.33*rand()),h*(.36+.19*rand()),j%4)
  }
 }
 function northShore(){
 for(const s of [-1,1]){
  for(let i=0;i<13;i++){
   const x=s*(25+i*8.15+rand()*3.5),z=-76.5-rand()*5-3*sin(x*.14)
   palm(x,z,8.3+rand()*10.4)
   if(i%3===0)palm(x+s*2.4,z-1.6,8.2+rand()*6.9)
  }
  for(let j=0;j<7;j++)tree(s*(24.5+j*18),-83.6-rand()*4,7+rand()*5.4)
 }
 for(const x of [-21,-10,-6,9,21])palm(x,-82-rand()*4,10+rand()*6)
 for(let j=0;j<46;j++){
  const x=-137+6*j+rand()*3
  tree(x,-100-rand()*9,8+rand()*10.8)
 }
 for(let i=0;i<230;i++){
  const x=rand()*259-130,z=-108-rand()*12
  tuft(x,0,z,9+rand()*11,11+rand()*14,i%4)
 }
 for(let i=0;i<460;i++){
  const x=rand()*245-122,z=-76.8+2*sin(.19*x)-rand()*6.7
  if(Math.abs(x)<22||Math.abs(x+40)<2.7||Math.abs(x-59)<2.8)continue
  const w=2+rand()*3.5
  tuft(x,height(x,z)-.36,z,w,w*(.29+rand()*.39),i%4)
  shade.push([x,z,w*.62,w*.42])
 }
 // The shore bends away beyond the playable area.
 for(const side of [-1,1])for(let i=0;i<36;i++){
  const x=side*(130+i*1.94),z=-86-rand()*12-23*smooth(126,260,Math.abs(x))
  tuft(x,0,z,9+rand()*12,7+rand()*12,i%4)
  tuft(x,.3,z+7,10+rand()*8,5+rand()*5,i%4)
  if(i<24&&i%5===1)palm(x,z+8,12+rand()*7)
 }
 }
 if(layout)layout(palm,tree,tuft)
 else northShore()
 const triangles=fronds.finish()+finish()
 return {triangles,shadows(c){
  for(const [x,z,r,d] of shade){
   c.save();c.translate((x+80)*12.8,(z+116)*12.8);c.scale(r*12.8,d*12.8)
   const g=c.createRadialGradient(0,0,0,0,0,1)
   g.addColorStop(0,'#000e');g.addColorStop(.63,'#000a');g.addColorStop(1,'#0000')
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
 }}
}
export function lettering(root,x,y,z,w,h,words,paint,ink,angle=0){
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=Math.round(768*h/w)
 const c=canvas.getContext('2d')
 c.fillStyle=paint;c.fillRect(0,0,768,canvas.height)
 c.strokeStyle=c.fillStyle=ink;c.lineWidth=7;c.strokeRect(12,12,744,canvas.height-24)
 c.textAlign='center';c.textBaseline='middle'
 const L=(canvas.height-30)/words.length
 c.font='900 '+Math.floor(L*.84)+'px Arial'
 words.forEach((v,i)=>c.fillText(v,384,15+(i+.5)*L,676))
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 face.position.set(x,y,z);face.rotation.y=angle;root.add(face)
}

export function pipeline(root,height,walls,stones){
 const rand=seed(4182),hills=foothills(root)
 const k=kit(height),{box,hip,tube,quad}=k
 // Raised houses with shaded lanais, jalousies, posts and standing-seam roofs.
 const white=0xefe9d8,cedar=0x8c6542,wood=0x654730,glass=0x244e5e
 const palette=[0xbbdbd9,0xeee0bf,0x80a8af,0x86a593,0xd7b389,0xebebe3]
 for(const s of [-1,1])for(let i=0;i<6;i++){
  const x=s*(33+i*18),z=-89-rand()*4,y=height(x,z)-.38
  const w=10.6+rand()*3.3,d=8.4,floors=i%4===2?1:2,H=floors*2.96
  const paint=palette[(i+(s>0?1:0))%6],roof=[0x4c6e7c,0x997458,0xc0c7bf,0x485053][i%4]
  const front=z+d/2
  box(x,y+H*.5,z,w,H,d,paint,1)
  for(let f=0;f<floors;f++){
   const a=y+f*2.96
   box(x,a+.11,front+.95,w+.33,.25,2.36,cedar,5)
   box(x,a+1.55,front+.04,w-.39,2.55,.11,wood,5)
   for(let j=0;j<=4;j++){
    const u=x+w*(j/4-.5)
    box(u,a+1.5,front+1.99,.16,3.04,.16,white)
    if(j===4)break
    box(u+w/8,a+1.58,front+.125,w/4-.23,2.34,.12,glass,4)
    for(const dx of [.12,w*.125])box(u+dx,a+1.59,front+.22,.093,2.56,.12,white)
    box(u+w/8,a+2.35,front+.23,w/4,.092,.13,white)
    if(f)for(let l=1;l<10;l++)box(u+w*l/40,a+.64,front+2,.055,.91,.065,white)
   }
   if(f)box(x,a+1.11,front+2,w+.29,.11,.21,white)
   for(const side of [-1,1])for(const dz of [-2,1.3]){
    box(x+side*w/2,a+1.65,z+dz,.17,1.69,2.08,white)
    box(x+side*(w/2+.1),a+1.65,z+dz,.07,1.45,1.78,glass,4)
   }
  }
  box(x,y+H,z+1,w+1,.32,d+3.4,white)
  hip(x,y+H+.15,z+1,w+1.39,d+3.75,1.51+rand()*.77,roof,0)
  if(i%2===0)box(x+2,y+H+1.2,z-2.2,1.26,1.72,.92,paint,1)
  walls.push([x,z+1,w/2+.21,d/2+1.42])
 }

 // A white lifeguard lookout, red rescue board, pennant and steps.
 const x=-29,z=-65,y=height(x,z),red=0xc52c1a
 for(const a of [-1,1])for(const b of [-1,1]){
  const X=x+a*1.52,Z=z+b*1.16
  box(X,y+1.47,Z,.21,3.38,.21,white)
  k.branch(new V(X,y+.14,Z),new V(x-a*1.52,y+2.67,Z),.086,.086,white)
 }
 box(x,y+2.83,z,5.25,.25,4.52,white)
 box(x,y+3.46,z,3.66,1.05,2.77,white)
 box(x,y+4.57,z,3.62,1.21,2.71,0x34637a,4)
 for(let j=-2;j<=2;j++)box(x+j*.895,y+4.6,z+1.37,.096,1.21,.1,white)
 for(const a of [-1,1])for(const b of [-1,1])box(x+a*1.81,y+4.6,z+b*1.33,.105,1.21,.13,white)
 box(x,y+5.23,z,4.65,.18,3.86,white)
 hip(x,y+5.31,z,4.84,4.03,.47,0xebece3,0)
 for(let j=-3;j<=3;j++)box(x+j*.85,y+3.42,z+2.16,.06,.98,.06,white)
 for(const h of [3.36,3.9])box(x,y+h,z+2.16,5.18,.065,.07,white)
 for(let j=0;j<12;j++)box(x+2.03,y+.19+j*.23,z+4.25-j*.224,1.05,.14,.27,cedar,5)
 for(const side of [1,-1])k.branch(new V(x+2.03+side*.52,y+.97,z+4.36),new V(x+2.03+side*.52,y+3.86,z+1.62),.062,.062,white)
 tube(x-1.42,y+5.29,z,.036,.027,2.48,7,white)
 quad([x-1.4,y+7.61,z],[x+.25,y+7.35,z+.13],[x+.25,y+7.35,z+.13],[x-1.4,y+6.82,z],red)
 lettering(root,x,y+3.45,z+1.405,3.21,.67,['LIFEGUARD  27'],'#fff4d8','#c02c1d')
 for(let j=0;j<16;j++){
  const t=-1+2*j/16,u=t+.125
  const point=(v,sign)=>[x+v*1.79,y+1.46+sign*.26*Math.sqrt(1-v*v),z+1.4]
  quad(point(t,-1),point(u,-1),point(u,1),point(t,1),j===5||j===11?white:0xf05619)
 }
 walls.push([x,z,2.64,2.25],[x+2.04,z+3.28,.6,1.4])
 const signY=height(6,-69)
 box(6,signY+.98,-69,.086,2.1,.09,0xefbc43)
 lettering(root,6,signY+1.68,-68.93,.98,1.28,['BANZAI','PIPELINE','→'],'#00a4d5','#072e42')
 lettering(root,6,signY+1.68,-69.07,.98,1.28,['BANZAI','PIPELINE','←'],'#00a4d5','#072e42',PI)
 walls.push([6,-69,.43,.22])
 for(const [a,b] of [[-7,-87],[6,-89],[-13,-92],[14,-87]]){
  const h=height(a,b)
  for(const s of [-1,1]){
   box(a,h+.44,b+s*.72,2.38,.09,.32,0x267868)
   for(const t of [-1,1])box(a+t*.89,h+.36,b+s*.34,.11,.73,.11,wood)
  }
  box(a,h+.78,b,2.48,.1,.91,0x317862)
  walls.push([a,b,1.3,1])
 }
 for(const s of [-1,1])for(let i=0;i<32;i++){
  const x=s*(95+rand()*39),z=-46+rand()*6
  stones.add(x,-.38,z,.35+rand()*.84,true,true)
 }
 const forest=grove(root,height,walls,k)
 const housing=k.mesh(119)
 root.add(housing)
 return {meshes:[housing.userData.shadow],triangles:housing.userData.triangles+forest.triangles,shadows:forest.shadows,
  update(camera,frustum){hills(camera,frustum);housing.userData.update(camera)}}
}

