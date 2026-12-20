import * as T from 'three'
import {spots,regions} from './career.js'
import {localPerson} from './actors.js'
import {makeDeck} from './rider.js'
import {sun} from './ocean.js'

// Main menu, staged on a real beach of the game. Tane, the coach, is the
// cursor: he waddles along the sand to the selected sign or board.
const $=id=>document.getElementById(id)
export const details=[[3.2,17,17,'6 – 9'],[4,9,23,'7 – 10'],[4.1,19,17,'7 – 10'],['2 – 5,4',12,27,'8 – 11'],['1 – 9',21,18,'9 – 13'],['2 – 6',18,26,'8 – 12'],['1,1 – 2,7',8,25,'7 – 10'],['2 – 5,8',22,20,'8 – 12'],['2 – 4',13,17,'9 – 12']]
const colors=['#1f6fd1','#f4c34d','#e8552c','#17c2b0','#3b3a8e','#06a7d8','#ff92ad','#f3ecdc','#c8102e']
const quips=[
 'Quiberon pour commencer. Et les crêpes sont à deux pas.',
 'Lacanau ! Des bancs de sable et des chouchous.',
 'La Torche, ça souffle. Tiens bien ta planche.',
 'Teahupo’o… Moi je regarde depuis le bateau.',
 'Nazaré, jusqu’à 9 mètres. T’es sûr de toi ?',
 'Pipeline. Le reef est dur. Plus dur que mes abdos.',
 'Cocoa Beach, vagues molles. Parfait pour pomper.',
 'Hatteras ! Vise la deuxième vague, elle tube.',
 'Mundaka, la gauche mythique. Après, pintxos !'
]
const lines={
 adventure:['Neuf spots, neuf photos. Moi je tiens l’appareil.','L’aventure ! Je te suis… de loin.','Prends ta planche, je prends le goûter.'],
 resume:['On reprend où on s’était arrêtés ?','T’as pas oublié ta planche, j’espère.'],
 free:['Pas de mission, pas de pression.','Surf libre ! Comme mes horaires.','Choisis ton spot, je garde la serviette.'],
 settings:['Touche pas trop aux réglages, hein.','Les réglages. Mon sujet préféré après le buffet.'],
 sound:['Le bruit des vagues, c’est mon podcast.'],
 full:['Plus grand ! Comme moi.'],
 rider:['Kaï ou Naïa, je les coache tous les deux.'],
 keys:['Lis bien, il y aura une interro.'],
 erase:['Effacer la partie ? Réfléchis bien.','Attention, ce panneau-là ne pardonne pas.'],
 poke:['Hé ! C’est pas un trampoline !','Ça chatouille !','Doucement, c’est du muscle… caché.','Encore une fois et tu rames deux heures.','Arrête, je vais renverser mon café.'],
 tired:['Pfiou… pause.','Doucement ! J’ai pas fait l’échauffement !','Je marche, je marche… je suis pas un dauphin.'],
 back:['Te revoilà ! J’ai gardé ta place.','Alors, cette session ?','Bien ramé ! Enfin, j’ai pas tout vu.'],
 hello:['Salut ! Moi, je suis coach.'],
 dance:['Ça, c’est ma danse de la victoire.'],
 spin:['Oula… la tête qui tourne.'],
 stretch:['Échauffement… terminé.'],
 drum:['Ça, c’est 15 ans de surf, les amis !'],
 wave:['Coucou la plage !']
}
const pick=(list,last)=>{
 const options=list.length>1?list.filter(v=>v!==last):list
 return options[Math.floor(Math.random()*options.length)]
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const mix=(a,b,t)=>a+(b-a)*t
const bump=(u,a,b)=>clamp((u-a)/(b-a),0,1)
const ease=u=>u*u*(3-2*u)
const env=(u,a,b,fade=.2)=>ease(bump(u,a,a+fade))*(1-ease(bump(u,b-fade,b)))

// Where the menu stands on each beach: a point on the sand and the view heading.
export const views=[[40,-48.5,.6],[60,-48.5,.6],[40,-48.5,.6],[20,-48.5,-.9],[40,-48.5,.6],[40,-48.5,.6],[-70,-48.5,.6],[75,-48.5,.6],[-20,-48.5,.6]]
// The main menu always stands on Tahiti at sunset.
export const homeSpot=3

// ---------- 3D props ----------
const icons={
 adventure:'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2ZM9 4v14m6-12v14',
 free:'M19 3c-6 1-13 8-15 15l2 2c7-2 14-9 15-15ZM8 16l-1 4m10-13-2 2',
 settings:'M12 8.8a3.2 3.2 0 1 0 0 6.4a3.2 3.2 0 1 0 0-6.4ZM12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1',
 sound:'M11 4 5 9H2v6h3l6 5ZM15 8q4 4 0 8m3-11q7 7 0 14',
 full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 rider:'m8 3-6 3.5L4 12l3-1.6V21h10V10.4l3 1.6 2-5.5L16 3C15 7 9 7 8 3Z',
 keys:'M7 6H17Q21 6 22 15T16 17L15 16H9L8 17Q1 24 2 15T7 6ZM5 11h5M7.5 8.5v5m8-1h.1m2.5-2.5h.1',
 erase:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6m4-6v6',
 credits:'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7Z',
 leave:'M15 5l-7 7 7 7'
}
let epoch=0
// The sand has no shadow map: each prop lays its own outline on the ground,
// pushed away from the sun. Very low suns are capped so the shadows stay readable.
const shadowMat=new T.MeshBasicMaterial({color:0x0d1f29,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide})
function caster(parent,shapes){
 const tris=shapes.reduce((n,[,pts])=>n+pts.length-2,0)
 const pos=new Float32Array(tris*9),geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(pos,3))
 const mesh=new T.Mesh(geo,shadowMat);mesh.frustumCulled=false;mesh.renderOrder=1
 parent.add(mesh)
 const v=new T.Vector3(),flat=[],inv=new T.Matrix4()
 return ground=>{
  const len=Math.hypot(sun.x,sun.z)||1,reach=Math.min(Math.sqrt(1-sun.y*sun.y)/Math.max(sun.y,.05),1.7)
  const dx=-sun.x/len*reach,dz=-sun.z/len*reach
  inv.copy(mesh.parent.matrixWorld).invert()
  let o=0
  for(const [obj,pts] of shapes){
   flat.length=0
   for(const p of pts){
    obj.localToWorld(v.set(p[0],p[1],p[2]))
    const h=Math.max(0,v.y-ground)
    flat.push(v.set(v.x+dx*h,ground+.035,v.z+dz*h).applyMatrix4(inv).toArray())
   }
   for(let i=1;i<flat.length-1;i++)for(const q of [flat[0],flat[i],flat[i+1]]){pos[o++]=q[0];pos[o++]=q[1];pos[o++]=q[2]}
  }
  geo.attributes.position.needsUpdate=true
 }
}
function paintSign(ctx,it,on){
 const w=ctx.canvas.width,h=ctx.canvas.height
 const wood=ctx.createLinearGradient(0,0,0,h)
 wood.addColorStop(0,on?'#e3a264':'#c98a51');wood.addColorStop(1,on?'#b87a43':'#9c6336')
 ctx.fillStyle=wood;ctx.fillRect(0,0,w,h)
 ctx.strokeStyle='#0000001f';ctx.lineWidth=2
 for(let y=10;y<h;y+=17){ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(w*.3,y+5,w*.6,y-5,w,y+2);ctx.stroke()}
 ctx.strokeStyle='#4a2a16';ctx.lineWidth=12;ctx.strokeRect(6,6,w-12,h-12)
 ctx.fillStyle='#3d2a1f'
 for(const [x,y] of [[24,24],[w-24,24],[24,h-24],[w-24,h-24]]){ctx.beginPath();ctx.arc(x,y,6,0,7);ctx.fill()}
 ctx.fillStyle=it.paint;ctx.strokeStyle='#4a2a16';ctx.lineWidth=7
 ctx.beginPath();ctx.arc(108,h/2,62,0,7);ctx.fill();ctx.stroke()
 ctx.save();ctx.translate(108-44,h/2-44);ctx.scale(3.7,3.7)
 ctx.strokeStyle='#0b2a3a';ctx.lineWidth=2.1;ctx.lineCap=ctx.lineJoin='round';ctx.stroke(new Path2D(icons[it.id]));ctx.restore()
 // The title alone, as large as the plank allows.
 const label=it.label().toUpperCase()
 ctx.font='italic 900 132px display,Impact,sans-serif';ctx.textBaseline='middle'
 const size=Math.min(132,132*(w-212)/ctx.measureText(label).width)
 ctx.font=`italic 900 ${size}px display,Impact,sans-serif`
 ctx.lineJoin='round';ctx.lineWidth=15;ctx.strokeStyle='#4a2a16';ctx.strokeText(label,186,h/2+6)
 ctx.fillStyle=on?'#ffe14a':'#fff4e0';ctx.fillText(label,186,h/2+6)
}
function makeSign(it){
 const canvas=document.createElement('canvas');canvas.width=640;canvas.height=250
 const ctx=canvas.getContext('2d'),tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const wood=new T.MeshStandardMaterial({color:0x7a4a28,roughness:.9})
 const face=new T.MeshStandardMaterial({map:tex,roughness:.85})
 const g=new T.Group(),swing=new T.Group()
 const post=new T.Mesh(new T.BoxGeometry(.11,2.25,.11),wood);post.position.set(0,1.06,-.08);post.castShadow=true
 const plank=new T.Mesh(new T.BoxGeometry(1.6,.625,.07),[wood,wood,wood,wood,face,wood]);plank.castShadow=true
 swing.position.y=2.12;swing.add(plank);g.add(post,swing)
 let drawn=''
 const draw=on=>{const key=epoch+on+it.label();if(key!==drawn){drawn=key;paintSign(ctx,it,on);tex.needsUpdate=true}}
// The post stops under the plank so the two shadows never overlap.
 const shade=caster(g,[[g,[[-.055,0,-.08],[.055,0,-.08],[.055,1.8,-.08],[-.055,1.8,-.08]]],[swing,[[-.8,-.3125,0],[.8,-.3125,0],[.8,.3125,0],[-.8,.3125,0]]]])
 return {g,swing,draw,shade,top:2.45,base:1.78,width:.82,lift:0}
}
function makeBoard(i){
 const g=new T.Group(),swing=new T.Group()
 const deck=makeDeck({color:colors[i],width:1.12,length:1.06})
 deck.traverse(m=>{if(m.isMesh)m.castShadow=true})
 deck.getObjectByName('leash').visible=false
 deck.rotation.set(Math.PI/2,Math.PI,0)
 // Nose up, deck facing the camera.
 const stand=new T.Group();stand.add(deck);stand.position.y=.92;stand.rotation.z=Math.PI
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=640
 const ctx=canvas.getContext('2d'),tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const label=new T.Mesh(new T.PlaneGeometry(.17,.85),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}))
 label.position.set(0,.98,.075)
 swing.add(stand,label);g.add(swing)
 let drawn=''
 const draw=on=>{
  const key=epoch+String(on)
  if(drawn===key)return;drawn=key
  ctx.clearRect(0,0,128,640);ctx.save();ctx.translate(64,320);ctx.rotate(-Math.PI/2)
  const name=spots[i].toUpperCase()
  ctx.font='italic 900 84px display,Impact,sans-serif'
  const size=Math.min(84,84*560/ctx.measureText(name).width)
  ctx.font=`italic 900 ${size}px display,Impact,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.lineJoin='round';ctx.lineWidth=12;ctx.strokeStyle='#0b2a3a';ctx.strokeText(name,0,4)
  ctx.fillStyle=on?'#ffe14a':'#ffffff';ctx.fillText(name,0,4);ctx.restore();tex.needsUpdate=true
 }
 const shade=caster(g,[[swing,Array.from({length:14},(_,k)=>{const a=k/14*Math.PI*2;return [.27*Math.cos(a),1.02+.9*Math.sin(a),0]})]])
 return {g,swing,draw,shade,top:1.95,base:.1,width:.3,lift:.18}
}

// ---------- Tane's procedural body language over his idle loop ----------
export function body(coach){
 const {root,bones}=coach
 root.rotation.order='YXZ'
 root.updateMatrixWorld(true)
 const bind=bones.map(b=>b.quaternion.clone())
 // The idle loop leaves the legs alone: restore every bone before adding motion.
 const reset=()=>bones.forEach((b,i)=>b.quaternion.copy(bind[i]))
 const side=i=>Math.sign(bones[i].getWorldPosition(new T.Vector3()).x)
 const q=new T.Quaternion(),live=new T.Quaternion(),axis=new T.Vector3()
 // Rotate a bone about an axis given in the coach's own frame (+Z forward),
 // as the bone stands now in his idle loop.
 const turn=(i,x,y,z,a)=>{
  if(!a)return
  live.identity()
  for(let b=bones[i];b&&b!==root;b=b.parent)live.premultiply(b.quaternion)
  axis.set(x,y,z).applyQuaternion(live.invert()).normalize()
  bones[i].quaternion.multiply(q.setFromAxisAngle(axis,a))
 }
 const arms=[[54,53,52],[73,72,71]].map(c=>({c,s:side(c[2])}))
 const legs=[[3,2,1],[7,6,5]].map(c=>({c,s:side(c[2])}))
 return {turn,reset,arms,legs,belly:bones[77],chest:bones[76]}
}
// Each gag writes pose overrides for its local time u in seconds.
// arm[k] = [raise sideways, swing forward, bend elbow, wave forearm].
const gags={
 wave:{dur:1.8,pose:(u,p)=>{const w=env(u,0,1.8);p.arm[1]=[2.2*w,0,.25*w,.65*Math.sin(u*13)*w];p.headRoll=.08*w}},
 whistle:{dur:1,pose:(u,p)=>{const w=env(u,0,1,.12);p.arm[1]=[-.25*w,1.25*w,2.25*w,0];p.stretch=.06*w;p.fx=u>.12&&u<.92;p.nod=-.12*w}},
 jump:{dur:1,pose:(u,p)=>{const k=bump(u,.12,.62);p.lift=Math.sin(k*Math.PI)*.42;p.crouch=u<.12?u*8:u>.62&&u<.85?Math.sin(bump(u,.62,.85)*Math.PI):0
  const w=env(u,0,1,.12);p.arm[0]=[2.6*w,0,0];p.arm[1]=[2.6*w,0,0];p.tuck=Math.sin(k*Math.PI);if(u>.62&&u<.68)p.kick=1}},
 poke:{dur:.9,pose:(u,p)=>{const w=env(u,0,.9,.08);p.lift=Math.sin(bump(u,0,.35)*Math.PI)*.16;p.arm[0]=[1.3*w,0,.4*w];p.arm[1]=[1.3*w,0,.4*w];p.lean=-.12*w;if(u<.06)p.kick=2}},
 dance:{dur:3.2,pose:(u,p)=>{const w=env(u,0,3.2,.3),b=Math.sin(u*9)
  p.hips=.16*w*b;p.bounce=.045*w*Math.abs(Math.sin(u*9));p.arm[0]=[w*(1.6+1.1*b),0,.3*w];p.arm[1]=[w*(1.6-1.1*b),0,.3*w];p.yaw=.35*w*Math.sin(u*4.5)}},
 spin:{dur:2.6,pose:(u,p)=>{const k=ease(bump(u,.1,1.4));p.spin=k*Math.PI*2;const w=env(u,0,1.6,.2);p.arm[0]=[1.5*w,0,0];p.arm[1]=[1.5*w,0,0]
  const d=env(u,1.4,2.6,.25);p.lean=.08*d*Math.sin(u*9);p.hips=.08*d*Math.cos(u*9);p.headRoll=.25*d*Math.sin(u*7)}},
 stretch:{dur:3,pose:(u,p)=>{const w=env(u,.1,2.8,.5);p.arm[0]=[2.8*w,0,0];p.arm[1]=[2.8*w,0,0];p.lean=-.22*w;p.stretch=.05*w;p.nod=-.35*w;if(u>.9&&u<.96)p.kick=.5}},
 drum:{dur:2.4,pose:(u,p)=>{const w=env(u,0,2.4),a=Math.sin(u*15)
  p.arm[0]=[.15*w,.45*w,(1.2+.45*Math.max(0,a))*w,0];p.arm[1]=[.15*w,.45*w,(1.2+.45*Math.max(0,-a))*w,0];if(w>.5&&Math.abs(a)>.98)p.kick=.35}},
 ok:{dur:1,pose:(u,p)=>{const w=env(u,0,1,.15);p.arm[1]=[.9*w,.9*w,1.4*w,0];p.nod=.2*Math.sin(u*12)*w}}
}
// Credits are plain text over everything, opened from both settings screens.
export function showCredits(on){
 const el=$('creditsText')
 el.hidden=!on
 if(on){el.querySelector('pre').scrollTop=0;el.onclick=()=>showCredits(false)}
}
const idleGags=['dance','spin','stretch','drum','wave','jump']

export function homeMenu({scene,camera,floor,onSpot,onErase,onBoards}){
 const hero=$('hero'),bubble=$('bubble'),hit=$('coach'),select=$('destination'),row=$('items'),fx=$('fx')
 document.querySelectorAll('#logo b').forEach((b,i)=>b.style.setProperty('--d',i))
 const stage=new T.Group();stage.visible=false;scene.add(stage)
 const coach=localPerson(false),rig=body(coach)
 coach.root.traverse(o=>o.layers.enable(1))
 stage.add(coach.root)
 const shadow=new T.Mesh(new T.CircleGeometry(.5,24),new T.MeshBasicMaterial({color:0x10202a,transparent:true,opacity:.3,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;stage.add(shadow)

 let screen='main',items=[],sel=0,lastSay='',sayUntil=0,sayStart=-9,pending=null,busy=false,later=null,greet=false,armed=false
 let u=-4,vu=0,phase=0,walk=0,t=0,stamina=1,tired=false,facing=0,jig=0,jigV=0,lift=0
 let action=null,idle=0,nextGag=6,lastGag='',wasHidden=true,pokes=0,mouse=null,spot=-1,spotAt=0,cam=null
 const O=new T.Vector3(),f=new T.Vector3(0,0,1),r=new T.Vector3(-1,0,0),tmp=new T.Vector3()
 const soundOn=()=>$('sound').getAttribute('aria-label')==='Couper le son'
 const started=()=>$('continue').textContent==='Continuer'
 const screens={
  main:()=>[
   {id:'adventure',paint:'#ff632d',label:()=>started()?'Continuer':'Aventure',sub:()=>started()?'Reprendre le voyage':'9 spots · 36 missions'},
   {id:'free',paint:'#14b8a6',label:()=>'Surf libre',sub:()=>'Choisis ton spot'},
   {id:'settings',paint:'#f3d9a4',label:()=>'Paramètres',sub:()=>'Son · écran · surfeur'}
  ],
  spots:()=>spots.map((name,i)=>({id:'spot',spot:i,label:()=>name})),
  settings:()=>[
   {id:'sound',paint:'#14b8a6',label:()=>soundOn()?'Son activé':'Son coupé',sub:()=>''},
   ...($('full').hidden?[]:[{id:'full',paint:'#f3d9a4',label:()=>document.fullscreenElement?'Fenêtré':'Plein écran',sub:()=>''}]),
   {id:'rider',paint:'#ff632d',label:()=>'Surfeur',sub:()=>$('name').textContent},
   {id:'keys',paint:'#7fb8ff',label:()=>'Commandes',sub:()=>'Clavier et tactile'},
   // Two presses: the first arms it, moving away disarms it.
   {id:'erase',paint:'#e8552c',label:()=>armed?'Confirmer':'Effacer la partie',sub:()=>armed?'Le voyage sera perdu':started()?'Argent, spots, carnet':'Aucune partie'},
   {id:'credits',paint:'#ffd23a',label:()=>'Crédits',sub:()=>'Tatabeach · 2026'},
   {id:'leave',paint:'#fff4e0',label:()=>'Retour',sub:()=>'Échap'}
  ]
 }
 const props={},spacing={main:2,spots:.8,settings:1.75}
 function say(text,hold=0){
  if(!text)return
  lastSay=text;bubble.textContent=text
  bubble.classList.remove('pop');void bubble.offsetWidth;bubble.classList.add('pop')
  bubble.hidden=false;sayStart=t;sayUntil=t+2.4+text.length*.045+hold
 }
 const sayFrom=key=>say(pick(lines[key],lastSay))
 // Wait until the selection settles so a sweeping mouse does not spam the bubble.
 const queue=text=>later={text,at:t+.32}
 function act(name){action={name,u:0};idle=0}
 const caption=it=>it.label()+(it.sub?' · '+it.sub():'')
 function disarm(){if(armed){armed=false;items.forEach(it=>it.el.textContent=caption(it))}}
 function render(name,index){
  armed=false;screen=name;hero.dataset.screen=name
  items=screens[name]()
  for(const list of Object.values(props))list.forEach(p=>p.g.visible=false)
  if(!props[name])props[name]=items.map((it,i)=>{const p=name==='spots'?makeBoard(i):makeSign(it);stage.add(p.g);return p})
  items.forEach((it,i)=>{
   it.prop=props[name][i];it.prop.g.visible=true
   it.u=(i-(items.length-1)/2)*spacing[name];it.rise=-2.6;it.delay=i*.07;it.wobble=0
  })
  row.replaceChildren(...items.map((it,i)=>{
   const b=document.createElement('button')
   b.textContent=caption(it)
   b.onpointerenter=e=>{if(e.pointerType==='mouse'&&moved(e))choose(i)}
   b.onclick=e=>{
    // A first tap on a touch screen only walks the coach over.
    if(e.pointerType==='touch'&&sel!==i){choose(i);return}
    choose(i);trigger(i)
   }
   it.el=b
   return b
  }))
  sel=clamp(index??0,0,items.length-1)
  highlight()
 }
 function highlight(){
  items.forEach((it,i)=>{it.el.classList.toggle('on',i===sel);if(i===sel)it.wobble=1})
  if(screen==='spots')describe(items[sel].spot)
 }
 function describe(i){
  const [size,wind,temp,period]=details[i]
  $('spotRegion').textContent=regions[i]
  $('spotName').textContent=spots[i]
  ;[size.toLocaleString('fr')+' m',wind+' km/h',temp+' °C',period+' s'].forEach((v,k)=>$('spotStats').children[k].lastChild.textContent=v)
 }
 function choose(i,quiet){
  if(busy||i===sel&&!quiet)return
  sel=clamp(i,0,items.length-1);disarm();highlight()
  const it=items[sel]
  if(screen==='spots'){
   if(+select.value!==it.spot){select.value=it.spot;select.dispatchEvent(new Event('change'))}
  }else if(!quiet&&lines[it.id])queue(pick(lines[it.id==='adventure'&&started()?'resume':it.id],lastSay))
 }
 function trigger(i){if(!busy)pending={i,wait:0}}
 function launch(go){busy=true;act('whistle');setTimeout(()=>{busy=false;go()},850)}
 function fire(i){
  const it=items[i]
  ;({
   adventure:()=>launch(()=>$('career').click()),
   free:()=>{render('spots',+select.value);act('jump');queue(quips[+select.value])},
   settings:()=>{render('settings',0);act('ok');sayFrom('settings')},
   spot:()=>launch(()=>$('play').click()),
   sound:()=>{$('sound').click();act(soundOn()?'dance':'stretch');say(soundOn()?'Ah, le bruit des vagues…':'Silence. Parfait pour ma sieste.')},
   full:()=>{$('full').click();act('jump');sayFrom('full')},
   rider:()=>$('squad').click(),
   keys:()=>$('help').click(),
   erase:()=>{
    if(!started()){act('ok');say('Rien à effacer, ton carnet est tout neuf.');return}
    if(!armed){armed=true;it.el.textContent=caption(it);act('poke');say('Sûr ? Tout ton voyage part à la mer. Valide encore pour confirmer.',1);return}
    armed=false;busy=true;act('whistle');say('Et hop, page blanche !');setTimeout(onErase,1100)
   },
   credits:()=>showCredits(true),
   leave:()=>back()
  })[it.id]()
 }
 function back(){
  if(screen==='main'||busy)return
  render('main',screen==='spots'?1:2);act('ok')
 }
 $('menuBack').onclick=back
 $('freeGear').onclick=()=>{if(!busy){pending=null;onBoards()}}
 $('surfHere').onclick=()=>{if(!busy){pending=null;launch(()=>$('play').click())}}
 select.addEventListener('change',()=>{
  if(screen!=='spots')return
  const i=items.findIndex(it=>it.spot===+select.value)
  if(i>=0&&i!==sel){sel=i;highlight()}
  queue(quips[+select.value])
 })
 hit.onclick=()=>{
  if(busy)return
  pokes++;act('poke');say(lines.poke[(pokes-1)%lines.poke.length])
 }
 // Layout changes under a resting mouse send hover events too: only a real
 // movement takes the selection back from the keyboard.
 function moved(e){
  if(!mouse)return true
  return Math.hypot(e.clientX-mouse[0],e.clientY-mouse[1])>3&&(mouse=null,true)
 }
 let pointer=[0,0]
 window.addEventListener('pointermove',e=>{pointer=[e.clientX,e.clientY];if(mouse&&e.pointerType==='mouse')moved(e)},true)
 window.addEventListener('pointerdown',e=>pointer=[e.clientX,e.clientY],true)
 const usable=()=>!hero.hidden&&$('panel').hidden&&$('story').hidden&&$('closet').hidden&&$('creditsText').hidden
 window.addEventListener('keydown',e=>{
  if(!usable()||e.target===select||e.altKey||e.ctrlKey||e.metaKey||performance.now()-shown<80)return
  const k=e.code
  if(screen==='spots'&&k==='KeyB'&&!e.repeat){$('freeGear').click();return}
  if(e.target===$('freeGear')&&(k==='Enter'||k==='Space'))return
  mouse=pointer
  if(['ArrowLeft','KeyA','KeyQ','ArrowUp'].includes(k)){e.preventDefault();choose(sel>0?sel-1:items.length-1)}
  else if(['ArrowRight','KeyD','ArrowDown'].includes(k)){e.preventDefault();choose((sel+1)%items.length)}
  else if(k==='Enter'||k==='Space'){e.preventDefault();if(!e.repeat)trigger(sel)}
  else if(k==='Escape'||k==='Backspace'){e.preventDefault();back()}
 })
 // The key that closes another screen must not also act on the menu.
 let shown=0
 new MutationObserver(()=>{if(hero.hidden){wasHidden=true;bubble.hidden=fx.hidden=true;action=null;stage.visible=false}else shown=performance.now()}).observe(hero,{attributes:true,attributeFilter:['hidden']})
 for(const id of ['panel','closet','story','creditsText'])new MutationObserver(()=>{if($(id).hidden)shown=performance.now()}).observe($(id),{attributes:true,attributeFilter:['hidden']})
 document.fonts?.ready.then(()=>epoch++)
 render('main',0)

 const project=v=>{tmp.copy(v).project(camera);return [(tmp.x+1)/2*innerWidth,(1-tmp.y)/2*innerHeight]}
 const place=(e,a,b)=>{e.style.left=a[0]+'px';e.style.top=a[1]+'px';e.style.width=Math.max(0,b[0]-a[0])+'px';e.style.height=Math.max(0,b[1]-a[1])+'px'}
 const at=(uu,depth=0,y=0)=>{
  const x=O.x+r.x*uu+f.x*depth,z=O.z+r.z*uu+f.z*depth
  return new T.Vector3(x,floor(x,z)+y,z)
 }
 // The game calls this whenever the menu beach changes.
 function setSpot(i,[x,z,h]=views[i]){
  spot=i
  O.set(x,floor(x,z),z)
  f.set(Math.sin(h),0,Math.cos(h));r.set(-Math.cos(h),0,Math.sin(h))
  cam=null
 }

 function frame(dt){
  if(hero.hidden){wasHidden=true;return}
  stage.visible=true
  if(wasHidden){
   // Every return to the menu: Tane waddles back in from the side.
   wasHidden=false;busy=false;pending=null;action=null;later=null;greet=true
   u=items[0].u-3.4;vu=0
   const first=t<1
   setTimeout(()=>sayFrom(first?'hello':'back'),first?900:600)
  }
  t+=dt
  // Free surf previews the chosen beach once the selection settles.
  const wanted=screen==='spots'?items[sel].spot:homeSpot
  if(wanted!==spot){spotAt+=dt;if(spotAt>.45){spotAt=0;onSpot(wanted)}}else spotAt=0

  // Camera: the row fills the lower left of a wide screen, the width of a tall one.
  const tv=Math.tan(T.MathUtils.degToRad(camera.fov/2)),th=tv*camera.aspect,portrait=camera.aspect<1
  // Settings have no card on the right: its long row is centred and framed closer.
  const wide=screen==='settings'&&!portrait
  const width=items.at(-1).u-items[0].u+(screen==='spots'?1.4:wide?1.7:2.2)
  const D=Math.max(4.2,width/((portrait?1.8:wide?1.72:.88)*th))
  const want={D,center:(items.at(-1).u+items[0].u)/2+(portrait||wide?0:.36)*D*th,h:(portrait?.6:wide?.5:.72)*D*tv}
  if(!cam)cam={...want}
  for(const k in want)cam[k]=mix(cam[k],want[k],1-Math.exp(-dt*3.5))
  camera.position.copy(O).addScaledVector(r,cam.center).addScaledVector(f,-cam.D);camera.position.y=O.y+cam.h
  camera.lookAt(tmp.copy(camera.position).add(f))

  // Walking.
  const target=items[sel].u,top=tired?.9:1.75
  const was=vu
  vu+=(clamp((target-u)*3.2,-top,top)-vu)*Math.min(1,dt*6);u+=vu*dt
  const speed=Math.abs(vu)
  walk+=(clamp(speed/.6,0,1)-walk)*Math.min(1,dt*8)
  phase+=dt*(5.5+speed*2.2)*Math.min(1,walk*3)
  stamina=clamp(stamina-dt*speed/9+(speed<.1?dt*.14:0),0,1)
  if(!tired&&stamina<.25){tired=true;sayFrom('tired')}
  if(tired&&stamina>.7)tired=false
  const acc=(vu-was)/Math.max(dt,1e-3)
  if(pending){
   pending.wait+=dt
   if(pending.i!==sel)pending=null
   else if(Math.abs(target-u)<.12||pending.wait>.9){const i=pending.i;pending=null;fire(i)}
  }
  if(later&&t>=later.at){say(later.text);later=null}
  if(t>sayUntil&&!bubble.hidden)bubble.hidden=true
  if(greet&&Math.abs(target-u)<.2){greet=false;if(!action)act('wave')}
  if(speed<.08&&!action&&!busy){idle+=dt;if(idle>nextGag){const g=pick(idleGags,lastGag);lastGag=g;act(g);if(lines[g]&&Math.random()<.75)sayFrom(g);nextGag=7+Math.random()*6}}
  else if(speed>=.08)idle=0
  if(action){action.u+=dt;if(action.u>gags[action.name].dur)action=null}

  // Pose: his idle loop first, then legs, arms, belly and head on top.
  const p={arm:[[0,0,0,0],[0,0,0,0]],lift:0,crouch:0,tuck:0,lean:0,hips:0,bounce:0,yaw:0,spin:0,stretch:0,nod:0,headRoll:0,kick:0,fx:false}
  if(tired){p.lean=.2;p.bounce=.012*Math.abs(Math.sin(t*9))}
  if(action)gags[action.name].pose(action.u,p)
  jigV+=(-140*jig-6*jigV)*dt+p.kick*28+(walk*Math.cos(phase*2)*1.2-acc*.25)*dt*10
  jig=clamp(jig+jigV*dt,-1,1)
  rig.reset();coach.pose(dt,t)
  const step=Math.sin(phase)*walk
  rig.legs.forEach((leg,k)=>{
   const sgn=k?1:-1
   rig.turn(leg.c[0],1,0,0,-.42*step*sgn-.9*p.tuck-.5*p.crouch)
   rig.turn(leg.c[1],1,0,0,.6*walk*Math.max(0,Math.sin(phase*sgn+1))+1.6*p.tuck+p.crouch)
   rig.turn(leg.c[2],1,0,0,-.5*p.crouch-.6*p.tuck)
  })
  rig.arms.forEach((arm,k)=>{
   const [up,fwd,bend,wag=0]=p.arm[k],s=arm.s
   rig.turn(arm.c[0],1,0,0,.35*step*(k?1:-1)-fwd)
   rig.turn(arm.c[0],0,0,1,s*up)
   rig.turn(arm.c[1],1,0,0,-bend)
   rig.turn(arm.c[1],0,0,1,s*wag)
  })
  rig.turn(77,1,0,0,p.lean+.06*walk)
  rig.turn(77,0,0,1,p.hips*.5)
  rig.turn(36,1,0,0,p.nod+(tired?.15*Math.sin(t*9):0))
  rig.turn(36,0,0,1,p.headRoll)
  rig.belly.scale.set(1+.07*jig,1-.05*jig+p.stretch,1+.11*jig)
  rig.chest.scale.set(1/rig.belly.scale.x,1/rig.belly.scale.y,1/rig.belly.scale.z)
  // Face the way he walks, then turn back to the camera.
  const goal=speed>.15?Math.atan2(r.x*Math.sign(vu),r.z*Math.sign(vu)):Math.atan2(-f.x,-f.z)
  const d=Math.atan2(Math.sin(goal-facing),Math.cos(goal-facing))
  facing+=d*Math.min(1,dt*(speed>.15?9:4))
  lift+=(p.lift-lift)*Math.min(1,dt*20)
  const pos=at(u,-.9)
  coach.root.position.copy(pos);coach.root.position.y+=lift+walk*Math.abs(Math.sin(phase))*.05+p.bounce-.08*p.crouch
  coach.root.rotation.set(0,facing+p.yaw+p.spin,walk*Math.sin(phase)*.09+p.hips)
  shadow.position.copy(pos);shadow.position.y+=.03;shadow.scale.setScalar(1-lift*.8)

  // Props rise from the sand and sway when selected.
  items.forEach((it,i)=>{
   const pr=it.prop,on=i===sel
   pr.draw(on)
   it.delay-=dt;if(it.delay<0)it.rise+=-it.rise*Math.min(1,dt*7)
   it.wobble*=Math.exp(-dt*2.2)
   const b=at(it.u,0,it.rise)
   pr.g.position.copy(b);pr.g.rotation.y=Math.atan2(-f.x,-f.z)
   pr.g.updateMatrixWorld(true);pr.shade(b.y-it.rise)
   pr.swing.rotation.z=Math.sin(t*9)*.1*it.wobble+(on?Math.sin(t*1.8)*.015:0)
   pr.swing.position.y+=((on?pr.lift:0)+(pr.lift?0:2.12)-pr.swing.position.y)*Math.min(1,dt*10)
   const s=mix(pr.swing.scale.x,on?1.07:1,1-Math.exp(-dt*10));pr.swing.scale.setScalar(s)
   // Invisible buttons over each prop keep the menu clickable and accessible.
   const tl=project(tmp.copy(b).addScaledVector(r,pr.width*1.05).setY(b.y+pr.top+.1))
   const br=project(tmp.copy(b).addScaledVector(r,-pr.width*1.05).setY(b.y+pr.base-.1))
   place(it.el,[Math.min(tl[0],br[0]),tl[1]],[Math.max(tl[0],br[0]),br[1]])
  })
  const head=project(tmp.copy(coach.root.position).setY(pos.y+1.95))
  const feet=project(tmp.copy(pos))
  const half=(feet[1]-head[1])*.3
  place(hit,[head[0]-half,head[1]],[head[0]+half,feet[1]])
  const right=head[0]<innerWidth*.6
  bubble.classList.toggle('flip',!right)
  bubble.style.left=(right?head[0]+half*.8:head[0]-half*.8)+'px'
  bubble.style.top=(head[1]+(feet[1]-head[1])*.1)+'px'
  bubble.style.translate=right?'':'-100% 0'
  fx.hidden=!p.fx
  if(p.fx){fx.style.left=(head[0]+half*.3)+'px';fx.style.top=(head[1]-30)+'px'}
  return coach.root.position
 }
 return {frame,setSpot}
}
