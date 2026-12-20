// Coordinates in metres. +Z points offshore. Heading zero faces the beach.
export const clamp=(a,b,c)=>Math.max(b,Math.min(c,a))
export const mix=(x,y,k)=>x+(y-x)*k
export const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)}
const pi=Math.PI,{abs,sin,cos,exp}=Math
const pumpDuration=2,pumpRelease=.39
export const angle=a=>Math.atan2(sin(a),cos(a))
// Metres the whole break sits offshore of the original layout. The beach stays
// put, so waves shoal, break and peel over a longer run before reaching the sand.
export const outside=54
export const lineup=-8+outside
export const waveSpeed=4.02,offshoreLimit=lineup+155,paddleSpeed=2.47
const openingZ=lineup+13.5,firstLandfall=(openingZ+44)/waveSpeed
const diveTime=1.68,extraDive=.88,doubleTap=.46
const longLead=7.7,longStroke=1.05
export const exitMoves=[
 {kind:'salute',name:'Bras d’honneur',duration:1.55},
 {kind:'cheer',name:'Bras en l’air',duration:1.85},
 {kind:'flip',name:'Salto',duration:1.78}
]
// Whitewater waves break well outside the peak, close
// out quickly along the line and roll to the sand as foam that slowly runs out.
export const soupEarly=18,soupShare=[.05,.22,.22,0,.22,0,.17,.15,.12]
const follow=(a,b,k,dt)=>mix(a,b,1-exp(-k*dt))

