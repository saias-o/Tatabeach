import {gardens} from './gardens.js'
import * as T from 'three'
import {uniforms} from './ocean.js'
import {surfaces,slots} from './pbr.js'

// A single indexed mesh for the seafront, plus an atlas for painted signs.
export function seaside(root,spot,height,walls){
 const ocean=spot===1,port=spot===4
 const xyz=[],rgb=[],type=[],idx=[],ivory=0xfff6dc,bronze=0x304858,white=0xfffdf1
 let seed=628
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function face(a,b,c,d,paint,mat=0,value=1){
  const k=type.length
  for(const p of [a,b,c,d]){
   xyz.push(...p);type.push(mat)
   rgb.push((paint>>16)*value/255,((paint>>8)&255)*value/255,(paint&255)*value/255)
  }
  idx.push(k,k+1,k+2,k,k+2,k+3)
 }
 function box(x,y,z,w,h,d,col,mat=0,tilt=0){
  const p=[]
  for(let i=0;i<8;i++){
   const u=(i&1?.5:-.5)*w,v=(i&2?.5:-.5)*h
   p.push([x+u*Math.cos(tilt)-v*Math.sin(tilt),y+u*Math.sin(tilt)+v*Math.cos(tilt),z+(i&4?.5:-.5)*d])
  }
  for(const [a,b,c,f,l] of [[4,5,7,6,1],[1,0,2,3,.83],[0,4,6,2,.77],[5,1,3,7,.91],[6,7,3,2,1.08],[0,1,5,4,.51]])face(p[a],p[b],p[c],p[f],col,mat,l)
 }
 const front=(x,y,z,w,h,c,mat=0,k=1)=>face([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c,mat,k)
 const signs=document.createElement('canvas');signs.width=1024;signs.height=1024
 const ctx=signs.getContext('2d'),textPos=[],st=[],ids=[]
 function sign(x,y,z,w,h,label,color){
  const k=textPos.length/3,slot=k/4,u=slot%2,v=slot>>1
  ctx.fillStyle=color;ctx.fillRect(u*512,v*128,512,128)
  ctx.fillStyle='#fffbeb';ctx.font='bold 59px Arial';ctx.textAlign='center'
  ctx.fillText(label,u*512+256,v*128+84,456)
  textPos.push(x-w/2,y-h/2,z,x+w/2,y-h/2,z,x+w/2,y+h/2,z,x-w/2,y+h/2,z)
  st.push(u/2,1-(v+1)/8,(u+1)/2,1-(v+1)/8,(u+1)/2,1-v/8,u/2,1-v/8)
  ids.push(k,k+1,k+2,k,k+2,k+3)
 }
 function roof(x,y,z,w,d,h,col){
  const a=[x-w/2,y,z],b=[x+w/2,y,z],c=[x+w/2,y,z-d],e=[x-w/2,y,z-d]
  const l=[x-w*.31,y+h,z-d*.5],r=[x+w*.31,y+h,z-d*.5]
  face(a,b,r,l,col,2);face(b,c,r,r,col,2,.84);face(e,a,l,l,col,2,.76);face(c,e,l,r,col,2)
  box(x,y-.07,z-d/2,w,.15,d,ivory)
  box(x,y+h,z-d*.5,w*.63,.19,.28,col)
 }
 const trees=[]
 function pine(x,z,h){
  trees.push([x,z,h*1.18])
  walls.push([x,z,.34,.34])
 }
 function parasol(x,z,r,col){
  const y=height(x,z),h=r*1.95
  box(x,y+h/2,z,.046,h,.046,0xdfcda7)
  const top=[x,y+h,z]
  const edge=(a,l)=>[x+Math.cos(a)*r*l,y+h-r*(.16*l+.28*l*l),z+Math.sin(a)*r*l]
  for(let k=0;k<32;k++){
   const a=Math.PI*k/16,b=Math.PI*(k+1)/16,c=k%4<2?col:white
   const lo=edge(a,1),hi=edge(b,1)
   face(top,edge(b,.65),edge(a,.65),top,c)
   face(edge(a,.65),edge(b,.65),hi,lo,c)
   face(lo,hi,[hi[0],hi[1]-.12,hi[2]],[lo[0],lo[1]-.12,lo[2]],c,0,.92)
  }
  const corner=(a,b)=>[a,height(a,b)+.043,b]
  for(let k=0;k<10;k++){
   const a=x+.22+k*.096
   face(corner(a,z+.25),corner(a+.096,z+.25),corner(a+.096,z+2),corner(a,z+2),k%2?white:col)
  }
  walls.push([x,z,.24,.24])
 }
 function stairs(x){
  const z=-70,delta=4.27
  for(let j=0;j<27;j++)box(x,1.43+delta*(j+1)/27-.105,z-(j+.5)*.417,3.8,.21,.441,0xceb190)
  for(const a of [-1,1]){
   const u=x+a*1.86
   for(let j=0;j<=9;j++)box(u,1.43+delta*j/9+.6,z-j*1.25,.092,1.21,.092,bronze)
   for(const h of [.48,1.16])for(const dx of [-.04,.04]){
    const p=[u+dx,1.43+h,z],q=[u+dx,5.7+h,z-11.25]
    face(p,q,[q[0],q[1]+.077,q[2]],[p[0],p[1]+.077,p[2]],bronze)
   }
  }
 }
 const terracotta=[0xc75432,0xda6839,0xc9684a,0xd78b56]
 const colors=[0xe8573d,0x097e88,0xe6a026,0x1767a8,0xf18052]
 function hotel(x,z,width,floors,i){
  const y=5.71,top=y+3.46+floors*3.06,wall=[0xffe6ae,0xfffcf1,0xe7a674,0xf8e8d6,0xffce84,0xd78860][i%6]
  const accent=colors[i%5],tile=terracotta[i%4],n=Math.round(width/3.62),bay=width/n
  box(x,(top+y)/2-.28,z-5.8,width,top-y+.56,11.6,wall,1)
  box(x,y+1.6,z+.04,width-.1,3.18,.18,0x2e4a53,3)
  for(let j=0;j<=n*2;j++)box(x-width/2+width*j/(2*n),y+1.49,z+.18,.11,3.08,.18,ivory)
  const name=['LES DUNES','CALYPSO','GLACIER','CÔTE OUEST','LACANAU','LE GRAND BLEU','LA VAGUE','CAFÉ DES PINS','LES EMBRUNS','OCÉAN','LE PHARE'][i]
  sign(x,y+2.83,z+1.93,Math.min(width*.54,6.65),.74,name,['#b4422e','#0f5764','#1f4664'][i%3])
  for(let j=0;j<32;j++){
   const u=x+width*(j/32-.5),w=width/32
   const c=j%2||i%3===0?accent:white
   face([u,y+2.31,z+1.88],[u+w,y+2.31,z+1.88],[u+w,y+3.13,z+.16],[u,y+3.13,z+.16],c)
   front(u+w/2,y+2.21,z+1.88,w,.22,c)
  }
  for(let k=0;k<floors;k++){
   const a=y+3.46+k*3.06
   box(x,a,z+.79,width+.14,.22,1.82,white)
   front(x,a+2.78,z+.022,width,.51,0x735447,0,.77)
   for(let j=0;j<n;j++){
    const u=x+(j+.5)*bay-width/2,b=bay*.73
    const cool=rnd()>.25
    front(u,a+1.32,z+.042,b+.22,2.52,0x53463f)
    front(u,a+1.3,z+.055,b,2.39,cool?0x416679:0x788b91,3,.71+.29*rnd())
    for(const v of [-.49,0,.49])front(u+b*v,a+1.31,z+.082,.069,2.48,ivory)
    if(rnd()<.48){
     const shade=.28+rnd()*1.41
     front(u,a+2.49-.5*shade,z+.097,b,shade,0xe4d9bd,5)
    }
    const edge=u-bay*.5
    if(i%2||j%2===0)box(edge,a+1.48,z+.8,.132,2.99,1.63,wall,1)
    if(i%4===0){
     box(u,a+.46,z+1.65,bay,.83,.118,ivory)
    }else{
     front(u,a+.57,z+1.61,bay,.82,i%2?0x6a8993:0x477080,3)
     for(const side of [-.49,0])box(u+side*bay,a+.58,z+1.642,.066,.99,.073,ivory)
    }
    if(rnd()<.31){
     const side=u+.92
     box(side,a+.29,z+1.11,.44,.47,.46,0xab5534)
     box(side,a+.64,z+1.1,.53,.42,.53,0x507447,4)
    }
    if(rnd()<.19){
     const cloth=colors[(i+j+k)%5]
     front(u-.64,a+.71,z+1.724,.73,.77,cloth)
     for(const dh of [.43,.51])front(u-.64,a+dh,z+1.729,.73,.035,white)
    }
   }
   for(const h of [.17,1.05])box(x,a+h,z+1.657,width+.16,.078,.099,ivory)
  }
  if(i===2||i===6||i===8){
   for(let j=0;j<3;j++){
    const w=width/3,u=x+(j-1)*w
    face([u-w/2,top,z],[u+w/2,top,z],[u,top+2.23,z],[u,top+2.23,z],wall,1)
    for(const side of [-1,1]){
     const a=[u+side*(w*.5+.27),top-.08,z+1.94],b=[u,top+2.23,z+1.94]
     face(a,b,[u,b[1],z-12],[a[0],a[1],z-12],tile,2)
     box(u+side*w*.25,top+1.09,z+1.95,Math.hypot(w*.53,2.25),.168,.14,ivory,0,-side*Math.atan2(2.23,w*.51))
    }
    front(u,top+.61,z+.04,1.01,1.02,0x3c5961,3)
   }
  }else if(i%3===1){
   box(x,top,z-4.91,width+.85,.39,14.05,white)
   box(x+1.6,top+.75,z-5.11,width*.64,1.64,7.45,wall,1)
   roof(x+1.6,top+1.63,z-1.11,width*.69,8,1.22,tile)
  }else roof(x,top,z+2,width+.94,14.26,2.32,tile)
  for(const sign of [-1,1])box(x+width*.37*sign,top+1.18,z-6,.88,2.69,.99,ivory)
 }
 if(ocean){
  const widths=[21,16,23,26,19,24,17,22,18,24,23]
  let start=-119
  widths.forEach((w,i)=>{
   const x=start+w*.5,z=-101.9+rnd()*2.2
   hotel(x,z,w,[3,4,3,4,3,4,3,2,4,3,4][i],i)
   start+=w+1.12
   for(let j=0;j<2;j++)pine(start-1+rnd()*2,-94.5-2*rnd(),6+rnd()*4)
  })
  box(0,5.51,-92,226,.38,21.6,0xe2cbae,6)
  box(0,5.708,-91.4,226,.014,5.36,0x646a74,6)
  for(let i=-21;i<=21;i++)box(5*i,5.722,-91.4,2.4,.02,.094,ivory)
  for(const x of [-76,-17,27,73])stairs(x)
  for(let j=-54;j<=54;j++){
   const x=j*2
   if([-76,-17,27,73].some(u=>Math.abs(x-u)<2.78))continue
   box(x,6.21,-81.48,.088,1.12,.088,bronze)
   for(const h of [5.96,6.33,6.79])box(x,h,-81.48,2.02,.054,.06,bronze)
   if(j%6===0){
    box(x,7.8,-83,.117,4.23,.117,bronze)
    box(x,9.91,-82.63,.118,.098,.84,bronze);box(x,9.86,-82.27,.41,.109,.57,ivory)
    box(x+ .42,9.1,-83.12,.79,1.45,.02,colors[(j+60)%5])
    walls.push([x,-83,.25,.25])
   }
   if(j%5===1){
    for(const y of [6.16,6.53,6.72])box(x,y,y===6.16?-85.1:-84.86,2.08,.14,y===6.16?.51:.093,0x965734)
    for(const a of [-.78,.78])box(x+a,5.94,-85.1,.118,.53,.42,bronze)
    walls.push([x,-85,1.15,.42])
   }
  }
  // White rescue station, panoramic windows and a seaward observation deck.
  const x=15
  box(x,3.55,-76,9,4.74,7.81,ivory,1)
  box(x,5.72,-75,10.48,.38,8.48,white)
  box(x,7.06,-76,7.86,2.56,6.5,white,1)
  box(x,7.38,-75.84,8,1.24,6.63,0x2d6171,3)
  for(let i=-2;i<=2;i++)box(x+i*1.94,7.38,-72.49,.117,1.47,.125,white)
  box(x,8.36,-75.71,8.94,.27,7.59,white)
  sign(x,5.25,-72.054,6.11,.88,'POSTE DE SECOURS','#be3f33')
  for(let i=-5;i<=5;i++)box(x+i,6.34,-70.83,.061,.9,.061,bronze)
  box(x,6.83,-70.83,10.2,.071,.071,bronze)
  box(18,9.89,-76,.067,3.55,.067,white)
  front(18.76,11.21,-76,1.53,.81,0x1aba89)
  walls.push([x,-75.4,5.35,4.96])
  // Locker doors, louvres and emergency boards beneath the observation deck.
  box(15,2.23,-71.91,9.23,2.1,.48,0xb49978,1)
  for(const u of [-2.86,-1.23,.4]){
   box(15+u,3.54,-71.66,1.48,2.13,.14,0x23667a,5)
   for(let j=0;j<12;j++)front(15+u,2.74+j*.15,-71.57,1.34,.04,0x144257)
   box(15+u+.48,3.5,-71.53,.21,.067,.088,white)
  }
  for(const u of [2.28,2.85,3.42]){
   box(15+u,3.62,-71.53,.421,2.15,.211,0xed5730,0,-.095)
   for(const a of [-.61,.64])front(15+u+a*.095,3.61+a,-71.411,.415,.138,white)
  }
  for(let j=0;j<6;j++)box(15,2.46-j*.167,-71.34+j*.37,9.28,.19,.427,0xe8c39a)
  for(let j=0;j<6;j++){
   const u=22+j*1.35
   box(u,5.97,-80.9,.082,1.89,.082,0x846242)
  }
  walls.push([15,-70.21,4.92,1.06])
  for(let i=0;i<46;i++){
   const a=-89+rnd()*181,b=-53-rnd()*14.1
   if(Math.abs(a)<3||a<-23&&a>-71&&b<-58||Math.abs(a-15)<6)continue
   parasol(a,b,.86+.53*rnd(),colors[i%5])
  }
 }else if(!port){
  // La Torche: windswept pines behind the dunes; landmarks.js builds the rest.
  for(const x of [-48,8,16,74,82])pine(x,-122,5.5)
 }
 gardens(root,null,height,{trees,lac:ocean,torche:!ocean&&!port,port})
 const g=new T.BufferGeometry()
 for(const [k,v,n] of [['position',xyz,3],['tint',rgb,3],['kind',type,1]])g.setAttribute(k,new T.Float32BufferAttribute(v,n))
 g.setIndex(idx);g.computeVertexNormals()
 const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...uniforms,...surfaces(3)},side:T.DoubleSide,
  vertexShader:`
    attribute float kind;attribute vec3 tint;
    varying float k;varying vec3 p,n,c;
    void main(){p=position;n=normal;c=tint;k=kind;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}
  `,fragmentShader:`
    varying float k;varying vec3 p,n,c;uniform sampler2D tex;
    ${slots(3)}
    void main(){
     vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;
     float d=distance(cameraPosition,p);
     vec2 q=vec2(p.x+.62*p.z,p.y+.53*p.z);
     vec4 grain=texture2D(tex,q*.187);
     vec3 col=c*(.74+.28*max(0.,dot(N,normalize(vec3(.58,.8,.42))))+.071*N.y);
     if(k>.5&&k<1.5&&d<42.){
      vec3 T=abs(N.x)>.88?vec3(0.,0.,1.):vec3(1.,0.,0.);
      col=mix(col,surface(lime0,lime1,lime2,vec2(dot(p,T),dot(p,cross(N,T)))*.32,p,N,T,c*1.58,.0,.004,.39),.37*(1.-smoothstep(27.,42.,d)));
     }
     if(k>1.5&&k<2.5){
      vec2 tiles=vec2(p.x+p.z*.11,p.z)*vec2(4.3,3.7);
      col*=.94+.16*cos(6.283*tiles.x)-.27*step(.91,fract(tiles.y))+.21*(grain.a-.5);
     }
     if(k>2.5&&k<3.5){
      vec3 R=reflect(normalize(p-cameraPosition),N);
      float stripe=step(.73,fract(p.x*.953))*.061;
      col=c*(.51+.51*smoothstep(-.44,.32,R.y))+.16*grain.g+stripe;
      col+=vec3(.29,.33,.31)*smoothstep(-.095,.24,R.y);
      col+=vec3(.92,.68,.38)*pow(max(0.,dot(R,normalize(vec3(-.25,.25,1.)))),115.);
     }
     if(k>3.5&&k<4.5){
      float leaves=texture2D(tex,q*.46+.018*grain.ga).a;
      if(.49*grain.g+.23*grain.a+.28*leaves<.376)discard;
      col*=.21+.69*grain.a+.61*grain.g+.49*leaves;
     }
     if(k>4.5&&k<5.5)col*=.9+.08*cos(p.y*79.);
     if(k>5.5){
      vec2 delta=vec2(mod(p.x+6.,12.)-6.,p.z+83.);
      col*=1.-.33*exp(-abs(delta.x+delta.y*.74)*6.-abs(delta.y)*.72);
      vec2 uv=fract(p.xz*vec2(.82,1.37));
      col*=.87+.21*grain.a+.07*grain.r-.092*step(min(uv.x,uv.y),.016);
      col*=1.-.22*smoothstep(93.,100.,-p.z);
     }
     if(p.z< -96.&&p.y>9.)col*=.83+.17*smoothstep(.03,.46,fract((p.y+.15)*.327));
     col*=.964+.073*grain.a;
     gl_FragColor=vec4(mix(col,vec3(.76,.889,.96),.44*smoothstep(22.,161.,d)),1.);
    }`}))
 root.add(mesh)
 if(ids.length){
  const sg=new T.BufferGeometry()
  sg.setAttribute('position',new T.Float32BufferAttribute(textPos,3));sg.setAttribute('uv',new T.Float32BufferAttribute(st,2));sg.setIndex(ids)
  const map=new T.CanvasTexture(signs);map.colorSpace=T.SRGBColorSpace
  root.add(new T.Mesh(sg,new T.MeshBasicMaterial({map})))
 }
 return mesh
}
