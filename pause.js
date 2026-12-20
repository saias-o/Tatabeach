// Pause screen in the style of the main menu: a short list of chunky signs,
// Tane chatting in a bubble, and the controls as a compact key sheet.
import * as T from 'three'
import {localPerson} from './actors.js'
import {body} from './menu.js'
const $=id=>document.getElementById(id)
const icons={
 resume:'M7 4.5Q7 3 8.4 3.8L19.6 11Q21 12 19.6 13L8.4 20.2Q7 21 7 19.5Z',
 keys:'M7 6H17Q21 6 22 15T16 17L15 16H9L8 17Q1 24 2 15T7 6ZM5 11h5M7.5 8.5v5m8-1h.1m2.5-2.5h.1',
 sound:'M11 4 5 9H2v6h3l6 5ZM15 8q4 4 0 8m3-11q7 7 0 14',
 mute:'M11 4 5 9H2v6h3l6 5Zm5 6 5 5m0-5-5 5',
 shore:'M2 18q2.5-2 5 0t5 0 5 0 5 0M5 14 12 3l7 11Z',
 quit:'M3 11 12 3l9 8M5 9.5V21h5v-6h4v6h5V9.5',
 settings:'M12 8.8a3.2 3.2 0 1 0 0 6.4a3.2 3.2 0 1 0 0-6.4ZM12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1',
 full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 back:'M15 5l-7 7 7 7',
 credits:'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7Z'
}
const quips={
 open:['Pause goûter ! Je reviens dans cinq minutes… ou dix.','Respire. La houle t’attend.','Pas de panique, la vague ne bouge pas.','Hydrate-toi. Moi, c’est jus de coco.','Je profite de la pause pour m’étirer. Aïe.','Un conseil ? Rame plus. Voilà, c’est tout.'],
 foot:['Le sable est chaud, hein ? Prends ton temps.','On souffle un peu sur la plage.'],
 resume:['Allez, à l’eau !','On y retourne !'],
 keys:['Lis bien, il y aura une interro.'],
 shore:['Retour au sable. Je sors les serviettes.'],
 quit:['Déjà ? Je range le parasol.'],
 settings:['Touche pas trop aux réglages, hein.','Les réglages. Mon sujet préféré après le buffet.']
}
const pick=(list,last)=>{
 const options=list.length>1?list.filter(v=>v!==last):list
 return options[Math.floor(Math.random()*options.length)]
}
const k=(...keys)=>keys.map(v=>`<kbd>${v}</kbd>`).join('')
const sheets={
 sea:[
  ['Ramer',[[k('Z'),'Ramer'],[k('Q','D'),'Orienter'],[k('Maj')+'+'+k('Z'),'Sprint'],[k('Espace'),'Canard',true],[k('Espace')+' ×3','Plus de 4 m',true],[k('R'),'Demi-tour']]],
  ['Surfer',[[k('Espace'),'Se lever'],[k('Q','D'),'Tourner'],[k('Z','S'),'Engager · freiner'],[k('Ctrl'),'Pomper'],[k('Maj'),'Déraper']]],
  ['Figures',[[k('Espace'),'Floater'],[k('Espace'),'Aérien',true],[k('E'),'Off the lip'],[k('Maj'),'Grab en l’air',true],[k('S'),'Backflip',true],[k('T'),'Toucher le tube']]],
  ['Divers',[[k('G'),'Carte des courants'],[k('B'),'Retour plage'],[k('F'),'Nager'],[k('C'),'Recentrer'],[k('V'),'Regarder derrière'],[k('H'),'Masquer les aides']]],
  ['Dans le tube',[[k('Maj'),'Tenir le rail à basse vitesse'],[k('T'),'Effleurer la paroi'],[k('Ctrl'),'Reprendre de la vitesse']]],
  ['Sortie de tube',[[k('1'),'Bras d’honneur'],[k('2'),'Bras en l’air'],[k('3'),'Salto sur la planche',true]]]
 ],
 foot:[
  ['À pied',[[k('Z','Q','S','D'),'Marcher'],[k('Maj'),'Courir'],[k('R'),'Demi-tour'],[k('E'),'Interagir · rejoindre le pic'],[k('G'),'Carte des courants']]],
  ['Divers',[[k('C'),'Recentrer'],[k('H'),'Masquer les aides'],[k('Souris'),'Regarder']]]
 ]
}

