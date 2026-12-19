export const boards=[
 {name:'Corail',price:0,color:'#ff632d',speed:1,paddle:1,turn:1,grip:1,length:1,width:1,desc:'Polyvalente, stable et facile à prendre en main.'},
 {name:'Lagune',price:150,color:'#10c7ba',speed:.94,paddle:1.16,turn:.89,grip:1.2,length:1.14,width:1.1,desc:'Plus de volume pour ramer et partir sur les petites vagues.'},
 {name:'Éclair',price:320,color:'#f7b735',speed:1.12,paddle:.95,turn:1.29,grip:.91,length:.91,width:.94,desc:'Un shortboard vif pour pivoter près de la lèvre.'},
 {name:'Alizé',price:480,color:'#966afa',speed:1.27,paddle:1.05,turn:.98,grip:1.09,length:1.065,width:.91,desc:'Une ligne tendue pour accélérer sur les longues faces.'}
]
export const spots=['Quiberon','Lacanau','La Torche','Tahiti','Nazaré','Pipeline','Cocoa Beach','Cape Hatteras','Mundaka']
export const regions=['Morbihan · Bretagne','Gironde · Nouvelle-Aquitaine','Finistère · Bretagne','Teahupo’o · Polynésie française','Praia do Norte · Portugal','North Shore, Oʻahu · Hawaï','Space Coast · Floride','Outer Banks · Caroline du Nord','Urdaibai · Pays basque espagnol']
export const fares=[0,580,760,960,1150,1350,1450,1650,1850]
const originals=[
 [
  ['Lire la barre','canard',1,120,'Passe sous une vague qui déferle.','Fais demi-tour avec R et avance vers l’eau. Appuie sur E au bord pour rejoindre le pic, puis maintiens Z pour ramer. Quand la mousse arrive, plonge avec Espace un peu avant la crête.'],
  ['Le bon moment','takeoff',1,190,'Prends une vague et lève-toi.','Attends une vague au pic. Fais demi-tour avec R et rame vers la plage. Quand tu sens la poussée, appuie sur Espace.'],
  ['La ligne','trim',12,270,'Longe la vague sur 12 m au total.','Une fois debout, tourne avec Q ou D pour longer la face. Regarde vers l’épaule, la partie encore lisse.'],
  ['Au sommet','lip',1,360,'Réussis un off the lip.','Avec de la vitesse, remonte vers la crête. Quand le nez de ta planche atteint la lèvre, appuie sur E et relâche la direction.']
 ],[
  ['Première marée','takeoff',2,220,'Prends deux vagues à Quiberon.','Les séries sont plus rapprochées ici. Rame sans te précipiter et attends de sentir la poussée avant de te lever.'],
  ['Dérive contrôlée','slide',2,310,'Cumule 2 s de glisse latérale.','Sur la face, maintiens Maj en amorçant un virage. Relâche avant de perdre trop de vitesse.'],
  ['La côte sauvage','lip',2,460,'Réussis deux off the lip.','En longeant la vague, tourne avec Q ou D vers la crête. Dès que « Off the lip » apparaît, appuie sur E sans Maj ni S, puis relâche la direction. Les deux virages peuvent se faire sur des vagues différentes.']
 ]]
