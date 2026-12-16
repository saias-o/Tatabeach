import {swashAt} from './session.js'
// Wind, surf, board hiss and stroke transients share a bank of stereo noise.
export class OceanAudio{
 start(){
  if(!this.ctx){
   const ctx=this.ctx=new AudioContext()
   const gain=this.gain=ctx.createGain(),low=this.low=ctx.createBiquadFilter()
   gain.gain.value=0;low.type='lowpass';low.frequency.value=17000
   low.connect(gain);gain.connect(ctx.destination)
   const buf=ctx.createBuffer(2,ctx.sampleRate*8,ctx.sampleRate)
   for(let c=0;c<2;c++){
    const ch=buf.getChannelData(c)
    for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1
   }
   this.buf=buf
   this.layer=(freq,q,rate)=>{
    const source=ctx.createBufferSource(),pass=ctx.createBiquadFilter(),amp=ctx.createGain(),pan=ctx.createStereoPanner()
    source.buffer=buf;source.loop=true;source.playbackRate.value=rate
    pass.type='bandpass';pass.frequency.value=freq;pass.Q.value=q;amp.gain.value=0
    source.connect(pass).connect(amp).connect(pan).connect(low);source.start(0,rate*3.1)
    return {pass,amp,pan}
   }
   this.wind=this.layer(440,.48,.72);this.surf=this.layer(126,.41,.82)
   this.hiss=this.layer(3650,.53,1.3);this.foam=this.layer(780,.44,.95)
   this.last=0;this.sp=0
  }
  this.ctx.resume().catch(()=>{})
 }
 sound(on){
  if(on)this.start()
  this.on=on
  this.gain?.gain.setTargetAtTime(on?.72:0,this.ctx.currentTime,.12)
 }
 pause(paused){
  if(this.ctx)this.gain.gain.setTargetAtTime(this.on?(paused?.14:.72):0,this.ctx.currentTime,.08)
 }
 hit(side,amp,duration,frequency){
  const c=this.ctx,t=c.currentTime,p=c.createStereoPanner(),a=c.createGain(),f=c.createBiquadFilter(),s=c.createBufferSource()
  s.buffer=this.buf;p.pan.value=side
  f.type='lowpass';f.frequency.setValueAtTime(frequency,t);f.frequency.exponentialRampToValueAtTime(170,t+duration)
  a.gain.setValueAtTime(.001,t);a.gain.exponentialRampToValueAtTime(amp,t+.038);a.gain.exponentialRampToValueAtTime(.001,t+duration)
  s.connect(f).connect(a).connect(p).connect(this.low);s.start(t,Math.random()*4);s.stop(t+duration+.01)
 }
 update(s,yaw){
  if(!this.on)return
  const t=this.ctx.currentTime
  const set=(v,num)=>v.setTargetAtTime(num,t,.085)
  const {best,coming}=s.local()
  const wave=best?best.h*Math.exp(-Math.abs(best.d)*.12)/4:0
  const distant=coming?coming.h*Math.exp(-Math.abs(coming.d)*.05)/4:0
  const tube=s.cover||0
  let wash=0
  if(s.z< -26&&s.z> -72){
   const b=swashAt(s,s.x)
   const distance=Math.abs(s.z+44)
   wash=(b[3]*.63+Math.abs(b[2])+.5*(b[5]+b[7]))*Math.exp(-distance*.11)
  }
  set(this.wind.amp.gain,.051+.022*Math.sin(s.t*.5)+.004*s.speed)
  set(this.surf.amp.gain,.24+.19*wash+.62*tube+.73*wave+.34*distant)
  set(this.surf.pan.pan,.69*Math.sin(yaw))
  set(this.foam.amp.gain,.02+.23*wash+.14*tube+.22*(s.hand||0)+.11*distant+s.foam*.36+s.splash*.22)
  const rail=s.rail||0,boost=s.boost||0
  set(this.hiss.amp.gain,s.state==='surf'?.032+s.speed*.007+.095*Math.abs(rail)+s.slip*.077+.07*boost:.004)
  set(this.hiss.pan.pan,-rail*.62);set(this.hiss.pass.frequency,1330+s.speed*228+1190*boost)
  if(s.impact>(this.impact||0)+.21)this.hit(0,.84*s.impact,.32,530)
  if(s.kick&&!this.kick)this.hit(.66*Math.sign(s.kickTo),.44,.49,7400)
  if(s.aerial&&!this.air)this.hit(-.6*s.airSide,.32,.5,2700)
  this.impact=s.impact;this.kick=s.kick;this.air=s.aerial
  set(this.low.frequency,180+16700*(1-.79*tube)*Math.pow(1-s.depth,4))
  const stroke=Math.floor(s.stroke/Math.PI)
  if(stroke!==this.last&&s.strokeWeight>.42&&!s.standing)this.hit(stroke%2?.54:-.54,.21,.42,2480)
  if(s.splash>this.sp+.24)this.hit(.19*s.turn,.38*s.splash,.68,4200)
  this.last=stroke;this.sp=s.splash
 }
}
