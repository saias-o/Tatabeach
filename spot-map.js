import * as T from 'three'
import {spots} from './career.js'
import {channels,channelX,currentAt,lineup,longSide,beachCurve,section,clamp,paddleSpeed} from './session.js'

// Seen from the beach, +Z is up and +X is on the left. Keep the two
// sides of the physical sign and the enlarged chart in that orientation.
const width=1200,height=820,ink='#082c40',paper='#fff2d6',mint='#77f7dd',gold='#ffcf46'
const signX=2.75,signZ=-54.5
const meters=v=>v.toFixed(1).replace('.',',')+' m/s'
export const peakX=spot=>spot===8?7:0

function drawMap(canvas,spot,solid,player){
 canvas.width=width;canvas.height=height
 const c=canvas.getContext('2d'),paths=channels[spot]
 const far=Math.max(60,...paths.map(p=>p.reach),player?player.z-lineup:0)
 const X=x=>600-4.48*x,Y=z=>z>lineup?365-218*(z-lineup)/far:365+(lineup-z)*3.56
 const line=(points,color,size,dash=[])=>{
  c.strokeStyle=color;c.lineWidth=size;c.setLineDash(dash);c.beginPath()
  for(const [x,y] of points)c.lineTo(x,y)
  c.stroke();c.setLineDash([])
 }
 const dot=(x,y,r,color)=>{
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 const text=(s,x,y,size,color,align='center')=>{
  c.font='900 '+size+'px Arial, sans-serif';c.textAlign=align;c.textBaseline='middle'
  c.fillStyle=color;c.fillText(s,x,y)
 }
 const tag=(s,x,y,color)=>{
  c.font='900 26px Arial, sans-serif'
  const w=c.measureText(s).width+30
  c.fillStyle=ink;c.beginPath();c.roundRect(x-w/2,y-22,w,44,12);c.fill()
  text(s,x,y+1,26,color)
 }
 const arrow=(x,y,a,color,size)=>{
  c.save();c.translate(x,y);c.rotate(a)
  line([[-size*.6,0],[0,-size*.66],[size*.6,0]],color,size*.26)
  line([[0,-size*.46],[0,size]],color,size*.26);c.restore()
 }
 c.lineCap=c.lineJoin='round'
 c.fillStyle=ink;c.fillRect(0,0,width,height)
 const sea=c.createLinearGradient(0,94,0,667)
 sea.addColorStop(0,'#074267');sea.addColorStop(.58,'#098e9b');sea.addColorStop(1,'#58c8b3')
 c.fillStyle=sea;c.fillRect(0,94,width,588)
 c.save();c.beginPath();c.rect(0,94,width,588);c.clip()
 for(let x=-120;x<=120;x+=20)line([[X(x),94],[X(x),660]],'#efffff21',2)
 for(let z=-24;z<lineup+far;z+=20)line([[0,Y(z)],[width,Y(z)]],'#efffff2a',2)
 // Plot the actual breaking sections. The white lines stop at the deep cuts.
 for(const z of [lineup+13,lineup,lineup-19,lineup-37,lineup-55]){
  const w={center:peakX(spot),left:spot===8,phase:z,spot,z,size:3.5}
  let prev
  for(let x=-125;x<=125;x++){
   const p=section(w,x),point=[X(x),Y(p.z)]
   if(prev&&p.broken>.08){
    line([prev,point],'#ecfffc',p.broken*(z===lineup?11:6))
    line([prev,point].map(([u,v])=>[u,v+8+3*Math.sin(x*1.6)]),'#d0fffbc0',p.broken*3)
   }
   prev=point
  }
 }
 for(const p of paths){
  const color=p.speed>paddleSpeed?gold:mint
  const route=Array.from({length:101},(_,i)=>{
   const z=-44+(44+lineup+p.reach)*i/100
   return [X(channelX(p,z)),Y(z)]
  })
  line(route,'#06364bba',p.radius*8.96+13)
  line(route,'#052c48',p.radius*8.96)
  line(route,color+'94',4,[6,10])
  for(const z of [-32,1,lineup-3,lineup+p.reach*.48,lineup+p.reach]){
   const x=channelX(p,z)
   const a=Math.atan2(X(channelX(p,z+1))-X(channelX(p,z-1)),Y(z-1)-Y(z+1))
   arrow(X(x),Y(z),a,color,21)
  }
  tag(meters(p.speed),X(channelX(p,18)),Y(18),color)
 }
 // Nearshore feeder currents and the return flow outside the channels.
 for(const x of [-110,-82,-54,-21,21,54,82,110])for(const z of [-21,lineup+21]){
  const flow=currentAt(spot,x,z)
  if(flow.channel>.05||Math.abs(flow.vx)<.21||solid?.(x,z))continue
  arrow(X(x),Y(z),Math.atan2(-flow.vx,flow.vz),'#ccfffdad',14)
 }
 // Rasterise solid terrain from the same collision mask used by the board.
 if(solid){
  c.fillStyle='#aa936e'
  for(let z=-44;z<lineup+far;z++)for(let x=-125;x<=125;x++){
   if(solid(x,z))c.fillRect(X(x)-2,Y(z+1),5,Math.ceil(Y(z)-Y(z+1)))
  }
 }
 if(spot===6)line([[X(34),Y(-44)],[X(34),Y(64)]],'#b49169',27)
 const shore=Array.from({length:301},(_,i)=>[i*4,Y(-44-beachCurve((600-i*4)/4.48,spot))])
 line(shore,paper,14)
 c.lineTo(width,700);c.lineTo(0,700);c.fillStyle=paper;c.fill()
 c.restore()
 c.fillStyle=paper;c.fillRect(0,681,width,44)
 text('P L A G E',40,692,24,ink,'left')
 text('L A R G E',600,133,23,paper)
 const px=X(peakX(spot)),py=Y(lineup),side=-longSide(spot)
 // Follow the long shoulder, viewed from the sand. Use white to keep
 // this ride distinct from the mint and yellow currents.
 const ride=Array.from({length:31},(_,i)=>[px+side*(26+11*i),py+15+1.6*i+.038*i*i])
 line(ride,ink,7);line(ride,paper,4)
 const [tx,ty]=ride.at(-1)
 arrow(tx,ty,side*1.9,paper,16)
 tag('LONGUE SECTION',px+side*220,py-55,paper)
 dot(px,py,21,ink);dot(px,py,15,gold);dot(px,py,6,ink)
 tag('PIC',px,py-55,gold)
 if(player){
  const x=X(player.x),y=Y(clamp(player.z,-52,lineup+far))
  dot(x,y,21,paper);dot(x,y,16,'#f34f28')
  arrow(x,y,player.h-Math.PI,paper,11)
 }else{
  dot(X(signX),690,13,'#f34f28')
  text('PANNEAU',X(signX)+25,692,22,ink,'left')
 }
 text((spot===3?'Teahupo’o':spots[spot]).toUpperCase(),38,51,48,paper,'left')
 text('CHENAUX & COURANTS',1160,52,29,mint,'right')
 arrow(52,770,0,mint,16);text('Chenal',80,773,26,paper,'left')
 arrow(296,770,0,gold,16);text('Courant fort',324,773,26,paper,'left')
 line([[630,775],[645,768],[660,775],[675,768]],paper,5)
 text('Déferlement',697,773,26,paper,'left')
 dot(982,772,12,'#f34f28');text(player?'Toi':'Panneau',1008,773,26,paper,'left')
}

export function beachSign(spot,ground,solid){
 const root=new T.Group()
 root.position.set(signX,ground(signX,signZ),signZ)
 const board=document.createElement('canvas')
 drawMap(board,spot,solid)
 const map=new T.CanvasTexture(board)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const face=new T.MeshBasicMaterial({map})
 const timber=new T.MeshStandardMaterial({color:0x805133,roughness:.94})
 const cap=new T.MeshStandardMaterial({color:0xde9c59,roughness:.82})
 const box=(x,y,z,w,h,d,m)=>{
  const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m)
  mesh.position.set(x,y,z);root.add(mesh)
 }
 for(const x of [-1.04,1.04]){
  box(x,1.03,0,.15,2.77,.16,timber)
  box(x,2.41,0,.18,.07,.19,cap)
 }
 box(0,1.45,0,2.58,1.81,.18,timber)
 box(0,2.38,0,2.76,.09,.33,cap)
 box(0,.54,0,2.68,.09,.25,cap)
 const panel=new T.PlaneGeometry(2.48,2.48*height/width)
 for(const dir of [-1,1]){
  const mesh=new T.Mesh(panel,face)
  mesh.rotation.y=dir===1?0:Math.PI;mesh.position.set(0,1.45,.094*dir)
  root.add(mesh)
 }
 return {root,wall:[signX,signZ,1.61,.45],
  near:(x,z)=>Math.hypot(x-signX,z-signZ)<3.15,
  read:(canvas,player)=>drawMap(canvas,spot,solid,player)}
}