const [reef,coast]=originals
const tube=['Dans le bleu','tube',1,390,'Reste 1 s dans un tube et ressors debout.','Au pic, guette la mention « Vague à tube ». Tourne-toi vers la plage avec R, rame puis lève-toi avec Espace. Vire avec Q ou D. Relâche quand la planche longe la plage et garde cette ligne sous la lèvre. Ressors debout par l’ouverture.']
const touch=['Du bout des doigts','touch',1,480,'Effleure la paroi 0,4 s et ressors debout.','Entre dans un nouveau tube. Maintiens T ou le bouton « Toucher » pour poser la main sur la paroi. Reste en équilibre et sors du tube sans tomber.']
export const lessons=[
 [reef[0],...coast],
 [tube,touch,['Les bancs de sable','trim',28,360,'Longe la vague sur 28 m.','Accumule de la distance le long de la plage avec Q ou D.']],
 [['Le vent du large','slide',3,370,'Cumule 3 s de dérapage.','Maintiens Maj dans le virage puis relâche pour reprendre de la vitesse.'],
 ['La pointe','lip',2,480,'Réussis deux off the lip.','Remonte vers la crête et appuie sur E quand la lèvre se présente.'],['Sous la voûte','tube',1,530,tube[4],tube[5]]],
 [...reef,['Le rideau de verre','touch',1,650,touch[4],touch[5]]],
 [['Praia do Norte','takeoff',3,480,'Prends trois vagues à Nazaré.','Rame vers la plage avant la crête et appuie sur Espace quand la vague te porte.'],
 ['À pleine vitesse','trim',50,610,'Longe les vagues sur 50 m.','Garde ton élan sur la face. Les distances de plusieurs vagues se cumulent.'],
 ['Le phare','touch',1,850,touch[4],touch[5]]],
 [['Au-dessus du reef','floater',1,650,'Réussis un floater.','Longe la face avec Q ou D. Appuie sur Espace quand la mention Floater apparaît et laisse la planche revenir sous la lèvre.'],
 ['La porte bleue','tube',2,800,'Ressors debout de deux tubes de Pipeline.',tube[5]],
 ['En apesanteur','grab',1,1050,'Réceptionne un aérien avec grab.','Lance un floater. Au sommet, appuie sur Espace, puis maintiens Maj en vol pour attraper la planche. Relâche avant de toucher l’eau et reste debout.'] ],
 [['Sous les palmiers','pump',3,590,'Relance ta planche trois fois en surfant.','Sur une face lisse, appuie sur Ctrl. Laisse tes jambes se tendre pour gagner de la vitesse. Recommence sur la même vague ou sur la suivante.'],
 ['Le long du ponton','trim',42,730,'Longe les vagues sur 42 m au total.','Pars en biais sur une vague propre. Quand la face s’aplatit, appuie sur Ctrl pour garder ta vitesse.'],
 ['Retour en douceur','floater',2,820,'Réussis deux floaters à Cocoa Beach.','Prends de la vitesse, longe la face et appuie sur Espace quand Floater apparaît. Laisse la planche redescendre.']],
 [['Le cap des tempêtes','takeoff',2,700,'Prends deux vagues au pied du phare.','Laisse passer la mousse en canard. Rame vers la plage avant la crête et lève-toi avec Espace.'],
 ['Les bancs des Outer Banks','tube',2,910,'Ressors debout de deux tubes à Cape Hatteras.',tube[5]],
 ['Huit horizons','touch',1,1200,touch[4],touch[5]]],
 [['La gauche de Mundaka','tube',1,850,'Ressors debout d’un tube sur la gauche.','Dès la première vague, attends le signal pour te retourner avec R. Rame puis lève-toi avec Espace. Vire à gauche avec Q ou ← et relâche quand tu longes la vague. Reste au moins 1 s sous la lèvre et ressors debout.'],
 ['Vers Laida','left',75,1100,'Parcours 75 m vers la gauche au total.','Vire à gauche après le départ et suis le banc de sable vers Laida. Pompe avec Ctrl pour accélérer. Les distances se cumulent sur plusieurs vagues.'],
 ['Le bout du voyage','touch',2,1450,'Touche la paroi de deux tubes et ressors debout.','Prends deux gauches. Dans chaque tube, garde T ou le bouton « Toucher » enfoncé au moins 0,4 s. Tiens ta ligne sous la lèvre pendant 1 s et ressors debout.']]
]
export class Career{
 constructor(storage){
  this.store=storage
  this.key='Tatabeach.voyage.2'
  const zeros=()=>spots.map(()=>0)
  this.data={started:false,money:50,owned:[0],equipped:0,spot:0,access:spots.map((_,i)=>i===0),stages:zeros(),active:spots.map(()=>false),progress:zeros(),rides:0}
  try{
   const d=JSON.parse(storage.getItem(this.key))
   if(!d||!Number.isInteger(d.money)||!Array.isArray(d.owned)||!boards[d.equipped]||!spots[d.spot])return
   const keys=['access','stages','active','progress'],n=d.access?.length
   if((n===6||n===8||n===spots.length)&&keys.every(k=>Array.isArray(d[k])&&d[k].length===n)){
    for(const k of keys)d[k].push(...this.data[k].slice(n))
    Object.assign(this.data,d)
   }
  }catch{}
 }
 save(){try{this.store.setItem(this.key,JSON.stringify(this.data));this.unsaved=false}catch{this.unsaved=true}}
 get spot(){return this.data.spot}
 get task(){return lessons[this.spot][this.data.stages[this.spot]]}
 get assigned(){return this.data.active[this.spot]}
 get value(){return this.data.progress[this.spot]}
 get done(){return this.assigned&&this.task&&this.value>=this.task[2]}
 get board(){return boards[this.data.equipped]}
 get count(){
  if(!this.task)return ''
  return Math.floor(this.value*10)/10+' / '+this.task[2]+({trim:' m',left:' m',slide:' s'}[this.task[1]]||'')
 }
 coach(){
  const d=this.data,i=this.spot
  if(!this.task)return
  if(this.done){
   d.money+=this.task[3];d.stages[i]++;d.progress[i]=0;d.active[i]=false
  }else if(!this.assigned)d.active[i]=true
  this.save()
 }
 advance(type,amount=1){
  if(!this.assigned||!this.task||this.done||this.task[1]!==type)return
  const old=this.value
  this.data.progress[this.spot]=Math.min(this.task[2],old+amount)
  if(this.done||Math.floor(old*2)!==Math.floor(this.value*2))this.save()
 }
 boardAction(i){
  const d=this.data,b=boards[i]
  if(!b)return false
  if(!d.owned.includes(i)){
   if(d.money<b.price)return false
   d.money-=b.price;d.owned.push(i)
  }
  d.equipped=i;this.save();return true
 }
 travel(i){
  const d=this.data
  if(i===d.spot||!Number.isInteger(i)||!spots[i])return false
  if(!d.access[i]){
   if(!d.access[i-1]||d.money<fares[i])return false
   d.money-=fares[i];d.access[i]=true
  }
  d.spot=i;this.save();return true
 }
 watch(s,dt){
  if(this.session!==s){this.session=s;this.paid=new Set();this.start=-1;this.dived=null;this.lastTrick=null}
  const nearest=s.dive&&this.assigned&&this.task?.[1]==='canard'?s.local().best:null
  if(s.dive&&s.depth>.42&&nearest&&Math.abs(nearest.d)<.8&&nearest.broken>.27&&this.dived!==nearest.w){
   this.dived=nearest.w;this.advance('canard')
  }
  if(s.trick&&s.trick!==this.lastTrick){
   this.lastTrick=s.trick
   if(s.trick.family==='lip')this.advance('lip')
   if(s.trick.family==='Floater')this.advance('floater')
   if(s.trick.grab)this.advance('grab')
  }
  if(s.state==='surf'){
   if(s.lastPump===s.t)this.advance('pump')
   if(s.tubeExit){
    this.advance('tube')
    if(s.tubeExit.touch)this.advance('touch')
   }
   if(this.start!==s.start){this.start=s.start;this.advance('takeoff')}
   if(Math.abs(Math.sin(s.h))>.71)this.advance('trim',Math.abs(s.vx)*dt)
   if(Math.sin(s.h)<-.71&&s.vx<0)this.advance('left',-s.vx*dt)
   if(Math.abs(s.skid)>.25)this.advance('slide',dt)
   if(s.t-s.start>=2&&!this.paid.has(s.wave)){
    this.paid.add(s.wave);this.data.money+=40;this.data.rides++;this.save()
    s.notice('Session sponsorisée  ·  +40 €',1.45)
   }
  }
 }
}
