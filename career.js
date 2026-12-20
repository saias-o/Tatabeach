export const boards=[
 // Save files store the indices of these four models. Keep their order stable.
 {type:'basic',family:'Base',name:'Corail',price:0,color:'#ff632d',speed:1,paddle:1,turn:1,grip:1,length:1,width:1,desc:'Facile dans le petit. Au-dessus de 4 m, pars près du pic, bien face à la plage, et lève-toi vite.'},
 {type:'longboard',family:'Longboard',name:'Lagune',price:150,color:'#10c7ba',speed:.95,paddle:1.13,turn:.82,grip:1.2,length:1.36,width:1.1,desc:'Toutes les vagues si tu rames tôt. Passe par les chenaux. Aucun canard, aérien ou salto.'},
 {type:'fish',family:'Fish',name:'Éclair',price:320,color:'#f7b735',speed:1.12,paddle:1,turn:1.22,grip:1.06,length:.88,width:1.08,desc:'Toutes les vagues et figures. Sprinte avec Maj sur la face. Dans la mousse, la rame suffit.'},
 {type:'gun',family:'Gun',name:'Alizé',price:480,color:'#966afa',speed:1.16,paddle:1.06,turn:.93,grip:1.16,length:1.18,width:.91,desc:'Départ et accroche facilités dans le gros. Dans le petit, lance-toi avec plus de vitesse.'}
]
export const spots=['Quiberon','Lacanau','La Torche','Tahiti','Nazaré','Pipeline','Cocoa Beach','Cape Hatteras','Mundaka']
export const regions=['Morbihan · Bretagne','Gironde · Nouvelle-Aquitaine','Finistère · Bretagne','Teahupo’o · Polynésie française','Praia do Norte · Portugal','North Shore, Oʻahu · Hawaï','Space Coast · Floride','Outer Banks · Caroline du Nord','Urdaibai · Pays basque espagnol']
// The geography, wave model and saves use fixed spot IDs. Only this list
// determines the order of the trip. The fourth challenge is always optional.
export const coreCount=3
const mission=(name,kind,reward,goal,tip,options={})=>({name,kind,reward,goal,tip,...options})
export const journey=[
 {spot:0,fare:0,theme:'Premières vagues',note:'Au dos de la photo, tu reconnais les petites lettres de ton père. « Je suis parti avec une seule planche. Et deux pieds gauches. »',
  missions:[
   mission('Lire la barre','canard',120,'Passe sous une déferlante en canard.','Face à la mer, avance jusqu’au bord et appuie sur E pour rejoindre le pic. Rame avec Z vers la vague. À quelques mètres de la mousse, plonge avec Espace.',{dive:true}),
   mission('Première marée','takeoff',230,'Tiens debout 2 s sur ta première vague.','Au pic, fais demi-tour avec R. Rame vers la plage avec Z. Dès que la jauge de départ apparaît, appuie sur Espace puis vire à droite avec D.'),
   mission('Côté phare','right',330,'Longe une seule droite sur 14 m.','Une fois debout, maintiens D environ une seconde. Quand tu longes la plage, relâche. Garde cette ligne jusqu’à 14 m sans changer de vague.'),
   mission('Un peu de crawl','swim',210,'Nage 6 m en sprint et reprends ta planche.','Au large, descends avec F. Nage avec Maj + Z. Quand tu as parcouru 6 m, relâche et remonte avec F. Tu dois tout faire sans revenir sur le sable.')
  ]},
 {spot:2,fare:580,theme:'Lire les bancs',note:'« À la Torche, j’ai appris à lire les blancs entre les lignes. Les vagues laissent des portes ouvertes. » Une flèche pointe vers le chenal.',
  missions:[
   mission('Le passage du blockhaus','channel',240,'Lis la carte puis remonte un chenal sur 18 m.','Ouvre la carte avec G. Face à la mer, le chenal le plus proche part à droite, à 38 m du centre. Marche jusque-là, entre dans l’eau à pied et rame dans la bande sombre. E te ferait sauter le trajet.'),
   mission('Deux temps','pump',300,'Pompe deux fois sur la même vague.','Rejoins le pic avec E. Une fois sur la face, lâche la direction et maintiens Ctrl. Laisse tes jambes se tendre deux fois. Une pression de plus pendant la flexion renforce le geste.'),
   mission('Tout en longueur','long',390,'Parcours 22 m en longboard sur une vague.','Fais demi-tour dès ton arrivée au pic et rame sans couper. Le longboard part tôt. Après le take-off, tourne avec D un peu plus longtemps que sur Corail.',{board:1}),
   mission('Au ras de la crête','floater',360,'Réussis un floater et reviens sur la face.','Longe une droite. Quand Floater apparaît, appuie sur Espace puis laisse la planche redescendre sans sauter.')
  ]},
 {spot:1,fare:760,theme:'Jouer avec le rail',note:'« À Lacanau, Tane pariait une gaufre que je ne saurais pas faire demi-tour sur la vague. » Dans la marge, un petit dessin de gaufre barré.',
  missions:[
   mission('Un peu de travers','slide',310,'Dérape 1 s au total sur une vague.','Longe la face avec Q. Maintiens Maj et donne de petites impulsions à gauche ou à droite. Relâche avant de caler. Un 360 ou un grab dans le tube ne compte pas.'),
   mission('Retour de lèvre','lip',380,'Redescends un off the lip.','Avec de la vitesse, tourne vers la crête. Dès que Off the lip apparaît, appuie sur E sans freiner ni tenir Maj, puis laisse la planche redescendre.'),
   mission('La toupie','spin',450,'Boucle un 360 glissé.','Longe une face lisse. Quand Floater apparaît, maintiens Maj puis appuie sur Espace. Attends que la planche ait fini le tour.'),
   mission('La gaufre de Tane','cut',450,'Réussis un cutback sur la face.','Prends de la vitesse en longeant la vague. Inverse franchement ta direction en passant par la pente, puis stabilise-toi sur l’autre rail. Pompe si tu ralentis.')
  ]},
 {spot:6,fare:960,theme:'Le petit surf créatif',note:'« On voulait du gros. On a eu des vagues de poche et la plus belle session du voyage. » Un ticket du ponton sert de marque-page.',
  missions:[
   mission('Un poisson sous le ponton','fish',360,'Reste en glisse 3 s sur le fish.','Avec Éclair, garde de la marge pour accélérer avec Maj + Z juste avant la crête. Relâche Maj en te levant. Si tu pars sur une vague de mousse, Z suffit. Vire à gauche avec Q.',{board:2}),
   mission('Par-dessus la section','floater',440,'Pose un floater sur une petite vague.','Les vagues sont courtes ici. Dès que tu longes la face, pompe avec Ctrl. Au signal Floater, appuie une fois sur Espace et laisse la planche revenir sous toi.'),
   mission('Le doublé de Cocoa','combo',540,'Encaisse un combo ×2 ou plus.','Pose un floater puis un 360 glissé avec Maj + Espace dans les 3,4 s. Deux figures différentes font monter le multiplicateur. Reste debout jusqu’à la validation des points.'),
   mission('Sur la réserve','cruise',520,'Sur une vague, pompe deux fois et longe 40 m.','Prends une gauche loin des pilotis. Garde ta ligne et relance avec Ctrl avant que la face s’aplatisse. Les mètres et les deux poussées doivent venir de la même vague.')
  ]},
 {spot:7,fare:1150,theme:'Du courant à l’envol',note:'« Le vent au cap a emporté ma casquette. Tane assure que le premier à décoller, c’était moi. »',
  missions:[
   mission('Sortie de courant','escape',420,'Au niveau du pic, sors du courant fort vers le centre.','Sur la carte, repère le courant de 3,1 m/s. Face à la mer, rejoins son entrée 42 m à droite et pars du sable à la rame. À hauteur du pic, tourne en travers vers la flèche de sortie.'),
   mission('Premier vol','air',500,'Décolle et repose un aérien.','Lance un floater avec Espace. Au sommet, rappuie sur Espace quand le saut est disponible. Lâche les directions en vol pour te poser dans l’axe.',{air:true}),
   mission('La main sur le rail','grab',610,'Réceptionne un aérien avec grab.','Reprends la rampe du floater. Une fois en l’air, maintiens Maj assez longtemps pour attraper la planche puis relâche avant le contact avec l’eau.',{air:true}),
   mission('Tête en bas','rotate',660,'Pose une rotation aérienne ou un flip.','Après le saut, tourne avec Q ou D pour faire au moins un demi-tour, ou maintiens S pour un backflip complet. Relâche avant de te réaligner. Une chute annule la tentative.',{air:true})
  ]},
 {spot:3,fare:1350,theme:'Sous la lèvre',note:'« À Teahupo’o, le bruit se coupe d’un coup. Je me souviens de ma main dans l’eau, et de ton prénom que j’avais écrit sur le rail. »',
  missions:[
   mission('Dans le bleu','tube',490,'Reste 1 s dans un tube et ressors debout.','La deuxième vague de la série forme un tube. Passe la première en canard. Au signal, fais demi-tour, rame et lève-toi. Vire avec Q pour longer la face puis relâche sous la lèvre.'),
   mission('Bien accroché','rail',550,'Tiens le rail 0,6 s dans le tube puis ressors.','Entre sous la lèvre, maintiens Maj pour saisir le rail et garde ta ligne. Le grab aide si la jauge vire à l’orange. Il faut ressortir debout.'),
   mission('Du bout des doigts','touch',640,'Touche la paroi 0,4 s et ressors debout.','Lâche le rail et maintiens T dans le tube pour effleurer la paroi. Garde la main au contact sans interruption, puis passe l’ouverture.'),
   mission('Les deux portes','bothSides',690,'Sors d’un tube à gauche et d’un autre à droite.','Prends une gauche avec Q, puis une droite avec D sur un autre tube. Le côté court ouvre plus tôt. Le carnet garde la première sortie entre les sessions.')
  ]},
 {spot:5,fare:1450,theme:'Le spectacle du reef',note:'« À Pipeline, j’ai levé les bras pour saluer le photographe. Il avait oublié sa pellicule. » Tu reconnais enfin le rire de Tane derrière l’objectif.',
  missions:[
   mission('Sous le marteau','deep',550,'Passe sous une vague de plus de 4 m.','Au pic, rame vers la crête. Lance ton canard avec Espace, puis appuie encore deux fois rapidement sur Espace. Il faut être en profondeur quand la lèvre arrive.',{dive:true,min:4.6}),
   mission('Le moteur du tube','pumpTube',620,'Pompe dans le tube et ressors debout.','Guette la deuxième vague. Dans le tube, donne une impulsion avec Ctrl. Attends la poussée avant de sortir. Tu peux tenir le rail avec Maj en même temps.'),
   mission('Pour la photo','show',730,'Termine une figure de sortie de tube.','Après une seconde dans le tube, choisis 1 pour le bras d’honneur, 2 pour lever les bras ou 3 pour le salto. Ressors debout et laisse le geste aller au bout.'),
   mission('La planche-contact','allMoves',850,'Termine les trois sorties sur trois tubes.','Valide un bras d’honneur, les bras en l’air et un salto, dans l’ordre que tu veux. Les sorties déjà photographiées restent dans le carnet.',{air:true})
  ]},
 {spot:4,fare:1650,theme:'Le grand large',note:'« Vu du phare, même une montagne d’eau tient sur une photo. Il reste une dernière gauche. Je t’y ai gardé une place. »',
  missions:[
   mission('Le gun du phare','bigGun',630,'Tiens 2 s sur une vague de 5 m ou plus en gun.','Regarde la hauteur au pic. À partir de 5 m, tourne-toi vers la plage, rame et lève-toi au signal. Le gun accepte un départ en biais.',{board:3,min:5}),
   mission('Plein gaz','fast',720,'Tiens 9 m/s le long de la face pendant 0,6 s.','Vise une grosse gauche et garde Z enfoncé en longeant la face. Pompe avec Ctrl pour accélérer. Seule ta vitesse parallèle à la plage compte.',{opening:6}),
   mission('Le mur de Praia do Norte','giant',830,'Longe 30 m sur une vague de 6 m ou plus.','Prends une gauche sur une grosse vague. Garde une ligne haute avec Q puis relâche. La distance doit se faire en une seule fois sur cette vague.',{min:6}),
   mission('Avec la première planche','corail',990,'Sur Corail, tiens 2 s sur une vague de 7 m ou plus.','Retour aux sources. Au pic, vise droit vers la plage. Rame franchement et lève-toi dès la poussée. La fenêtre se réduit à moins d’une seconde sur les plus grosses vagues.',{board:0,min:7})
  ]},
 {spot:8,fare:1850,theme:'La dernière gauche',note:'« Si tu lis ceci, tu as déjà ta propre histoire. Retourne la photo. » Au dos, une place vide pour ta signature, à côté de la sienne.',
  missions:[
   mission('Vers Laida','left',740,'Parcours 35 m à gauche sur une vague.','La première vague ouvre à gauche. Prends-la dès le départ. Tourne avec Q vers Laida puis relâche. Longe la face jusqu’à la sortie de l’estuaire.'),
   mission('Le tunnel de sable','longTube',880,'Tiens 3 s dans un tube puis ressors debout.','Approche avec Q et garde une trajectoire parallèle à la plage. Si tu perds du terrain, saisis le rail avec Maj ou relance avec Ctrl.'),
   mission('La neuvième photo','finale',1200,'Dans un seul tube, grab, paroi puis figure de sortie.','Tiens Maj pendant 0,6 s sous la lèvre. Lâche Maj et maintiens T pour toucher la paroi 0,4 s. Choisis ensuite 1, 2 ou 3 et termine ta sortie debout.'),
   mission('Le dernier cliché','salto',1450,'Tiens 5 s sous la lèvre puis termine un salto.','La première gauche est assez longue. Reste au cœur du tube et prépare la sortie 3. La photo ne se prend que lorsque les deux pieds reviennent sur la planche.',{air:true})
  ]}
]
const bySpot=Object.fromEntries(journey.map(ch=>[ch.spot,ch]))
export const missionCount=journey.reduce((n,ch)=>n+ch.missions.length,0)
// Pre-tour journals stored a single numeric counter per lesson. Settle
// unfinished work once, without reinterpreting metres as tricks or seconds.
const legacyLessons=[
 [[1,120],[2,220],[2,310],[2,460]],[[1,390],[1,480],[28,360]],[[3,370],[2,480],[1,530]],
 [[1,120],[1,190],[12,270],[1,360],[1,650]],[[3,480],[50,610],[1,850]],[[1,650],[2,800],[1,1050]],
 [[3,590],[42,730],[2,820]],[[2,700],[2,910],[1,1200]],[[1,850],[75,1100],[2,1450]]
]
export class Career{
 constructor(storage){
  this.store=storage
  this.key='Tatabeach.voyage.2'
  this.resetAttempt()
  const zeros=()=>spots.map(()=>0)
  this.data={edition:3,started:false,money:50,owned:[0],equipped:0,spot:0,access:spots.map((_,i)=>i===0),stages:zeros(),active:spots.map(()=>false),progress:zeros(),rides:0,photos:zeros(),mapRead:false}
  try{
   const d=JSON.parse(storage.getItem(this.key))
   if(!d||!Number.isInteger(d.money)||!Array.isArray(d.owned)||!boards[d.equipped]||!spots[d.spot])return
   const keys=['access','stages','active','progress'],n=d.access?.length
   if(![6,8,spots.length].includes(n)||!keys.every(k=>Array.isArray(d[k])&&d[k].length===n))return
   for(const k of keys)d[k].push(...this.data[k].slice(n))
   if(d.edition!==3){
    this.transfer=0
    for(let i=0;i<n;i++){
     const old=legacyLessons[i][d.stages[i]]
     if(old&&d.active[i]){
      this.transfer+=Math.round(old[1]*Math.min(1,d.progress[i]/old[0]))
      if(d.progress[i]>=old[0])d.stages[i]++
     }
     d.stages[i]=Math.min(d.stages[i],bySpot[i].missions.length)
     d.active[i]=false;d.progress[i]=0
    }
    d.money+=this.transfer
    d.edition=3
   }
   Object.assign(this.data,d)
  }catch{}
 }
 save(){try{this.store.setItem(this.key,JSON.stringify(this.data));this.unsaved=false}catch{this.unsaved=true}}
 get spot(){return this.data.spot}
 get chapter(){return bySpot[this.spot]}
 get stage(){return this.data.stages[this.spot]}
 get task(){return this.chapter.missions[this.stage]}
 get assigned(){return !!this.task&&this.data.active[this.spot]}
 get done(){return this.assigned&&this.data.progress[this.spot]===1}
 get total(){return this.data.stages.reduce((n,k)=>n+k,0)}
 get stamps(){return this.data.stages.filter(n=>n>=coreCount).length}
 get openingSize(){return this.assigned&&!this.done?(this.task.opening??this.task.min):0}
 get bonus(){return this.stage>=coreCount}
 get missionBoard(){
  const q=this.task
  if(q?.board!=null)return q.board
  if((q?.air||q?.dive)&&boards[this.data.equipped].type==='longboard')return 0
  return this.data.equipped
 }
 get boardIndex(){return this.assigned?this.missionBoard:this.data.equipped}
 get board(){return boards[this.boardIndex]}
 get boardNote(){
  const j=this.missionBoard,b=boards[j]
  if(j===this.data.equipped)return ''
  const reason=this.task?.air?'Un longboard ne décolle pas. ':this.task?.dive?'Pas de canard en longboard. ':''
  return reason+(this.data.owned.includes(j)?b.name+' sera équipée':'Mila te prête '+b.name)+' pour cette mission. Tu récupères '+boards[this.data.equipped].name+' à la remise de la prime.'
 }
 resetAttempt(){
  this.run={};this.fill=0;this.detail=''
 }
 coach(){
  const d=this.data,i=this.spot
  if(!this.task)return
  if(this.done){
   d.money+=this.task.reward;d.stages[i]++;d.progress[i]=0;d.active[i]=false
  }else if(!this.assigned)d.active[i]=true
  else return
  this.resetAttempt();this.save()
 }
 readMap(){
  if(this.assigned&&this.task.kind==='channel'&&!this.data.mapRead){
   this.data.mapRead=true;this.save()
  }
 }
 get count(){
  if(this.done)return 'Réussi'
  const k=this.task?.kind,mask=this.data.photos[this.spot]
  if(k==='allMoves')return ['1','2','3'].map((n,i)=>mask&(1<<i)?'✓ '+n:n).join('   ·   ')
  if(k==='bothSides')return (mask&1?'✓ ':'')+'Gauche   ·   '+(mask&2?'✓ ':'')+'Droite'
  if(k==='channel'&&!this.data.mapRead)return 'G · Ouvre la carte des courants'
  return this.detail
 }
 get fraction(){
  if(this.done)return 1
  const k=this.task?.kind,mask=this.data.photos[this.spot]
  if(k==='allMoves'||k==='bothSides')return [1,2,4].filter(bit=>mask&bit).length/(k==='allMoves'?3:2)
  if(k==='channel'&&this.data.mapRead)return .2+.8*this.fill
  return this.fill
 }
 finish(){
  this.data.progress[this.spot]=1;this.save()
 }
 photo(bit,all){
  const marks=this.data.photos,i=this.spot
  if(marks[i]&bit)return
  marks[i]|=bit
  if(marks[i]===all)this.finish()
  else this.save()
 }
 meter(value,target,unit){
  if(value+1e-8>=target){this.finish();return}
  this.fill=value/target
  this.detail=(Math.floor(value*10)/10+' / '+target+' '+unit).replaceAll('.',',')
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
 prerequisite(i){
  if(this.data.access[i])return null
  const prev=journey[journey.indexOf(bySpot[i])-1]
  return prev&&(!this.data.access[prev.spot]||this.data.stages[prev.spot]<coreCount)?prev:null
 }
 travel(i){
  const d=this.data
  if(i===d.spot||!Number.isInteger(i)||!spots[i])return false
  if(!d.access[i]){
   const price=bySpot[i].fare
   if(this.prerequisite(i)||d.money<price)return false
   d.money-=price;d.access[i]=true
  }
  d.spot=i;this.resetAttempt();this.save();return true
 }
 watch(s,dt){
  if(dt<=0||s.spot!==this.spot)return
  if(this.session!==s){
   this.session=s;this.paid=new Set();this.lastTrick=null;this.lastBank=null
   this.resetAttempt()
  }
  const trick=s.trick!==this.lastTrick?s.trick:null,bank=s.banked!==this.lastBank?s.banked:null
  this.lastTrick=s.trick;this.lastBank=s.banked
  if(s.state==='surf'&&s.t-s.start>=2&&!this.paid.has(s.wave)){
   this.paid.add(s.wave);this.data.money+=40;this.data.rides++;this.save()
   s.notice('Session sponsorisée  ·  +40 €',1.45)
  }
  if(!this.assigned||this.done)return
  const q=this.task,k=q.kind
  if(q.board!=null&&s.board.type!==boards[q.board].type)return
  if(k==='canard'||k==='deep'){
   if(s.ducked&&(k==='canard'||s.ducked.size>4&&s.deep))this.finish()
   return
  }
  if(k==='swim'||k==='channel'||k==='escape')return this.passage(s,dt,k)
  if(k==='combo'){
   if(bank&&!bank.lost&&bank.mult>=2)this.finish()
   else{
    this.fill=Math.min(.95,(s.combo?.mult||0)/2)
    this.detail=this.fill>.5?'×2 · Tiens jusqu’à la validation':this.fill?'×1 · Change de figure':'Enchaîne deux figures différentes'
   }
   return
  }
  if(s.finishedExit)this.checkMove(s.finishedExit,k)
  if(s.state==='air')return
  if(s.state!=='surf'){
   if(this.run.wave)this.resetAttempt()
   if(q.min)this.detail='Cherche une vague de '+q.min+' m ou plus'
   return
  }
  // An aerial landing keeps the original ride. A restart, wipeout or
  // second take-off on the same crest cannot stitch two attempts together.
  if(this.run.wave!==s.wave||this.run.start!==s.start){
   this.resetAttempt()
   this.run={wave:s.wave,start:s.start,time:0,distance:0,slides:0,pumps:0,fast:0}
  }
  const a=this.run
  if(q.min&&s.wave.size<q.min){this.detail='Vague trop petite · Vise '+q.min+' m ou plus';return}
  const trim=Math.abs(Math.sin(s.h))>.71
  a.time+=dt
  if(s.lastPump===s.t)a.pumps++
  if(trim&&(k==='left'?s.vx<0:k==='right'?s.vx>0:true))a.distance+=Math.abs(s.vx)*dt
  switch(k){
   case 'takeoff':case 'corail':case 'bigGun':case 'fish':this.meter(a.time,k==='fish'?3:2,'s');break
   case 'right':case 'left':case 'giant':case 'long':
    this.meter(a.distance,{right:14,left:35,giant:30,long:22}[k],'m');break
   case 'pump':this.meter(a.pumps,2,'relances');break
   case 'slide':
    if(!s.busy&&!s.inTube&&s.input.slide&&Math.abs(s.skid)>.25)a.slides+=dt
    this.meter(a.slides,1,'s');break
   case 'cruise':
    this.detail=Math.min(40,Math.floor(a.distance))+'/40 m · '+Math.min(2,a.pumps)+'/2 relances'
    this.fill=.5*(Math.min(1,a.distance/40)+Math.min(1,a.pumps/2))
    if(a.distance>=40&&a.pumps>=2)this.finish()
    break
   case 'fast':{
    const speed=Math.abs(s.vx)
    a.fast=trim&&speed>=9?a.fast+dt:0
    this.meter(a.fast,.6,'s')
    this.detail=speed.toFixed(1).replace('.',',')+' m/s · '+this.detail
    break
   }
   case 'floater':if(trick?.family==='Floater')this.finish();break
   case 'spin':if(trick?.family==='360 glissé')this.finish();break
   case 'lip':if(trick?.name==='Off the lip')this.finish();break
   case 'cut':if(trick?.family==='cut')this.finish();break
   case 'air':if(trick?.air)this.finish();break
   case 'grab':if(trick?.grab)this.finish();break
   case 'rotate':if(trick?.rotated)this.finish();break
   default:this.tube(s,k)
  }
 }
 passage(s,dt,k){
  const a=this.run
  if(k==='swim'){
   if(s.state==='swim'){
    a.swim=(a.swim||0)+(s.sprinting?Math.hypot(s.vx,s.vz)*dt:0)
    this.fill=Math.min(.9,a.swim/6*.9)
    this.detail=a.swim>=6?'F · Reprends la planche':Math.floor(a.swim)+' / 6 m · Sprint'
   }else if(a.swim){
    if(a.swim>=6&&s.state==='paddle'&&s.t-s.remounted<=dt+.001)this.finish()
    else this.resetAttempt()
   }
   return
  }
  if(s.state!=='paddle'||s.wash||s.dive){this.resetAttempt();return}
  const flow=s.current
  if(k==='channel'){
   if(!this.data.mapRead)return
   if(flow.channel<.5||flow.vz<.5){this.resetAttempt();return}
   a.base??=s.z
   this.meter(Math.max(0,s.z-a.base),18,'m')
  }else{
   if(!a.inlet&&s.atLineup&&flow.channel>.7&&flow.vz>2.5)a.inlet=s.x
   if(a.inlet){
    this.fill=.5;this.detail='Courant trouvé · Rame en travers vers le pic'
    if(flow.channel<.15&&Math.abs(s.x)<Math.abs(a.inlet)-6&&s.atLineup&&s.vx*a.inlet<0)this.finish()
   }else this.detail='Suis le chenal à 3,1 m/s jusqu’au pic'
  }
 }
 tube(s,k){
  const a=this.run,e=s.tubeExit
  if(s.inTube){
   const target=k==='salto'?5:k==='longTube'?3:1
   this.fill=.8*Math.min(1,s.insideTime/target)
   this.detail=s.insideTime<target?s.insideTime.toFixed(1).replace('.',',')+' / '+target+' s':'Ressors debout'
   if(k==='rail'||k==='finale'){
    if(s.railTime<.6){this.fill=.35*s.railTime/.6;this.detail='Maj · Tiens le rail 0,6 s'}
    else if(k==='finale'){this.fill=s.railThenTouch?.8:.45;this.detail=s.railThenTouch?'Choisis ta sortie · 1, 2 ou 3':'Lâche Maj et maintiens T'}
   }
   if(k==='touch'&&s.touchTime<.4)this.detail='T · Maintiens la main sur la paroi'
   if(k==='pumpTube'&&!s.pumpedInside)this.detail='Ctrl · Relance sous la lèvre'
  }else if(!e&&!s.pendingExit&&!s.canCelebrate&&!s.celebration){
   this.fill=0;this.detail=''
  }
  if(!e)return
  a.exit=e
  if(k==='bothSides')this.photo(e.side<0?1:2,3)
  else if(k==='tube'||k==='rail'&&e.rail||k==='touch'&&e.touch||k==='pumpTube'&&e.pump||k==='longTube'&&e.duration>=3)this.finish()
  else if(k==='show'||k==='allMoves'||k==='finale'&&e.sequence||k==='salto'&&e.duration>=5){
   this.detail=k==='salto'?'3 · Termine le salto':'Termine ta figure de sortie'
   this.fill=.9
  }else{this.detail='Tube validé · Retente le geste demandé';this.fill=0}
 }
 checkMove(move,k){
  const e=this.run.exit
  if(!e||move.wave!==e.wave)return
  if(k==='allMoves')this.photo({salute:1,cheer:2,flip:4}[move.kind],7)
  else if(k==='show'||k==='finale'&&e.sequence||k==='salto'&&e.duration>=5&&move.kind==='flip')this.finish()
 }
}