// Tane's head in a badge next to his bubble: his own small renderer, only
// drawn by the game loop while the pause is open, so the frozen game frame stays untouched.
function tanePortrait(canvas){
 let renderer,scene,camera,coach,rig,t=0,talk=-9
 function init(){
  renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  renderer.setPixelRatio(Math.min(2,devicePixelRatio))
  scene=new T.Scene()
  scene.add(new T.HemisphereLight(0xfff1dc,0x24505e,1.9))
  const key=new T.DirectionalLight(0xffc48a,2.4);key.position.set(1.3,1.6,2.2);scene.add(key)
  const rim=new T.DirectionalLight(0x6ae4ea,3);rim.position.set(-1.6,.9,-1.2);scene.add(rim)
  coach=localPerson(false);rig=body(coach);scene.add(coach.root)
  // Seen from his right and tilted, as if he leaned out of the badge toward his bubble.
  camera=new T.PerspectiveCamera(17,canvas.clientWidth/canvas.clientHeight||.93,.05,20)
  camera.position.set(-.42,1.72,1.3)
  camera.lookAt(.02,1.575,0)
  camera.rotateZ(.36)
 }
 function frame(dt){
  if(!renderer)init()
  t+=Math.min(.05,dt)
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(w&&(canvas.width!==Math.round(w*renderer.getPixelRatio()))){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
  rig.reset();coach.pose(dt,t)
  // A chatty nod whenever he says something, a slow sway otherwise.
  const u=t-talk,k=u<1.2?Math.sin(u/1.2*Math.PI):0
  rig.turn(36,1,0,0,.13*Math.sin(u*14)*k+.04*Math.sin(t*1.3))
  rig.turn(36,0,0,1,.06*Math.sin(t*.9)+.08*k*Math.sin(u*7))
  rig.turn(36,0,1,0,-.22+.07*Math.sin(t*.7))
  renderer.render(scene,camera)
 }
 return {
  frame,
  talk(){talk=t}
 }
}

export function pauseMenu({resume,shore,quit,sound,full,credits}){
 const root=$('pauseMenu'),list=$('pauseItems'),bubble=$('pauseQuip'),sheet=$('pauseKeys')
 const touch=matchMedia('(pointer:coarse)')
 let items=[],sel=0,lastSay='',ctx={},screen='main'
 const face=tanePortrait($('pauseFace').querySelector('canvas'))
 const word=$('pauseWord')
 word.innerHTML='PAUSE'.split('').map((l,i)=>`<b data-l="${l}" style="--d:${i}">${l}</b>`).join('')
 function say(text){
  if(!text||text===bubble.textContent)return
  lastSay=bubble.textContent=text
  bubble.classList.remove('pop');void bubble.offsetWidth;bubble.classList.add('pop')
  face.talk()
 }
 const screens={
  main:()=>[
   {id:'resume',paint:'#ff632d',label:'Reprendre',run:resume},
   {id:'settings',paint:'#f3d9a4',label:'Paramètres',run:()=>{show('settings');say(pick(quips.settings,lastSay))}},
   ...(ctx.walking?[]:[{id:'shore',paint:'#14b8a6',label:'Revenir à la plage',run:shore}]),
   {id:'quit',paint:'#e8552c',label:'Retour au menu',run:quit}
  ],
  settings:()=>[
   {id:'sound',paint:'#14b8a6',label:()=>sound.on()?'Son activé':'Son coupé',icon:()=>sound.on()?'sound':'mute',
    run:()=>{sound.toggle();say(sound.on()?'Ah, le bruit des vagues…':'Silence. Parfait pour ma sieste.')}},
   ...(full.available()?[{id:'full',paint:'#f3d9a4',label:()=>full.on()?'Quitter le plein écran':'Plein écran',run:()=>{full.toggle();say('Plus grand ! Comme moi.')}}]:[]),
   ...(touch.matches?[]:[{id:'keys',paint:'#7fb8ff',label:()=>sheet.hidden?'Commandes':'Masquer les commandes',run:()=>{showKeys(sheet.hidden);if(!sheet.hidden)say(quips.keys[0])}}]),
   {id:'credits',paint:'#ffd23a',label:'Crédits',run:credits},
   {id:'back',paint:'#fff4e0',label:'Retour',run:()=>back()}
  ]
 }
 const text=v=>typeof v==='function'?v():v
 function paint(){
  items.forEach((it,i)=>{
   const b=it.el
   b.setAttribute('aria-current',String(i===sel))
   b.querySelector('path').setAttribute('d',icons[it.icon?.()??it.id])
   b.querySelector('b').textContent=text(it.label)
  })
 }
 function show(name,at=0){
  screen=name;root.dataset.screen=name;sel=at;showKeys(false)
  $('pauseHint').innerHTML='<kbd>↑</kbd><kbd>↓</kbd> choisir <kbd>Entrée</kbd> valider <kbd>Échap</kbd> '+(name==='main'?'reprendre':'retour')
  items=screens[name]()
  list.replaceChildren(...items.map((it,i)=>{
   const b=document.createElement('button')
   b.className=it.id;b.style.setProperty('--i',i);b.style.setProperty('--paint',it.paint)
   b.innerHTML=`<i class="dot"><svg viewBox="0 0 24 24"><path/></svg></i><b></b>`
   b.onpointerenter=e=>{if(e.pointerType==='mouse')choose(i)}
   b.onclick=()=>{choose(i);it.run();if(items.includes(it))paint()}
   it.el=b;return b
  }))
  paint()
 }
 function back(){
  if(screen==='main')return false
  show('main',1);return true
 }
 function choose(i){
  if(i===sel)return
  sel=i;paint()
  const it=items[i]
  it.el.querySelector('.dot').animate([{rotate:'0deg'},{rotate:'-16deg'},{rotate:'10deg'},{rotate:'0deg'}],{duration:360,easing:'ease-out'})
  if(quips[it.id]&&it.id!=='keys')say(pick(quips[it.id],lastSay))
 }
 function showKeys(on){
  sheet.hidden=!on
  if(on){
   const long=ctx.board.type==='longboard'
   const subtitle=ctx.walking?'À pied':ctx.board.family+' · '+ctx.board.name
   sheet.innerHTML=`<small>Commandes · ${subtitle}</small>`+sheets[ctx.walking?'foot':'sea'].map(([title,rows])=>{
    const commands=rows.filter(([, ,restricted])=>!long||!restricted)
    if(ctx.walking&&title==='Divers')commands.unshift(ctx.campaign?[k('M'),'Carnet']:[k('B'),'Changer de planche'])
    return `<div><h3>${title}</h3>${commands.map(([keys,what])=>`<p><span>${keys}</span>${what}</p>`).join('')}</div>`
   }).join('')
  }
 }
 sheet.onclick=()=>{showKeys(false);paint()}
 document.addEventListener('fullscreenchange',()=>{if(!root.hidden&&screen==='settings')paint()})
 return {
  open(context){
   ctx=context;show('main')
   $('pauseTape').textContent=ctx.place
   $('pauseBest').hidden=!(ctx.best>0)
   $('pauseBest').querySelector('b').textContent=Math.round(ctx.best).toLocaleString('fr-FR')
   bubble.textContent=''
   say(pick(ctx.walking?quips.foot:ctx.best>0&&Math.random()<.5?[`Record de session : ${Math.round(ctx.best).toLocaleString('fr-FR')} points. Je suis fier… un peu.`]:quips.open,lastSay))
  },
  // Escape steps back out of the settings before it resumes the game.
  back,
  key(e,code){
   if(['ArrowUp','KeyW','KeyZ'].includes(code)){e.preventDefault();choose((sel+items.length-1)%items.length)}
   else if(['ArrowDown','KeyS'].includes(code)){e.preventDefault();choose((sel+1)%items.length)}
   else if((code==='Enter'||code==='Space')&&!e.repeat){e.preventDefault();items[sel].el.click()}
   else if(code==='Backspace'){e.preventDefault();back()}
  },
  frame:dt=>{if(!root.hidden)face.frame(dt)},
  root
 }
}
