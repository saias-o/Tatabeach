import {boards,spots,regions,journey,coreCount,missionCount} from './career.js'
import {boardOutline} from './rider.js'
const $=s=>document.getElementById(s)
const btn=(id,label,disabled=false,style='primary')=>'<button class="'+style+'" data-do="'+id+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
export function journal(c,api){
 const d=c.data,book=$('book')
 let page='',selected=0
 const number=n=>String(n+1).padStart(2,'0')
 const locationTip=()=>c.spot===1?'Retrouve Tane à gauche du poste de secours':c.spot===2?'Traverse la plage jusqu’à la cabane orange':'Retrouve Tane dans la cabane orange'
 const setText=(id,text)=>{if($(id).textContent!==text)$(id).textContent=text}
 function hud(){
  const q=c.task,done=c.done
  const goal=!q?'Étape complète · Carnet':done?'Mission réussie · Prime de '+q.reward+' €':c.assigned?q.goal:c.stage?q.name:locationTip()
  const status=done?'Ouvre le carnet pour encaisser':c.assigned?c.count:q&&c.stage?(c.bonus?'Défi facultatif':'Prochaine mission')+' · Carnet':''
  setText('wallet',spots[c.spot]+'   ·   '+d.money+' €   ·   '+c.board.name)
  setText('objective',goal)
  setText('progressText',status)
  $('journal').classList.toggle('earned',done)
  $('missionBar').hidden=!c.assigned
  if(c.assigned)$('missionBar').style.setProperty('--progress',c.fraction.toFixed(3))
 }
 const stamp=(ch,n)=>'<span class="stopNo">'+(d.stages[ch.spot]>=coreCount?'✓':number(n))+'</span>'
 function snapshots(){
  const finished=c.stamps===journey.length
  const ch=journey[selected],i=ch.spot,open=d.stages[i]>=coreCount
  const image=open&&api.photo(i)?'<img data-photo="'+i+'" alt="Ta session à '+spots[i]+'">':'<div class="blankPhoto">'+(open?'Surfe 2 s ici pour la photo':'Photo à gagner')+'</div>'
  return '<div class="scrapbook"><div class="postcard">'+image+'<div>'+number(selected)+' &nbsp; '+spots[i]+(d.stages[i]>coreCount?' ★':'')+'</div></div><div>'+
   '<small>'+regions[i]+'</small><p>'+(open?ch.note:'Accomplis les trois missions de '+spots[i]+' pour découvrir la note de ton père.')+'</p>'+
   (finished?'<p class="brief">'+(c.total===missionCount?'Les neuf défis sont signés. Tane a ajouté une étoile sous chaque photo.':'Neuf photos, un voyage. « Je savais que tu trouverais la dernière gauche. À ton tour de choisir où on repart. » — Tane')+'</p>':'')+
   '<div class="albumGrid">'+journey.map((j,n)=>'<button data-do="photo'+n+'" aria-pressed="'+(selected===n)+'">'+stamp(j,n)+spots[j.spot]+'</button>').join('')+'</div>'+
   (c.photoUnsaved?'<p>La photo de cette session ne peut pas être enregistrée dans ce navigateur.</p>':'')+
   btn('route','Retour au carnet',false,'secondary')+'</div></div>'
 }
 function route(near){
  const q=c.task,i=c.spot,ch=c.chapter
  const badge=c.bonus?'Défi facultatif':'Mission '+(c.stage+1)+' / '+coreCount
  let panel='<small>'+number(journey.indexOf(ch))+' &nbsp; '+spots[i]+' · '+ch.theme+'</small>'
  if(q){
   const ask=!c.assigned&&!c.stage
   const label=c.done?(near?'Encaisser ':'Rentrer et encaisser ')+q.reward+' €':c.assigned?'Continuer':c.bonus?'Tenter le défi':'Accepter la mission'
   panel+='<h3>'+q.name+'</h3><strong>'+badge+' &nbsp; · &nbsp; '+q.reward+' €</strong><p class="brief">'+q.goal+(c.assigned&&c.count?'<br><strong>'+c.count+'</strong>':'')+'</p>'+
    '<p>'+(c.done?'Bien joué ! La prime t’attend sur le sable.':q.tip)+'</p>'+
    (ask?'<p><strong>'+locationTip()+' pour commencer.</strong></p>':
     btn(c.done?'reward':c.assigned?'close':'lesson',label,!near&&!c.assigned))
   if(c.boardNote&&!c.done)panel+='<p class="loan">'+c.boardNote+'</p>'
  }else panel+='<h3>Étape complète</h3><p>'+ch.note+'</p>'
  panel+='<div class="stages">'+ch.missions.map((m,j)=>'<div class="'+(j===c.stage?'current':'')+'"><b>'+(c.stage>j?'✓':j===coreCount?'★':j+1)+'</b>'+m.name+'</div>').join('')+'</div>'
  const actions=btn('album','Album · '+c.stamps+' / 9',false,'secondary')+(!near&&!c.done?btn('back','Retour plage',false,'secondary'):'')
  const rows=journey.map((stop,n)=>{
   const j=stop.spot,price=d.access[j]?0:stop.fare,locked=c.prerequisite(j)
   const action=i===j?'<strong>Sur place</strong>':locked?'<small>Après '+spots[locked.spot]+'</small>':
    btn('spot'+j,price?price+' €':'Voyager',!near||d.money<price)
   return '<div class="row route '+(locked?'future':i===j?'here':'')+'">'+stamp(stop,n)+'<div>'+spots[j]+(d.stages[j]>coreCount?' ★':'')+'<small>'+stop.theme+' · '+Math.min(coreCount,d.stages[j])+'/'+coreCount+'</small></div>'+action+'</div>'
  }).join('')
  return '<div class="itinerary"><div class="currentStop">'+panel+'<div class="tripActions">'+actions+'</div></div><div>'+rows+
   '<p class="finePrint">'+(near?'Trois missions ouvrent le billet suivant. Retour gratuit sur chaque plage visitée.':'Reviens sur le sable pour voyager ou commencer une mission.')+'</p></div></div>'
 }
 function show(id,notice=''){
  page=id
  api.open(id)
  const i=c.spot,q=c.task
  const near=api.onFoot()
  let tag='',title='',body=''
  if(id==='intro'){
   tag='Prologue  /  Quiberon'
   title='La clé du large'
   body='<p>Dans le colis, une clé rouillée et une photo de ton père devant le phare de Quiberon. Au dos, neuf noms de plages et une petite phrase. « Ramène-moi une photo de chaque vague. »</p><p class="brief">« '+$('name').textContent+', ta cabane est toujours là. Ta première planche aussi. On commence quand tu veux. »<br><strong>Tane, ton coach</strong></p><p>Avance avec <strong>Z ou ↑</strong> jusqu’à la cabane orange. Appuie sur <strong>E</strong> pour parler à Tane. Après le premier rendez-vous, le carnet <strong>M</strong> te permet d’enchaîner les missions du spot.</p>'+btn('begin','Découvrir la plage')
  }else if(id==='update'){
   tag='Carnet  /  Nouvelle édition'
   title='Le voyage continue'
   body='<p>Les neuf spots suivent un nouveau parcours. Tes billets et tes planches restent disponibles. Les étapes déjà franchies sont reportées dans le carnet.</p>'+
    (c.transfer?'<p class="brief">Tane a réglé les anciennes missions en cours au prorata de ta progression. <strong>+'+c.transfer+' €</strong></p>':'')+
    '<p>Trois missions par spot pour voyager, un défi facultatif pour décrocher une étoile. Tu peux reprendre depuis ta plage.</p>'+btn('route','Ouvrir le carnet')
  }else if(id==='coach'||id==='radio'){
   tag=(id==='coach'?'Tane':'Carnet')+'  /  '+spots[i]
   title=q?q.name:'Étape complète'
   const second=i===0&&c.stage===1&&!c.done
   const question=second?btn('askCoach','Mais pourquoi vous venez pas expliquer dans l’eau ?',false,'askCoach'):''
   if(c.bonus){
    const success=c.stamps===journey.length?'Voyage terminé · 9 photos sur 9':'Photo '+c.stamps+' / 9 · '+spots[i]
    body='<p class="brief"><strong>'+success+'</strong><br>'+c.chapter.note+'</p>'+
     '<div class="tripActions">'+btn('album','Voir l’album',false,'secondary')+btn('route','Voir les billets',false,'secondary')+'</div>'
   }
   if(q)body+='<p><strong>'+(c.bonus?'★ Défi facultatif':'Mission '+(c.stage+1)+' sur '+coreCount)+'   ·   '+q.reward+' €</strong></p><p>'+q.tip+'</p><p class="brief">'+q.goal+(c.assigned&&c.count?'  <strong>'+c.count+'</strong>':'')+'</p>'+question+
    (c.boardNote&&!c.done?'<p class="loan">'+c.boardNote+'</p>':'')+
    (c.done?btn('reward','Encaisser '+q.reward+' €'):c.assigned?btn('close','Continuer la mission'):btn('lesson',c.bonus?'Tenter le défi':'Accepter la mission'))
   else body+='<p><strong>'+(c.total===missionCount?'Les 36 missions sont validées. Ton album est complet !':'Étoile remportée · Défi réussi')+'</strong></p>'
  }else if(id==='rescue'){
   tag='Tane  /  '+spots[i]
   title='Tu as bu la tasse'
   body='<p>« Tu t’es levé trop tard. La vague tombait déjà : le nez de ta planche a piqué et la lèvre t’a envoyé au fond. Les sauveteurs t’ont sorti de l’eau. »</p><p class="brief">Lève-toi dès que tu sens la vague te porter, pas une seconde plus tard. Et si tu te retrouves dessous, martèle Espace pour remonter avant de manquer d’air.</p>'+btn('close','Retourner à l’eau')
  }else if(id==='home'||id==='shop'||id==='free'){
   const shop=id==='shop',free=id==='free'
   tag=free?'Surf libre  /  Équipement':shop?'Mila  /  Atelier de shape':'Mon camp  /  '+spots[i]
   title=free?'Choisis ta planche':shop?'Les planches':'Ma cabane'
   body='<p>'+(free?'Les quatre modèles sont disponibles ici. Ton équipement en aventure reste inchangé.':shop?'« Tu préfères partir tôt sur la vague ou tourner court en haut de la face ? »':'Change de planche ici. Mila vend les autres modèles à l’atelier.')+' Les valeurs sont comparées à Corail.</p><div class="quiver">'
   if(!free&&c.assigned&&c.boardNote)body='<p class="loan">Pour cette mission, tu surfes sur '+c.board.name+'. Choisis ici la planche que tu retrouveras après la prime.</p>'+body
   boards.forEach((b,j)=>{
    const mine=free||d.owned.includes(j),using=(free?api.freeIndex():d.equipped)===j
    if(!shop&&!mine)return
    let stats=''
    for(const [key,name] of [['speed','Vitesse'],['paddle','Rame'],['turn','Virage'],['grip','Accroche']]){
     const v=Math.round(b[key]*100)
     stats+='<div>'+name+'<b>'+v+' %</b></div><meter min="60" max="130" value="'+v+'"></meter>'
    }
    const label=using?'Équipée':free?'Choisir':mine?'Équiper':b.price+' € · Acheter'
    const style='--width:'+b.width+';--length:'+b.length+';--tone:'+b.color+';--outline:'+boardOutline(b.type)
    body+='<article class="model" data-type="'+b.type+'" data-equipped="'+using+'" style="'+style+'"><div class="shape"><i></i></div><small>'+(free?j+1+' · ':'')+b.family+'</small><h3>'+b.name+'</h3><p>'+b.desc+'</p>'+stats+btn('board'+j,label,using||!mine&&d.money<b.price)+'</article>'
   })
   body+='</div>'
   if(!free)body+='<div class="row">'+btn('close','Retour à la plage',false,'secondary')+(id==='home'?btn('route','Voyager'):'')+'</div>'
  }else if(id==='album'){
   tag='Les photos du voyage  /  '+c.stamps+' sur 9'
   title=c.total===missionCount?'Neuf étoiles':c.stamps===journey.length?'Voyage terminé':'L’album'
   body=snapshots()
  }else{
   tag='Carnet  /  '+c.total+' missions sur '+missionCount
   title='Le voyage'
   body=route(near)
  }
  book.classList.toggle('logbook',id==='route'||id==='album')
  book.classList.toggle('wide',id==='route'||id==='album'||id==='free'||id==='shop'||id==='home'&&d.owned.length>1)
  book.classList.toggle('free',id==='free')
  const funds=id==='free'?'':('<div class="fund">'+d.money+' €</div>')
  book.innerHTML='<div class="row"><div class="tag">'+tag+'</div>'+funds+'<button class="leave" data-do="close" aria-label="Fermer">×</button></div><h2 id="chapter">'+title+'</h2>'+(notice?'<strong>'+notice+'</strong>':'')+body+(id!=='free'&&c.unsaved?'<p>La sauvegarde locale est indisponible sur ce navigateur.</p>':'')
  book.scrollTop=0
  const picture=book.querySelector('img[data-photo]')
  if(picture){
   const url=api.photo(+picture.dataset.photo)
   if(/^data:image\/(webp|png);base64,/.test(url))picture.src=url
  }
 }
 function close(){
  if(page==='intro'&&!d.started){d.started=true;c.save()}
  api.close();hud()
 }
 function pick(i){
  if(page!=='free'||!boards[i])return
  api.selectFree(i);close()
 }
 book.onclick=e=>{
  const button=e.target.closest('button'),k=button?.dataset.do
  if(!k||button.disabled)return
  if(k==='askCoach'){
   const reply=document.createElement('p')
   reply.className='coachReply'
   reply.setAttribute('role','status')
   reply.innerHTML='<small>Tane</small>Ah non moi je suis coach !'
   button.replaceWith(reply)
   reply.scrollIntoView({block:'nearest'})
   return
  }
  if(k==='close'||k==='begin')close()
  if(k==='route')show('route')
  if(k==='album'){selected=journey.indexOf(c.chapter);show('album')}
  if(k.startsWith('photo')){selected=+k.slice(5);show('album')}
  if(k==='lesson'&&api.onFoot()&&!c.assigned){
   c.coach();api.equip();close()
  }
  if(k==='reward'&&c.done){
   const reward=c.task.reward
   if(!api.onFoot()){close();api.land()}
   c.coach();api.equip()
   show(page==='coach'?'coach':'radio','Prime encaissée  ·  +'+reward+' €')
  }
  if(k.startsWith('board')){
   const i=+k.slice(5)
   if(page==='free')pick(i)
   else if(c.boardAction(i)){api.equip();show(page,c.board.name+' équipée')}
  }
  if(k==='back'){close();api.land()}
  if(k.startsWith('spot')&&api.onFoot()&&c.travel(+k.slice(4))){close();api.land()}
 }
 return {show,close,hud,pick}
}

