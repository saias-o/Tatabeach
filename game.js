import {bakeClouds} from './atmosphere.js'
import {Session,angle,section,curlAt,lineup,currentAt,channelX,exitMoves,paddleSpeed} from './session.js'
import {peakX} from './spot-map.js'
import {createBreak} from './break.js'
import {OceanAudio} from './ambience.js'
import {Career,spots,regions,boards,coreCount} from './career.js'
import {journal} from './journal.js'
import {campAt,campZ,beachX,move,floorHeight,makeIsland} from './island.js'
import {makeDeck,pedestrian,makePaddler,boardOutline} from './rider.js'
import * as T from 'three'
import {uniforms,makeWorld,seaLevel,sun,clock,travel,rider,wind} from './ocean.js'
import {makeSurfer} from './rider.js'
import {reflections,droplets} from './finish.js'
import {coast} from './coast.js'
import {spray} from './spray.js'
import {homeMenu,homeSpot,showCredits} from './menu.js'
import {pauseMenu} from './pause.js'
const $=s=>document.getElementById(s)
const destinations=$('destination')
spots.forEach((v,i)=>destinations.add(new Option(v,i)))
destinations.onchange=()=>destinations.blur()
const V=T.Vector3,lerp=T.MathUtils.lerp,clamp=T.MathUtils.clamp
$('boot').textContent="WebGL 2 requis. Activez l’accélération graphique du navigateur."
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
document.body.prepend(renderer.domElement)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,1,.05,350)
scene.add(new T.HemisphereLight(0xffe6f4,0x69bfdf,1.78))
const key=new T.DirectionalLight(0xffba79,3.48);key.position.copy(sun).multiplyScalar(5);scene.add(key,key.target)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
key.castShadow=true
Object.assign(key.shadow.camera,{left:-1.55,right:1.55,bottom:-1.5,top:1.5,near:1,far:9})
key.shadow.camera.updateProjectionMatrix()
key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.006;key.shadow.bias=-.0002
const fill=new T.DirectionalLight(0xffeddb,1.7);fill.position.set(-5,5,1);scene.add(fill)
bakeClouds(renderer,uniforms)
const hero=makeWorld(scene),water=createBreak(scene,hero)
const shore=coast(scene)
const drops=droplets(scene)
const riders=[makeSurfer(),makeSurfer(true)]
let chosen=0
try{chosen=localStorage.getItem('Tatabeach.rider')==='1'?1:0}catch{}
for(let i=0;i<2;i++){
 scene.add(riders[i].board)
 riders[i].board.visible=i===chosen
}
let saved=chosen,preview=0,view=0,headZoom=0,viewAngle=0
const views=document.querySelectorAll('[data-view]')
function changeView(i){
 view=i
 views.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.view===view)))
}
views.forEach(b=>b.onclick=()=>changeView(+b.dataset.view))
function chooseRider(i){
 chosen=i
 riders.forEach((r,j)=>r.board.visible=j===chosen)
 const name=i?'Naïa':'Kaï'
 $('name').textContent=name
 $('profile').textContent=name.toUpperCase()
 $('swatch').style.background=i?'#15cabb':'#ff5324'
 $('kit').textContent=i?'N° 17   ·   Lagon':'N° 07   ·   Corail'
}
chooseRider(chosen)
const fx=spray(scene)
const prone=[makePaddler(false),makePaddler(true)]
for(const p of prone){scene.add(p.person);p.person.visible=false}
const mirror=reflections(renderer,scene,camera,shore.land,shore.craft,[...riders,...prone.map(p=>({board:p.person}))],[])
let resolution=1,reflectionIndex=0
function resize(){
 camera.aspect=innerWidth/innerHeight
 camera.updateProjectionMatrix()
 const ratio=Math.min(1.7,devicePixelRatio,Math.sqrt(2350000/(innerWidth*innerHeight)))*resolution
 renderer.setSize(innerWidth*ratio,innerHeight*ratio,false)
 fx.px.value=innerHeight*ratio
 if(renderer.info.render.frame>1)renderer.render(scene,camera)
}
window.addEventListener('resize',resize)
resize()
let mode='menu',x=0,vx=0,air=0,spin=0,chase=0
function height(x,z=0){return seaLevel(x,z,clock.value)}
function showFrame(dt){
 const t=clock.value
 const {body,board,arms,head,controls,pose}=riders[chosen]
 uniforms.chase.value=chase;shore.update(t,travel.value)
 drops(dt,fx.px.value,fx.splash.value>1,mode==='ride')
 let menu=1-chase
 const y=height(x)+air+.008
 rider.value.set(x,y,0)
 board.position.copy(rider.value)
 key.target.position.set(x,y+.76,0);key.position.copy(key.target.position).addScaledVector(sun,5)
 preview=lerp(preview,mode==='closet'?1:0,1-Math.exp(-dt*6))
 if(preview<.0001)preview=0
 board.rotation.order='YXZ'
 board.rotation.set(.044+(height(x,.42)-height(x,-.42))*-.91+.16*air,-vx*.087+.12*menu+spin,Math.atan((height(x+.19)-height(x-.19))/.38)*(.9-.51*air)-vx*.034)
 body.rotation.z=.038*Math.sin(t*2.7)+vx*.035-board.rotation.z*.38
 controls.rotation.y=.36-.076*vx+.16*Math.sin(.63*t)+preview*.15
 controls.rotation.x=.066+.061*Math.cos(t*1.72)
 arms.forEach((pivot,i)=>{
  const sign=i===0?-1:1
  pivot.rotation.x=.15*Math.sin(2.15*t)+.079*vx+sign*(.16*air-.06)
  pivot.rotation.z=.085*Math.cos(2.63*t+sign)-.09*air-.15*fx.splash.value
 })
 body.rotation.y=.048*Math.cos(t*2)
 pose(t,vx,air,fx.splash.value)
 fx.air.value=air;wind.value=vx*.31+.4*menu
 const vertical=clamp(1.32-camera.aspect,0,.7)
 const cx=lerp(-3.68-vertical,-1.08+.73*x,chase),cy=lerp(1.68+.08*Math.sin(t*.62),2.28+height(x)*.78+air*.52,chase)
 camera.position.set(cx,cy,lerp(3.36+vertical*1.6,4.25,chase))
 camera.fov=lerp(51+vertical*12,59+Math.abs(vx)*.74+vertical*16,chase)
 camera.updateProjectionMatrix()
 camera.lookAt(lerp(-1.42+vertical*3.94,x*.85+.51,chase),lerp(1.58+vertical*1.44,.95+height(x)*.57+air*.67,chase),lerp(-2,-3.3,chase))
 if(preview>0){
  const portrait=camera.aspect<.8
  const zoom=preview
  const angle=.39*Math.sin(t*.47)-.26
  const near=portrait?4.7:Math.max(2.84,4.76/camera.aspect)
  const target=new V(-.13,.91+y,-.13)
  const eye=target.clone().add(new V(-near*Math.cos(angle),.26,near*Math.sin(angle)))
  const forward=target.clone().sub(eye).normalize()
  target.addScaledVector(new V(-forward.z,0,forward.x),portrait?.1:-.149*camera.aspect*near)
  if(portrait)target.y-=.91
  const aim=camera.getWorldDirection(new V()).multiplyScalar(5).add(camera.position)
  camera.position.lerp(eye,zoom)
  camera.lookAt(aim.lerp(target,zoom))
 }
 const close=mode==='closet'&&view>0
 const ease=1-Math.exp(-dt*8)
 const desired=view===1?Math.PI/2:Math.PI/4
 viewAngle=close&&headZoom<.01?desired:lerp(viewAngle,desired,ease)
 headZoom=lerp(headZoom,close?1:0,ease)
 if(headZoom>.001){
  const portrait=camera.aspect<.8
  const origin=head.getWorldPosition(new V()),q=head.getWorldQuaternion(new T.Quaternion())
  const height=portrait?1.06:Math.max(.76,.84/camera.aspect)
  const radius=height/(2*Math.tan(camera.fov*Math.PI/360))
  const eye=origin.clone().add(new V(-Math.sin(viewAngle),.022,-Math.cos(viewAngle)).applyQuaternion(q).multiplyScalar(radius))
  const right=origin.clone().sub(eye).cross(camera.up).normalize()
  const focus=origin.clone().addScaledVector(right,portrait?0:-.177*height*camera.aspect)
  focus.y-=height*(portrait?.188:.059)
  const aim=camera.getWorldDirection(new V()).multiplyScalar(radius).add(camera.position)
  camera.position.lerp(eye,headZoom);camera.lookAt(aim.lerp(focus,headZoom))
 }
 camera.rotateZ(lerp(.025,-vx*.014,chase)*(1-headZoom))
 if(resolution>.73||reflectionIndex++%2===0)mirror()
 renderer.render(scene,camera)
}
// Session
const leashPts=Array.from({length:18},()=>new V())
const rope=new T.Line(new T.BufferGeometry().setFromPoints(leashPts),new T.LineBasicMaterial({color:0x101a22}))
rope.visible=false;rope.frustumCulled=false;scene.add(rope)
function updateLeash(person,deck,cuff){
 const a=cuff?cuff.getWorldPosition(new V()):person.localToWorld(new V(.09,.195,.95))
 const b=deck.localToWorld(deck.userData.plug.clone())
 const pos=rope.geometry.attributes.position
 for(let j=0;j<leashPts.length;j++){
  const k=j/(leashPts.length-1)
  const p=leashPts[j].lerpVectors(a,b,k)
  p.x+=.09*Math.sin(Math.PI*2*k)
  p.y+=Math.sin(Math.PI*k)*(.13+.06*Math.sin(s.t*3+k*4))
  pos.setXYZ(j,p.x,p.y,p.z)
 }
 pos.needsUpdate=true
}
const keys=new Set(),audio=new OceanAudio(),canvas=renderer.domElement
const keyDown=(...codes)=>Number(codes.some(k=>keys.has(k)))
const forward=()=>keyDown('KeyW','KeyZ','ArrowUp')
let s,helpOn=true,soundChoice=null,orbit=0,pitch=.29,distance=4.8,yaw=0,eyeY=0,drag=null,bank=0,tubeView=0,tubeShot=null
// Third-person camera: the mouse looks around without a click (pointer lock),
// then the view settles back behind the player once the mouse is left alone.
let autoYaw=0,behind=0,basePitch=.29,lockPausedAt=-1e9
// Trick feedback: slow motion, camera punch and the airborne side angle.
let timeScale=1,punch=0,shake=0,airView=0,lastKick=0,lastTrick=null,tracking=null,zoomSpeed=0
const look={yaw:0,pitch:0,idle:9}
const finePointer=matchMedia('(pointer:fine)').matches
const active=()=>mode==='ride'
const visible=(id,on)=>$(id).hidden=!on
const guide=`<div class="guide">
<p><strong>Planches</strong> · En surf libre, appuie sur <b>B</b> au choix du spot ou sur le sable. En aventure, achète chez Mila et change de planche dans ta cabane. Corail demande un départ précis au-dessus de 4 m. Sur Lagune, rame tôt et passe par les chenaux. Ce longboard ne permet ni canard, ni aérien, ni salto. Avec le fish Éclair, sprinte avec <b>Maj + Z</b> sur une face lisse. Dans la mousse, rame normalement et profite de la poussée. Le gun Alizé tient mieux les grosses vagues.</p>
<p><strong>Sortir de l’eau</strong> · Rejoins le sable à la rame ou à la nage, ou appuie sur <b>B</b> pour revenir directement sur la plage. En surf libre, tu peux aussi toucher <b>Plage</b>.</p>
<p><strong>À pied</strong> · <b>ZQSD</b> ou flèches pour marcher, <b>Maj</b> pour courir, <b>R</b> pour faire demi-tour. Marche dans l’eau pour ramer ou appuie sur <b>E</b> au bord pour rejoindre le pic. En aventure, <b>E</b> permet aussi d’interagir et <b>M</b> ouvre le carnet.</p>
<p><strong>Lire le spot</strong> · Appuie sur <b>E</b> devant le panneau sur la plage ou sur <b>G</b> pour consulter la carte. Le large est en haut. Cherche les bandes sombres sans écume pour passer la barre. Les flèches jaunes indiquent un courant qui peut t’emporter loin du pic. Rame en travers pour sortir du chenal.</p>
<p><strong>Passer la barre</strong> · Rame avec <b>Z ou ↑</b>, tourne avec <b>Q / D ou ← / →</b>. Appuie sur <b>Espace</b> avant la crête. Au-dessus de <b>4 m</b>, enchaîne tout de suite avec <b>deux autres appuis rapides sur Espace</b> pour plonger plus profond et plus loin.</p>
<p><strong>Choisir une vague</strong> · Observe les séries face au large. Cherche le pic, là où la vague se creuse le plus. Quand une vague approche, appuie sur <b>R</b> pour faire demi-tour et rame vers la plage. Quand elle te porte, <b>Espace</b> pour te lever.</p>
<p><strong>Surfer</strong> · Tourne vers la droite ou la gauche pour longer la face. <b>Z</b> pour engager le poids vers l’avant, <b>S ou ↓</b> pour freiner. Maintiens <b>Maj</b> en tournant pour faire déraper le tail. </p>
<p><strong>Côte Est</strong> · Travaille tes relances sur les petites vagues de Cocoa Beach. À Cape Hatteras, vise la deuxième vague pour te glisser dans un tube.</p>
<p><strong>Mundaka</strong> · Environ quatre vagues sur cinq forment un tube. Prends la première, lève-toi puis tourne à gauche avec <b>Q ou ←</b>. Relâche la direction pour suivre la lèvre vers Laida.</p>
<p><strong>Pacifique</strong> · À Tahiti, chaque série comporte une vague de 2 à 3 m. À Hawaï, les séries de Banzai Pipeline offrent souvent un tube sur la deuxième vague. Au pic, passe la première en canard.</p>
<p><strong>Vagues de mousse</strong> · À Nazaré, mousses, vagues classiques et tubes mesurent de 1 à 9 m au pic. Les mousses cassent tôt et arrivent en rouleau d’écume. Elles se surfent, mais plus lentement, et leur poussée s’épuise vite.</p>
<p><strong>Rame et nage</strong> · Maintiens <b>Maj</b> avec <b>Z</b> pour sprinter. Relâche pour recharger ta jauge. Les vagues molles ne te prennent que si tu arrives lancé.</p>
<p><strong>Take-off</strong> · Lève-toi quand la vague te porte. S’il manque juste un peu de vitesse, appuie tout de suite sur <b>Ctrl</b> pour la rattraper. Un départ beaucoup trop tôt reste manqué. Trop tard, le nez pique : sous l’eau, martèle <b>Espace</b> pour remonter avant de manquer d’air.</p>
<p><strong>Relance</strong> · Appuie sur <b>Ctrl</b> pour pomper. Chaque nouvelle pression avant la fin du geste ajoute 25 % de poussée, jusqu’à ×2. Laisse le surfeur se relever pour accélérer. Maintiens <b>Ctrl</b> pour pomper toutes les deux secondes. Avec <b>X</b>, dose la flexion et relâche dans le vert. Sur la face, longe la plage et appuie sur <b>Espace</b> pour monter en floater, ou sur <b>Maj + Espace</b> pour un 360 glissé.</p>
<p><strong>Aériens</strong> · Appuie sur <b>Espace</b> en remontant vite vers la lèvre ou au sommet d’un floater. En l’air, tourne avec <b>Q / D</b>, maintiens <b>Maj</b> pour attraper la planche, <b>S</b> pour un backflip ou relâche et réappuie sur <b>Z</b> pour un frontflip. Relâche à l’approche du tour complet et aligne la planche pour la réception.</p>
<p><strong>Combo</strong> · Varie les figures pour monter jusqu’à ×6. La barre indique le temps restant pour enchaîner. Elle attend la fin de la figure ou du tube. Une chute annule les points en cours.</p>
<p><strong>Off the lip</strong> · Garde ta vitesse. Avec <b>Q ou D</b>, pointe le nez de la planche vers la crête. Dès que « E · Off the lip » apparaît, appuie sur <b>E</b> puis relâche la direction pour redescendre. Tu peux garder <b>Z</b> enfoncé. Ajoute <b>Maj</b> pour sortir les dérives ou <b>S</b> pour un snap à grande vitesse. Trop tard, tu passes derrière.</p>
<p><strong>Le tube</strong> · Au signal « Vague à tube », retourne-toi avec R quand la crête approche, puis rame. Lève-toi avec Espace et tourne avec Q ou D jusqu’à longer la plage. Garde cette ligne sous la lèvre au moins 1 s. Maintiens <b>T</b> pour effleurer la paroi.</p>
<p><strong>Tenir le rail</strong> · Garde la barre de vitesse au-dessus du trait blanc. Si elle passe à l’orange, maintiens <b>Maj</b> pour saisir le rail ou pompe avec <b>Ctrl</b>. Le grab abaisse la vitesse nécessaire pour tenir dans le tube. Trop lent, tu glisses sur la face ou la lèvre te fait tomber.</p>
<p><strong>Sortie de tube</strong> · Après une seconde sous la lèvre, prépare ta sortie ou choisis ta figure en ressortant debout. <b>1</b> pour le bras d’honneur, <b>2</b> pour lever les bras et <b>3</b> pour faire un salto et retomber sur la planche.</p>
<p><b>F</b> pour nager ou reprendre la planche. <b>R</b> pour quitter la vague et repartir. La flèche de la boussole indique le large.</p>
<p><b>Souris</b> · Bouge la souris pour regarder autour de toi, sans cliquer. Lâche-la et la caméra revient d’elle-même derrière toi. Si la souris est libérée, clique dans la scène pour la reprendre. Molette pour zoomer, <b>C</b> pour recentrer tout de suite, <b>V</b> pour regarder derrière. <b>H</b> masque les aides. <b>Échap</b> met en pause et libère la souris.</p></div>`
// Adventure shares the wave simulation, camera and the selected rider with free surf.
let storage
try{storage=localStorage}catch{}
const career=new Career(storage),islands=[],walkers=[],quiver=[],original=riders.map(r=>r.deck)
const photos=[],photoKey=i=>'Tatabeach.photo.'+i
function readPhoto(i){
 if(photos[i]===undefined){
  photos[i]=null
  try{photos[i]=storage?.getItem(photoKey(i))||null}catch{}
 }
 return photos[i]
}
function captureRide(){
 // Read the rendered frame before WebGL clears its back buffer. Store
 // photos separately from the frequent, much smaller gameplay saves.
 const card=document.createElement('canvas')
 card.width=480;card.height=270
 const w=Math.min(canvas.width,canvas.height*16/9),h=Math.min(canvas.height,canvas.width*9/16)
 const ctx=card.getContext('2d')
 if(!ctx||!w||!h)return
 ctx.drawImage(canvas,(canvas.width-w)/2,(canvas.height-h)/2,w,h,0,0,480,270)
 const i=career.spot
 photos[i]=card.toDataURL('image/webp',.84)
 try{storage.setItem(photoKey(i),photos[i])}catch{career.photoUnsaved=true}
}
let freeBoard=0,fromSpotMenu=false
try{
 const saved=Number(storage?.getItem('Tatabeach.freeBoard'))
 if(boards[saved])freeBoard=saved
}catch{}
function displayFreeBoard(){
 const b=boards[freeBoard]
 $('freeBoardName').textContent=b.family+' · '+b.name
 $('freeGear').style.setProperty('--tone',b.color)
 $('freeGear').style.setProperty('--outline',boardOutline(b.type))
}
displayFreeBoard()
$('beachGear').onclick=()=>book.show('free')
const w={x:0,z:-51,h:0,vx:0,vz:0,turn:0,goal:0}
const landRotation=new T.Quaternion()
let huts=campAt(0),hutZ=campZ(0)
let campaign=false,walking=false,beach,walker,stepsOnSand=0
const book=journal(career,{
 onFoot:()=>walking,
 photo:readPhoto,
 freeIndex:()=>freeBoard,
 selectFree(i){
  freeBoard=i;displayFreeBoard()
  try{storage?.setItem('Tatabeach.freeBoard',String(i))}catch{}
  if(walking)equip()
 },
 open(id){
  fromSpotMenu=id==='free'&&mode==='menu'
  ui('story');audio.pause(true)
  if(id==='coach'||id==='rescue'){
   const npc=beach.locals[0]
   walker.root.visible=riders[chosen].deck.visible=beach.shadow.visible=false
   npc.pose(0,0)
   camera.position.set(npc.root.position.x-.56,3.18,hutZ+2.64)
   camera.fov=34;camera.updateProjectionMatrix()
   camera.lookAt(npc.root.position.x-.4,2.989,hutZ+.68)
   key.target.position.set(npc.root.position.x,3,hutZ+.68);key.position.copy(key.target.position).addScaledVector(sun,5)
   renderer.render(scene,camera)
   walker.root.visible=riders[chosen].deck.visible=beach.shadow.visible=true
  }
 },
 close(){ui(fromSpotMenu?'menu':'ride');audio.pause(false)},
 land:()=>goAshore(),equip
})
function equip(){
 const i=campaign?career.boardIndex:freeBoard,r=riders[chosen]
 if(!quiver[i]){
  quiver[i]=makeDeck(boards[i])
  quiver[i].traverse(o=>o.layers.enable(1))
 }
 r.deck.removeFromParent()
 r.deck=quiver[i];scene.add(r.deck)
 s.board=boards[i]
 if(walking)landFrame(0)
}
function newSession(spot,keepSea=false){
 const n=new Session(Math.random()*4294967296>>>0,campaign?career.board:boards[freeBoard],spot)
 if(keepSea){n.carrySea(s);n.best=s.best}
 n.solid=islands[spot]?.solid;return n
}
function visit(spot){
 huts=campAt(spot);hutZ=campZ(spot)
 sun.set(...(spot===8?[-.52,.46,.81]:spot===6?[.48,.17,.86]:spot===7?[-.82,.38,.45]:spot===1?[-.47,.81,.41]:spot===5?[-.67,.66,.42]:[.189,.176,-1])).normalize()
 if(beach)beach.root.visible=false
 if(!islands[spot]){
  islands[spot]=makeIsland(spot,renderer)
  scene.add(islands[spot].root)
 }
 beach=islands[spot];beach.root.visible=true;beach.sign.root.visible=true
 uniforms.brittany.value=[1,0,.81,0,.14,0,.04,.48,.08][spot]
 uniforms.summer.value=[0,1,.28,0,.65,1,.46,.31,.8][spot]
 uniforms.coastal.value=+(spot===1)
 uniforms.rockFoam.value=beach.wash??uniforms.tex.value;uniforms.hasRocks.value=+!!beach.wash
 // The Bigouden coast is flat: no ridgelines behind La Torche.
 uniforms.east.value=spot===6?1:spot===7?2:0
 uniforms.relief.value=spot>=6?0:spot===2?.12:spot===5?.15:1
 uniforms.pipeline.value=+(spot===5)
 uniforms.mundaka.value=+(spot===8)
 key.color.set(spot===8?0xffdda8:spot===6?0xffce97:spot===7?0xffecce:spot===1||spot===5?0xffeed3:0xffba79)
 shore.craft.visible=spot!==8
 shore.land.visible=spot===3;shore.land.position.set(45,0,-74);shore.land.scale.x=2.1
 beach.locals.forEach(n=>n.root.visible=false)
 beach.shadow.visible=false
}
function goAshore(fromSea=false){
 $('waveInfo').hidden=true
 const spot=campaign?career.spot:s.spot
 if(campaign)visit(spot)
 if(!walkers[chosen]){
  walkers[chosen]=pedestrian(!!chosen);scene.add(walkers[chosen].root)
 }
 walker=walkers[chosen];walker.root.visible=true;beach.shadow.visible=true
 w.x=fromSea?beachX(s.x,spot):0
 w.z=fromSea?-45.7:!campaign?-48:spot===1?-47:-51
 w.h=w.goal=w.vx=w.vz=w.turn=0
 walking=true;center();yaw=orbit=0;basePitch=pitch=spot===1?.06:.163;distance=4.2
 s=newSession(spot,fromSea||!campaign);s.h=0
 $('depth').style.opacity=0
 visible('stamina',false);visible('breath',false)
 rope.visible=false;riders[chosen].board.visible=prone[chosen].person.visible=false
 ui('ride')
 if(campaign){career.resetAttempt();equip();career.save()}
 else landFrame(0)
}
function surf(fast){
 walker.root.visible=beach.shadow.visible=false
 walking=false
 s=newSession(s.spot,!fast||!campaign);s.x=fast?0:w.x;s.z=fast?lineup:-42.65
 if(campaign&&fast)s.prepareSet(career.openingSize)
 center();yaw=autoYaw=s.h;bank=0;eyeY=2.14;tubeView=0;tubeShot=null
 ui('ride');sessionFrame(0)
}
function localHut(){
 if(!campaign)return
 return huts.find(h=>Math.abs(h.x-w.x)<3.15&&w.z>=hutZ-2.5&&w.z<hutZ+7)
}
function interact(){
 const hut=localHut()
 if(hut)book.show(hut.id)
 else if(beach.sign.near(w.x,w.z))openMap()
 else if(w.z>=-50.5)surf(true)
}
function openMap(){
 if(!active())return
 if(campaign)career.readMap()
 const player=walking?w:s
 beach.sign.read($('spotMap'),player)
 const info=walking?'Face au large, repère les bandes sombres.':
  'Tu es à '+Math.round(Math.hypot(s.x-peakX(s.spot),s.z-lineup))+' m du pic.'
 $('mapNotes').textContent=info+' Les vagues ne cassent pas dans les chenaux. Les flèches jaunes signalent les courants forts. Au niveau du pic, rame en travers pour en sortir.'
 ui('map');audio.pause(true);$('mapClose').focus()
}
function closeMap(){ui('ride');audio.pause(false)}
$('mapKey').onclick=openMap;$('mapClose').onclick=closeMap
function navigation(coming){
 visible('mapKey',walking||s.state==='paddle'||s.state==='swim')
 if($('mapKey').hidden)return
 const {x,z}=walking?w:s
 const arrow=(dx,dz)=>'↑↗→↘↓↙←↖'[(Math.round(angle(Math.atan2(dx,-dz)-yaw)*4/Math.PI)+8)%8]
 const flow=currentAt(s.spot,x,z),inLane=flow.channel>.55&&flow.vz>.5
 // At the lineup, point at the moving peak of this set, not just its bank.
 const nearPeak=coming&&coming.d>0&&coming.d<30&&Math.abs(z-lineup)<15
 const dx=(nearPeak?coming.w.center:peakX(s.spot))-x,dz=lineup-z,range=Math.round(Math.hypot(dx,dz))
 const toLane=channelX(flow.path,z)-x
 const strong=flow.vz>paddleSpeed
 $('mapKey').classList.toggle('danger',strong)
 $('mapLabel').textContent=inLane?arrow(flow.vx,flow.vz)+' Courant '+flow.vz.toFixed(1).replace('.',',')+' m/s':'Carte du spot'
 $('navLine').textContent=inLane&&z<lineup-6&&Math.cos(s.h)<0?
  'Encore '+Math.round(dz)+' m vers le large':inLane?arrow(dx,0)+' Sortir du courant':
  walking||z<lineup-14?arrow(toLane,0)+' Chenal à '+Math.round(Math.abs(toLane))+' m':
  range<(nearPeak?6:9)?'Au pic':arrow(dx,dz)+' Pic à '+range+' m'
}
$('career').onclick=()=>{
 campaign=true;start();goAshore()
 if(!career.data.started)book.show('intro')
 else if(career.transfer!=null){book.show('update');career.transfer=null}
}
$('continue').textContent=career.data.started?'Continuer':'Aventure'
$('journal').onclick=()=>book.show('route')
$('talk').onclick=interact
$('ashore').onclick=()=>goAshore()
function landFrame(dt){
 const spot=s.spot,deck=riders[chosen].deck
 const f=forward()-keyDown('KeyS','ArrowDown'),l=keyDown('KeyD','ArrowRight')-keyDown('KeyA','KeyQ','ArrowLeft')
 look.idle+=dt
 // Walking ahead swings the camera behind the walker; strafing does not, so it never circles.
 if(f>0&&look.idle>.45)orbit+=angle(w.h-orbit)*(1-Math.exp(-dt*1.6*f))
 if(look.idle>1.4&&(f||l))look.pitch*=Math.exp(-dt*1.2)
 pitch=clamp(basePitch+look.pitch,.028,1.31)
 behind=lerp(behind,keys.has('KeyV')?Math.PI:0,1-Math.exp(-dt*12))
 yaw+=angle(orbit+behind-yaw)*(1-Math.exp(-dt*15))
 const sn=Math.sin(yaw),cs=Math.cos(yaw)
 const scale=(keyDown('ShiftLeft','ShiftRight')?4.65:1.75)/Math.max(1,Math.hypot(f,l))
 const dx=(f*sn+l*cs)*scale,dz=(-f*cs+l*sn)*scale
 if(f||l)w.goal=Math.atan2(dx,-dz)
 const diff=angle(w.goal-w.h)
 w.h+=diff*(1-Math.exp(-14*dt))
 w.turn=lerp(w.turn,clamp(diff*1.54,-1,1),1-Math.exp(-dt*11))
 const accel=1-Math.exp(-dt*(f||l?14:19))
 w.vx=lerp(w.vx,dx,accel);w.vz=lerp(w.vz,dz,accel)
 const ox=w.x,oz=w.z
 move(w,beach.walls,w.vx,w.vz,dt,spot)
 if(w.z>-43){surf(false);return}
 const speed=dt?Math.hypot(ox-w.x,oz-w.z)/dt:0
 stepsOnSand+=dt*speed
 const stepLength=lerp(.727,1.346,T.MathUtils.smoothstep(speed,2,4.35))
 if(stepsOnSand>stepLength){stepsOnSand-=stepLength;if(audio.on)audio.hit(0,.085,.19,1030)}
 const y=floorHeight(w.x,w.z,spot)
 s.t+=dt;s.x=w.x;s.z=w.z;s.h=w.h
 s.advanceWaves(dt)
 clock.value=s.t;uniforms.chase.value=1;wind.value=0;rider.value.set(w.x,y,w.z)
 water.update(s,fx.px.value)
 shore.craft.position.set(-33,s.water(-33,-26)+.16,-26)
 shore.craft.rotation.z=Math.sin(s.t*1.72)*.11
 beach.locals.forEach(n=>{
  n.root.visible=Math.hypot(n.root.position.x-w.x,n.root.position.z-w.z)<29
  if(n.root.visible)n.pose(dt,s.t)
 })
 const dirX=Math.sin(w.h),dirZ=Math.cos(w.h)
 const ground=(x,z)=>clamp(floorHeight(w.x+dirZ*x-dirX*z,w.z+dirX*x+dirZ*z,spot)-y,-.13,.13)
 walker.pose(dt,s.t,speed,deck.scale.x,ground,w.turn)
 walker.root.position.set(w.x,y,w.z);walker.root.rotation.y=-w.h
 beach.shadow.visible=y>1.5&&Math.abs(w.z-hutZ)<3.15
 beach.shadow.position.set(w.x,y+.026,w.z)
 deck.getObjectByName('leash').visible=false
 deck.position.set(.251,0,-.02)
 walker.body.localToWorld(deck.position)
 deck.rotation.set(.078,0,Math.PI/2,'YXZ')
 deck.quaternion.premultiply(walker.body.getWorldQuaternion(landRotation))
 key.target.position.set(w.x,y+1,w.z);key.position.copy(key.target.position).addScaledVector(sun,5)
 // Limit the camera boom at walls and under the eaves.
 let radius=distance
 for(let r=.58;r<distance;r+=.15){
  const x=w.x-sn*Math.cos(pitch)*r,z=w.z+cs*Math.cos(pitch)*r
  if(beach.walls.some(([u,v,a,b])=>Math.abs(x-u)<a&&Math.abs(z-v)<b)||
    (Math.abs(z-hutZ)<3.3&&huts.some(h=>Math.abs(h.x-x)<3.41)&&y+1.07+r*Math.sin(pitch)>3.94)){
   radius=Math.max(1.34,r-.18);break
  }
 }
 const len=radius*Math.cos(pitch),aim=y+1.02
 const bias=.79*(1-T.MathUtils.smoothstep(Math.abs(w.z-hutZ-3),1.2,6.1))*Math.max(0,cs)*Math.min(1,radius/3)
 camera.position.set(w.x-sn*len,Math.max(floorHeight(w.x-sn*len,w.z+cs*len,spot)+.36,aim+radius*Math.sin(pitch)),w.z+cs*len)
 camera.fov=57;camera.updateProjectionMatrix()
 camera.lookAt(w.x+bias,aim+.13*bias,w.z)
 beach.updateStones(camera)
 drops(dt,fx.px.value,false,false)
 audio.update(s,yaw)
 const hut=localHut(),atSea=w.z>=-50.5,sign=beach.sign.near(w.x,w.z)
 visible('talk',!!hut||atSea||sign)
 const label=hut?({coach:'Parler à Tane',shop:'Voir les planches de Mila',home:'Entrer chez moi'})[hut.id]:sign?'Lire la carte des courants':'Rejoindre le pic'
 if($('talk').dataset.label!==label){$('talk').dataset.label=label;$('talk').innerHTML='<kbd>E</kbd>'+label}
 $('state').textContent=regions[spot].split(' · ')[0]
 $('dir').textContent=hut?hut.name:(Math.cos(yaw)<-.64?'Vers la mer':spots[spot])
 $('dial').style.transform='rotate('+(Math.PI-yaw)+'rad)'
 navigation()
 visible('hint',!hut&&!atSea&&!sign)
 $('hint').textContent=finePointer?'ZQSD · Marcher　 Maj · Courir　 R · Demi-tour'+(campaign?'　 M · Carnet':''):'Utilise les flèches pour marcher et ↶ pour faire demi-tour'
 $('action').textContent='Action'
 if(campaign)book.hud()
 if(Math.cos(yaw)<.5&&reflectionIndex++%3===0)mirror()
 renderer.render(scene,camera)
}
function ui(state){
 // Changing stance or reopening the HUD must not drop held movement.
 // Keyup, lost pointer capture and window blur still end the input.
 if(state==='menu')keys.clear()
 mode=state;drag=null
 $('hint').classList.remove('takeoff')
 if(state==='ride')grab();else release()
 visible('action',true);visible('reach',false);visible('combo',false);visible('pump',false);visible('pumpKey',false);visible('lipKey',false)
 document.body.classList.remove('riding')
 visible('story',state==='story');visible('talk',false)
 visible('mapSheet',state==='map');visible('exitKeys',false)
 visible('ashore',active()&&!campaign&&!walking)
 visible('beachGear',active()&&!campaign&&walking)
 visible('journal',active()&&campaign&&helpOn)
 document.body.classList.toggle('onfoot',walking)
 document.body.classList.toggle('playing',active())
 document.body.classList.toggle('dressing',state==='closet')
 // Keep the spot selection underneath the board picker. Closing it must
 // not restart Tane's entrance or move the player back to the first spot.
 const picking=state==='story'&&fromSpotMenu
 $('hero').inert=picking
 visible('hero',picking||state==='menu'||state==='help')
 visible('squad',state==='menu'||state==='help')
 visible('brand',state==='closet'||state==='menu'||state==='help')
 visible('closet',state==='closet');visible('pause',active())
 visible('hud',active()&&helpOn);visible('touch',active())
 visible('panel',state==='help');visible('pauseMenu',state==='pause')
 document.body.classList.toggle('paused',state==='pause')
 document.activeElement?.blur()
}
function sound(on){
 try{audio.sound(on)}catch{visible('sound',false);return}
 $('muted').setAttribute('d',on?'M15 8q4 4 0 8m3-11q7 7 0 14':'m16 10 5 5m0-5-5 5')
 $('sound').setAttribute('aria-label',on?'Couper le son':'Activer le son')
}
$('sound').onclick=()=>{soundChoice=!audio.on;sound(soundChoice);$('sound').blur()}
$('full').onclick=async()=>{
 $('full').blur()
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{visible('full',false)}
}
if(!document.fullscreenEnabled)visible('full',false)
function panel(state){
 ui(state);$('title').textContent='EN MER'
 $('copy').innerHTML=guide;$('go').textContent='Surfer'
 $('panel').querySelector('.card').scrollTop=0
}
// The wave behind the rider stays for the character choice.
function waveScene(){
 if(beach)beach.root.visible=false
 shore.land.visible=shore.craft.visible=true
 uniforms.mundaka.value=0
 uniforms.brittany.value=uniforms.summer.value=uniforms.coastal.value=uniforms.pipeline.value=uniforms.east.value=0;uniforms.relief.value=1
 sun.set(.189,.176,-1).normalize();key.color.set(0xffba79)
 water.toggle(false);fx.particles.visible=true
 chooseRider(chosen)
}
// The menu stands on a beach of the game, where Tane walks between the signs.
let menuSpot=0
function menuBeach(spot){
 menuSpot=spot
 visit(spot)
 beach.sign.root.visible=false
 s=newSession(spot);s.h=0
 water.toggle(true);fx.particles.visible=false
 for(const r of riders)r.board.visible=false
 for(const p of prone)p.person.visible=false
 home.setSpot(spot)
}
function menuFrame(dt){
 camera.fov=40;camera.updateProjectionMatrix()
 s.t+=dt
 s.advanceWaves(dt)
 const p=home.frame(dt)
 if(p){s.x=p.x;s.z=p.z;rider.value.copy(p);key.target.position.copy(p).y+=1;key.position.copy(key.target.position).addScaledVector(sun,5)}
 clock.value=s.t;uniforms.chase.value=1;wind.value=0
 water.update(s,fx.px.value)
 shore.craft.position.set(-33,s.water(-33,-26)+.16,-26)
 shore.craft.rotation.z=Math.sin(s.t*1.72)*.11
 beach.updateStones(camera)
 drops(dt,fx.px.value,false,false)
 if(audio.on)audio.update(s,Math.PI)
 if(reflectionIndex++%3===0)mirror()
 renderer.render(scene,camera)
}
function menu(){
 if(beach)beach.root.visible=false
 if(walker)walker.root.visible=false
 walking=false
 shore.land.visible=shore.craft.visible=true
 uniforms.mundaka.value=0
 uniforms.brittany.value=uniforms.summer.value=uniforms.coastal.value=uniforms.pipeline.value=uniforms.east.value=0;uniforms.relief.value=1
 sun.set(.189,.176,-1).normalize();key.color.set(0xffba79)
 if(campaign){
  career.save()
  campaign=false
  $('continue').textContent='Continuer'
 }
 const current=riders[chosen]
 current.deck.removeFromParent();current.deck=original[chosen]
 ui('menu')
 for(const p of prone)p.person.visible=false
 for(const r of riders){
  rope.visible=false;r.deck.getObjectByName('leash').visible=true;r.board.add(r.deck);r.deck.position.set(0,0,0);r.deck.rotation.set(0,0,0)
 }
 chooseRider(chosen);water.toggle(false);fx.particles.visible=true
 $('depth').style.opacity=0
 if(audio.on)audio.pause(false)
 menuBeach(homeSpot)
}
function center(){
 look.yaw=look.pitch=0;look.idle=9;orbit=0;basePitch=pitch=.29;distance=4.8;behind=0
}
function grab(){
 if(!finePointer||document.pointerLockElement===canvas||!canvas.requestPointerLock)return
 try{const p=canvas.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch{}
}
function release(){
 document.body.classList.remove('looking')
 if(document.pointerLockElement===canvas)document.exitPointerLock()
}
document.addEventListener('pointerlockchange',()=>{
 const locked=document.pointerLockElement===canvas
 // Travel can close and reopen the journal before the browser delivers
 // queued events. Only an actual loss of mouse control should pause a ride.
 if(locked&&!active()){release();return}
 const wasLooking=document.body.classList.contains('looking')
 document.body.classList.toggle('looking',locked)
 if(!locked&&wasLooking&&active()){lockPausedAt=performance.now();pause()}
})
function lookBy(dx,dy){
 if(!active())return
 if(walking)orbit+=dx*.0024;else look.yaw+=dx*.0024
 look.pitch=clamp(look.pitch+dy*.0019,.028-basePitch,1.31-basePitch)
 look.idle=0
}
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas)lookBy(e.movementX,e.movementY)})
function start(){
 ui('ride');center()
 const spot=campaign?career.spot:+destinations.value
 if(!campaign)visit(spot)
 s=newSession(spot)
 equip()
 yaw=autoYaw=s.h;eyeY=2.14;bank=0;tubeView=0;tubeShot=null
 preview=0;headZoom=0;water.toggle(true);fx.particles.visible=false
 const r=riders[chosen]
 r.board.visible=false;prone[chosen].person.visible=true
 sound(soundChoice!==false)
}
function pause(){
 if(active()){
  ui('pause');audio.pause(true)
  const spot=campaign?career.spot:s.spot
  paused.open({walking,campaign,board:s.board,best:s.best,place:spots[spot]+' · '+(campaign?'Aventure':walking?'Plage':'Surf libre')})
 }
 else if(mode==='pause'){ui('ride');audio.pause(false)}
}
const paused=pauseMenu({
 resume:pause,
 shore:()=>{pause();goAshore()},
 quit:menu,
 sound:{on:()=>audio.on,toggle:()=>{$('sound').click();audio.pause(true)}},
 full:{available:()=>!$('full').hidden,on:()=>!!document.fullscreenElement,toggle:()=>$('full').click()},
 credits:()=>showCredits(true)
})
// In fullscreen the browser keeps Escape to leave it, so the game never hears
// the key that should resume. Keyboard Lock hands a short press back to the page;
// holding Escape still leaves fullscreen.
document.addEventListener('fullscreenchange',()=>{
 const kb=navigator.keyboard
 try{if(document.fullscreenElement)kb?.lock?.(['Escape'])?.catch?.(()=>{});else kb?.unlock?.()}catch{}
})
$('squad').onclick=()=>{saved=chosen;changeView(0);waveScene();ui('closet')}
$('next').onclick=$('prev').onclick=()=>chooseRider(1-chosen)
$('choose').onclick=()=>{try{localStorage.setItem('Tatabeach.rider',String(chosen))}catch{}menu()}
$('cancel').onclick=()=>{chooseRider(saved);menu()}
$('play').onclick=start;$('pause').onclick=pause;$('back').onclick=menu
$('go').onclick=start
$('help').onclick=()=>panel('help')
const press=k=>{
 if(!active())return
 keys.add(k)
 if(k==='KeyG'){openMap();return}
 if(campaign&&k==='KeyM'){book.show('route');return}
 if(!walking&&k==='KeyB'){goAshore();return}
 if(walking&&!campaign&&k==='KeyB'){book.show('free');return}
 if(walking&&(k==='KeyE'||k==='Space')){interact();return}
 if(walking&&k==='KeyR'){orbit+=Math.PI;w.goal=orbit;return}
 if(k==='KeyC'){center();if(walking){orbit=w.h;basePitch=pitch=.163}else autoYaw=s.h}
 if(k==='KeyH'){helpOn=!helpOn;visible('hud',helpOn);visible('journal',campaign&&helpOn)}
 if(!walking){
  // Read chords on keydown even when both keys arrive in the same frame.
  if(k==='Space'||k==='KeyE')s.input=surfInput()
  s.act(k)
 }
}
window.addEventListener('keydown',e=>{
 if(e.target===destinations)return
 if(!$('creditsText').hidden){
  // The key that closes the credits must not also act on the menu below.
  e.stopImmediatePropagation()
  if(!e.repeat&&['Escape','Backspace','Enter','Space'].includes(e.code)){e.preventDefault();showCredits(false)}
  return
 }
 const k=e.key.toLowerCase()==='m'?'KeyM':e.code
 if(mode==='map'){
  if(['KeyG','KeyE','Escape','Space','Enter'].includes(k)){
   e.preventDefault();if(!e.repeat)closeMap()
  }
  return
 }
 if(mode==='story'){
  e.stopImmediatePropagation()
  if(!e.repeat&&/^(Digit|Numpad)[1-4]$/.test(k))book.pick(+k.at(-1)-1)
  if(!e.repeat&&(k==='Escape'||k==='KeyM'||k==='KeyB'&&$('book').classList.contains('free')))book.close()
  return
 }
 if(mode==='closet'){
  if(k==='Escape')$('cancel').click()
  if(k==='ArrowRight'||k==='ArrowLeft')chooseRider(1-chosen)
  if(k==='Enter'&&document.activeElement?.tagName!=='BUTTON')$('choose').click()
  return
 }
 if(mode==='pause'&&k==='Escape'&&!e.repeat&&paused.back())return
 if(k==='Escape'||k==='KeyP'){if(!e.repeat&&performance.now()-lockPausedAt>400){if(mode==='help')menu();else pause()}return}
 if(mode==='pause'){paused.key(e,k);return}
 if(!active())return
 if(['Space','ArrowLeft','ArrowUp','ArrowDown','ArrowRight','ControlLeft','ControlRight'].includes(k)||
    (!walking&&e.ctrlKey&&['KeyQ','KeyA','KeyZ','KeyW','KeyD','KeyS','KeyX','KeyE','KeyT','KeyB','KeyG','Digit1','Digit2','Digit3'].includes(k)))e.preventDefault()
 if(!e.repeat)press(k)
})
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()==='m'?'KeyM':e.code))
window.addEventListener('blur',()=>{keys.clear();if(active())pause()})
for(const el of document.querySelectorAll('[data-key]')){
 const key=el.dataset.key
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);press(key)}
 el.onlostpointercapture=()=>keys.delete(key)
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(!active())return
 if(e.pointerType==='mouse'&&finePointer){grab();return}
 canvas.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,id:e.pointerId}
}
canvas.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return
 lookBy((e.clientX-drag.x)*2.5,(e.clientY-drag.y)*2.6)
 drag.x=e.clientX;drag.y=e.clientY
}
canvas.onlostpointercapture=()=>drag=null
canvas.onwheel=e=>{if(active()){e.preventDefault();distance=clamp(distance+e.deltaY*.005,2.1,10)}}
function cameraView(dt,h,diveY){
 // Settle behind the board: firmly on a wave, gently while paddling or waiting.
 const moving=T.MathUtils.smoothstep(s.speed,.6,3.4)
 const track=s.aerial?Math.atan2(s.vx,-s.vz):s.h
 autoYaw+=angle(track+(s.standing?.24*Math.sin(track):0)-autoYaw)*(1-Math.exp(-dt*(s.standing?4.8:s.swimming?2.2:3.4)))
 look.idle+=dt
 if(look.idle>1.1){
  const settle=1-Math.exp(-dt*(.35+(s.standing?3.2:1.9)*moving))
  look.yaw=angle(look.yaw)*(1-settle);look.pitch*=1-settle
 }
 pitch=clamp(basePitch+look.pitch,.028,1.31)
 behind=lerp(behind,keys.has('KeyV')?Math.PI:0,1-Math.exp(-dt*12))
 yaw=autoYaw+look.yaw+behind
 const sn=Math.sin(yaw),cs=Math.cos(yaw)
 const targetHeight=h+(s.standing?lerp(.485,.84,T.MathUtils.smoothstep(s.t-s.start,.14,.81)):s.swimming?.62:.485)
 zoomSpeed=lerp(zoomSpeed,s.standing?clamp((s.speed-3)/9,0,1):0,1-Math.exp(-dt*5))
 // Ease the camera back with the rider, without a jump on the impulse frame.
 const pumpView=s.boost*(1-s.coil)+.33*s.extension
 const boom=distance+(s.standing?.4+.72*zoomSpeed+.43*pumpView-.37*s.impact:0)
 const len=boom*Math.cos(pitch)
 let height=targetHeight+boom*Math.sin(pitch)
 // Leave room above a rolling crest for the tail of the board as well
 // as the rider. The extra clearance fades as the camera turns down the line.
 const clearance=1.5*s.foam*Math.max(0,cs)*(1-s.depth)
 for(let i=1;i<=9;i++){
  const k=i/9
  height=Math.max(height,targetHeight+(s.water(s.x-sn*len*k,s.z+cs*len*k)+.19+(.45+clearance)*k-targetHeight)/k)
 }
 eyeY=lerp(eyeY,height,1-Math.exp(-dt*9))
 eyeY=Math.max(eyeY,height-.045)
 camera.position.set(s.x-sn*len,eyeY+.15,s.z+cs*len)
 camera.fov=55+8*zoomSpeed+3.1*pumpView+Math.max(0,1-camera.aspect)*12
 const ahead=s.standing?Math.min(1.2,s.speed*.1):0
 const target=new V(s.x+sn*.28+Math.sin(track)*ahead,targetHeight-s.depth*Math.min(2.85,h+.81),s.z-cs*.28-Math.cos(track)*ahead)
 // Keep the lighthouse or end pavilion in shot while looking up from the lineup.
 if(s.spot===8){
  const lift=(1-zoomSpeed)*(1-s.depth)
  target.y+=lift*(.74+.68*Math.max(cs,0))
  camera.fov+=lift*(12+10*Math.max(cs,0))
 }else if(s.spot===6||s.spot===7){
  const facing=s.spot===7?cs:-cs
  const lift=T.MathUtils.smoothstep(facing,.35,.96)*(1-zoomSpeed)*(1-s.depth)
  target.y+=lift*(s.spot===7?.97:.58)
  camera.fov+=lift*(s.spot===7?12:8)
 }
 if(s.depth>0){
  if(s.dive)target.y=lerp(target.y,diveY+.24,s.depth)
  target.y=Math.max(target.y,floorHeight(target.x,target.z,s.spot)+.1)
 }
 // Barrel shot: once the rider trims under a hollow lip, the camera drops in
 // behind them, at the same depth in the tube, and looks down the barrel.
 let want=0
 if(s.state==='surf'&&!s.action&&s.wave?.tube&&s.lostTube!==s.wave&&!keys.has('KeyV')&&look.idle>.8){
  const part=section(s.wave,s.x),d=(part.z-s.z)/s.wave.width,side=Math.sin(s.h)
  want=T.MathUtils.smoothstep(curlAt(s.wave,s.x,part),.18,.5)*T.MathUtils.smoothstep(d,1.4,2.3)*
   (1-T.MathUtils.smoothstep(d,5.3,6.4))*T.MathUtils.smoothstep(s.wave.left?-side:Math.abs(side),.45,.72)
  if(want>.01)tubeShot={wave:s.wave,sign:Math.sign(side)||1,depth:clamp(d,2.4,4.4)}
 }
 const releaseTube=s.state==='fall'||s.lostTube?5.2:1.3
 tubeView=lerp(tubeView,want,1-Math.exp(-dt*(want>tubeView?3.4:releaseTube)))
 if(tubeView>.002&&tubeShot){
  const {wave,sign,depth}=tubeShot,k=T.MathUtils.smoothstep(tubeView,0,1)
  const cx=s.x-sign*3.7,cd=Math.min(depth+(wave.left?.91:.35),4.7),cz=section(wave,cx).z-cd*wave.width
  const lens=new V(cx,Math.max(s.water(cx,cz)+1.12,h+1.02),cz)
  const ax=s.x+sign*6.5,aim=new V(ax,h+.82,section(wave,ax).z-depth*wave.width+(wave.left?-.62:.1))
  camera.position.lerp(lens,k)
  target.lerp(aim,k)
  camera.fov+=k*15
 }else if(!want)tubeShot=null
 if(s.celebration&&look.idle>.8&&!keys.has('KeyV')){
  const move=s.celebration,u=move.elapsed/move.duration
  const k=T.MathUtils.smoothstep(u,0,.2)*(1-T.MathUtils.smoothstep(u,.76,1))
  const flip=move.kind==='flip',side=Math.sign(Math.sin(s.h))||1
  const cx=s.x+side*(flip?1.9:2.55),cz=s.z-(flip?4.8:3.3)
  camera.position.lerp(new V(cx,Math.max(h+1.35,s.water(cx,cz)+.85),cz),k)
  target.lerp(new V(s.x,h+(flip?1.33:1),s.z),k)
  camera.fov=lerp(camera.fov,flip?51:45,k)
 }
 // Aerials cut to a low angle from the beach side, the wave behind the rider.
 airView=lerp(airView,s.aerial&&look.idle>.8&&!keys.has('KeyV')?1:0,1-Math.exp(-dt*(s.aerial?5.4:4.7)))
 if(airView>.003){
  const k=T.MathUtils.smoothstep(airView,0,1),side=s.airSide
  const z=s.z-3.78,x=s.x-side*3.45
  camera.position.lerp(new V(x,Math.max(h+1.36,s.water(x,z)+.58),z),k)
  target.lerp(new V(s.x+side*.37,h+.34*s.lift+.72,s.z),k)
  camera.fov-=k*2
 }
 if(shake>.002){
  camera.position.x+=Math.sin(39*s.t)*shake*.37
  camera.position.y+=Math.sin(51*s.t)*shake*.42
  shake*=Math.exp(-dt*7.5)
 }
 if(s.spot===6&&camera.position.z<66&&camera.position.z>-70){
  const z=camera.position.z,span=z>50?8:z<-10?7:4
  const under=1-T.MathUtils.smoothstep(Math.abs(camera.position.x-34),span,span+2)
  camera.position.y=lerp(camera.position.y,Math.min(camera.position.y,4.39),under)
 }
 camera.updateProjectionMatrix()
 camera.lookAt(target)
 bank=lerp(bank,s.standing?-s.rail*.072-.028*s.turn*airView:0,1-Math.exp(-dt*6.4))
 camera.rotateZ(bank)
}
function meters(){
 const paddling=['paddle','glide','swim'].includes(s.state)&&(s.stamina<.995||s.sprinting)
 visible('stamina',paddling);visible('breath',s.state==='under')
 if(paddling){$('stamina').querySelector('i').style.width=(s.stamina*100).toFixed(1)+'%';$('stamina').classList.toggle('tired',s.tired)}
 if(s.state==='under'){$('breath').querySelector('i').style.width=(s.breath*100).toFixed(1)+'%';$('breath').classList.toggle('low',s.breath<.3)}
}
function comboHud(){
 const c=s.combo,b=s.banked,recent=b&&s.t-b.at<2.6
 const el=$('combo'),active=s.busy||s.inTube
 visible('combo',!!(active||c||recent))
 visible('tubePace',s.inTube)
 if(!active&&!c&&!recent)return
 const format=n=>n.toLocaleString('fr-FR')
 let title='',label='',score=''
 if(s.aerial){
  const spin=Math.round(Math.abs(s.spin)*180/Math.PI)
  const flip=Math.round(Math.abs(s.flip)*180/Math.PI)
  title=flip>12?(s.flip<0?'Backflip':'Frontflip')+' '+flip+'°':'Air'+(spin>6?' '+spin+'°':'')
  if(s.grab>.42)title+=' · '+(s.grabSide<0?'Stalefish':spin>34?'Indy':'Method')
  label=s.landing>.1?'Réception':s.airTop.toFixed(1).replace('.',',')+' m au-dessus de l’eau'
 }else if(s.celebration){
  title=s.celebration.name;label='Sortie de tube'
 }else if(s.inTube){
  title=s.tubeWarning?'Rail instable':s.tubeGrab>.45?'Tube · Grab':s.touchTime>=.4?'Paroi touchée':'Tube'
  label=s.insideTime.toFixed(1).replace('.',',')+' s sous la lèvre'
  $('tubeSpeed').textContent=s.tubeSpeed.toFixed(1).replace('.',',')+' m/s'
  const pace=$('tubePace')
  pace.style.setProperty('--speed',Math.min(1,s.tubeSpeed/13).toFixed(3))
  pace.style.setProperty('--threshold',(100*s.railLimit/13).toFixed(1)+'%')
 }else if(s.action||s.kick){
  title=s.action?(s.action.spin?'360 glissé':'Floater'):s.kickName
  label=s.onLip&&s.canLaunch?'Espace · Aérien':'En cours'
 }else if(c){
  title=s.trick.name
  label=(s.trick.quality?s.trick.quality+'  ·  ':'')+'+'+format(s.trick.points)+' pts'
 }else{
  title=b.lost?'Combo perdu':format(b.total)+' pts'
  label=b.lost?'Chute':b.total>=s.best?'Record de session':'Combo validé'
  score=b.names.length+(b.names.length>1?' figures':' figure')
 }
 if(c)score=format(c.points)+' pts'
 el.dataset.phase=s.tubeWarning?'slow':active?'pending':c?'live':b.lost?'lost':'banked'
 $('trickLabel').textContent=label
 $('tricks').textContent=title
 $('score').textContent=score
 $('multiple').textContent='×'+(c?.mult??b?.mult??1)
 visible('result',!active||!!c)
 visible('chainBar',!!c)
 if(c)$('chainBar').firstElementChild.style.transform='scaleX('+clamp((c.until-s.t)/3.4,0,1)+')'
}
function popCombo(){
 const el=$('combo');el.classList.remove('award');void el.offsetWidth;el.classList.add('award')
}
// Drowned after a nose dive: lifeguards bring the rider back to the coach.
function rescue(){
 s.drowned=false;timeScale=1;shake=0
 if(campaign){
  const lost=Math.min(10,career.data.money)
  career.data.money-=lost;career.save()
  goAshore()
  book.show('rescue',lost?'Sauvetage  ·  −'+lost+' €':'Sauvetage')
 }else{
  s.paddle();s.x=0;s.z=lineup;s.h=Math.PI;s.vx=s.vz=0;s.depth=0;s.stamina=1;yaw=autoYaw=s.h
  s.notice('Tu as bu la tasse · Retour au pic',3)
 }
}
function poseAt(obj,x,z,h,level,bank=0,pitch=0){
 const sn=Math.sin(h),cs=Math.cos(h)
 const dy=(dx,dz)=>Math.atan2(s.water(x+dx,z+dz)-s.water(x-dx,z-dz),2*Math.hypot(dx,dz))
 obj.position.set(x,level,z)
 obj.rotation.set(dy(sn*.55,-cs*.55)+pitch,-h,dy(cs*.39,sn*.39)+bank,'YXZ')
}
const labels={paddle:'Sur la planche',glide:'Départ',recover:'Départ lent',surf:'En glisse',air:'Au-dessus de la crête',swim:'Nage',fall:'Sous la mousse',sink:'Trop tôt',pearl:'Le nez pique',under:'Sous l’eau'}
function surfInput(){
 return {autoPump:keyDown('ControlLeft','ControlRight'),pump:keyDown('KeyX'),touch:keyDown('KeyT'),drive:forward(),brake:keyDown('KeyS','ArrowDown'),slide:keyDown('ShiftLeft','ShiftRight'),
 sprint:keyDown('ShiftLeft','ShiftRight'),steer:keyDown('KeyD','ArrowRight')-keyDown('KeyA','KeyQ','ArrowLeft')}
}
function sessionFrame(dt){
 const input=surfInput()
 const wasDone=campaign&&career.done
 // Slow motion at the top of an aerial, and for an instant on a snap.
 if(tracking!==s){
  tracking=s;timeScale=1;punch=shake=airView=lastKick=zoomSpeed=0;lastTrick=null
 }
 if(s.kick>0&&!lastKick){punch=.3;shake=Math.max(shake,.09)}
 lastKick=s.kick;punch=Math.max(0,punch-dt)
 const slow=s.aerial?.55+.45*T.MathUtils.smoothstep(Math.abs(s.vy),.38,2.7):punch>0?.58:1
 timeScale=lerp(timeScale,slow,1-Math.exp(-dt*12))
 const sim=dt*timeScale,steps=Math.max(1,Math.ceil(sim*90)),wasUnder=s.state==='under'
 for(let i=0;i<steps;i++){
  s.step(sim/steps,input)
  if(campaign)career.watch(s,sim/steps)
 }
 if(s.drowned){rescue();return}
 if(s.state==='under'&&!wasUnder)shake=Math.max(shake,.3)
 if(s.trick&&s.trick!==lastTrick){lastTrick=s.trick;shake=Math.max(shake,.125*s.impact);popCombo()}
 if(s.z<=-45.5){goAshore(true);return}
 beach.locals.forEach(n=>n.root.visible=s.z<-30)
 if(campaign)book.hud()
 const ground=floorHeight(s.x,s.z,s.spot)
 const t=s.t,h=Math.max(ground,s.water(s.x,s.z)),r=riders[chosen],p=prone[chosen],y=h+.009+s.lift
 clock.value=t;uniforms.chase.value=1;wind.value=s.turn+s.skid*.75
 rider.value.set(s.x,h,s.z)
 water.update(s,fx.px.value)
 shore.craft.position.set(-33,s.water(-33,-26)+.16,-26)
 shore.craft.rotation.z=Math.sin(t*1.72)*.11
 if(s.upright&&!r.board.visible)r.snapshot(p)
 if(!s.upright&&r.board.visible){p.snapshot(r);s.downAt=t}
 r.board.visible=s.upright;p.person.visible=!s.upright
 rope.visible=!s.upright;r.deck.getObjectByName('leash').visible=s.upright
 const bx=s.x+(s.swimming?s.driftX:0),bz=s.z+(s.swimming?s.driftZ:0)
 const a=s.action,k=a?a.elapsed/a.duration:0
 const snap=s.kick?-Math.sign(s.kickTo)*Math.sin(Math.PI*s.kick/.48):0
 const slide=a?.spin?a.dir*Math.sin(Math.PI*k):0
 const float=a&&!a.spin?Math.sin(Math.PI*k):0
 const flight=s.aerial?T.MathUtils.smoothstep(s.fly,0,.24)*(1-s.landing):0
 const wobble=s.tubeRisk*(1-s.tubeGrab)*.11*Math.sin(t*16)
 const bankAngle=s.standing?-.27*s.rail*(1-.65*s.slip)-.13*slide-.12*snap+wobble:.06*s.strokeWeight*Math.sin(s.stroke)
 const extra=s.deep?1.5*T.MathUtils.smoothstep(t-s.deepAt,0,.22):0
 const diveY=lerp(y,Math.min(y,Math.max(ground+.14,Math.min(y-1.08,-.83)-extra)),s.depth)
 const deckY=s.swimming?s.water(bx,bz)+.015:diveY
 poseAt(r.deck,bx,bz,s.swimming?s.deckAngle:s.h+s.skid+s.revert,deckY,bankAngle,.029+.125*float+.11*Math.abs(snap)-.046*s.impact+s.divePitch)
 if(s.state==='air'){
  // Rotate around the crouched rider's centre of mass. Blend back onto
  // the local surface tangent just before the fins make contact.
  const grounded=s.landing
  const roll=flight*(.32*s.grab*s.grabSide-.21*s.spinSpeed/7.2)
  const flip=lerp(s.flip,Math.round(s.flip/(2*Math.PI))*2*Math.PI,grounded)
  r.deck.rotation.x=flip+lerp(s.vy*(s.aerial?.062:.085),r.deck.rotation.x,grounded)
  r.deck.rotation.z=lerp(roll,r.deck.rotation.z,grounded)
  if(s.aerial){
   const pivot=new V(0,.52,0)
   r.deck.position.add(pivot.clone().sub(pivot.applyQuaternion(r.deck.quaternion)).multiplyScalar(flight))
  }
 }
 if(s.state==='sink')r.deck.position.y-=.62*T.MathUtils.smoothstep(s.sinkT,.35,1.2)
 if(s.state==='pearl'){const k=T.MathUtils.smoothstep(s.pearlT,.12,.6);r.deck.rotation.x-=1.15*k;r.deck.position.y-=.5*k}
 const age=s.state==='sink'?s.sinkT*.9:s.state==='pearl'?.3+s.pearlT:t-s.start
 if(s.upright){
  r.board.position.copy(r.deck.position);r.board.quaternion.copy(r.deck.quaternion)
  const pop=1-T.MathUtils.smoothstep(age,.12,.63)
  const weight=s.turn*3
  r.body.rotation.z=-.49*pop+.049*Math.sin(t*2.7)+weight*.055-r.deck.rotation.z*.46
  r.body.rotation.y=-.59*pop-s.turn*.27+.15*s.slip
  r.controls.rotation.set(.022,.25-.41*s.turn,0)
  r.arms.forEach((pivot,i)=>{
   pivot.rotation.x=.18*Math.sin(t*2.2)+.32*s.turn+(i?1:-1)*s.kick
   pivot.rotation.z=.08*Math.cos(t*2.5)-.16*s.splash+pop*.58
  })
  s.load=lerp(s.load||0,input.brake,1-Math.exp(-dt*9))
  s.lean=lerp(s.lean||0,input.drive,1-Math.exp(-dt*9))
  // Ease the change of side and the reach independently of scoring the touch.
  s.reach=lerp(s.reach||0,s.hand*Math.sign(Math.sin(s.h)),1-Math.exp(-dt*13))
  const reach=s.reach*(1-flight)*(1-s.tubeGrab)
  const above=local=>{
   const v=local.clone().applyQuaternion(r.board.quaternion).add(r.board.position)
   return v.y-s.water(v.x,v.z)
  }
  const tubeGrab=!s.aerial&&s.tubeGrab>.001
  const grab=s.aerial?s.grab*flight:tubeGrab?s.tubeGrab:0
  r.pose(t,weight,s.lift*.38,s.splash+s.load*.71,{age,drive:s.lean,brake:s.load,kick:s.kick,cover:s.cover,
   hand:reach,bank:r.deck.rotation.z,height:above,
   rail:s.rail,snap,slide,float,flight,rise:T.MathUtils.clamp(s.vy/7,-1,1),twist:flight*s.spinSpeed/7.2,coil:s.coil,
   impact:s.impact,extension:s.extension,grab,tubeGrab,grabSide:s.aerial?s.grabSide:s.tubeSide,width:r.deck.scale.x,celebration:s.celebration})
  r.blend(T.MathUtils.smoothstep(age,0,.165))
  if(s.celebration?.kind==='flip'){
   rope.visible=true;r.deck.getObjectByName('leash').visible=false
   updateLeash(r.board,r.deck,r.cuff)
  }
  if(Math.abs(reach)>.55){
   const tip=r.fingerTip(reach)
   const wet=s.water(tip.x,tip.z)
   uniforms.finger.value.set(tip.x,wet+.036,tip.z,T.MathUtils.smoothstep(Math.abs(reach),.55,.94)*(1-T.MathUtils.smoothstep(tip.y-wet,.11,.24)))
  }
 }else{
  s.reach=0
  poseAt(p.person,s.x,s.z,s.h,s.swimming?diveY-.147:deckY,bankAngle)
  if(!s.swimming)p.person.quaternion.copy(r.deck.quaternion)
  p.animate(s)
  if(s.downAt!=null)p.blend(T.MathUtils.smoothstep(t-s.downAt,0,s.swimming?.34:.53))
  if(s.swimming)p.person.rotation.x*=.8
  updateLeash(p.person,r.deck)
 }
 key.target.position.set(s.x,y+.55,s.z);key.position.copy(key.target.position).addScaledVector(sun,5)
 cameraView(dt,h+s.lift*.66,diveY)
 beach.updateStones(camera)
 drops(dt,fx.px.value,s.splash>.81,s.standing)
 $('depth').style.opacity=s.depth*.72
 meters();comboHud()
 document.body.classList.toggle('riding',s.standing)
 visible('pumpKey',s.canPump)
 visible('lipKey',s.atLip)
 if(s.atLip)$('lipKey').textContent=s.surfMove
 const charged=s.pumpMultiplier>1
 const released=charged&&s.rebound&&s.t-s.rebound.at<.55
 visible('pump',s.charge>0||released)
 if(s.charge||released){
  const meter=$('pump')
  meter.classList.toggle('automatic',!!s.autoPump||!!released)
  meter.querySelector('small').textContent=charged?'Poussée ×'+String(s.pumpMultiplier).replace('.',','):'Relance'
  meter.querySelector('i').style.width=(released?100:100*s.pumpProgress)+'%'
 }
 $('railKey').textContent=s.aerial||s.inTube?'Grab':s.upright?'Rail':'Sprint'
 $('railKey').classList.toggle('alert',s.tubeWarning)
 $('railKey').setAttribute('aria-pressed',String(!!input.slide))
 visible('reach',s.inTube)
 $('reach').setAttribute('aria-pressed',String(!!input.touch&&!input.slide))
 visible('exitKeys',s.canCelebrate&&(helpOn||!finePointer))
 if(s.canCelebrate)exitMoves.forEach((move,i)=>{
  $('exitKeys').children[i].hidden=!s.allowsExit(move)
  $('exitKeys').children[i].setAttribute('aria-pressed',String(s.queuedMove===move))
 })
 if(helpOn){
  const coming=s.local().coming
  navigation(coming)
  const hint=s.celebration?'':s.hint(!finePointer)||(finePointer&&document.pointerLockElement!==canvas?'Clique dans la scène pour piloter la caméra à la souris':campaign?'B  ·  Retour à la plage     M  ·  Carnet':'')
  $('hint').textContent=hint;visible('hint',!!hint)
  const remaining=s.popRemaining
  $('hint').classList.toggle('takeoff',remaining>0)
  if(remaining)$('hint').style.setProperty('--time',remaining.toFixed(3))
  $('state').textContent=s.inTube?'Dans le tube':s.deep?'Canard profond':s.dive?'Canard':s.state==='paddle'&&s.board.family?s.board.family+' · '+s.board.name:labels[s.state]
  const direction=s.aerial?Math.atan2(s.vx,-s.vz):s.h
  $('dir').textContent=Math.cos(direction)>.58?'Vers la plage':Math.cos(direction)<-.58?'Vers le large':'Le long de la côte'
  const peak=s.wave??coming?.w
  const readout=$('waveInfo')
  readout.hidden=!peak||s.z>lineup+48
  if(!readout.hidden){
   // A breaker requiring three presses must never be shown as 4.0 m.
   const size=peak.size>4&&peak.size<4.05?'> 4':peak.size.toFixed(1).replace('.',',')
   readout.textContent=(peak.tube?peak.left?'Tube à gauche':'Tube':peak.soup?'Mousse':peak.soft?'Molle':'Vague')+' · '+size+' m au pic'
  }
  $('dial').style.transform='rotate('+(Math.PI-yaw)+'rad)'
 }
 const action=s.standing?(s.canLaunch?'Saut':s.trickZone==='face'?s.surfMove:''):
  s.state==='under'?'Remonter':s.state==='recover'?'':s.state==='glide'||s.canRecover(s.local().coming)?'Debout':
  s.canExtend?s.tapPending?'Encore !':'×2 Profond':s.dive||!s.canDive?'':'Plonger'
 visible('action',!!action)
 $('action').textContent=action
 audio.update(s,yaw)
 if(resolution>.73||reflectionIndex++%2===0)mirror()
 renderer.render(scene,camera)
 if(campaign){
  const earned=!wasDone&&career.done&&career.stage===coreCount-1
  // An older journal may already have the stamp but no picture.
  const missing=career.stage>=coreCount&&!readPhoto(s.spot)&&s.state==='surf'&&s.t-s.start>=2
  if(earned||missing)captureRide()
 }
}
const home=homeMenu({scene,camera,floor:(x,z)=>floorHeight(x,z,menuSpot),onSpot:i=>menuBeach(i),onBoards:()=>book.show('free'),
 // Only the voyage is erased: the chosen surfer stays. A reload rebuilds every screen from scratch.
 onErase:()=>{try{storage?.removeItem(career.key);spots.forEach((_,i)=>storage?.removeItem(photoKey(i)))}catch{}location.reload()}})
menuBeach(homeSpot)
let prev=0,frames=0,elapsed=0
function frame(now){
 const dt=Math.min(.14,(now-prev)*.001);prev=now
 if(mode==='pause')paused.frame(dt)
 if(mode!=='pause'&&mode!=='story'&&mode!=='map'){
  if(active()){if(walking)landFrame(dt);else sessionFrame(dt)}
  else if(mode!=='closet')menuFrame(dt)
  else{
   shore.land.scale.x=1;clock.value+=dt;travel.value+=dt*2.7
   showFrame(dt)
   if(audio.on)audio.update({t:clock.value,local:()=>({}),speed:4,turn:.24,foam:.16,splash:0,stroke:0,depth:0,standing:true,slip:0},.55)
  }
  if(++frames>20&&elapsed>1.3){
   const fps=frames/elapsed
   const next=clamp(resolution*(fps<37?.84:fps>56?1.06:1),.54,1)
   if(resolution!==next){resolution=next;resize()}
   elapsed=frames=0
  }
  elapsed+=dt;$('boot').hidden=true
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
