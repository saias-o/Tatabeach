export const boards=[
 {name:'Corail',price:0,color:'#ff632d',speed:1,paddle:1,turn:1,grip:1,length:1,width:1,desc:'Polyvalente, stable et facile à prendre en main.'},
 {name:'Lagune',price:150,color:'#10c7ba',speed:.94,paddle:1.16,turn:.89,grip:1.2,length:1.14,width:1.1,desc:'Plus de volume pour ramer et partir sur les petites vagues.'},
 {name:'Éclair',price:320,color:'#f7b735',speed:1.12,paddle:.95,turn:1.29,grip:.91,length:.91,width:.94,desc:'Un shortboard vif pour pivoter près de la lèvre.'},
 {name:'Alizé',price:480,color:'#966afa',speed:1.27,paddle:1.05,turn:.98,grip:1.09,length:1.065,width:.91,desc:'Une ligne tendue pour accélérer sur les longues faces.'}
]
export const spots=['Quiberon','Lacanau','La Torche','Tahiti','Nazaré','Pipeline']
export const regions=['Morbihan · Bretagne','Gironde · Nouvelle-Aquitaine','Finistère · Bretagne','Teahupo’o · Polynésie française','Praia do Norte · Portugal','North Shore, Oʻahu · Hawaï']
export const fares=[0,580,760,960,1150,1350]
const originals=[
 [
  ['Lire la barre','canard',1,120,'Passe sous une vague qui déferle.','Fais demi-tour avec R et avance vers l’eau. Appuie sur E au bord pour rejoindre le pic, puis maintiens Z pour ramer. Quand la mousse arrive, plonge avec Espace un peu avant la crête.'],
  ['Le bon moment','takeoff',1,190,'Prends une vague et lève-toi.','Attends une vague au pic. Fais demi-tour avec R et rame vers la plage. Quand tu sens la poussée, appuie sur Espace.'],
  ['La ligne','trim',12,270,'Longe la vague sur 12 m au total.','Une fois debout, tourne avec Q ou D pour longer la face. Regarde vers l’épaule, la partie encore lisse.'],
  ['Au sommet','lip',1,360,'Réussis un off the lip.','Avec de la vitesse, remonte vers la crête. Quand le nez de ta planche atteint la lèvre, appuie sur Espace et relâche la direction.']
 ],[
  ['Première marée','takeoff',2,220,'Prends deux vagues à Quiberon.','Les séries sont plus rapprochées ici. Rame sans te précipiter et attends de sentir la poussée avant de te lever.'],
  ['Dérive contrôlée','slide',2,310,'Cumule 2 s de glisse latérale.','Sur la face, maintiens Maj en amorçant un virage. Relâche avant de perdre trop de vitesse.'],
  ['La côte sauvage','lip',2,460,'Réussis deux off the lip.','Remonte vers la lèvre avec de la vitesse et pivote avec Espace. Tu peux prendre plusieurs vagues.']
 ]]
