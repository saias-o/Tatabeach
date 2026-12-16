import clips from './motions.json'
// Continuous sampling of the 40 Hz body-space capture. Phase is measured in strides.
for(const c of Object.values(clips)){
 const buffer=Uint8Array.from(atob(c.frames),x=>x.charCodeAt(0)).buffer
 c.values=Float32Array.from(new Int16Array(buffer),v=>v/8000)
}
export function sample(name,u,out,weight=1){
 const {values:v,N}=clips[name],t=Math.min(1,Math.max(0,u))*N
 const a=Math.min(N-1,Math.floor(t)),f=t-a,k=a*48
 for(let j=0;j<48;j++){
  const n=v[k+j]+(v[k+j+48]-v[k+j])*f
  out[j]+=(n-out[j])*weight
 }
 return out
}
export const stride=run=>clips.walk.length+(clips.run.length-clips.walk.length)*run
