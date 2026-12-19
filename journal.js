import {boards,spots,regions,fares,lessons} from './career.js'
const $=s=>document.getElementById(s)
const btn=(id,label,disabled=false,style='primary')=>'<button class="'+style+'" data-do="'+id+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
export function journal(c,api){
 const d=c.data,book=$('book')
 let page=''
 function hud(){
  const q=c.task
  const goal=!q?'Missions terminées · Carnet':c.done?'Retourne voir Tane pour ta prime':c.assigned?q[4]+'  '+c.count:c.spot===1?'Coach · Cabane orange à gauche du poste de secours':'Va voir Tane dans la cabane du coach'
  const wallet=spots[c.spot]+'   ·   '+d.money+' €   ·   '+c.board.name
  if($('wallet').textContent!==wallet)$('wallet').textContent=wallet
  if($('objective').textContent!==goal)$('objective').textContent=goal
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
   body='<p>À l’intérieur du colis, une clé rouillée et une photo de ton père devant le phare de Quiberon. Au dos, neuf noms de plages écrits au feutre. Un seul est souligné.</p><p class="brief">« '+$('name').textContent+', ta cabane est toujours là. Ta première planche aussi. Viens me voir avant la prochaine série. »<br><strong>Tane, ton coach</strong></p><p>Avance vers la cabane orange avec <strong>Z ou ↑</strong>. Appuie sur <strong>E</strong> pour parler à Tane. Fais demi-tour avec <strong>R</strong> pour voir la mer.</p>'+btn('begin','Découvrir la plage')
  }else if(id==='coach'){
   tag='Tane  /  '+spots[i]
   title=q?q[0]:'Beau travail'
   const second=i===0&&d.stages[i]===1&&!c.done
   const question=second?btn('askCoach','Mais pourquoi vous venez pas expliquer dans l’eau ?',false,'askCoach'):''
   const tip=second?'« Allez, on se met à l’eau ! On rame vers la plage et dès que la vague nous porte, on se lève ! »':q?.[5]
   body=q?'<strong>Mission '+(d.stages[i]+1)+' sur '+lessons[i].length+'   ·   '+q[3]+' €</strong><p>'+tip+'</p><p class="brief">'+q[4]+(c.assigned?'  <strong>'+c.count+'</strong>':'')+'</p>'+question+
    (c.done?btn('lesson','Encaisser '+q[3]+' €'):c.assigned?btn('close','Continuer la mission'):btn('lesson','Accepter la mission')):
    '<p>'+(i===spots.length-1?'Les neuf plages de la photo sont derrière toi. La prochaine vague est pour toi.':'Prochain arrêt, '+spots[i+1]+'. Retrouve ton billet dans le carnet.')+'</p>'+btn('route','Ouvrir le carnet')
  }else if(id==='rescue'){
   tag='Tane  /  '+spots[i]
   title='Tu as bu la tasse'
   body='<p>« Tu t’es levé trop tard. La vague tombait déjà : le nez de ta planche a piqué et la lèvre t’a envoyé au fond. Les sauveteurs t’ont sorti de l’eau. »</p><p class="brief">Lève-toi dès que tu sens la vague te porter, pas une seconde plus tard. Et si tu te retrouves dessous, martèle Espace pour remonter avant de manquer d’air.</p>'+btn('close','Retourner à l’eau')
  }else if(id==='home'||id==='shop'){
   const shop=id==='shop'
   tag=shop?'Mila  /  Atelier de shape':'Mon camp  /  '+spots[i]
   title=shop?'Les planches':'Ma cabane'
   body='<p>'+(shop?'« Tu préfères partir tôt sur la vague ou tourner court en haut de la face ? »':'Change de planche ici. Mila vend les autres modèles à l’atelier.')+' Les valeurs sont comparées à Corail.</p><div class="quiver">'
   boards.forEach((b,j)=>{
    const mine=d.owned.includes(j),using=d.equipped===j
    if(!shop&&!mine)return
    let stats=''
    for(const [key,name] of [['speed','Vitesse'],['paddle','Rame'],['turn','Virage'],['grip','Accroche']]){
     const v=Math.round(b[key]*100)
     stats+='<div>'+name+'<b>'+v+' %</b></div><meter min="60" max="130" value="'+v+'"></meter>'
    }
    const label=using?'Équipée':mine?'Équiper':b.price+' € · Acheter'
    body+='<article class="model" style="--width:'+b.width+';--length:'+b.length+';--tone:'+b.color+'"><div class="shape"><i></i></div><h3>'+b.name+'</h3><p>'+b.desc+'</p>'+stats+btn('board'+j,label,using||!mine&&d.money<b.price)+'</article>'
   })
   body+='</div><div class="row">'+btn('close','Retour à la plage',false,'secondary')+(!shop?btn('route','Voyager'):'')+'</div>'
  }else{
   tag='Carnet  /  Neuf horizons'
   title='Les spots'
   body='<p class="brief">'+(q?c.done?'Mission réussie · Retrouve Tane pour recevoir '+q[3]+' €.':c.assigned?q[0]+' · '+c.count+'<br>'+q[5]:'Retrouve Tane chez le coach pour la prochaine mission.':'Toutes les missions du spot sont terminées.')+'</p>'
   spots.forEach((name,j)=>{
    const price=d.access[j]?0:fares[j],locked=price&&!d.access[j-1]
    const action=i===j?'<strong>Sur place</strong>':locked?'<small>Après '+spots[j-1]+'</small>':btn('spot'+j,price?'Billet · '+price+' €':'Voyager',!near||d.money<price)
    body+='<div class="row route '+(locked?'future':'')+'"><div>0'+(j+1)+' &nbsp; '+name+'<small>'+regions[j]+' · '+d.stages[j]+' / '+lessons[j].length+'</small></div>'+action+'</div>'
   })
   body+='<p>Chaque billet est permanent. Les trajets entre spots débloqués sont gratuits. Chaque vague surfée pendant 2 s rapporte 40 €.</p>'+btn(near?'close':'back',near?'Fermer le carnet':'B · Retour à la plage')
  }
  book.classList.toggle('wide',id==='shop'||id==='home'&&d.owned.length>1)
  book.innerHTML='<div class="row"><div class="tag">'+tag+'</div><div class="fund">'+d.money+' €</div><button class="leave" data-do="close" aria-label="Fermer">×</button></div><h2 id="chapter">'+title+'</h2>'+(notice?'<strong>'+notice+'</strong>':'')+body+(c.unsaved?'<p>La sauvegarde locale est indisponible sur ce navigateur.</p>':'')
  book.scrollTop=0
 }
 function close(){
  if(page==='intro'&&!d.started){d.started=true;c.save()}
  api.close();hud()
 }
 book.onclick=e=>{
  const button=e.target.closest('button'),k=button?.dataset.do
  if(!k)return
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
  if(k==='lesson'){
   const reward=c.done?c.task[3]:0
   c.coach()
   if(reward)show('coach','Prime encaissée  ·  +'+reward+' €')
   else close()
  }
  if(k.startsWith('board')&&c.boardAction(+k.slice(5))){api.equip();show(page,c.board.name+' équipée')}
  if(k==='back'){close();api.land()}
  if(k.startsWith('spot')&&api.onFoot()&&c.travel(+k.slice(4))){close();api.land()}
 }
 return {show,close,hud}
}

