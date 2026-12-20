import {athlete} from './athlete.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const V=T.Vector3,pi=Math.PI,vec=a=>new V(...a)
const mat=(color,roughness=.45,map=null)=>new T.MeshStandardMaterial({color,roughness,map,side:T.DoubleSide})
function add(p,geo,m){
 const o=new T.Mesh(geo,m);p.add(o);o.castShadow=o.receiveShadow=true;return o
}
function ball(p,m,at,r){
 const o=add(p,new T.SphereGeometry(1,16,12),m)
 o.scale.set(...r);o.position.set(...at);return o
}
function cord(p,m,points,r,n=13){
 return add(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(vec)),n,r,6,false),m)
}
function atlas(draw,w=512,h=512){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const q=c.getContext('2d')
 draw(q)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}
function fuse(p){
 const parts=new Map()
 for(const o of p.children.slice()){
  if(!o.isMesh)continue
  o.updateMatrix()
  if(!parts.has(o.material))parts.set(o.material,[])
  parts.get(o.material).push(o.geometry.applyMatrix4(o.matrix))
  p.remove(o)
 }
 for(const [m,gs] of parts){
  add(p,mergeGeometries(gs),m)
  gs.forEach(g=>g.dispose())
 }
}
// One planform for the deck mesh, the rails and the silhouette at Mila's.
// t runs from the nose to the tail, s across the board from -1 to 1.
function boardPoint(type,t,s){
 const nose=1-t
 let w=.269*(1-nose**4)**.65*(1-.425*t**4),z=-1.095+t*2.08
 if(type==='longboard')w=.267*Math.sqrt(1-nose**8)*(1-.32*t**7)
 if(type==='fish'){
  w=.271*Math.sqrt(1-nose**5)*(1-.2*t**4)
  z-=.172*t**7*(1-Math.abs(s))
 }
 if(type==='gun')w=.262*(1-nose**3.6)**.86*(1-.88*t**4.4)
 const noseLift=type==='longboard'?.082:type==='gun'?.17:.14
 const dome=.047*Math.sqrt(Math.max(0,1-s*s))*Math.min(1,24*t)
 return [w*s,.007+noseLift*nose**8+.033*t**5+dome,z]
}
export function boardOutline(type){
 const points=[]
 for(const side of [-1,1])for(let i=0;i<=32;i++)points.push(boardPoint(type,side<0?i/32:1-i/32,side))
 points.splice(33,0,boardPoint(type,1,0))
 return 'polygon('+points.map(([x,,z])=>(50+x*180).toFixed(2)+'% '+((z+1.095)*100/2.08).toFixed(2)+'%').join(',')+')'
}
function surfboard(p,main,accent,dark,length,type){
 const logo=atlas(c=>{
  c.fillStyle='#fffae7';c.fillRect(0,0,512,1024)
  c.fillStyle=main
  for(let i=0;i<3;i++){c.beginPath();c.moveTo(0,135+i*42);c.lineTo(512,232+i*42);c.lineTo(512,248+i*42);c.lineTo(0,151+i*42);c.fill()}
  c.fillStyle='#0d2533';c.font='italic 900 49px Arial';c.textAlign='center'
  c.fillText('TATABEACH',256,144,248)
  c.fillRect(250,254,12,402)
  for(const [x,y] of [[214,370],[242,762]]){
   const shade=c.createRadialGradient(x,y,0,x,y,116);shade.addColorStop(0,'#1f293777');shade.addColorStop(1,'#24344400');c.fillStyle=shade;c.fillRect(x-116,y-116,232,232)
  }
  c.fillStyle='#172636';c.fillRect(12,664,488,333)
  for(let j=0;j<42;j++)for(let i=0;i<32;i++){
   c.fillStyle='#394451';c.fillRect(16+i*16+8*(j%2),671+j*8,12,5)
  }
  c.fillStyle=main;c.fillRect(248,664,16,333)
  c.fillRect(0,584,512,8);c.fillRect(0,600,512,28)
 },512,1024)
 const deck=mat(0xffffff,.27,logo),xy=[],uv=[],index=[],edges=[[],[]],tail=[]
 const N=48,W=24
 for(let j=0;j<=N;j++){
  const t=j/N
  for(let i=0;i<=W;i++){
   const s=i/W*2-1,k=xy.length/3
   const v=boardPoint(type,t,s)
   xy.push(...v);uv.push(.5+v[0]/.55,1-t)
   if(j===N)tail.push(v)
   if(i===0||i===W)edges[i===0?0:1].push(v)
   if(j&&i)index.push(k-W-2,k-1,k,k-W-2,k,k-W-1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xy,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals()
 add(p,g,deck)
 const hull=g.clone(),a=hull.attributes.position
 // Taper the underside into the deck all around, including the fish notch.
 for(let k=0;k<a.count;k++){
  const j=Math.floor(k/(W+1)),taper=Math.min(1,j/2,(N-j)/2)
  a.setY(k,a.getY(k)-.08*taper*Math.sin((k%(W+1))*pi/W))
 }
 hull.setIndex(index.reverse())
 hull.computeVertexNormals()
 const under=atlas(c=>{
  const wash=c.createLinearGradient(0,0,512,0)
  wash.addColorStop(0,'#e1d9bf');wash.addColorStop(.52,'#fffdf3');wash.addColorStop(1,'#eee8d7')
  c.fillStyle=wash;c.fillRect(0,0,512,1024)
  c.fillStyle='#987a56';c.fillRect(253,0,6,1024)
  c.fillStyle=main
  c.beginPath();c.moveTo(0,0);c.lineTo(512,0);c.lineTo(512,74);c.lineTo(0,187);c.fill()
  c.fillRect(0,883,512,41)
  c.fillStyle='#122436';c.fillRect(0,861,512,12)
  c.save();c.translate(256,276);c.scale(-1.6,1)
  c.beginPath();c.moveTo(-77,0);c.lineTo(0,-53);c.lineTo(77,0);c.lineTo(0,53);c.closePath();c.fill()
  c.fillStyle='#fff9ea';c.textAlign='center';c.font='italic 900 21px Arial';c.fillText('TATABEACH',0,7,111)
  c.restore()
 },512,1024)
 add(p,hull,mat(0xffffff,.34,under))
 for(let i of edges)cord(p,accent,i,.013,50)
 cord(p,accent,tail,.015,40)
 const fins=type==='fish'?[-.155,.155]:type==='longboard'?[0]:[-.11,0,.11]
 for(const x of fins){
  const fin=ball(p,dark,[x,-.045,x===0?.805:.67],[.011,type==='longboard'?.155:.108,.062])
  fin.rotation.x=-.44
 }
 const plug=type==='fish'?[.105,.075,.82]:[.02,.08,.92]
 p.userData.plug=vec(plug)
 const leash=cord(p,dark,[[.017,.152,.39/length],[.12,.285,.661],[.21,.159,.856],[.192,.134,.987],plug],.008,28)
 ball(p,accent,plug,[.026,.018,.024])
 p.remove(leash);fuse(p);p.add(leash);leash.name='leash'
}
export function makeSurfer(alt=false){
 const r=athlete(alt),deck=makeDeck({color:alt?'#15cabb':'#ff5324',width:1,length:1})
 r.root.add(deck)
 return {...r,board:r.root,deck,pose:r.surf}
}
export function makePaddler(alt){
 const r=athlete(alt)
 return {...r,person:r.root,animate:r.paddle}
}
export function makeDeck(b){
 const deck=new T.Group()
 surfboard(deck,b.color,mat(b.color,.3),mat(0x0b1621),b.length,b.type)
 deck.scale.set(b.width,1,b.length)
 return deck
}
export function pedestrian(alt){
 const r=athlete(alt)
 return {...r,pose:r.walk}
}
