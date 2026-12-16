import * as T from 'three'
const {abs,exp,sin,cos,PI,pow}=Math
const fall=(x,w)=>exp(-x*x/(w*w))
const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const cache=[]
// Head-local millimetres. Use the same coordinates for the skin atlas and the sculpt.
function pigment(alt){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1024
 const c=canvas.getContext('2d')
 c.translate(512,512);c.scale(4,4)
 const dot=(x,y,w,h,color,angle=0)=>{
  c.beginPath();c.ellipse(x,y,w,h,angle,0,2*PI);c.fillStyle=color;c.fill()
 }
 const tint=(x,y,w,h,color)=>{
  c.save();c.translate(x,y);c.scale(w,h)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 const shape=(d,color)=>{c.fillStyle=color;c.fill(new Path2D(d))}
 const line=(d,color,w)=>{c.lineWidth=w;c.lineCap='round';c.strokeStyle=color;c.stroke(new Path2D(d))}
 const base=alt?'#c97a55':'#ac5f40'
 c.fillStyle=base;c.fillRect(-128,-128,256,256)
 let seed=873
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<14500;i++)dot(rand()*210-105,rand()*220-92,.33,.31,rand()<.5?'#46231c0c':'#fff6d50f')
 tint(0,52,21,6,'#58201774');tint(0,85,32,8,'#62241852')
 tint(0,28,12,25,'#ffc09138')
 for(const s of [-1,1]){
  c.save();c.scale(s,1)
  tint(55,40,37,22,alt?'#b82f254a':'#af412938')
  tint(39,9,36,19,'#55211375')
  tint(41,24,28,9,'#84291448')
  tint(55,31,24,6,'#ffb5874e')
  tint(14,46,9,6,'#54211893')
  dot(10.3,48,3.8,1.56,'#562014c2',-.24)
  if(alt){
   for(let i=0;i<70;i++){
    const x=14+rand()*55,y=32+rand()*15+(rand()-.5)*8
    dot(x,y,.21+rand()*.83,.24+rand()*.72,'#6728115c')
   }
  }else{
   // Stubble follows the chin and sideburns in the face UVs.
   const d='M0 87 Q26 88 34 80 Q73 71 86 31 L103 24 L103 128 L0 128Z'
   shape(d,'#301d221a')
   c.save();c.clip(new Path2D(d))
   for(let i=0;i<3100;i++)dot(rand()*95,37+rand()*90,.2+rand()*.36,.35+rand()*.4,'#29171a36',.29)
   c.restore()
   tint(16,65,21,4,'#42211d51')
  }
  // The eye is painted directly on the curved eyelid surface.
  const contour='M20 17 Q34 5 56 13 Q48 23 32 21 Q24 20 20 17'
  line('M21 13 Q33 1 57 9','#54251880',1.45)
  c.save();c.clip(new Path2D(contour))
  const sclera=c.createLinearGradient(0,9,0,22)
  sclera.addColorStop(0,'#805e50');sclera.addColorStop(.58,'#f1ded1');sclera.addColorStop(1,'#d7b6a8')
  c.fillStyle=sclera;c.fillRect(15,4,50,24)
  dot(37,14,8.35,8.35,'#201311')
  dot(37,14,7.3,7.3,alt?'#725031':'#543225')
  dot(37,13,4.9,5.3,'#140f12')
  dot(37+s*2.7,12.4,1.78,1.64,'#fff6de')
  dot(37-s*3,17.3,.81,.81,'#fbe7b4a1')
  c.restore()
  shape('M20 17 Q32 3 55 11 L61 10 Q57 14 54 14 Q35 7 20 17',alt?'#301816':'#391b12')
  line('M33 21 Q45 23 55 14','#59241c91',1.2)
  shape(alt?'M17 3 Q34 -13 52 -8 L65 -2 Q51 -6 46 -5 Q32 -4 19 6Z':'M16 3 Q29 -4 45 -7 Q55 -7 67 0 Q54 -3 47 -1 L20 8Z',alt?'#49241b':'#331d1a')
  c.restore()
 }
 const top='M-31 70 Q-21 71 -9 67 Q-4 66 0 68 Q4 66 9 67 Q21 71 31 70 Q16 75 0 74 Q-16 75 -31 70'
 const bottom='M-31 70 Q-12 75 0 73 Q14 75 31 70 Q18 81 0 81 Q-18 81 -31 70'
 shape(top,alt?'#9c4339':'#7b3730')
 shape(bottom,alt?'#c16353':'#a45343')
 tint(0,77,16,2,'#ffd3b071')
 line('M-31 70 Q-18 74 -8 73 Q0 72 8 73 Q18 74 31 70','#552421',1.45)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
function skull(alt){
 // Height, half-width, distance from the origin to the front and back of each section.
 const rows=[[-129,.2,85,-84],[-127,17,99,-61],[-120,33,111,-32],[-108,alt?49:57,113,2],
 [-95,alt?62:72,112,32],[-82,alt?70:78,111,58],[-65,alt?78:85,112,81],
 [-48,87,111,96],[-32,93,110,106],[-13,94,107,117],[6,95,111,122],
 [31,96,109,122],[58,92,102,115],[86,85,83,104],[112,66,59,86],[133,43,29,59],[144,1,-10,11]]
 const geom=new T.BufferGeometry(),pts=[],uv=[],idx=[],n=160
 for(let j=0;j<=140;j++){
  const y=-129+273*j/140
  let k=1
  while(k<rows.length-1&&rows[k][0]<y)k++
  const a=rows[k-1],b=rows[k],p=rows[Math.max(0,k-2)],q=rows[Math.min(k+1,rows.length-1)]
  const h=b[0]-a[0],t=(y-a[0])/h
  const interp=i=>a[i]+(b[i]-a[i])*t*t*(3-2*t)+h*t*(1-t)*((1-t)*(b[i]-p[i])/(b[0]-p[0])-t*(q[i]-a[i])/(q[0]-a[0]))
  const radius=interp(1),front=interp(2),back=interp(3)
  for(let i=0;i<n;i++){
   // Denser samples around the nose and lips.
   const r=(i/n-.5)*2*PI,phi=r-.51*sin(r),c=cos(phi)
   const x=sin(phi)*radius,u=abs(x)
   let z=(back-front)*.5-(back+front)*.5*c
   if(c>0){
    const l=y+73-.003*u*u
    let d=4*fall(x,48)*fall(y+68,21)
    d+=5.2*fall(x,27)*fall(l-3.1,3.2)+4.8*fall(x,23)*fall(l+4.3,3.4)
    d-=1.4*fall(x,28)*fall(l,1.52)
    d+=2.6*fall(x,27)*fall(y+106,11)
    d+=4.1*fall(u-50,29)*fall(y+33,21)
    d-=4.4*fall(u-38,25)*fall(y+14,13)
    d+=4.2*fall(u-38,15)*fall(y+15,6.1)
    d+=3.8*fall(u-40,25)*fall(y,8)
    d+=14*fall(x,11.8)*fall(y+25,26)
    d+=(alt?15:18)*fall(x,12.4)*fall(y+39,12.1)
    d+=10*fall(u-12,6.3)*fall(y+44,6.4)
    d-=2.2*fall(x,4.2)*fall(y+57,6)
    z-=d*smooth(0,.37,c)
   }
   pts.push(x*.001,y*.001,z*.001)
   uv.push(.5+(c>0?x:Math.sign(x||1)*(radius+40*(-c)))/256,.5+y/256)
   const l=j*n+i,m=j*n+(i+1)%n
   if(j)idx.push(l-n,l,m,m,m-n,l-n)
  }
 }
 geom.setIndex(idx);geom.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.computeVertexNormals()
 return geom
}
export function sculpt(alt){
 const i=+!!alt
 if(!cache[i])cache[i]=[skull(alt),new T.MeshStandardMaterial({map:pigment(alt),roughness:.6})]
 return [cache[i][0].clone(),cache[i][1]]
}

// A continuous scalp with ridges swept into a crown, tapered at the temples.
export function hairCap(alt){
 const geo=new T.BufferGeometry(),pts=[],idx=[],colors=[]
 const n=272,rows=46
 const dark=new T.Color(alt?0x2a1816:0x160f10),light=new T.Color(alt?0x69391e:0x452a1e)
 const tau=2*PI
 for(let j=0;j<=rows;j++){
  const t=j/rows
  for(let i=0;i<n;i++){
   const phi=tau*(i/n-.5),u=abs(phi)
   const side=smooth(.4,1.49,u)
   const limit=1.27+.42*side+.61*smooth(1.59,2.38,u)+.21*fall(u-1.22,.066)-.09*fall(u-1.51,.21)
   const theta=(limit+.015*sin(23*phi)+.016*cos(8*phi))*t
   const wave=phi-.63*(1-t)+.043*sin(6.6*t+phi*2)+.018*sin(8*phi+5*t)
   const curl=.5+.5*cos(31*wave+1.6*sin(8*wave))
   const ridge=pow(curl,.44)*(.68+.32*cos(4*wave+5*t))
   const depth=(alt?.005:.013)*ridge*sin(theta)
   const strand=.5+.5*sin(93*wave+3*sin(16*wave))
   const w=sin(theta)
   const volume=1+.007*strand*w+.057*(1-t)+(alt?0:.048)*fall(phi+.35,.64)*w*w
   const x=(.104+depth)*w*sin(phi)*volume
   const y=.017+(.137+depth)*cos(theta)*volume+(alt?0:.013)*fall(phi+.45,.76)*w
   const z=.016-(.132+depth)*w*cos(phi)*volume+.011*(1-t)+.008*smooth(.77,1,t)*fall(phi,.9)
   pts.push(x,y,z)
   const col=dark.clone().lerp(light,.05+.48*ridge+.12*strand)
   colors.push(col.r,col.g,col.b)
   const a=j*n+i,b=j*n+(i+1)%n
   if(j)idx.push(a-n,b-n,b,b,a,a-n)
  }
 }
 for(let i=0;i<n;i++){
  const a=rows*n+i,b=rows*n+(i+1)%n
  pts.push(pts[a*3]*.73,pts[a*3+1]+.014,pts[a*3+2]*.75)
  colors.push(dark.r,dark.g,dark.b)
  idx.push(a,b,b+n,b+n,a+n,a)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(idx);geo.computeVertexNormals()
 return [geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.48,side:T.DoubleSide})]
}