// Two paths around each bank, ordered by world X. Each runs from a beach
// entrance to an offshore outlet, with a flat core and a graded shoulder.
// The sign, current, wave profile and WebGL uniforms all use these metres.
export const channelStart=-43,channelSlope=12
const lane=(beach,outlet,radius,speed,reach,bend=lineup+6)=>({beach,outlet,radius,speed,reach,bend})
export const channels=[
 [lane(-46,-80,7,1.4,34),lane(94,115,8,1.1,26,6)], // Quiberon
 [lane(-93,-115,8,1.8,45,6),lane(41,84,8,2.8,84)], // Lacanau
 [lane(-38,-75,6,2.6,72),lane(104,114,8,1.6,38,6)], // La Torche
 [lane(-94,-114,8,2.1,60,6),lane(44,88,7,3.8,133)], // Teahupo’o
 [lane(-94,-113,8,3.2,110,6),lane(47,78,8,4.2,148)], // Nazaré
 [lane(-45,-84,8,3.6,126),lane(94,114,8,2.3,62,6)], // Pipeline
 [lane(-94,-113,8,.9,24,6),lane(57,91,8,1.2,28)], // Cocoa Beach
 [lane(-42,-68,7,3.1,96),lane(94,116,8,2.1,60,6)], // Hatteras
 [lane(-65,-114,8,1.7,52,6),lane(13,25,5,2.9,87)] // Mundaka
]
export const channelX=(lane,z)=>mix(lane.beach,lane.outlet,smooth(channelStart,lane.bend,z))
export const longSide=spot=>abs(channels[spot][0].outlet)>channels[spot][1].outlet?-1:1
const bankEdge=(lane,x,z)=>abs(x-channelX(lane,z))-lane.radius
export function channelAt(spot,x,z){
 const [a,b]=channels[spot]
 return 1-smooth(0,channelSlope,Math.min(bankEdge(a,x,z),bankEdge(b,x,z)))
}
export function currentAt(spot,x,z){
 const [a,b]=channels[spot]
 const path=abs(x-channelX(a,z))<abs(x-channelX(b,z))?a:b
 const dx=channelX(path,z)-x
 const channel=1-smooth(0,channelSlope,abs(dx)-path.radius)
 const end=lineup+path.reach
 const active=smooth(-44,-36,z)*(1-smooth(end-21,end,z))
 const u=clamp((z-channelStart)/(path.bend-channelStart),0,1)
 const slope=(path.outlet-path.beach)*6*u*(1-u)/(path.bend-channelStart)
 // Inshore water runs down the bank into the cut. The outgoing jet follows
 // its curve, then spreads back toward the line-up beyond the breaking zone.
 const feed=smooth(3,14,abs(x))*(1-smooth(0,lineup,z))
 const vx=mix(Math.sign(dx)*.32*path.speed*feed,slope*path.speed+clamp(.19*dx,-.88,.88),channel)
 const returnFlow=smooth(lineup+4,lineup+20,z)*(1-smooth(end,end+19,z))*(1-channel*active)
 return {vx:vx*active-clamp(x*.035,-.66,.66)*returnFlow,
  vz:mix(-.33*feed-.12,path.speed,channel)*active-.36*returnFlow,channel,path}
}
// Distances along the face are measured in units of this horizontal scale.
// A broader base keeps the face of a nine metre wave rideable.
export const waveWidth=size=>1+.09*Math.max(0,size-5)-.16*(1-smooth(1,3.5,size))
export function section(w,x){
 const u=x-w.center
 const z=w.z+.0024*u*u+.48*sin(.14*u+w.phase)
 // At Mundaka the bank runs left from the harbour, which shelters its far side.
 const shoulder=(1-.24*smooth(9,65,abs(u)))*(1-smooth(76,151,abs(u)))*(w.left?1-smooth(13,36,x):1)
 const channel=channelAt(w.spot,x,z)
 const soup=w.soup?1:0,lead=14+outside+soupEarly*soup
 const shoal=1-smooth(10+outside+14*soup,45+outside+14*soup,z)
 const energy=shoulder*smooth(-44,-22,z)*(1-smooth(lineup+72,lineup+119,z))
 // Once broken, a whitewater bore loses height as it travels.
 const spent=soup*(1-smooth(-29,lineup,z))
 const swell=w.size*energy*(.44+.56*shoal)*(1-.06*(1-cos(.21*u+w.phase))*smooth(0,18,abs(u)))*(1-.42*spent)
 const h=mix(swell,Math.min(.34,swell*.09),channel)
 const peel=w.left?6-.52*u:.45*abs(u)
 const broken=(1-channel)*shoal*energy*smooth(.0,1.3,h)*smooth(-10,4,lead-z-(soup?.16*abs(u):peel))
 return {z,h,broken,channel}
}
// The same envelope drives the overhanging sheet, barrel camera and scoring.
export function curlAt(w,x,part=section(w,x)){
 if(!w.tube)return 0
 const path=channels[w.spot][x<w.center?0:1],edge=bankEdge(path,x,part.z)
 // The curtain opens before the bank runs out, leaving room to ride out.
 const open=w.left&&x>=w.center?1:smooth(13,clamp(bankEdge(path,w.center,part.z),14,36),edge)
 const curl=open*smooth(-34,-24,part.z)*(1-smooth(8+outside,19+outside,part.z))*smooth(.46,.86,part.h)
 if(w.left){
  // Pitch beside the harbour first. The shoulder stays clear at the take-off
  // until the line runs down the bank and the curtain closes behind the rider.
  const along=w.center-x,launch=w.center-4.5+4.12*Math.max(0,lineup+2-w.z)
  const front=Math.min(launch,clamp(14+(lineup+7-w.z)*1.71,10,72))
  const tail=Math.max(-9,(lineup-w.z)*1.34)
  return curl*smooth(tail-6,tail+1,along)*(1-smooth(front-6,front+4,along))
 }
 const span=clamp(20+(9+outside-part.z)*1.75,17,72)
 return curl*(1-smooth(span-7,span+4,abs(x-w.center)))
}
// A cross-section through the last few metres of broken water. z is negative
// toward the beach. The renderer samples this along the coast, the board uses
// the same profile at its own position. Heights and distances are in metres.
export const beachGrade=spot=>spot===2||spot===5?.071:.125
export function beachCurve(x,spot){
 return .82*sin(.113*x+spot)+.43*sin(.28*x+.7*spot)+.19*sin(.57*x-spot)
}
export function swashAt(s,x,out=[]){
 const t=s.t,phase=s.spot*1.17
 const fringe=.48*sin(.38*x+t*.84)+.26*sin(.82*x-.94*t)+.12*sin(1.63*x+.57*t)
 // Smaller breakers keep washing through between sets and before the first one.
 const period=7.6,rate=3.12
 // Keep the smaller pulse just ahead of the set as the peak moves offshore.
 const age=t-firstLandfall+1.35+.62*sin(.129*x+phase+t*.31)+.17*fringe+.27*sin(.34*x-.43*t)
 const cycle=age-period*Math.floor((age+5.25)/period)
 const smallZ=-44-rate*cycle
 const small=.215+.049*cos(.21*x-.76*t+phase)+.036*sin(.49*x+t*.61)
 const pulse=(a,peak,end)=>smooth(-1.06,peak,a)*(1-smooth(peak,end,a))
 const a=cycle< -1.06?cycle+period:cycle
 let run=small*pulse(a,.79,4.85)
 let flow=small*(pulse(a,-.08,1.31)-.69*pulse(a-2.09,.34,2.52))
 let froth=.62*pulse(a,.1,4.7),damp=.19+.042*sin(.21*x+phase)
 let crest=-44,strength=0,nearest=11
 for(const w of s.waves){
  if(w.z> -23)break
  const u=x-w.center
  // The travelling section bends around the peak. Keep following its phase
  // after section().h has fallen below the threshold for surfing.
  const z=w.z+.0024*u*u+.48*sin(.14*u+w.phase)+.36*fringe
  const seconds=(-44-z)/waveSpeed
  if(seconds< -4.4||seconds>10.9)continue
  const power=(.24+.32*smooth(1,8,w.size))*(w.soup?.91:1)*
   (1-.7*smooth(52,135,abs(u)))*(1+.12*sin(.22*u+w.phase))*(1-.88*channelAt(s.spot,x,z))
  const distance=abs(z+38)
  if(distance<nearest){
   nearest=distance;crest=z
   strength=power*(1-smooth(8,11,distance))
  }
  const peak=.66+power,retreat=4.4+3.1*power
  const surge=power*pulse(seconds,peak,retreat)
  if(surge>run){
   flow=power*(pulse(seconds,-.01,peak+.9)-.63*pulse(seconds-2.25,.47,retreat-2.05))
   run=surge
  }
  froth=Math.max(froth,(.66+power*.57)*pulse(seconds,.16,retreat))
  damp=Math.max(damp,power*smooth(-.86,peak,seconds)*(1-smooth(peak+1,10.8,seconds)))
 }
 out[0]=-.046+run+.041*sin(.22*x+t*1.47+phase)+.056*fringe
 out[1]=Math.max(damp,out[0]);out[2]=flow;out[3]=froth
 out[4]=crest;out[5]=strength
 out[6]=smallZ;out[7]=small*smooth(-5.22,-3.3,cycle)*(1-smooth(.59,1.48,cycle))
 return out
}
export function swashLevel(z,y,b){
 const roll=(crest,h)=>{
  const d=crest-z
  return h*exp(-((d/(d>0?1.13:2.63))**2))
 }
 const surf=roll(b[4],b[5])+roll(b[6],b[7])
 return y*(.19+.81*smooth(-42,-33,z))+
  surf*smooth(-47,-42,z)+(1-smooth(-44,-38,z))*b[0]
}
export class Session{
 constructor(seed=1234,board={type:'basic',speed:1,paddle:1,turn:1,grip:1},spot=0){
  this.board=board;this.spot=spot
  this.seed=seed;this.x=0;this.z=lineup;this.h=pi;this.t=0;this.vx=0;this.vz=0
  this.state='paddle';this.wave=null;this.waves=[]
  this.count=0;this.batch=0
  this.speed=0;this.stroke=0;this.strokeWeight=0;this.turn=0;this.dive=0;this.depth=0;this.pivot=0
  this.diveStart=-10;this.tapAt=-10;this.deep=false;this.ducked=null
  this.surge=0;this.slip=0;this.fly=0;this.lift=0;this.vy=0;this.foam=0;this.kick=0;this.skid=0
  this.driftX=0;this.driftZ=0;this.deckAngle=this.h
  this.event='';this.until=0;this.splash=0;this.wash=0;this.lock=0
  this.inTube=false;this.cover=0;this.hand=0;this.insideTime=0;this.touchTime=0
  this.tubeExit=null;this.pendingExit=null
  this.tubeRisk=0;this.tubeLimit=0;this.lostTube=null
  this.tubeGrab=0;this.grabHeld=false;this.exitUntil=0;this.celebration=null;this.queuedMove=null
  // Sprint paddling, held breath, aerials and the running combo.
  this.stamina=1;this.tired=false;this.sprinting=false
  this.strokeRun=0;this.runWave=null;this.runFrom=0
  this.breath=1;this.rise=0;this.drowned=false;this.sinkT=0;this.pearlT=0
  this.aerial=false;this.spin=0;this.flip=0;this.grab=0;this.grabTime=0;this.airTop=0;this.zFresh=false
  this.combo=null;this.trick=null;this.banked=null;this.best=0;this.lastCut=-9;this.side=0;this.input={}
  this.remounted=-2;this.action=null;this.charge=0;this.boost=0;this.impact=0;this.rail=0;this.carve=0
  this.autoPump=null;this.coil=0;this.extension=0;this.rebound=null
  this.airSide=1;this.grabSide=1;this.spinSpeed=0;this.revert=0
  this.fill(openingZ)
 }
 random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296}
 fill(first){
  const left=this.spot===8
  let z=first??this.waves.at(-1).z
  while(z<205&&this.waves.length<9){
   if(!this.count){
    this.batch++
    this.count=this.batch===1?3:3+Math.floor(this.random()*3)
    this.group=this.count
    if(left){
     this.center=6+4*this.random()
     this.power=this.batch===1?4:3+this.random()
    }else{
     // Keep the peak on its bank instead of moving a whole set into a cut.
     this.center=this.batch===1?0:Math.sin(this.batch*2.39)*6+(this.random()-.5)*5
     this.power=(this.batch===1?4.25:3.26+this.random()*1.47)*[.76,.93,.97,1,1,1.12,.57,1.08][this.spot]
     this.hollow=this.spot>0&&this.spot!==6&&(this.batch===1||this.random()<[0,.38,.43,.57,.53,.83,0,.7][this.spot])
    }
    // Keep the second wave at full size for the tube lesson.
    if(this.spot===3){
     const n=this.batch===1?0:Math.floor(this.random()*(this.group-1))
     this.smallIndex=n===0?0:n+1
     this.smallHeight=(20+Math.floor(this.random()*11))/10
    }
   }
   const i=this.group-this.count
   if(this.waves.length)z+=(i?29+this.random()*10:61+this.random()*26)*[.8,.92,.89,1,1.14,1.04,.94,.98,1.14][this.spot]
   const size=this.power*(i===0?.73:i===1?1:.8+this.random()*.17)
   // One guaranteed barrel per set plus 73% of the others: ~80% of all waves.
   const tube=left?(i===1||this.batch===1&&i===0||this.random()<.73):this.hollow&&i===1
   // The opening set stays clean so a first session always starts on a real wave.
   const soup=!tube&&this.batch>1&&this.random()<soupShare[this.spot]
   // About one wave in three is soft: it only lifts a board that is already moving fast.
   const soft=!tube&&!soup&&this.batch>1&&this.random()<.34
   // At Praia do Norte each crest gets its own peak height, in decimetres.
   // Keep the clean opening and the second-wave barrel for the coach.
   const peak=left?Math.round(clamp(size+(tube&&i!==1?.3:0),2,4)*10)/10:
    this.spot===4?(10+Math.floor(this.random()*81))/10:
    this.spot===3&&i===this.smallIndex?this.smallHeight:
    tube?Math.max(4.76,size*1.14):soup?size*.8:size
   const center=this.center+(left?2:4)*sin(1.7*i)
   this.waves.push({z,tube,soup,soft,left,spot:this.spot,center:this.spot===6?Math.min(0,center):center,
    phase:this.random()*6.28,size:peak,width:waveWidth(peak),group:this.batch,index:i+1})
   this.count--
  }
 }
 // Walking and paddling advance the same set. Changing stance at the
 // waterline must not restart the waves or erase a receding swash.
 carrySea(previous){
  for(const key of ['t','seed','count','batch','group','center','power','hollow','smallIndex','smallHeight','waves']){
   this[key]=previous[key]
  }
 }
 advanceWaves(dt){
  for(const w of this.waves)w.z-=waveSpeed*dt
  this.waves=this.waves.filter(w=>w.z>-85);this.fill()
 }
 water(x,z){
  const t=this.t
  let y=.081*sin(.57*x+.48*z+1.4*t)+.06*sin(1.38*x-.71*z+t*1.7)+.035*sin(2.28*z+.29*x+t*2.35)
  // Short chop fades into a broad swash at the waterline.
  y=mix(.046*sin(.18*x+1.63*t),y,smooth(-45,-35,z))
  for(const w of this.waves){
   if(abs(z-w.z)>72)continue
   const s=section(w,x),d=s.z-z
   const width=w.width*(d>0?6.6-3.52*s.broken:6.45)
   y+=s.h*exp(-((d/width)**2))
  }
  return z< -27?swashLevel(z,y,swashAt(this,x)):y
 }
 local(){
  let best=null,coming=null,foam=0
  for(const w of this.waves){
   const part=section(w,this.x),d=part.z-this.z,s={...part,d,w}
   if(part.h<.17)continue
   if(d>-1.2&&(!coming||d<coming.d))coming=s
   if(!best||abs(d)<abs(best.d))best=s
   foam=Math.max(foam,part.broken*exp(-((d/(4*w.width))**2)))
  }
  return {best,coming,foam}
 }
 notice(s,d=2.1){this.event=s;this.until=this.t+d}
 get current(){return currentAt(this.spot,this.x,this.z)}
 get atLineup(){return this.z>=lineup-9}
 // Give the player a suitable first set on a fresh mission start at the
 // peak. Walking into the sea still preserves the local wave sequence.
 prepareSet(min){
  const w=this.waves[0]
  if(min&&w.size<min){
   w.size=min;w.width=waveWidth(min)
  }
 }
 get standing(){return this.state==='surf'||this.state==='air'}
 get longboard(){return this.board.type==='longboard'}
 get canDive(){return !this.longboard&&(this.state==='paddle'||this.state==='swim')}
 allowsExit(move){return !this.longboard||move.kind!=='flip'}
 get upright(){return this.standing||this.state==='recover'||this.state==='sink'||this.state==='pearl'}
 get swimming(){return this.state==='swim'||this.state==='fall'||this.state==='under'}
 get locked(){return this.state==='fall'||this.state==='air'||this.state==='sink'||this.state==='pearl'||this.state==='under'||this.dive>0||this.wash>0}
 get busy(){return !!(this.action||this.kick||this.aerial||this.celebration)}
 get canCelebrate(){
  return this.state==='surf'&&!this.busy&&(
   this.exitUntil>this.t||this.scoredTube!==this.wave&&(!!this.pendingExit||this.inTube&&this.insideTime>=1))
 }
 celebrate(move){
  if(!this.allowsExit(move))return
  if(this.exitUntil<=this.t){this.queuedMove=move;return}
  this.celebration={...move,elapsed:0}
  this.queuedMove=null;this.exitUntil=0
 }
 // The hint, touch button and key handler all use the same decision.
 get trickZone(){
  if(this.state!=='surf'||this.busy||this.lock>0||this.surge<=3.1)return ''
  const d=(section(this.wave,this.x).z-this.z)/this.wave.width
  const heading=cos(this.h)
  if(d>-.19&&d<3.45&&heading<.41)return 'lip'
  if(!this.inTube&&this.t-this.start>.7&&d>=3.45&&d<7.7&&abs(sin(this.h))>.69&&heading>-.42)return 'face'
  return ''
 }
 get surfMove(){
  switch(this.trickZone){
   case 'lip':
    if(this.input.slide&&!this.inTube)return 'Fin-free snap'
    return this.input.brake&&this.surge>7.3?'Snap':'Off the lip'
   case 'face':return this.input.slide?'360 glissé':'Floater'
   default:return ''
  }
 }
 get atLip(){return this.trickZone==='lip'}
 get canLaunch(){return !this.longboard&&(this.onLip||(this.surge>5.4&&this.atLip))}
 get onLip(){
  const a=this.action
  return !!a&&!a.spin&&a.elapsed>=a.climb-.05&&a.elapsed<a.climb+.46&&this.surge>5.4
 }
 get landing(){return this.aerial&&this.vy<0?1-smooth(.02,1.35,this.lift):0}
 get pumpPower(){return smooth(.06,.38,this.charge)*(1-.67*smooth(.68,1.08,this.charge))}
 trickDone(name,points,family=name,quality=''){
  if(this.combo&&this.t>=this.combo.until)this.bank()
  const c=this.combo??={names:[],points:0,mult:0,until:0}
  const repeat=c.last===family
  const earned=Math.round(points*(repeat?.45:1))
  c.names.push(name);c.points+=earned;c.last=family
  if(!repeat)c.mult=Math.min(6,c.mult+1)
  c.until=this.t+3.4
  this.trick={name,family,points:earned,at:this.t,quality:repeat?'Répétition':quality}
 }
 bank(){
  const c=this.combo
  if(!c)return
  const total=Math.round(c.points*c.mult)
  this.banked={names:c.names,total,mult:c.mult,at:this.t};this.best=Math.max(this.best,total);this.combo=null
 }
 dropCombo(){if(this.combo){this.banked={names:this.combo.names,total:0,mult:this.combo.mult,lost:true,at:this.t};this.combo=null}}
 clearRide(){
  this.action=null;this.skid=0;this.autoPump=null;this.rebound=null
  this.coil=this.extension=this.charge=this.boost=this.impact=this.carve=this.rail=this.revert=0
  this.side=0;this.inTube=false;this.cover=this.hand=0;this.pendingExit=null
  this.tubeRisk=0;this.tubeLimit=0;this.lostTube=null
  this.tubeGrab=0;this.grabHeld=false;this.exitUntil=0;this.celebration=null;this.queuedMove=null
  this.grabTime=this.spin=this.spinSpeed=0
 }
 // One take-off envelope drives the actual catch, the recovery and the hints.
 // Big swells tighten the basic board's line progressively. No random misses.
 bigWave(w){return smooth(4,8,w.size)}
 need(w){
  switch(this.board.type){
   case 'longboard':return w.soft?1.66:1.12
   case 'fish':return w.soft?3.35:3.12
   case 'gun':return mix(w.soft?2.65:2.08,w.soft?1.52:1.04,smooth(1.6,4.5,w.size))
   default:return (w.soft?2.53:1.34+.48*this.bigWave(w))/this.board.paddle
  }
 }
 get popWindow(){
  if(this.longboard)return 1.95
  if(this.board.type==='fish')return 1.65
  if(this.board.type==='gun')return 1.35+.55*smooth(2,5,this.wave.size)
  return 1.45-.54*this.bigWave(this.wave)
 }
 get popRemaining(){
  return this.state==='glide'?Math.max(0,1-(this.t-this.start)/this.popWindow):0
 }
 // Only count uninterrupted strokes towards the beach for the approaching
 // crest. Drifting early, sprinting late or swimming before remounting don't count.
 trackRun(part,dt,rowing){
  const wave=rowing?part?.w:null
  if(!wave||wave!==this.runWave){
   this.runWave=wave;this.runFrom=part?.d??0;this.strokeRun=0
  }
  if(wave)this.strokeRun+=dt
 }
 takeoff(part,flow){
  if(!part||part.channel>=.6||part.z>=37+outside||part.h<=.72/this.board.grip)return null
  const w=part.w,need=this.need(w)
  let min,max,heading,centered=true,early=true,speed=-this.vz
  switch(this.board.type){
   case 'longboard':
    min=1.45;max=7.55;heading=.36
    early=this.runWave===w&&this.runFrom>=longLead&&this.strokeRun>=longStroke
    break
   case 'fish':
    min=.68;max=7.55;heading=.36
    // Measure forward speed through the water. A diagonal start and momentum
    // from whitewater both count, even without the sprint key.
    flow??=currentAt(this.spot,this.x,this.z)
    speed=(this.vx-flow.vx)*sin(this.h)-(this.vz-flow.vz)*cos(this.h)
    break
   case 'gun':{
    const lift=smooth(2,5,w.size)
    min=1.45-.88*lift;max=5.95+1.65*lift;heading=.56-.24*lift
    break
   }
   default:{
    const big=this.bigWave(w)
    min=1.15+1.24*big;max=6.45-.72*big;heading=.53+.36*big
    centered=!big||abs(this.x-w.center)<mix(18,8,Math.sqrt(big))
   }
  }
  const aligned=cos(this.h)>heading
  const inRange=part.d>min&&part.d<max
  return {min,centered,aligned,early,need,speed,inRange,
   ready:inRange&&aligned&&centered&&early&&speed>need}
 }
 takeoffAdvice(part,touch=false){
  const line=this.takeoff(part)
  if(!line||part.d<0||part.d>17)return ''
  if(!line.centered)return 'Grosse vague · Rapproche-toi du pic avant de partir'
  if(!line.aligned&&cos(this.h)>.15)return 'Aligne le nez de la planche vers la plage'
  if(!line.aligned)return ''
  if(this.longboard&&!line.early){
   if(part.d<longLead&&this.runFrom<longLead)return 'Trop tard · Commence à ramer plus tôt sur la prochaine'
   return this.strokeRun?'Longboard · Continue de ramer sans couper':'Longboard · Commence à ramer maintenant'
  }
  if(this.board.type==='fish'&&line.speed<=line.need){
   if(part.w.soup)return touch?'Fish · Rame avec ▲, la mousse te pousse':'Fish · Rame avec Z, la mousse te pousse'
   if(part.d>10)return 'Fish · Prépare ton sprint à l’approche de la crête'
   return touch?'Fish · Maintiens Sprint et ▲':'Fish · Accélère maintenant avec Maj + Z'
  }
  if(this.board.type==='gun'&&part.w.size<3&&line.speed<=line.need)return touch?'Gun · Accélère avec Sprint':'Gun · Petite vague, accélère avec Maj + Z'
  return ''
 }
 waterEntry(fall){
  if(fall)this.dropCombo();else this.bank()
  this.clearRide();this.aerial=false;this.flip=0;this.grab=0
  this.state=fall?'fall':'swim';this.lock=fall?1.62:.38;this.wave=null
  this.pivot=0;this.dive=0;this.lift=0;this.fly=0;this.surge=0;this.slip=0;this.kick=0
  this.driftX=-.85*cos(this.h);this.driftZ=-.85*sin(this.h);this.deckAngle=this.h
  this.vx*=.43;this.vz*=.43;this.splash=fall?1.5:.58
  if(fall)this.notice('Chute · Retrouve ta planche',2.4)
 }
 paddle(msg){
  this.bank();this.clearRide();this.aerial=false;this.flip=0;this.grab=0
  this.state='paddle';this.wave=null;this.surge=0;this.slip=0;this.kick=0;this.lift=0;this.fly=0
  this.lock=.38;this.splash=.44
  if(msg)this.notice(msg)
 }
 // Nose dive: the wave buries the rider, who must kick back to the surface.
 goUnder(){
  this.dropCombo()
  this.state='under';this.wave=null;this.breath=1;this.rise=0;this.splash=1.9;this.lock=0
  this.pivot=0;this.dive=0;this.lift=0;this.fly=0;this.surge=0;this.kick=0;this.aerial=false;this.flip=0;this.grab=0
  this.driftX=-.85*cos(this.h);this.driftZ=-.85*sin(this.h);this.deckAngle=this.h
  this.notice('Sous la vague · Martèle Espace pour remonter !',3)
 }
 // The impulse still fires early enough to rescue a slow take-off. The hips
 // lead the longer rise, then the rider settles before the next stroke.
 get canPump(){return this.state==='recover'||(this.state==='surf'&&!this.busy)}
 get pumpMultiplier(){return this.autoPump?.mult??this.rebound?.mult??1}
 get pumpProgress(){return this.charge/(this.autoPump?pumpRelease:1.1)}
 startPump(){
  // Only a new press can interrupt a stroke. Holding Ctrl starts the next
  // one after the return to trim, with no accumulated bonus.
  const mult=this.autoPump||this.rebound?Math.min(2,this.pumpMultiplier+.25):1
  this.autoPump={flex:this.coil,reach:this.extension,mult}
  this.charge=0;this.rebound=null
 }
 updatePumpPose(dt){
  if(!this.canPump){
   this.charge=0;this.autoPump=null;this.rebound=null
   this.coil*=exp(-16*dt);this.extension*=exp(-16*dt)
   return
  }
  if(this.autoPump)return
  if(!this.rebound){
   if(!this.charge)this.coil*=exp(-16*dt)
   this.extension*=exp(-16*dt)
   return
  }
  const {at,flex,power}=this.rebound,age=this.t-at
  const end=pumpDuration-pumpRelease
  this.coil=flex*(1-smooth(0,.34,age))
  this.extension=power*smooth(.09,.57,age)*(1-smooth(.61,end,age))
  if(age>=end-1e-8)this.rebound=null
 }
 pump(dt,input,d){
  if(!this.canPump||this.rebound)return 0
  if(input.autoPump&&!this.autoPump&&!this.charge)this.startPump()
  if(this.autoPump||input.pump){
   this.charge=Math.min(1.1,this.charge+dt)
   const k=smooth(0,.23,this.charge)
   if(!this.autoPump){this.coil=k;return 0}
   this.coil=mix(this.autoPump.flex,1,k)
   this.extension=this.autoPump.reach*(1-k)
   if(this.charge<pumpRelease)return 0
  }
  if(!this.charge)return 0
  const power=this.pumpPower,mult=this.pumpMultiplier
  const at=this.autoPump?this.t-this.charge+pumpRelease:this.t
  if(power>.08)this.rebound={at,flex:this.coil,power,mult}
  this.charge=0;this.autoPump=null
  // Apply the stored power once, at extension. Keep the pose in [0,1].
  const support=this.state==='recover'?1:smooth(.35,1.9,d)*(1-smooth(6.7,9,d))
  const push=power*support*mult
  if(push>.08){
   this.lastPump=this.t
   this.boost=push
   this.surge=Math.min(13.6,this.surge+push*2.35)
   this.splash=Math.max(this.splash,.46*push)
  }
  return push
 }
 canRecover(w){
  if(this.state!=='paddle'||!w||this.lock||this.dive||this.pivot||this.board.type==='fish')return false
  const line=this.takeoff(w)
  return !!line&&line.inRange&&line.centered&&line.aligned&&line.early&&line.speed>=line.need*.82&&line.speed<=line.need
 }
 startAction(spin,d){
  const dir=Math.sign(sin(this.h))||1
  const climb=clamp(.19*d*this.wave.width,.52,1.32)
  this.action={spin,dir,climb,d,heading:this.h,elapsed:0,duration:spin?.93:climb+1.12}
  this.charge=0;this.carve=0;this.splash=spin?.82:.35
 }
 // The 360 releases the fins while momentum stays down the line. A floater
 // climbs to the moving crest, travels on top and drops back into the face.
 rideAction(dt,d,sectionAtBoard){
  const a=this.action
  a.elapsed=Math.min(a.duration,a.elapsed+dt)
  const k=a.elapsed/a.duration,turn=smooth(0,1,k)
  const slope=.0048*(this.x-this.wave.center)+.0672*cos(.14*(this.x-this.wave.center)+this.wave.phase)
  const up=smooth(0,a.climb,a.elapsed),down=smooth(a.climb+.4,a.duration,a.elapsed)
  const target=a.spin?mix(a.d,3.8,turn):mix(mix(a.d,.32,up),3.7,down)
  const trim=a.dir*pi*.5
  const bank=a.spin?0:.65*sin(pi*up)-.66*sin(pi*down)
  this.h=a.heading+angle(trim-a.heading)*smooth(0,.35,k)+a.dir*bank
  this.skid=a.spin?a.dir*2*pi*turn:0
  this.slip=a.spin?sin(pi*k):0
  this.surge=follow(this.surge,clamp(4.4+.68*sectionAtBoard.h+this.boost*2,4.6,11),1.08,dt)
  this.vx=follow(this.vx,sin(this.h)*this.surge,6,dt)
  this.vz=-waveSpeed+slope*this.vx+clamp((d-target)*this.wave.width*12,-8,8)
  if(d<-.3||d>9.6||sectionAtBoard.h<.65||this.z< -40||this.wave.soup&&this.t-this.start>7){
   this.paddle('Fin de vague');return
  }
  if(k>=1){
   this.action=null;this.skid=this.slip=0;this.lock=.18
   this.impact=a.spin?.46:.81;this.splash=.78+.38*this.impact
   this.side=a.dir;this.carve=0
   this.trickDone(a.spin?'360 glissé':'Floater',(a.spin?520:390)+this.surge*38)
  }
 }
 launch(){
  if(this.longboard)return
  this.state='air';this.aerial=true;this.fly=0
  this.vy=3.7+.34*this.surge;this.airY=this.water(this.x,this.z)+.25;this.lift=.25
  this.vx=sin(this.h)*this.surge*.8;this.vz=-waveSpeed-1.25
  this.spin=0;this.flip=0;this.grab=0;this.grabTime=0;this.airTop=0;this.zFresh=false
  this.airSide=Math.sign(this.vx)||1;this.grabSide=1;this.spinSpeed=0
  this.launchHeading=this.h;this.charge=0
  this.splash=1.45;this.kick=0
 }
 land(){
  this.aerial=false
  const travel=Math.atan2(this.vx,-this.vz),flips=Math.round(this.flip/(2*pi))
  const twist=abs(this.flip-flips*2*pi),ahead=abs(angle(this.h-travel)),back=abs(angle(this.h+pi-travel))
  const halves=Math.round(abs(this.spin)/pi),grab=this.grabTime>.22
  this.flip=0;this.grab=0
  const error=Math.min(ahead,back)
  const clean=twist<.3&&error<.53
  // On large faces a straight board can absorb a longer drop down the slope.
  const limit=clean&&this.wave?Math.sqrt(12**2+2*9.81*Math.max(0,this.wave.size-5)):12
  if(twist>.8||Math.min(ahead,back*1.35)>1.3||this.vy< -limit||!this.wave){
   this.waterEntry(true);this.notice('Réception ratée · Combo perdu',2.2);return
  }
  // Absorb the remaining yaw over the next few frames, including a reverse.
  const previous=this.h
  if(back<ahead)this.h+=pi
  this.h+=.72*angle(travel-this.h)
  this.revert=angle(previous-this.h)
  this.impact=clamp(-this.vy/8,.45,1)
  this.carve=0
  this.state='surf';this.surge=Math.max(3.6,this.surge*(clean?.97:.82));this.lift=0;this.fly=0;this.lock=.25;this.splash=1.7;this.side=0
  const f=abs(flips),flipName=f?(f>1?'Double ':'')+(flips<0?'Backflip':'Frontflip'):''
  let name=flipName?(halves?(flips<0?'Rodeo ':'Front ')+halves*180:flipName):halves===1?'Air reverse':halves?'Air '+halves*180:'Air'
  if(grab)name+=' '+(this.grabSide<0?'Stalefish':abs(this.spin)>.6?'Indy':'Method')
  this.trickDone(name,(clean?1.25:1)*(450+320*halves+1250*f+(grab?250+620*Math.min(this.grabTime,1.6):0)+110*this.airTop),name,clean?'Réception parfaite':'Réception')
  this.trick.grab=grab;this.trick.air=true
  this.trick.rotated=f>0||halves>0&&abs(this.spin)>pi*.78
 }
 get canExtend(){return this.dive>0&&!this.deep&&this.t-this.diveStart<=1.05}
 get tapPending(){return this.canExtend&&this.t-this.tapAt<=doubleTap}
 get divePitch(){
  const arch=t=>sin(pi*clamp(2*t/diveTime,0,1))
  return this.dive?.39*(arch(this.dive)-arch(this.t-this.diveStart)):0
 }
 divePress(){
  if(!this.canDive){if(this.longboard)this.notice('Longboard · Passe par un chenal, impossible de faire un canard');return}
  if(!this.dive){
   this.diveStart=this.t;this.tapAt=-10;this.deep=false
   this.dive=diveTime;this.lock=diveTime+.62;this.splash=.65
  }else if(this.tapPending){
   this.deep=true;this.deepAt=this.t
   this.dive+=extraDive;this.lock+=extraDive;this.splash=.42
  }else if(this.canExtend)this.tapAt=this.t
 }
 // Resolve the crossing once per crest. Use the same result for the impact,
 // the on-screen feedback and the coach's duck-dive lesson.
 crossBreaker(best){
  if(!best||best.w===this.lastHit||best.broken<=.27||best.d>.22||best.d< -1.2)return
  this.lastHit=best.w
  const big=best.w.size>4
  if(this.dive&&this.depth>.48&&(!big||this.deep&&this.depth>.66)){
   this.ducked=best.w
   if(big)this.notice('Canard profond · Barre franchie',1.8)
   return
  }
  const force=best.broken*(best.w.soft&&!big?.28:1)
  this.wash=(big?1.35:.65)*force
  this.dive=0;this.deep=false;this.splash=1.2
  this.vz=Math.min(0,this.vz)-(big?5.3:2.7)*force
  this.vx*=.36
  if(this.missed===best.w&&cos(this.h)>.15)return
  if(this.longboard)this.notice('Longboard · Contourne la mousse par un chenal',2.2)
  else if(cos(this.h)<.1||big)this.notice(big?'Canard profond manqué · Espace puis deux appuis rapides':'La mousse te repousse · Plonge un peu plus tôt',2.2)
 }
 act(code){
  if(this.state==='under'){
   if(code==='Space'){
    this.rise=Math.min(1,this.rise+.14);this.splash=Math.max(this.splash,.34)
    if(this.rise>=1){this.state='swim';this.lock=.5;this.splash=1.1;this.notice('De l’air ! · F pour remonter sur ta planche',2.4)}
   }
   return
  }
  if(code==='Space'&&this.dive){this.divePress();return}
  if(this.locked&&!(code==='KeyF'&&this.state==='swim'&&this.wash))return
  if(this.canCelebrate&&/^(Digit|Numpad)[123]$/.test(code)){
   const move=exitMoves[Number(code.at(-1))-1]
   if(this.allowsExit(move))this.celebrate(move)
   else this.notice('Longboard · Choisis une sortie avec 1 ou 2')
   return
  }
  if(code==='ControlLeft'||code==='ControlRight'){
   if(this.canPump)this.startPump()
   return
  }
  if(code==='KeyF'&&(this.lock<=0||this.standing)){
   if(this.swimming){this.paddle();this.remounted=this.t;this.notice('Sur la planche',1)}
   else this.waterEntry(false)
   return
  }
  if(code==='KeyR'){
   if(this.state==='glide'||this.standing||this.state==='recover')this.paddle()
   if(!this.pivot)this.pivot=pi
   return
  }
  if(code==='KeyE'){
   if(this.atLip){
    this.kickName=this.surfMove;this.fin=!!this.input.slide&&!this.inTube
    this.charge=0;this.kick=.48;this.kickFrom=angle(this.h);this.kickTo=Math.sign(sin(this.h)||1)*.64
    this.splash=1.08;this.lock=.72;this.carve=0;this.kickSpeed=this.surge
   }else if(this.state==='surf'&&!this.busy)this.notice('Tourne vers la crête et attends le signal E',1.25)
   return
  }
  if(code==='Space'&&(this.atLip||this.onLip)){
   if(this.longboard){this.notice('Longboard · Les aériens sont indisponibles');return}
   if(this.canLaunch){
    if(this.onLip){
     this.action=null
     this.trickDone('Floater',390+this.surge*38)
    }
    this.launch()
   }else this.notice('Pompe pour prendre assez de vitesse pour sauter',1.3)
   return
  }
  if(code!=='Space'||this.lock>0||this.action||this.celebration||this.state==='recover')return
  if(this.state==='glide'){
   // Too late: the board is already dropping with the lip and the nose buries.
   if(this.t-this.start>this.popWindow){this.state='pearl';this.pearlT=0;this.splash=1.1;this.notice('Trop tard · Le nez pique !',1.6);return}
   this.state='surf';this.side=0;this.surge=Math.max(4.4,Math.hypot(this.vx,this.vz))
   this.lock=.24;this.splash=.52;this.start=this.t
   this.notice('Regarde le long de la vague',1.25)
  }else if(this.state==='surf'){
   if(this.trickZone==='face'){
    this.startAction(!!this.input.slide,(section(this.wave,this.x).z-this.z)/this.wave.width)
   }else this.notice(this.longboard?'Longe la face pour faire un floater':'Remonte vers la lèvre pour sauter',1.4)
  }else if(this.state==='paddle'&&cos(this.h)>.35&&!this.dive){
   // Too early: standing on a board the wave is not carrying yet.
   const w=this.local().coming
   if(this.canRecover(w)){
    this.state='recover';this.wave=w.w;this.start=this.t;this.surge=-this.vz
    this.until=0;this.splash=.26
    return
   }
   if(w&&w.d>-.6&&w.d<11&&w.h>.9&&!(this.t-this.remounted<1.1&&!this.input.drive)){this.state='sink';this.sinkT=0;this.splash=.7;this.notice(this.takeoffAdvice(w)||'Trop tôt · La vague ne te porte pas encore',1.8);return}
   this.divePress()
  }else this.divePress()
 }
 step(dt,input){
  this.tubeExit=null;this.ducked=null;this.finishedExit=null;this.input=input
  this.t+=dt;this.lock=Math.max(0,this.lock-dt);this.splash*=exp(-4.3*dt)
  this.wash=Math.max(0,this.wash-dt)
  if(this.celebration){
   const move=this.celebration
   move.elapsed+=dt
   if(move.elapsed>=move.duration){
    this.finishedExit={kind:move.kind,wave:this.scoredTube}
    this.celebration=null
    if(move.coasting)this.paddle('Fin de vague · R pour repartir au large')
   }
  }
  if(this.combo){
   if(this.busy||this.inTube||this.pendingExit)this.combo.until+=dt
   if(this.t>=this.combo.until)this.bank()
  }
  this.updatePumpPose(dt)
  this.boost*=exp(-2.45*dt);this.impact*=exp(-5.3*dt);this.revert*=exp(-10*dt)
  if(this.sprinting){
   this.stamina=Math.max(0,this.stamina-dt/3.6)
   if(!this.stamina){this.tired=true;this.notice('À bout de souffle · Rame normalement',1.6)}
  }else this.stamina=Math.min(1,this.stamina+dt*(input.drive?.1:.22))
  if(this.tired&&this.stamina>.4)this.tired=false
  this.sprinting=false
  const sprint=!!(input.sprint??input.slide)&&!this.tired&&this.stamina>0
  this.advanceWaves(dt)
  const {best,coming,foam}=this.local();this.foam=foam
  if(this.state!=='paddle')this.trackRun(null,dt,false)
  if(this.dive&&this.dive<=dt){this.splash=.65;this.deep=false}
  this.dive=Math.max(0,this.dive-dt)
  const sub=this.dive?sin(pi/diveTime*Math.min(this.dive,this.t-this.diveStart,diveTime*.5)):0
  this.depth=this.state==='under'?.95-.62*this.rise:this.state==='fall'?sin(pi*this.lock/1.62)*.72:
   this.wash?this.depth*exp(-6*dt):sub
  if(this.state!=='surf')this.skid=0
  const steer=input.steer,drive=input.drive,brake=input.brake
  this.turn=follow(this.turn,steer,9,dt)
  if(this.state==='glide'){this.stroke+=dt*5.31;this.strokeWeight=follow(this.strokeWeight,.35,1.8,dt)}
  if(this.state==='fall'&&!this.lock)this.state='swim'
  if(this.state==='air'){
   this.fly+=dt
   this.vy-=9.81*dt;this.airY+=this.vy*dt
   if(this.aerial){
    // Q/D spin, S backflip, a fresh Z frontflip, Shift grabs the rail.
    this.spinSpeed=follow(this.spinSpeed,steer*7.2*Math.sqrt(this.board.turn),steer?10:17,dt)
    const dh=this.spinSpeed*dt
    // The lip redirects the board toward the face. The rider controls
    // extra rotation relative to that arc, even on a straight air.
    this.spin+=dh
    const travel=Math.atan2(this.vx,-this.vz)
    this.h=this.launchHeading+angle(travel-this.launchHeading)*smooth(.06,.89,this.fly)+this.spin
    if(!drive)this.zFresh=true
    if(brake)this.flip-=6.1*dt
    else if(drive&&this.zFresh)this.flip+=6.1*dt
    else if(this.flip)this.flip+=clamp(Math.round(this.flip/(2*pi))*2*pi-this.flip,-.55,.55)*dt*3
    if(input.slide&&this.grab<.01)this.grabSide=this.spin<-.25||steer<0?-1:1
    this.grab=follow(this.grab,input.slide?1:0,13,dt)
    if(input.slide&&this.lift>.37)this.grabTime+=dt
    this.airTop=Math.max(this.airTop,this.airY-this.water(this.x,this.z))
   }else this.h+=this.turn*1.92*dt
   this.lift=this.airY-this.water(this.x,this.z)
   if(this.lift<.04&&this.fly>.17&&this.aerial)this.land()
   else if(this.lift<.04&&this.fly>.17){
    if(this.vy<-8.9||abs(angle(Math.atan2(this.vx,-this.vz)-this.h))>1.55)this.waterEntry(true)
    else {this.paddle('Derrière la vague · Retourne-toi pour la suivante');this.splash=1.24}
   }
  }else if(this.state==='surf'){
   const s=section(this.wave,this.x),d=(s.z-this.z)/this.wave.width
   this.pump(dt,input,d)
   if(this.action)this.rideAction(dt,d,s)
   else if(this.celebration&&this.z> -40&&(this.celebration.coasting||s.h<.65||d>9.6||d<-.19)){
    // Let the board coast on its momentum through the landing, even when
    // the shoulder flattens out into a channel partway through the gesture.
    this.celebration.coasting=true
    const flow=currentAt(this.spot,this.x,this.z)
    this.vx=follow(this.vx,flow.vx,.86,dt);this.vz=follow(this.vz,flow.vz,.86,dt)
   }
   else{
   const pressure=smooth(.3,3,d)*(1-smooth(4.3,9,d))*s.h/3
   // Holding Shift to grab must not kick the tail loose on the way out.
   if(!input.slide)this.grabHeld=false
   else if(this.inTube||this.wave.tube&&this.cover>.22)this.grabHeld=true
   this.slip=follow(this.slip,input.slide&&!this.grabHeld?1:0,6,dt)
   const loose=this.tubeRisk*(1-this.tubeGrab)
   this.skid=follow(this.skid,this.slip*(this.turn*.53+.31*Math.sign(sin(this.h)))+.22*loose*(this.tubeSide||0),7,dt)
   if(this.kick>0){
    this.kick=Math.max(0,this.kick-dt)
    const phase=1-this.kick/.48
    this.h=mix(this.kickFrom,this.kickTo,smooth(0,.48,.48-this.kick))
    this.skid=-Math.sign(this.kickTo)*sin(pi*phase)*(this.fin?1.1:.34)
    if(!this.kick){
     this.impact=.63;this.splash=.8
     this.trickDone(this.kickName,300+this.kickSpeed*45+(this.fin?320:0),'lip')
    }
   }else this.h+=this.turn*(1.72+this.slip*.94+brake*.53)*dt*this.board.turn
   const down=cos(this.h),side=sin(this.h)
   // Only count reversals after travelling on the rail in both directions.
   const dir=Math.sign(side)
   if(abs(side)>.55&&!this.kick){
    if(dir===this.side)this.carve=Math.min(5,this.carve+abs(this.vx)*dt)
    else{
     if(this.carve>1.8&&this.surge>3.5&&this.t-this.lastCut>1.4&&this.t-this.start>1.2){
      this.lastCut=this.t
      const round=abs(this.skid)>.2
      this.trickDone(round?'Roundhouse cutback':'Cutback',(round?520:320)+this.surge*22,'cut')
      this.splash=.86
     }
     this.carve=0;this.side=dir
    }
   }
   const fade=this.wave.soup?smooth(3.2,7.5,this.t-this.start):0
   const equilibrium=(3.85+pressure*3.48+drive*1.05+this.boost*3.2-.75*smooth(.04,.44,this.charge)+down*1.25-brake*3.45-this.slip*1.6)*(this.wave.soup?.8*(1-.45*fade):1)
   this.surge=follow(this.surge,clamp(equilibrium*this.board.speed,.85,12.7),1.87,dt)
   const grip=(8.7-this.slip*6.8)*this.board.grip
   const carry=clamp(waveSpeed-.43*(d-3.3),1.1,5.45)*(1-.8*fade)
   // On the softer shoulder, part of the available speed is already
   // carried shoreward. Keep full drive in the pocket and under the lip.
   const shoulder=smooth(12,48,abs(this.x-this.wave.center))*(1-this.cover)
   const along=Math.sqrt(Math.max(.36*this.surge*this.surge,this.surge*this.surge-carry*carry))
   const vx=side*mix(this.surge,.77*along,shoulder)
   let vz=-carry-down*this.surge*.74
   // Follow the bend of the crest when trimming parallel to the beach.
   if(!this.wave.soup&&!this.kick&&d>1.3&&d<8.5){
    const trim=smooth(.73,.97,abs(side))*smooth(.15,.83,this.t-this.start)
    const slope=.0048*(this.x-this.wave.center)+.0672*cos(.14*(this.x-this.wave.center)+this.wave.phase)
    if(this.wave.tube){
     // A loose tail drops down the face. Gripping the rail steadies the
     // board without accelerating it. A missed barrel releases onto the face.
     const line=this.lostTube===this.wave?5.85:3.49+.72*loose
     const drift=down*this.surge*.67*(1-.5*this.tubeGrab)
     vz=mix(vz,-waveSpeed+slope*vx+1.6*(d-line)-drift,trim)
    }
    else vz+=slope*vx*trim
   }
   this.vx=follow(this.vx,vx,grip,dt)
   this.vz=follow(this.vz,this.kick>0?-6.65:vz,this.kick>0?18:grip,dt)
   if(this.inTube&&!this.kick)this.balanceTube(dt,s)
   if(this.wave.soup&&(fade>.92||fade>.2&&d<.45))this.paddle('La mousse ne te pousse plus · R pour repartir')
   else if(d<-.19&&!this.kick){
    if(this.longboard)this.paddle('Longboard · Tu as dépassé la crête')
    else{
     this.state='air';this.fly=0;this.vy=1.35+this.surge*.26
     this.airY=this.water(this.x,this.z)+.09;this.lift=.09
     this.vz=Math.max(.68,this.vz+1.1);this.splash=.76
    }
   }else if(s.h<.65||d>9.6||this.z< -40)this.paddle('Fin de vague · R pour repartir au large')
   else if((!this.inTube&&this.surge<1.53/this.board.grip)||this.slip>.96&&abs(this.turn)>.92&&this.surge<3.6)this.waterEntry(true)
   }
  }else if(this.state==='glide'){
   const s=section(this.wave,this.x),d=(s.z-this.z)/this.wave.width
   this.h+=this.turn*dt*1.42
   this.sprinting=sprint&&drive>0
   const hold=this.wave.soft?drive?this.sprinting?1.04:.97:.8:1
   this.vx=follow(this.vx,sin(this.h)*3.1,5,dt)
   this.vz=follow(this.vz,(-waveSpeed-.13+(d-3.1)*.57)*hold,6,dt)
   if(this.t-this.start>3.65||cos(this.h)<-.18||d<-.25||s.h<.7||brake)this.paddle(this.wave.soft&&d<-.25?'Vague molle · Elle t’a laissé · Rame plus fort':'La vague est passée')
  }else if(this.state==='recover'){
   // Only the original crest can pick up this underpowered take-off.
   const part=section(this.wave,this.x),d=(part.z-this.z)/this.wave.width
   const age=this.t-this.start
   this.vz=follow(this.vz,-this.surge*.81,2,dt)
   if(age>1.12||d<.1||part.h<.72/this.board.grip||brake){
    this.clearRide();this.state='sink';this.wave=null;this.surge=0;this.sinkT=.78
    this.notice('Vague manquée · Pompe plus tôt',1.8)
   }else{
    const push=this.pump(dt,input,d)
    if(push>.08&&this.surge>=this.need(this.wave)){
     this.state='surf';this.surge=Math.max(4.4,this.surge)
     this.vz=-4.28;this.side=0;this.lock=.18
     this.notice('Vague rattrapée !',1.25)
    }
   }
  }else if(this.state==='sink'){
   // Popped up too early: the board stops and sinks under the rider.
   this.sinkT+=dt
   this.vx=follow(this.vx,0,2.6,dt);this.vz=follow(this.vz,0,2.6,dt)
   if(this.sinkT>1.25){this.state='paddle';this.lock=.3;this.notice('Vague manquée · Lève-toi quand elle te porte',2.2)}
  }else if(this.state==='pearl'){
   this.pearlT+=dt
   this.vz=follow(this.vz,-4.6,4,dt);this.vx=follow(this.vx,0,3,dt)
   if(this.pearlT>.62)this.goUnder()
  }else if(this.state==='under'){
   const hold=[4.4,4,3.8,3.6,3.2,3.4,4.6,3.5,3.6][this.spot]
   this.breath=Math.max(0,this.breath-dt/hold)
   this.rise=Math.max(0,this.rise-dt*.1)
   this.vz=follow(this.vz,-1.9,1.5,dt);this.vx=follow(this.vx,0,1.5,dt)
   if(this.breath<=0){this.drowned=true;this.state='swim';this.lock=1}
  }else{
   if(this.pivot){
    const a=Math.min(dt*3.54,this.pivot)
    this.h+=a;this.pivot-=a
   }else this.h+=this.turn*(this.swimming?2.16:1.88)*dt
   if(this.state!=='fall')this.crossBreaker(best)
   const power=drive&&!this.pivot&&this.state!=='fall'&&!this.wash?1:0
   this.sprinting=sprint&&power>0
   const pace=this.swimming?(this.sprinting?2.9:1.52):(this.sprinting?4.7:paddleSpeed)*this.board.paddle
   this.strokeWeight=follow(this.strokeWeight,power*(this.sprinting?1.25:1),5,dt)
   this.stroke+=dt*(1.25+this.strokeWeight*4.12*(this.sprinting?1.3:1))
   // Match the approaching face when sprinting for a take-off, so a fast
   // board doesn't outrun the wave for the entire stamina bar.
   const chasing=this.state==='paddle'&&coming&&coming.d>0&&coming.d<15&&coming.channel<.6&&cos(this.h)>.53
   const stroke=pace*power*(1+.11*sin(this.stroke*2))
   const rowing=this.state==='paddle'&&power&&!this.dive&&cos(this.h)>.3
   // The wide tail picks up speed when the rolling foam reaches it.
   const push=rowing&&this.board.type==='fish'&&coming?.w.soup&&coming.d>0?
    2.65*coming.broken*(1-smooth(1.6,5.6,coming.d)):0
   const propulsion=(chasing?Math.min(stroke,waveSpeed-.47):stroke)+push+(this.dive?sub*(this.deep?2.65:.9):0)
   const current=currentAt(this.spot,this.x,this.z)
   const k=this.wash?2.8:brake||this.pivot?4.3:power?2:1.19
   this.vx=follow(this.vx,sin(this.h)*propulsion+current.vx,k,dt)
   this.vz=follow(this.vz,-cos(this.h)*propulsion+current.vz-3.8*smooth(0,.52,this.wash),k,dt)
   this.trackRun(coming,dt,rowing)
   const line=rowing&&this.takeoff(coming,current)
   if(line?.ready&&!this.lock){
    this.wave=coming.w;this.state='glide';this.start=this.t;this.splash=.36;this.until=0
   }else if(line&&coming.d>0&&coming.d<=line.min&&this.missed!==coming.w){
    this.missed=coming.w
    if(!line.centered||!line.aligned)this.notice('Départ manqué · Place-toi au pic, face à la plage')
    else if(!line.early)this.notice('Longboard · Rame avant que la vague arrive')
    else if(line.speed<=line.need)this.notice(this.board.type==='fish'&&!coming.w.soup?'Fish · Pas assez de vitesse, sprinte au départ':coming.w.soft?'Vague molle · Rame plus fort avec Maj':'Départ manqué · Rame plus tôt')
   }
  }
  if(this.swimming){
   this.driftX=follow(this.driftX,-cos(this.h)*1.12-.29*this.vx,1.8,dt)
   this.driftZ=follow(this.driftZ,-sin(this.h)*1.12-.29*this.vz,1.8,dt)
   this.deckAngle+=angle(this.h+.28*sin(this.t)-this.deckAngle)*dt*1.9
  }
  const rail=this.state==='surf'&&!this.action?this.kick?-Math.sign(this.kickTo)*sin(pi*this.kick/.48):this.turn:0
  this.rail=follow(this.rail,rail*clamp(this.surge/6,.5,1.25),11,dt)
  this.barrel(dt,input)
  this.speed=Math.hypot(this.vx,this.vz)
  const ox=this.x,oz=this.z
  this.x=clamp(this.x+this.vx*dt,-125,125);this.z=clamp(this.z+this.vz*dt,-46,offshoreLimit)
  // Headland rock: bounce off it, and a standing rider goes down.
  if(this.solid?.(this.x,this.z)){
   this.x=ox;this.z=oz;this.vx*=-.25;this.vz*=-.25
   if(this.upright||this.state==='air'){this.waterEntry(true);this.notice(this.spot===6?'Les pilotis ! · Chute':'Les rochers ! · Chute',2.2)}
  }
  if(abs(this.x)>=124.8||this.z>=offshoreLimit-.1||this.z<=-45.95){
   if(this.standing)this.paddle()
   this.notice(this.z< -45?'Bord de plage · R pour repartir':'Limite du spot · R pour faire demi-tour',1.2)
  }
 }
 // Only speed along the wall helps outrun the lip. Motion carried
 // shoreward by the wave does not count towards this speed.
 get tubeSpeed(){return abs(this.vx)}
 get railLimit(){return Math.max(0,this.tubeLimit-3.25*Math.max(this.tubeGrab,this.input.slide?.65:0))}
 get tubeWarning(){return this.inTube&&this.tubeRisk>.08&&!this.grabHeld}
 balanceTube(dt,part){
  // Integrate the metres lost to the lip. Allow brief stalls and give the
  // player time to pump, release the brake or set the rail with Shift.
  this.tubeLimit=Math.min(11.25,2.95+1.025*part.h)*(1+.42*(1-this.board.grip))
  const deficit=this.railLimit-this.tubeSpeed
  const loss=deficit>0?deficit*smooth(.06,.32,this.insideTime):deficit*1.35
  this.tubeRisk=clamp(this.tubeRisk+dt*loss/2.1,0,1)
  if(this.tubeRisk>.46)this.splash=Math.max(this.splash,.46*this.tubeRisk)
 }
 missTube(fall){
  this.queuedMove=this.pendingExit=null;this.exitUntil=0
  if(fall){
   this.waterEntry(true)
   this.notice('La lèvre te rattrape · Attrape le rail ou pompe plus tôt',2.5)
  }else{
   this.lostTube=this.wave;this.splash=.78
   this.notice('Tu glisses hors du tube · Pompe pour repartir sur la face',2.3)
  }
 }
 barrel(dt,input){
  const w=this.wave,ride=this.state==='surf'&&!this.action&&w?.tube
  const p=ride?section(w,this.x):null
  const d=ride?(p.z-this.z)/w.width:0
  const curl=ride?curlAt(w,this.x,p):0
  const lateral=w?.left?-sin(this.h):abs(sin(this.h))
  const inside=curl>.68&&d>2.42&&d<4.64&&lateral>.78&&this.t-this.start>.68&&!this.kick&&!this.celebration
  // A slow slide through the curtain isn't a successful exit. Cancel
  // queued gestures and mission credit even if the opening is very close.
  const failing=this.tubeRisk>=1||!inside&&this.tubeRisk>.55&&this.tubeSpeed<this.tubeLimit&&!input.slide
  if(this.inTube&&ride&&!this.kick&&failing){
   const caught=curl>.86&&this.tubeLimit-this.tubeSpeed>1.45&&d<4.52
   this.missTube(caught)
   if(caught)return
  }
  const ridingTube=inside&&w!==this.lostTube
  const grabbing=ridingTube&&input.slide
  const touching=ridingTube&&input.touch&&!grabbing
  if(ridingTube){
   if(!this.inTube){
    this.insideTime=0;this.touchTime=0;this.held=0
    this.railTime=this.railHeld=0;this.railThenTouch=this.pumpedInside=false
    this.tubeSide=Math.sign(sin(this.h));this.queuedMove=null;this.exitUntil=0
   }
   this.insideTime+=dt
   this.held=touching&&this.hand>.68?this.held+dt:0
   this.touchTime=Math.max(this.touchTime,this.held)
   this.railHeld=grabbing?this.railHeld+dt:0
   this.railTime=Math.max(this.railTime,this.railHeld)
   if(this.railTime>=.6&&this.held>=.4)this.railThenTouch=true
   if(this.lastPump===this.t)this.pumpedInside=true
  }else if(this.inTube&&ride&&w!==this.lostTube&&this.insideTime>=1&&d>2.36&&(curl<=.68||d>=4.64)&&!this.kick){
   this.pendingExit={wave:w,at:this.t,touch:this.touchTime>=.4,rail:this.railTime>=.6,
    sequence:this.railThenTouch,pump:this.pumpedInside,duration:this.insideTime,side:this.tubeSide}
  }
  if(this.pendingExit){
   const exit=this.pendingExit
   if(!ride||w!==exit.wave||ridingTube||this.kick)this.pendingExit=null
   else if(this.t-exit.at>.43){
    if(w!==this.scoredTube){
     this.scoredTube=w;this.tubeExit=exit
     this.notice(exit.touch?'Tube réussi · Paroi touchée':'Tube réussi · Sortie debout',2.4)
     this.trickDone(exit.touch?'Tube · Main sur la paroi':'Tube',Math.round(600+450*this.insideTime+(exit.touch?400:0)),'tube')
     this.exitUntil=this.t+3.4
     if(this.queuedMove)this.celebrate(this.queuedMove)
    }
    this.pendingExit=null
   }
  }
  if(!ridingTube&&!this.pendingExit)this.queuedMove=null
  if(!ride||this.kick){this.exitUntil=0;this.celebration=null}
  this.inTube=ridingTube
  if(!ridingTube)this.tubeRisk=this.tubeLimit=0
  this.cover=follow(this.cover,ride&&w!==this.lostTube?smooth(.14,.74,curl)*smooth(1.69,2.88,d)*(1-smooth(4.5,5.6,d))*smooth(.51,.89,lateral):0,8,dt)
  this.hand=follow(this.hand,touching?1:0,13,dt)
  this.tubeGrab=follow(this.tubeGrab,grabbing?1:0,12,dt)
  if(grabbing)this.grabHeld=true
 }
 hint(touch=false){
  if(this.state==='under')return 'ESPACE · ESPACE · ESPACE · Remonte avant de manquer d’air'
  if(this.dive){
   if(this.deep)return 'Canard profond · Garde le cap'
   if(touch&&this.canExtend)return this.tapPending?'Appuie sur Encore !':'Touche deux fois le bouton Profond'
   if(this.canExtend)return this.tapPending?'Espace encore une fois !':'Canard profond · Appuie encore deux fois sur Espace'
   return ''
  }
  if(this.celebration)return ''
  if(this.tubeWarning)return touch?'Tu ralentis · Maintiens Grab ou touche Pomper':'Tu perds de la vitesse · Maj pour tenir le rail ou Ctrl pour pomper'
  if(this.inTube&&this.grabHeld&&this.tubeSpeed<this.tubeLimit)return touch?'Rail engagé · Touche Pomper pour accélérer':'Rail engagé · Garde Maj et relance avec Ctrl'
  if(this.queuedMove)return 'À la sortie · '+this.queuedMove.name
  if(this.canCelebrate&&!this.inTube)return 'Tube réussi · Choisis ta figure de sortie'
  if(this.aerial)return 'Q / D Rotation   S Backflip   Z Frontflip   Maj Grab'
  if(this.onLip)return this.longboard?'Floater · Garde ta ligne pour redescendre':'Espace · Aérien en sortie de floater'
  if(this.atLip)return 'E  ·  '+this.surfMove+(this.canLaunch?'     Espace  ·  Aérien':'     Ctrl · Pomper')
  if(this.action||this.kick)return ''
  if(this.state==='recover')return this.autoPump?'Relance en cours':this.charge?'Relâche X pour rattraper la vague':'Ctrl · Pompe vite pour rattraper la vague !'
  if(this.autoPump)return 'Pompage · Flexion'
  if(this.charge)return this.pumpPower>.92?'Relâche X maintenant · Relance maximale':'X · Relâche pour accélérer'
  if(this.inTube&&touch)return this.grabHeld?'Rail engagé · Relâche Grab pour lâcher la planche':'Maintiens Grab pour tenir le rail ou Paroi pour effleurer l’eau'
  if(this.inTube)return this.grabHeld?'Grab · Relâche Maj pour lâcher la planche':this.touchTime>=.4?'Paroi touchée · Ressors debout':this.hand>.18?'Garde la main sur la paroi':'Maj · Grab     T · Toucher la paroi     Ctrl · Pomper'
  const towards=longSide(this.spot)<0?(touch?'←':'Q')+' · Longue gauche':(touch?'→':'D')+' · Longue droite'
  if(this.state==='surf'&&this.wave?.tube&&this.scoredTube!==this.wave&&this.lostTube!==this.wave&&this.t-this.start<3.6)return towards+' · Relâche sous la lèvre'
  const {coming:w}=this.local()
  if(this.state==='glide'&&!this.popRemaining)return 'Trop tard pour te lever · Laisse passer la vague'
  if(this.state==='glide'&&this.popWindow<1.4)return (touch?'Debout':'Espace')+' · Lève-toi vite     '+towards
  if(this.state==='glide'&&this.wave?.tube)return (touch?'Debout':'Espace')+' · Tube     '+towards
  if(this.state==='glide'&&this.wave?.soup)return touch?'Vague de mousse · Debout':'Vague de mousse  ·  Espace pour te lever'
  if(this.state==='surf'&&this.wave?.soup&&this.t-this.start<2.6)return 'Vague de mousse · Plus lente, elle s’essouffle vite'
  if(this.state==='glide')return (touch?'Debout':'Espace pour te lever')+'     '+towards
  if(this.until>this.t)return this.event
  if(this.state==='surf'){
   if(this.t-this.start<4&&abs(cos(this.h))>.47)return 'Q / D  ·  Prends de l’angle pour longer la face'
   if(this.surfMove)return 'Espace · '+this.surfMove+'     Ctrl · Pomper'
   if(cos(this.h)<-.42)return 'Remonte vers la crête · Attends le signal'
   if(this.rebound)return 'Ctrl · Pomper à nouveau'
   return 'Ctrl · Pomper     X · Relance manuelle'
  }
  if(this.locked)return ''
  const flow=currentAt(this.spot,this.x,this.z),beyond=Math.round(this.z-lineup)
  if(flow.channel>.55&&flow.vz>.5){
   if(beyond>12)return beyond+' m derrière le pic · Rame en travers pour sortir du courant'
   if(this.z>=lineup-6||flow.vz>paddleSpeed&&cos(this.h)>.15)return 'Courant vers le large · Rame en travers pour sortir du chenal'
   if(this.z<flow.path.bend&&this.z<lineup-12&&abs(flow.vx)>.75)return 'Suis la courbe du courant pour éviter les vagues'
   return flow.vz>paddleSpeed?'Courant fort · Quitte le chenal au niveau du pic':'Chenal · Le courant te porte au large'
  }
  if(beyond>50)return beyond+' m derrière le pic · Reviens vers la plage en dehors des chenaux'
  if(this.longboard&&!this.swimming&&w&&w.d>longLead+.9*waveSpeed&&w.d<21&&cos(this.h)<.1)return touch?'Longboard · Fais demi-tour et rame tôt':'Longboard · Retourne-toi tôt avec R puis rame avec Z'
  if(this.longboard&&w&&w.d>0&&w.d<16&&cos(this.h)<-.2&&w.broken>.27)return 'Longboard · Pas de canard, passe par un chenal'
  if(w&&w.w.size>4&&w.d>0&&w.d<11&&w.broken>.27&&cos(this.h)<-.2)return touch?'Plus de 4 m · Plonger puis deux appuis rapides':'Plus de 4 m · Espace puis deux appuis rapides sur Espace'
  if(this.swimming)return 'F  ·  Reprendre la planche'
  const advice=this.takeoffAdvice(w,touch)
  if(advice)return advice
  if(this.canRecover(w))return touch?'Rame encore ou tente Debout puis Pomper':'Rame encore ou tente Espace puis Ctrl'
  if(w?.w.tube&&w.d>=12&&w.d<29)return 'Vague à tube en approche · Attends au pic'
  if(w?.w.soft&&w.d>0&&w.d<13&&cos(this.h)>.1&&this.state==='paddle')return 'Vague molle  ·  Maj + Z pour sprinter et la prendre'
  if(w?.w.soup&&w.d>=8&&w.d<26&&cos(this.h)<.1)return 'Vague de mousse en approche · Elle casse tôt'
  if(w?.w.tube&&w.d>0&&w.d<12)return cos(this.h)<.1?'Vague à tube  ·  R pour te retourner':'Vague à tube  ·  Z pour ramer vers la plage'
  if(this.canDive&&w&&w.d>0&&w.d<8&&w.broken>.28&&cos(this.h)<-.2)return touch?'Plonger · Passer sous la mousse':'Espace  ·  Passer sous la mousse'
  if(w&&w.d<14&&w.d>1&&cos(this.h)>.48&&w.z<37+outside&&w.h>.72/this.board.grip)return 'Z  ·  Rame vers la plage'
  if(w&&w.d<15&&w.d>9&&cos(this.h)<.1&&w.z<37+outside&&w.h>.72/this.board.grip)return 'Z  ·  Passer la barre     R  ·  Prendre cette vague'
  if(abs(this.x)>50)return 'G · Repère le pic et les chenaux sur la carte'
  if(this.z>35+outside)return 'Rejoins la zone de déferlement vers la plage'
  if(this.t<8&&cos(this.h)<0)return 'Z  ·  Rame au large     Q / D  ·  Tourne'
  return ''
 }
}