const [reef,coast]=originals
const tube=['Dans le bleu','tube',1,390,'Reste 1 s dans un tube et ressors debout.','Au pic, guette la mention « Vague à tube ». Tourne-toi vers la plage avec R, rame puis lève-toi avec Espace. Vire avec Q ou D. Relâche quand la planche longe la plage et garde cette ligne sous la lèvre. Ressors debout par l’ouverture.']
const touch=['Du bout des doigts','touch',1,480,'Effleure la paroi 0,4 s et ressors debout.','Entre dans un nouveau tube. Maintiens T ou le bouton « Toucher » pour poser la main sur la paroi. Reste en équilibre et sors du tube sans tomber.']
export const lessons=[
 [reef[0],...coast],
 [tube,touch,['Les bancs de sable','trim',28,360,'Longe la vague sur 28 m.','Accumule de la distance le long de la plage avec Q ou D.']],
 [['Le vent du large','slide',3,370,'Cumule 3 s de dérapage.','Maintiens Maj dans le virage puis relâche pour reprendre de la vitesse.'],
 ['La pointe','lip',2,480,'Réussis deux off the lip.','Remonte vers la crête et appuie sur Espace quand la lèvre se présente.'],['Sous la voûte','tube',1,530,tube[4],tube[5]]],
 [...reef,['Le rideau de verre','touch',1,650,touch[4],touch[5]]],
 [['Praia do Norte','takeoff',3,480,'Prends trois vagues à Nazaré.','Rame vers la plage avant la crête et appuie sur Espace quand la vague te porte.'],
 ['À pleine vitesse','trim',50,610,'Longe les vagues sur 50 m.','Garde ton élan sur la face. Les distances de plusieurs vagues se cumulent.'],
 ['Le phare','touch',1,850,touch[4],touch[5]]],
 [['Au-dessus du reef','floater',1,650,'Réussis un floater.','Longe la face avec Q ou D. Appuie sur Espace quand la mention Floater apparaît et laisse la planche revenir sous la lèvre.'],
 ['La porte bleue','tube',2,800,'Ressors debout de deux tubes de Pipeline.',tube[5]],
 ['Six horizons','grab',1,1050,'Réceptionne un aérien avec grab.','Lance un floater. Au sommet, appuie sur Z + Espace, puis maintiens Maj en vol pour attraper la planche. Relâche avant de toucher l’eau et reste debout.'] ]
]
export class Career{
 constructor(storage){
  this.store=storage
  this.key='Swell.voyage.2'
  const zeros=()=>spots.map(()=>0)
  this.data={started:false,money:50,owned:[0],equipped:0,spot:0,access:spots.map((_,i)=>i===0),stages:zeros(),active:spots.map(()=>false),progress:zeros(),rides:0}
  try{
   const fresh=storage.getItem(this.key),d=JSON.parse(fresh||storage.getItem('Swell.voyage.1'))
   if(!d||!Number.isInteger(d.money)||!Array.isArray(d.owned)||!boards[d.equipped]||!spots[d.spot])return
   if(fresh&&(d.access?.length===5||d.access?.length===spots.length)){
    // Pipeline is appended, so existing tickets and mission indices stay valid.
    for(const k of ['access','stages','active','progress']){
     d[k]=this.data[k].map((initial,i)=>d[k]?.[i]??initial)
    }
    Object.assign(this.data,d)
   }
   else if(!fresh&&d.started){
    const target=this.data
    for(const k of ['started','money','owned','equipped','rides'])target[k]=d[k]
    target.access[3]=true
    target.access[1]=!!d.unlocked
    target.spot=d.spot===1?0:3
    for(const [old,i] of [[0,3],[1,0]]){
     target.stages[i]=d.stages[old]+(i===0&&(d.stages[old]||d.active[old])?1:0)
     target.active[i]=!!d.active[old]
     target.progress[i]=d.progress[old]
    }
    this.save()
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
  return Math.floor(this.value*10)/10+' / '+this.task[2]+({trim:' m',slide:' s'}[this.task[1]]||'')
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
  if(this.session!==s){this.session=s;this.paid=new Set();this.start=-1;this.kick=0;this.dived=null;this.lastTrick=null}
  const nearest=s.dive&&this.assigned&&this.task?.[1]==='canard'?s.local().best:null
  if(s.dive&&s.depth>.42&&nearest&&Math.abs(nearest.d)<.8&&nearest.broken>.27&&this.dived!==nearest.w){
   this.dived=nearest.w;this.advance('canard')
  }
  if(s.trick&&s.trick!==this.lastTrick){
   this.lastTrick=s.trick
   if(s.trick.family==='Floater')this.advance('floater')
   if(s.trick.grab)this.advance('grab')
  }
  if(s.state==='surf'){
   if(s.tubeExit){
    this.advance('tube')
    if(s.tubeExit.touch)this.advance('touch')
   }
   if(this.start!==s.start){this.start=s.start;this.advance('takeoff')}
   if(this.kick>0&&!s.kick)this.advance('lip')
   if(Math.abs(Math.sin(s.h))>.71)this.advance('trim',Math.abs(s.vx)*dt)
   if(Math.abs(s.skid)>.25)this.advance('slide',dt)
   if(s.t-s.start>=2&&!this.paid.has(s.wave)){
    this.paid.add(s.wave);this.data.money+=40;this.data.rides++;this.save()
    s.notice('Session sponsorisée  ·  +40 €',1.45)
   }
  }
  this.kick=s.kick
 }
}
