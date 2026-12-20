import {sample,stride} from './motion.js'
import * as T from 'three'
import {athleteHead} from './actors.js'
import data from './bodies.json'
const {sin,cos,PI}=Math
const vec=(...a)=>new T.Vector3(...a),angle=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
const decode=(s,C=Int16Array)=>new C(Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer)
const library=[]
function physique(alt){
 const source=data.models[+alt],g=new T.BufferGeometry(),rest=source.rest.map(a=>vec(...a))
 const coords=Float32Array.from(decode(source.position),v=>v/15000)
 const joints=decode(source.joints,Uint8Array),weights=decode(source.weights,Uint16Array)
 g.setIndex(new T.BufferAttribute(decode(source.index,Uint16Array),1))
 g.setAttribute('position',new T.BufferAttribute(coords,3))
 g.setAttribute('skinIndex',new T.BufferAttribute(joints,4))
 g.setAttribute('skinWeight',new T.BufferAttribute(weights,4,true))
 // Project panel seams in the bind pose, so they follow the skinned mesh.
 const cut=[]
 for(let i=0;i<coords.length/3;i++){
  const x=coords[i*3],y=coords[i*3+1],z=coords[i*3+2],h=y/rest[21].y
  const side=Math.abs(x)
  let hand=0,arm=0
  for(let j=i*4;j<i*4+4;j++){
   const k=joints[j],w=weights[j]/65535
   if(k===17||k===20||k>=23)hand+=w
   if(k>=15&&k<=20||k>=23)arm+=w
  }
  // Tight neoprene bridges small surface details on the trunk.
  if(side<.18&&h>.487&&h<.689&&arm<.1){
   const f=Math.sin(PI*(h-.487)/.202)
   const pad=.113*Math.sqrt(Math.max(0,1-(side/.184)**2))
   coords[i*3+2]=T.MathUtils.lerp(z,T.MathUtils.clamp(z,-pad-.021,pad+.035),f)
   if(z<0)coords[i*3+2]=Math.min(coords[i*3+2],-pad*f*.99)
  }
  if(h>.965){
   const factor=1-.37*T.MathUtils.smoothstep(h,.965,1.)
   coords[i*3]*=factor;coords[i*3+2]=rest[21].z+(z-rest[21].z)*factor
  }
  cut.push(x,h,z,Math.max(hand,y<.127?1:0))
 }
 g.setAttribute('cut',new T.Float32BufferAttribute(cut,4))
 g.computeVertexNormals()
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256
 const c=canvas.getContext('2d');c.fillStyle='white';c.textAlign='center'
 c.font='900 italic 35px Arial';c.fillText('TATABEACH',128,62,220)
 c.font='900 italic 156px Arial';c.fillText(alt?'17':'07',128,202)
 const logo=new T.CanvasTexture(canvas);logo.anisotropy=4
 const mat=new T.MeshStandardMaterial({roughness:.52,side:T.DoubleSide})
 mat.customProgramCacheKey=()=>alt?'naia':'kai'
 mat.onBeforeCompile=shader=>{
  shader.uniforms.badge={value:logo}
  shader.vertexShader='attribute vec4 cut;varying vec4 panel;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n panel=cut;')
  shader.fragmentShader='varying vec4 panel; uniform sampler2D badge;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   float x=abs(panel.x),h=panel.y;
   vec3 tint=${alt?'vec3(.01,.545,.462)':'vec3(.95,.084,.013)'};
   vec3 neoprene=vec3(.006,.014,.028);
   float boundary=.834+.35*min(x,.176)-.17*max(x-.196,0.);
   float upper=smoothstep(boundary-.003,boundary,h);
   vec3 suit=mix(neoprene,tint,upper);
   float seam=abs(x-.123-.079*smoothstep(.72,.93,h));
   if(h>.65&&h<.947){
    suit=mix(suit,vec3(.025,.056,.077),smoothstep(.119,.125,x)*(1.-upper)*.8);
    suit*=.48+.52*smoothstep(.0,.004,seam);
   }
   if(h>.972)suit=neoprene;
   if(h>.30&&h<.324)suit=mix(neoprene,tint,.66);
   if(h>.285&&h<.29)suit=tint;
   if(h<.086)suit=vec3(.004,.006,.008);
   vec2 label=vec2(.5+panel.x*(panel.z>0.?4.33:-4.33),(h-.833)*7.94);
   if(x<.115&&h>.833&&h<.959){
    float mark=texture2D(badge,label).a;
    suit=mix(suit,vec3(.97,.94,.87),mark);
   }
   float weave=sin(h*1230.)*sin((x+panel.z)*834.);
   if(x<.003&&panel.z>0.&&h>.68&&h<.816)suit*=.41;
   if(h>.824&&h<.828&&x>.136)suit=vec3(.11,.132,.135);
   suit*=1.+weave*.097*(1.-smoothstep(.0005,.002,fwidth(h)));
   diffuseColor.rgb=smoothstep(.38,.47,panel.w)*vec3(.54,.278,.169)+(1.-smoothstep(.38,.47,panel.w))*suit;
  `)
 }
 return {g,mat,rest}
}
export function athlete(alt=false){
 const {g,mat,rest}=library[+alt]??=physique(alt)
 const root=new T.Group(),body=new T.Group(),head=athleteHead(alt),bones=rest.map(()=>new T.Bone())
 const mesh=new T.SkinnedMesh(g,mat)
 root.add(body,mesh,bones[0])
 mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false
 const parent=data.parents,offset=rest.map((v,i)=>i?v.clone().sub(rest[parent[i]]):v.clone())
 bones.forEach((b,i)=>{if(i)bones[parent[i]].add(b);b.position.copy(offset[i])})
 root.updateMatrixWorld(true)
 const skeleton=new T.Skeleton(bones)
 mesh.bind(skeleton)
 bones[22].add(head);head.position.set(0,.042,.042)
 head.scale.setScalar(alt?.966:1)
 const collar=new T.Mesh(new T.LatheGeometry([[.001,-.07],[.061,-.07],[.086,-.041],[.086,-.026],[.079,-.014],[.074,.005],[.069,.008],[.046,.008],[.001,.007]].map(([r,y])=>new T.Vector2(r,y)),40),new T.MeshStandardMaterial({color:0x101c27,roughness:.43}))
 collar.position.set(0,-.003,.009)
 bones[21].add(collar)
 const trim=new T.Mesh(new T.TorusGeometry(.074,.0028,6,40),new T.MeshStandardMaterial({color:alt?0x269da2:0xc65332}))
 trim.rotation.x=PI*.5;trim.position.y=.003;collar.add(trim)
 const q=rest.map(()=>new T.Quaternion()),p=rest.map(v=>v.clone())
 function fk(i,rotation){
  const par=parent[i],bone=bones[i]
  q[i].copy(rotation)
  bone.quaternion.copy(q[par]).invert().multiply(rotation)
  p[i].copy(bone.position).applyQuaternion(q[par]).add(p[par])
 }
 function solve(i,end,pole,tip,released=0,roll=0){
  const start=offset[i].clone().applyQuaternion(q[parent[i]]).add(p[parent[i]])
  const axis=end.clone().sub(start),a=offset[i+1].length(),b=offset[i+2].length()
  // Soft extension keeps elbows away from the straight-arm IK singularity.
  const length=axis.length(),reach=a+b
  const soft=i>=15?.061:(end.z>.66?.009:0)
  let d=soft&&length>reach-soft?reach-soft*Math.exp(-(length-reach+soft)/soft):
    T.MathUtils.clamp(length,Math.abs(a-b)+.0001,reach-.00005)
  if(released)d=mix(d,clamp(d,reach*.51,reach*.991),released)
  axis.normalize()
  const line=(a*a+d*d-b*b)/(2*d)
  const elbow=pole.addScaledVector(axis,-pole.dot(axis)).normalize().multiplyScalar(Math.sqrt(Math.max(0,a*a-line*line))).addScaledVector(axis,line)
  // Rotate each segment from the parent's current orientation, preserving axial twist.
  const align=(k,v)=>{
   const par=q[parent[k]],ref=offset[k+1].clone().applyQuaternion(par).normalize()
   fk(k,new T.Quaternion().setFromUnitVectors(ref,v.normalize()).multiply(par))
  }
  const forearm=axis.multiplyScalar(d).sub(elbow)
  align(i,elbow)
  align(i+1,forearm)
  // Share the turn toward the rail across both segments. Rotating around
  // their own axes keeps the elbow and wrist on the solved path.
  if(roll){
   fk(i,new T.Quaternion().setFromAxisAngle(elbow,roll*.5).multiply(q[i]))
   fk(i+1,new T.Quaternion().setFromAxisAngle(forearm,roll).multiply(q[i+1]))
  }
  if(tip.isQuaternion)fk(i+2,tip)
  else{
   const hand=i+2,dir=rest[hand===17?29:30].clone().sub(rest[hand]).normalize().applyQuaternion(q[i+1])
   // Once off the deck, the hand follows the solved forearm. Keep a little
   // independent wrist movement even when the target is out of reach.
   tip.normalize()
   if(released)tip.lerp(forearm.clone().addScaledVector(tip,.27).normalize(),released)
   fk(hand,new T.Quaternion().setFromUnitVectors(dir,tip.normalize()).multiply(q[i+1]))
  }
 }
 function trunk(pos,hips,shoulders,look){
  bones[1].position.copy(pos);fk(1,hips)
  for(const [i,t] of [[10,.22],[11,.53],[12,1]])fk(i,hips.clone().slerp(shoulders,t))
  fk(13,shoulders);fk(14,shoulders)
  fk(21,shoulders.clone().slerp(look,.65));fk(22,look)
 }
 function fingers(leftCurl,rightCurl=leftCurl){
  for(let j=23;j<47;j++){
   const right=j%2===0,k=Math.floor((j-23)/2)%3
   const curl=right?rightCurl:leftCurl
   bones[j].rotation.set(-.38*curl,(right?1:-1)*curl*(k?.81:.27),0)
  }
 }
 const cuff=new T.Mesh(new T.CylinderGeometry(.053,.049,.048,24),new T.MeshStandardMaterial({color:0x10171c,roughness:.65}))
 cuff.position.y=.031; cuff.visible=false;bones[4].add(cuff)
 const m=new Float32Array(48),mix=T.MathUtils.lerp,clamp=T.MathUtils.clamp,ease=T.MathUtils.smoothstep
 const v=j=>vec(m[j],m[j+1],m[j+2])
 const origin=i=>offset[i].clone().applyQuaternion(q[parent[i]]).add(p[parent[i]])
 // Rebuild the captured elbow and wrist with the avatar's own limb lengths.
 function capturedArm(i,j){
  const upper=v(j).normalize(),lower=v(j+3).normalize()
  const wrist=origin(i).addScaledVector(upper,offset[i+1].length()).addScaledVector(lower,offset[i+2].length())
  return {wrist,pole:upper,dir:lower}
 }
 let phase=0,motion=0,run=0
 function walk(dt,t,speed,width=1,ground=()=>0,steer=0){
  const active=ease(speed,0,1.26)
  motion=mix(motion,active,1-Math.exp(-dt*17))
  run=mix(run,ease(speed,2,4.35),1-Math.exp(-dt*12))
  if(speed>.01)phase=(phase+speed*dt/stride(run))%1
  else if(motion<.02)phase=.25
  sample('walk',phase,m)
  sample('run',(phase+.897)%1,m,run)
  const breath=.004*sin(t*2.35)
  const sway=m[0]*motion+(1-motion)*(.013*sin(t*1.41)-.012)
  const pelvis=angle(-.04*run,m[4]*motion,.7*m[5]*motion)
  const shoulders=angle(motion*(m[6]-.157*(1-run)-.064*run)-.024+breath,
    m[7]*motion*.85+.035*sin(1.43*t)*(1-motion)+steer*.12,
    motion*(m[8]*.62+m[9]*.41-.041)+.016+steer*.052)
  const targets=[]
  let y=rest[1].y-.019+motion*(m[1]*.83-.044-.008*run)
  for(const sign of [-1,1]){
   const left=sign<0,i=left?2:6,j=left?12:30
   const foot=v(j+9)
   const pitch=motion*clamp((m[j+15]+.247+.086*run)*.85,-1.23,.38)
   const x=mix(.125*sign,foot.x+.017*sign+sway,motion)
   const z=mix(left?-.082:.075,foot.z+m[2],motion)
   const pivot=Math.max(0,.141*sin(-pitch),.046*sin(pitch))
   const clearance=Math.max(0,Math.min(m[j+16]-.045,m[j+17]-.065))
   const h=.075*Math.cos(pitch)+pivot+clearance*motion+ground(x,z)
   const hip=offset[i].clone().applyQuaternion(pelvis)
   const L=offset[i+1].length()+offset[i+2].length()-.001
   const reach=Math.sqrt(Math.max(.01,L*L-(x-sway-hip.x)**2-(z-hip.z)**2))
   y=Math.min(y,h+reach-hip.y)
   const knee=v(j+12)
   targets.push([i,vec(x,h,z),vec(sign*.1+motion*knee.x*.45,0,-1),angle(pitch,-sign*.087)])
  }
  trunk(vec(sway,y,0),pelvis,shoulders,angle(-.015+breath+.012*motion*m[1],.11*sin(t*.71)*(1-motion)+steer*.48+m[7]*motion*.42,.015*sin(t*2)))
  for(const a of targets)solve(...a)
  const height=y+(alt?.099:.102)+.269*(width-1)+breath+.017*run
  body.position.set(sway,height,-.015)
  body.rotation.set(.052*motion*m[6]+.016*sin(t*1.3),m[7]*.42*motion,.016+.014*m[8])
  const free=capturedArm(15,12)
  const wrist=vec(-.252+sway,y-.019,-.108+.027*sin(t*1.52)).lerp(free.wrist,motion)
  wrist.x=Math.min(-.211+sway,wrist.x)
  solve(15,wrist,vec(-.29,0,1).lerp(free.pole,.68*motion),vec(-.02,-1,-.28).lerp(free.dir,.77*motion))
  const grip=vec(.349,.132-.269*width,-.04).applyQuaternion(body.quaternion).add(body.position)
  solve(18,grip,vec(1,.15,.29),vec(-.44,-1,-.13))
  fingers(.48)
 }
 const controls=new T.Object3D(),arms=[new T.Object3D(),new T.Object3D()]
 const armLength=offset[16].length()+offset[17].length()
 const handLength=rest[33].distanceTo(rest[17])
 function surf(t,turn,air,splash,ride){
  cuff.visible=true
  const steer=clamp(turn/3,-1,1),pressure=Math.abs(steer)
  const cover=ride?.cover||0,touch=ride?.hand||0,bank=ride?.bank||0
  const grab=ride?.grab||0,rail=ride?.rail||0,snap=ride?.snap||0,slide=ride?.slide||0
  // Keep the head and arms low under the lip without losing leg drive.
  const coil=ride?.coil||0,extension=(ride?.extension||0)*(1-.6*cover),impact=ride?.impact||0
  const flight=ride?.flight||0,float=ride?.float||0,twist=ride?.twist||0
  const compress=clamp(.66*cover+.3*Math.abs(touch)+splash*.21+pressure*.33+air*.45+
   coil*.81+impact*.95+Math.abs(slide)*.62+Math.abs(snap)*.42-extension*.46,0,1)
  // 134_05 compression & extension. Blend the lean-turn trials as the rail engages.
  const cycle=.5-.5*cos(t*2.43+.64*sin(t*1.1))
  // The captured squat bottoms out at 56% of the clip. Open the chest
  // on the way back up and let the normal stance take over at the end.
  const trim=mix(.19+.58*cycle,.91,clamp((ride?.kick||0)*2.1,0,1))
  const pump=mix(mix(trim,.56,coil),.025,extension)
  sample('pump',pump,m)
  const squat=1.1-m[1]
  sample(steer>0?'right':'left',.18+.59*cycle,m,.77*pressure)
  const neutral=(alt?.696:.754)-.27*squat-.12*compress-.076*impact-.1*flight
  const y=mix(mix(neutral,alt?.35:.385,coil),(alt?.816:.913)-.085*pressure,extension)
  const base=vec(.068-.096*steer+.29*m[0],y,.048+.044*steer+.064*(ride?.brake||0)-.06*(ride?.drive||0))
  base.x+=cover*.25*bank+.12*touch
  // Shift over the back foot during compression, then drive the hips forward.
  base.z+=.112*coil-.083*extension
  const hips=angle(-.098,1.32+(m[4]-1.21)*.47,.56*m[5])
  const lean=angle(m[6]-.035-compress*.16,1.16+.68*(m[7]-1.1)+body.rotation.y*.54,
    m[8]*.8+.28*steer+body.rotation.z*.42)
  lean.premultiply(angle(0,0,-.8*bank*cover-.58*touch))
  const look=angle(.023+.24*controls.rotation.x,.38+controls.rotation.y*.61-.28*steer,-.071*steer)
  // Shift over the loaded rail, then unwind head, shoulders and hips in sequence.
  const wind=twist*.42+slide*.73+snap*.52
  base.x+=.107*rail+.057*snap
  base.z+=.09*Math.abs(snap)+.061*float
  hips.premultiply(angle(0,-wind*.4,-.094*rail))
  lean.premultiply(angle(-.18*coil+.22*extension-.18*impact,-wind,-.27*rail+.19*slide))
  look.premultiply(angle(.12*flight,-wind*.83,-.13*rail))
  // Rear hand takes the rail between the feet. Keep the free arm out for balance.
  const railSide=-(ride?.grabSide||1)
  if(grab){
   const tube=!!ride.tubeGrab
   base.lerp(vec(-.018,(alt?.303:.365)-(tube?.05:0),.015),grab)
   hips.slerp(angle(-.17,1.22,0).premultiply(angle(0,0,-.28*railSide)),grab)
   // The deck is already pitched up the wall in a barrel. Fold the knees
   // and keep the head over the rail instead of banking as far as in flight.
   const bend=railSide>0?(tube?-1.07:-1.31):(tube?.65:.99)
   lean.slerp(angle(-.18,railSide>0?2.12:1.13,0).premultiply(angle(0,0,bend)),grab)
   look.slerp(angle(-.15,.42,(tube?.26:-.49)*railSide),grab)
  }
  const extend=ease(Math.abs(touch),.012,.988),side=Math.sign(touch)
  if(extend>0){
   base.lerp(vec(side*.164,(alt?.40:.46)-.11*coil+.17*extension,.04),extend)
   hips.slerp(angle(-.09,1,.05*side),extend)
   // Tilt the torso across the rail. The board is already banked up the wave.
   lean.slerp(angle(-.08,.43,0).premultiply(angle(0,0,-1.12*side)),extend)
   look.slerp(angle(.045,.15,0).premultiply(angle(0,0,-.71*side)),extend)
  }
  // Exit gestures are posed in the chest's frame, so the two hands meet
  // even when switching to the shorter rider or crossing a banked face.
  const move=ride?.celebration,u=move?move.elapsed/move.duration:0
  const show=ease(u,0,.24)*(1-ease(u,.72,1))
  const salute=move?.kind==='salute'?show:0,cheer=move?.kind==='cheer'?show:0
  const flip=move?.kind==='flip',jump=flip?clamp((u-.2)/.56,0,1):0
  const tight=ease(jump,.05,.33)*(1-ease(jump,.67,.95))
  const crouch=flip?ease(u,0,.11)*(1-ease(u,.11,.21))+ease(u,.73,.81)*(1-ease(u,.81,1)):0
  if(cheer||salute){
   const reach=cheer+salute
   base.lerp(vec(.02,(alt?.77:.85)+.022*sin(18*u),.023),reach)
   lean.slerp(angle(.085,.67,.08*sin(u*13)),reach)
   look.slerp(angle(cheer*.28,.43+.25*sin(8*u),-.13*salute),reach)
  }else if(flip){
   base.lerp(vec(.018,(alt?.68:.75)-.29*crouch,.04),ease(u,0,.1)*(1-ease(u,.82,1)))
   lean.slerp(angle(-.68,.46,0),tight+.66*crouch)
   look.slerp(angle(-.61,.3,0),tight+.52*crouch)
  }
  const age=ride?.age??5
  const push=ease(age,.068,.328),stand=ease(age,.408,.78),rotate=ease(age,.255,.62)
  if(age<.78){
   const crouch=vec(.018,.178+(alt?.222:.246)*push,.249-.13*push)
   base.lerpVectors(crouch,base.clone(),stand)
   hips.slerpQuaternions(angle(-1.54+.49*push,0,0),hips.clone(),rotate)
   lean.slerpQuaternions(angle(-1.233+.086*push,0,0),lean.clone(),ease(age,.381,.72))
   look.slerpQuaternions(angle(-.36),look.clone(),ease(age,.14,.71))
  }
  trunk(base,hips,lean,look)
  // Trail the fingertips behind the shoulder. Follow the bank with the
  // knees so a steeper face doesn't fold the elbow back into the rider.
  let drag
  if(extend){
   drag=origin(side<0?15:18).addScaledVector(vec(side*.34,-.81,.42),armLength)
   if(ride.height){
    const tip=drag.clone().addScaledVector(vec(side*.23,-.84,.21),handLength)
    const y0=tip.y
    for(let j=0;j<3;j++)tip.y-=clamp(.8*ride.height(tip),-.15,.15)
    drag.y+=tip.y-y0
    base.y+=extend*clamp(tip.y-y0,.30-base.y,.59-base.y)
    trunk(base,hips,lean,look)
   }
  }
  for(const sign of [-1,1]){
   const left=sign<0,i=left?15:18
   const step=ease(age,left?.205:.26,left?.48:.568)
   const ankle=vec(.016,.129,left?.389:-.29)
   ankle.lerpVectors(vec(sign*.108,.199,alt?1.057:1.149),ankle.clone(),step)
   ankle.z-=.122*ease(age,.155,.32)*(1-step)
   ankle.y+=.132*sin(step*PI)
   ankle.x+=sign*.122*sin(step*PI)
   if(tight)ankle.lerp(vec(-.045,base.y-.26,left?.25:-.145),tight)
   const tuck=ease(age,.15,.43)
   const pole=vec(sign*.12,-1,0).lerp(vec(-1,-.07,-sign*(.45+.32*coil)),tuck)
   pole.x-=.38*sin(PI*tuck)
   solve(left?2:6,ankle,pole,angle(-2.87).slerp(angle(0,left?1.47:.974),step))
   const arm=capturedArm(i,left?12:30)
   const swing=arms[left?1:0].rotation.x
   const hand=arm.wrist.lerp(vec(-.39-.11*steer,y+.218+.3*swing+(left?-.044:.09),left?.68:-.795),.53)
   hand.z-=sign*.108
   hand.y+=.082*swing+.104*air
   hand.x+=.21*rail+sign*.37*wind
   hand.y+=sign*(.24*rail+.26*snap)+.17*float+.19*flight-.27*coil+(.32+.09*sign)*extension-.22*impact
   hand.z-=sign*(.18*float+.12*Math.abs(slide)+.12*extension-.15*coil)
   const release=ease(age,left?.409:.362,.686)
   const elbow=vec(sign*.46,.46,.74).lerp(arm.pole.multiplyScalar(.27).add(vec(.41,-.88,-sign*.06)),release)
   const palm=vec(0,-.24,-1).lerp(arm.dir.lerp(vec(-.25,-.36,-sign),.82),release)
   if(extension>0)palm.lerp(vec(-.24,-.12,-sign),extension)
   if(flight){
    // Lead with the front arm, draw in through the spin and open for landing.
    const rise=ride.rise||0,spin=Math.abs(twist)
    const sweep=vec(sign*(.89-.11*spin),(left?-.29:.04)+.19*rise,-.29-.11*sign*twist).applyQuaternion(lean)
    hand.lerp(origin(i).addScaledVector(sweep,armLength),flight)
    elbow.lerp(vec(sign*.32,-.56,.82).applyQuaternion(lean),flight)
    palm.lerp(sweep,flight)
   }
   if(grab){
    hand.lerp(left?vec(railSide*.274*(ride.width||1),.115,.091):
     origin(i).addScaledVector(vec(-railSide*.55,.39,-.71),armLength),grab)
    elbow.lerp(left?vec(.14,.08,.91):vec(-railSide*.53,-.42,.51),grab)
    if(left)palm.lerp(vec(railSide*.07,-1,.06),grab)
   }
   if(extend){
    const wet=sign===side
    hand.lerp(wet?drag:origin(i).addScaledVector(vec(sign*.58,-.26,-.69),armLength),extend)
    if(wet)hand.y-=.14*sin(PI*extend)
    elbow.lerp(wet?vec(sign*.17,.04,.69):vec(sign*.64,-.42,.46),extend)
    palm.lerp(wet?vec(sign*.25,-.88,.41):vec(sign*.12,-.15,-1),extend)
   }
   if(cheer||salute){
    const bodyDir=(x,y,z)=>vec(x,y,z).applyQuaternion(lean)
    if(cheer){
     const v=bodyDir(sign*(.42+.09*cos(u*17)),.93,-.13+.08*sin(u*15))
     hand.lerp(origin(i).addScaledVector(v,armLength),cheer)
     elbow.lerp(bodyDir(sign*.8,-.4,.42),cheer);palm.lerp(v,cheer)
    }else{
     // Snap one forearm upwards, with the opposite palm bracing the biceps.
     const shoulder=origin(18)
     const target=left?bodyDir(-.067,-.058,-.165):bodyDir(.12,.22+.025*sin(16*u),-.28)
     hand.lerp(shoulder.add(target),salute)
     elbow.lerp(left?bodyDir(-.3,-1,-.55):bodyDir(.09,-.85,-.68),salute)
     palm.lerp(left?bodyDir(1,.08,.19):bodyDir(0,1,-.11),salute)
    }
   }
   if(flip){
    hand.lerp(vec(-.12,.52,-sign*.57),crouch)
    hand.lerp(vec(-.16,base.y+.57,-sign*.51),show*(1-tight))
    hand.lerp(vec(-.38,base.y-.08,-sign*.26),tight)
    elbow.lerp(vec(.52,.06,-sign*.9),tight)
   }
   if(age<.7)hand.lerpVectors(vec(sign*.224,.101,-.247),hand.clone(),release)
   solve(i,hand,elbow,palm,release,left?grab*(railSide>0?-1.38:.17):0)
  }
  fingers(.148+.82*grab+.46*salute,.148+1.34*salute)
  bones[48].quaternion.identity()
  if(salute){
   const thumb=offset[50].clone().add(offset[52]).normalize()
   const fist=new T.Quaternion().setFromUnitVectors(thumb,vec(.013,-.064,-.037).normalize())
   bones[48].quaternion.slerp(fist,salute)
  }
  if(jump>0&&jump<1){
   // The deck stays on the face. Only the rider rotates, about the pelvis,
   // with a ballistic rise and faster rotation while the legs are tucked.
   const flightTime=.56*move.duration
   bones[1].position.y+=.5*9.81*flightTime**2*jump*(1-jump)
   bones[1].quaternion.premultiply(angle(2*PI*ease(jump,0,1)))
  }
 }
 function paddle(s){
  const stroke=s.stroke,w=s.strokeWeight
  sample('crawl',(stroke/(2*PI))%1,m)
  const swim=!!s.swimming,duck=swim?0:ease(s.depth,.05,.68)
  const reach=w*(1-duck),tilt=reach*m[8]*(swim?.8:.38)
  const angleChest=mix(-1.233,m[6]+(swim?0:.1),reach)
  // Plant both hands on the rails, drive the nose under, then press the
  // tail down with one leg. A second kick follows the deep-dive input.
  const kickTime=s.deep?clamp((s.t-s.deepAt)/.68,0,1):0
  const push=duck*(.58+.42*sin(PI*kickTime))
  trunk(vec(m[0]*reach*.27,.178+.146*push,.249-.09*duck),angle(-1.54-.25*push,0,m[5]*reach*.3),angle(angleChest,0,tilt),
   angle(-.36-.4*s.depth-(swim?.36*w:0),.44*tilt-.29*s.turn,.51*tilt))
  for(const sign of [-1,1]){
   const left=sign<0,i=left?15:18,j=left?12:30
   const {wrist,pole,dir}=capturedArm(i,j)
   // Keep the catch outside the rail while preserving the recorded recovery.
   if(!swim)wrist.x=sign*Math.max(.315,sign*wrist.x)
   const restHand=vec(sign*.313,.082+.011*cos(2*stroke),-.43)
   const hand=restHand.lerp(wrist,w).lerp(vec(sign*.251*(s.board?.width||1),.115,-.46),duck)
   const guide=vec(sign,.51,.49).lerp(pole,.82*reach)
   solve(i,hand,guide,vec(sign*.07,-.7,-.91).lerp(dir,.88*w))
   const leg=v(j+9)
   const kick=swim?.97:.34
   const ankle=vec(sign*.108,.199,alt?1.057:1.149)
   ankle.x+=w*kick*(leg.x-.104*sign)
   ankle.y+=w*kick*(leg.y+.086)
   ankle.z+=swim?w*(leg.z-.9):0
   ankle.lerp(vec(sign*.092,left?.13:.39+.21*push,left?.71:.95),duck)
   solve(left?2:6,ankle,vec(sign*.07,-1,.012),angle(-2.87+.34*kick*w*(m[j+15]+2.4),0,sign*.08))
  }
  fingers(.047+.71*duck)
 }
 // Blend local rotations only during state changes. The IK targets take over at contact.
 const previous=bones.map(()=>new T.Quaternion()),previousHip=vec()
 function snapshot(other){
  const src=other.root.children.find(n=>n.isSkinnedMesh).skeleton.bones
  previousHip.copy(src[1].position)
  src.forEach((b,j)=>previous[j].copy(b.quaternion))
 }
 function blend(k){
  if(k>=1)return
  bones[1].position.lerp(previousHip,1-k)
  bones.forEach((b,j)=>b.quaternion.slerp(previous[j],1-k))
 }
 const fingerTip=sign=>bones[sign>0?34:33].getWorldPosition(new T.Vector3())
 return {root,body,head,controls,arms,surf,walk,paddle,snapshot,blend,fingerTip,cuff}
}
