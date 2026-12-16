import {surfaces,slots} from './pbr.js'
import * as T from 'three'
import {uniforms} from './ocean.js'

// Build the village in metres. Material coordinates are local to each face.
export function village(root,height){
 let seed=432
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let anchor
 const local=[],xyz=[],rgb=[],uv=[],kind=[],indices=[],gardens=[],houses=[]
 function quad(a,b,c,d,paint,type=0,light=1){
  const offset=kind.length
  const w=Math.hypot(...b.map((x,j)=>x-a[j])),h=Math.hypot(...d.map((x,j)=>x-a[j]))
  for(const p of [a,b,c,d]){
   xyz.push(...p);local.push(p[0]-anchor.x,p[1]-anchor.y,p[2]-anchor.z,anchor.W)
   rgb.push((paint>>16)/255*light,((paint>>8)&255)/255*light,(paint&255)/255*light)
   kind.push(type)
  }
  uv.push(0,0,w,0,w,h,0,h)
  indices.push(offset,offset+1,offset+2,offset,offset+2,offset+3)
 }
 function box(x,y,z,w,h,d,col,type=0,tilt=0){
  const p=[]
  for(let i=0;i<8;i++){
   const u=(i&1?.5:-.5)*w,v=(i&2?.5:-.5)*h
   p.push([x+u*Math.cos(tilt)-v*Math.sin(tilt),y+u*Math.sin(tilt)+v*Math.cos(tilt),z+(i&4?.5:-.5)*d])
  }
  for(const [a,b,c,f,l] of [[4,5,7,6,1],[1,0,2,3,.75],[0,4,6,2,.77],[5,1,3,7,.94],[6,7,3,2,1.21],[0,1,5,4,.46]]){
   quad(p[a],p[b],p[c],p[f],col,type,l)
  }
 }
 const zinc=0x323d49,slate=0x425266,stone=0x969184,ivory=0xfffae7,oak=0x634936
 const paints=[0x235773,0x457979,0x7f382f,0x213f5b,0x466459]
 for(let i=-7;i<=7;i++){
  const x=i*9.15+.6*Math.sin(i*2),z=-98.4-rand()*2.2
  const y=height(x,z)+.23,W=3.33+rand()*.65,D=5.8
  const loft=i%3===0,H=loft?3.04:4.85+rand()*.4
  const tint=paints[(i+7)%5],wall=i%4===2?0xb6ab99:rand()>.42?0xf9f3de:0xe1e2d9
  anchor={x,y,z,W,H};houses.push(anchor)
  const block=(u,v,t,w,h,d,col,m=0,r=0)=>box(x+u,y+v,z+t,w,h,d,col,m,r)
  block(0,H*.5-.53,-D*.5,2*W,H+1.06,D,wall,wall===0xb6ab99?2:1)
  block(0,-.285,-D*.5,2*W+.09,1.32,D+.09,stone,2)
  block(0,.39,.042,W*2,.087,.08,0xb9b5ae)
  const ridge=H+2.42
  for(const side of [-1,1]){
   const edge=x+side*(W-.001)
   quad([edge,y+H,z],[edge,y+H,z-D],[edge,y+ridge,z-D*.5],[edge,y+ridge,z-D*.5],wall,8)
   const f=z-D*.5+side*(D*.5+.32)
   quad([x-W-.27,y+H-.19,f],[x+W+.27,y+H-.19,f],[x+W+.27,y+ridge,z-D*.5],[x-W-.27,y+ridge,z-D*.5],slate,3)
   block(0,H-.23,f-z,2*W+.58,.14,.123,zinc)
   block(side*(W-.11),H*.49,.13,.076,H,.1,0x35444b)
   for(let j=0;j<H/.28-.55;j++)block(side*(W-.16),.14+j*.28,.018,j%2?.37:.25,.272,.058,0xbab5a8,2)
   for(let j=0;j*1.35+.55<H;j++)block(side*(W-.11),.41+j*1.35,.143,.11,.041,.14,zinc)
  }
  block(0,H-.207,.09,W*2+.21,.21,.23,0xcccbbe)
  block(0,ridge,-D*.5,W*2+.59,.15,.25,0x273342)
  const cx=(i%2?1:-1)*(W-.53)
  block(cx,ridge-.39,-D*.5,.68,2.4,.85,0xbdb6a8,2)
  block(cx,ridge+.8,-D*.5,.81,.14,.94,zinc)
  for(const u of [-.16,.16])block(cx+u,ridge+.988,-D*.5,.187,.3,.234,0x813e30)
  function windowAt(u,v,t,w,h,shutters,lit){
   // Local reveals, stone lintels, painted jambs and rails.
   const trim=(a,b,c,s,f,d,col,m=0,r=0)=>block(u+a,v+b,t+c,s,f,d,col,m,r)
   trim(0,0,.029,w+.25,h+.26,.068,0x858585,2)
   trim(0,.004,.064,w+.079,h+.09,.107,0x1e2932)
   trim(0,0,.118,w,h,.025,lit?0xffc780:0x233d52,lit?5:4)
   for(const a of [-1,1]){
    trim(a*(w*.5-.006),0,.147,.072,h+.08,.075,ivory)
    trim(0,a*h*.5,.147,w+.071,.059,.071,ivory)
    trim(0,a*h*.166,.148,w,.028,.05,ivory)
    if(shutters){
     const x=a*(w*.78+.12)
     trim(x,0,.082,w*.48,h+.065,.1,tint,6)
     for(const k of [-1,1]){
      trim(x+k*w*.21,0,.147,.058,h+.072,.049,tint)
      trim(x,k*h*.43,.147,.49*w,.079,.047,tint)
      trim(x,k*h*.34,.17,w*.31,.029,.045,zinc)
     }
    }
   }
   trim(0,0,.151,.044,h,.061,ivory)
   trim(0,-h*.5-.092,.149,w+.38,.122,.38,0xcac5b9,2)
   trim(0,h*.5+.094,.102,w+.29,.146,.204,0xc2bdb2,2)
  }
  for(const a of [-1,1]){
   const u=a*W*.59
   windowAt(u,1.52,0,1.02,1.295,true,rand()<.34)
   if(!loft)windowAt(u,3.664,0,.895,1.123,rand()>.28,rand()<.31)
   else{
    // Slate-cheeked dormer breaking the roofline.
    block(u,H+.49,-.77,1.33,1.48,1.58,zinc,3)
    windowAt(u,H+.5,.03,.75,.854,false,rand()<.42)
    for(const s of [-1,1])block(u+.387*s,H+1.345,-.8,.935,.122,2.16,slate,3,-.48*s)
    quad([x+u-.66,y+H+1.17,z+.032],[x+u+.66,y+H+1.17,z+.032],[x+u,y+H+1.53,z+.032],[x+u,y+H+1.53,z+.032],ivory)
   }
  }
  if(!loft&&i%2)windowAt(0,3.66,0,.72,1.126,false,false)
  block(0,1.159,.062,1.435,2.35,.136,stone,2)
  block(0,1.114,.14,1.117,2.193,.067,tint,7)
  for(const a of [-1,1]){
   block(a*.529,1.14,.197,.09,2.25,.094,tint)
   for(const v of [.43,1.029])block(a*.226,v,.184,.365,.427,.04,tint)
   block(a*.217,1.766,.189,.384,.63,.03,0x325066,4)
  }
  for(const v of [.105,.727,1.39,1.778,2.14])block(0,v,.21,1,.053,.053,tint)
  block(.392,1.04,.254,.128,.048,.122,0xecc17b)
  block(0,2.337,.103,1.55,.208,.281,0xc6c0b8,2)
  for(let k=0;k<3;k++)block(0,-.095-k*.14,.257+k*.31,1.55+.25*k,.19,.52,0xaaa79a,2)
  block(.929,2.005,.177,.169,.265,.182,0xffcf82,5)
  for(const v of [1.859,2.162])block(.929,v,.17,.262,.064,.263,zinc)
  // Low garden walls with gaps at the paths and crooked timber gates.
  for(const a of [-1,1]){
   const end=W+.29,start=1.16,gz=z+1.83
   for(let j=0;j<5;j++){
    const len=(end-start)/5,u=x+a*(start+(j+.5)*len),hh=height(u,gz)
    box(u,hh+.205,gz,len+.012,.82,.39,stone,2)
    box(u,hh+.638,gz,len+.015,.102,.456,0xb8b4a7,2)
   }
   gardens.push([x+a*(W-.91),z+1.29],[x+a*1.52,z+2.24])
   for(let j=0;j<2;j++){
    const u=x+a*(j?end:start),v=height(u,gz)
    box(u,v+.366,gz,.468,.96,.46,stone,2)
    box(u,v+.86,gz,.55,.105,.55,0xd3cfc5)
   }
  }
  if(i%2===0)for(let k=0;k<2;k++){
   const u=x+W+.9,v=z-.3
   box(u,y+.12+k*.43,v,1.76,.115,.118,oak,7)
   box(u-.8+k*1.6,y+.159,v,.136,1.26,.158,oak)
  }
 }
 const g=new T.BufferGeometry()
 for(const [label,arr,count] of [['position',xyz,3],['tint',rgb,3],['uv',uv,2],['kind',kind,1],['house',local,4]])g.setAttribute(label,new T.Float32BufferAttribute(arr,count))
 g.setIndex(indices)
 const m=new T.ShaderMaterial({uniforms:{...uniforms,...surfaces(3,4,5,6)},side:T.DoubleSide,
 vertexShader:`
 attribute vec4 house;varying vec4 loc;attribute vec3 tint;attribute float kind;
 varying vec3 pos,col;varying vec2 st;varying float id;
 void main(){loc=house;col=tint;pos=position;st=uv;id=kind;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec3 pos,col;varying vec2 st;varying float id;
 varying vec4 loc;
 uniform sampler2D tex;
 ${slots(3,4,5,6)}
 float recess(vec2 p,vec2 size,float blur){
  return 1.-smoothstep(0.,blur,length(max(abs(p)-size,0.)));
 }
 float hash(vec2 p){return fract(sin(dot(mod(p,251.),vec2(12.54,34.41)))*1576.1);}
 void main(){
  vec3 c=col;
  vec2 q=vec2(pos.x+pos.z*.68,pos.y+pos.z*.24);
  vec4 a=texture2D(tex,q*.053),b=texture2D(tex,q*.262),d=texture2D(tex,q*.49);
  float weather=.7*a.g+.3*b.g;
  float dist=distance(cameraPosition,pos);
  float grit=(b.a-.5)*.24+(d.r-.5)*.135;
  vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
  if(id<.5)c*=.985+.49*grit;
  else if(id<1.5){
   float base=smoothstep(.86,2.35,st.y+weather*.68);
   c*=.85+weather*.22+.61*grit;
   c*=mix(vec3(.54,.55,.5),vec3(1.),base);
   c-=vec3(.069,.048,.032)*smoothstep(.59,.82,a.g+.24*b.a);
  }else if(id<3.5){
   bool slate=id>2.5;
   vec2 f=slate?st*vec2(4.6,6.6):q*vec2(2.6,4.4)+.135*(b.ga-.5);
   f.x+=mod(floor(f.y),2.)*.5;
   vec2 local=fract(f);
   float rim=slate?min(local.y,min(local.x,1.-local.x)):min(min(local.x,1.-local.x),min(local.y,1.-local.y));
   float edge=1.-smoothstep(.021,.071,rim);
   float relief=smoothstep(.85,.96,local.y)*(1.-edge);
   float fade=1.-smoothstep(.2,.8,max(fwidth(f.x),fwidth(f.y)));
   c*=.86+grit*1.74+.23*weather+fade*((hash(floor(f))-.5)*.32-.42*edge+.165*relief);
   if(slate)c+=vec3(.055,.078,.099)*max(0.,n.y);
  }else if(id<5.5){
   vec3 eye=normalize(cameraPosition-pos);
   float shine=smoothstep(-.05,.14,-eye.y+.12*(a.g-.5)+.043*sin(st.x*30.));
   float curtain=smoothstep(.65,.97,abs(sin(st.x*3.65+1.46)));
   c=id>4.5?vec3(1.05,.682,.31)*(.78+.18*sin(st.x*44.)+.17*weather):mix(c*.46,vec3(.55,.662,.79),shine*(weather*.56+.29)+.075);
   c+=vec3(.117,.091,.065)*curtain;
   c+=.1*(1.-abs(n.z));
  }else if(id>7.5){c*=.85+weather*.22+.61*grit;}else{
   float k=id<6.5?st.y*16.:st.x*9.;
   c*=.69+.38*fract(k)+grit+.18*weather;
  }
  float nearDetail=1.-smoothstep(16.,44.,dist);
  if(nearDetail>0.&&dist>.01){
   vec3 tangent=abs(n.x)>.85?vec3(0.,0.,-sign(n.x)):vec3(1.,0.,0.);
   vec2 wallUV=vec2(dot(pos,tangent),dot(pos,cross(n,tangent)));
   if(id>.5&&id<1.5||id>7.5){
    vec3 plaster=surface(lime0,lime1,lime2,wallUV*.367,pos,n,tangent,vec3(2.05,2.23,2.84)*col,.0,.004,.92);
    c=mix(c,plaster,nearDetail*.79);
   }else if(id>1.5&&id<2.5){
    vec3 rock=surface(masonry0,masonry1,masonry2,wallUV*.313,pos,n,tangent,vec3(1.31,1.47,1.79)*col*1.63,.02,.025,.97);
    c=mix(c,rock,.88*nearDetail);
   }else if(id>2.5&&id<3.5){
    vec3 roof=surface(slates0,slates1,slates2,st*.28,pos,n,tangent,vec3(.497,.691,.931),.15,.016,1.);
    c=mix(c,roof,nearDetail*.95);
   }else if(id>5.5&&id<7.5){
    vec3 paint=surface(timber0,timber1,timber2,st.yx*.53,pos,n,tangent,3.8*col,.06,.008,.68);
    c=mix(c,paint,nearDetail*.61);
   }
  }
  vec2 rel=vec2(abs(loc.x)-loc.w*.59,loc.y);
  float nearWall=smoothstep(-.52,0.,loc.z)*(1.-smoothstep(.028,.13,loc.z));
  float nearEdge=1.-smoothstep(.0,.54,loc.w-abs(loc.x));
  float eave=1.-smoothstep(0.,.61,abs(loc.y-4.91));
  float ao=max(recess(rel-vec2(-.045,1.42),vec2(1.09,.711),.26),recess(loc.xy-vec2(-.06,1.02),vec2(.73,1.24),.32));
  ao=max(ao,recess(rel-vec2(-.055,3.575),vec2(.893,.61),.3));
  ao*=nearWall;
  ao=max(ao,.71*nearEdge*nearWall);
  ao=max(ao,.84*(1.-smoothstep(-.16,.65,loc.y)));
  ao=max(ao,.78*eave*nearWall);
  if(id>1.5&&id<2.5)ao*=.59;
  if(loc.z<-.12&&abs(n.x)>.6)ao=max(ao,.42);
  if(id>3.5&&id<5.5)ao*=.35;
  c*=mix(vec3(.94,.955,1.),vec3(.47,.523,.602),ao)*(.92+.08*weather);
  vec3 lantern=loc.xyz-vec3(.929,2.01,.22);
  c+=vec3(.65,.296,.071)*exp(-length(lantern)*3.9);
  c=mix(c,vec3(.32,.425,.54),.146*(1.-smoothstep(0.,2.8,loc.y)));
  c+=vec3(.075,.051,.035)*max(0.,dot(n,normalize(vec3(.47,.75,-.4))));
  gl_FragColor=vec4(mix(c,vec3(.61,.679,.744),.023+.19*smoothstep(7.,42.,dist)+.42*smoothstep(29.,98.,dist)),1.);
 }`})
 const mesh=new T.Mesh(g,m)
 root.add(mesh)
 return {mesh,gardens,houses}
}

