import * as T from 'three'
const V=T.Vector3, mat=(color,roughness=.54)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide})
const skin=mat(0xb56340),dark=mat(0x171114),suit=mat(0x101c27),panel=mat(0x263645),red=mat(0xff531e),white=mat(0xffffef),sole=mat(0x141b22)
function mesh(parent,g,m){
 const o=new T.Mesh(g,m);parent.add(o);return o
}
function sphere(parent,m,x,y,z,w,h,d){
 const o=mesh(parent,new T.SphereGeometry(1,18,14),m)
 o.scale.set(w,h,d);o.position.set(x,y,z);return o
}
// Cross sections along a bone, with variable elliptical radii
function loft(parent,m,start,end,rings){
 const a=new V(...start),dir=new V(...end).sub(a)
 const pts=[],idx=[],count=24
 rings.forEach(([f,r,s=r,u=0,v=0],j)=>{
  for(let i=0;i<count;i++){
   const k=i+j*count,l=(i+1)%count+j*count,phi=i*Math.PI*2/count
   pts.push(u+r*Math.cos(phi),f*dir.length(),v+s*Math.sin(phi))
   if(j)idx.push(k-count,k,l-count,l-count,k,l)
  }
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 const o=mesh(parent,geo,m);o.position.copy(a);o.quaternion.setFromUnitVectors(new V(0,1,0),dir.normalize());return o
}
function limb(p,m,a,b,r,s){
 return loft(p,m,a,b,[[-.09,0],[0,r*.91],[.24,r],[.6,(s+r)*.49],[.9,s],[1,s*.87],[1.08,0]])
}
export function makeSurfer(){
 const board=new T.Group(),body=new T.Group()
 board.add(body)
 const outline=[[-1.09,.004,.145],[-.96,.102,.087],[-.74,.19,.04],[-.4,.245,.01],[0,.258,0],[.4,.239,.002],[.76,.188,.014],[.96,.146,.039],[1,.09,.04]]
 const shape=outline.map(([z,w,y])=>[(z+1.09)/2.09,w,.052,y*0,y])
 const deck=loft(board,white,[0,0,-1.09],[0,0,1],shape)
 deck.rotation.x=Math.PI/2
 // The local Z axis points down when the board is horizontal
 deck.scale.z=-1
 for(const sign of [-1,1]){
  const curve=new T.CatmullRomCurve3(outline.map(([z,w,y])=>new V(w*sign,y,z)))
  mesh(board,new T.TubeGeometry(curve,48,.015,8,false),red)
 }
 for(let z of [-.68,-.58,.22]){const stripe=mesh(board,new T.BoxGeometry(z<0?.36:.465,.012,z==-.68?.104:.035),red);stripe.position.set(0,z<0?.084:.052,z);stripe.rotation.y=.18}
 sphere(board,sole,0,.052,.59,.19,.027,.39)
 const arms=[],hips=[.075,.634,.106],neck=[-.168,1.116,-.097]
 loft(body,suit,hips,neck,[[0,.121,.172],[.18,.117,.148],[.36,.108,.152],[.72,.143,.206],[.89,.129,.218],[1,.088,.139],[1.03,0]])
 sphere(body,suit,...hips,.139,.154,.194)
 limb(body,skin,[-.17,1.078,-.1],[-.195,1.25,-.149],.081,.067)
 limb(body,suit,[-.148,1.056,-.08],[-.183,1.15,-.115],.113,.09)
 const head=new T.Group()
 body.add(head);head.position.set(-.209,1.272,-.185);head.rotation.set(.16,.33,-.03)
 sphere(head,skin,0,0,0,.103,.128,.112)
 sphere(head,skin,0,-.049,-.038,.087,.089,.092)
 sphere(head,skin,0,-.023,-.117,.021,.029,.031)
 sphere(head,dark,0,.052,.018,.116,.114,.122)
 for(const s of [-1,1]){
  sphere(head,skin,s*.098,-.018,.006,.02,.034,.023)
  sphere(head,dark,s*.042,.003,-.109,.032,.009,.01)
 }
 for(let i=0;i<55;i++){
  const p=i*2.39996,h=i/55,r=Math.sqrt(1-h*h)
  sphere(head,dark,.097*Math.cos(p)*r,.062+.091*h+.017*Math.sin(13*i),.105*Math.sin(p)*r+.019,.039,.037,.044)
 }
 for(const s of [-1,1]){
  const back=s>0
  const joint=[.078,.636,.109+s*.091],knee=back?[-.236,.32,.236]:[-.267,.445,-.391],ankle=back?[.04,.146,.547]:[.017,.134,-.331]
  limb(body,suit,joint,knee,.119,.079)
  sphere(body,suit,...knee,.081,.084,.085)
  limb(body,suit,knee,ankle,.079,.045)
  limb(body,panel,knee,new V(...knee).lerp(new V(...ankle),.27).toArray(),.081,.08)
  const foot=sphere(body,skin,ankle[0]-.053,.11,ankle[2]-.028,.131,.052,.058);foot.rotation.y=back?-.12:-.58
  const shoulder=[-.155,1.063,-.096+s*.196],elbow=back?[-.34,.919,.389]:[-.309,.962,-.599],wrist=back?[-.553,.799,.548]:[-.513,1.004,-.82]
  const pivot=new T.Group(),arm=new T.Group()
  pivot.position.set(...shoulder);arm.position.copy(pivot.position).negate()
  pivot.add(arm);body.add(pivot);arms.push(pivot)
  sphere(arm,red,...shoulder,.098,.101,.1)
  limb(arm,suit,shoulder,elbow,.089,.061)
  limb(arm,red,shoulder,new V(...shoulder).lerp(new V(...elbow),.52).toArray(),.096,.084)
  sphere(arm,suit,...elbow,.061,.061,.063)
  limb(arm,suit,elbow,wrist,.067,.036)
  const knuckles=[wrist[0]-.064,wrist[1]-.031,wrist[2]+s*.056]
  limb(arm,skin,wrist,knuckles,.036,.042)
  for(let f=-2;f<3;f++){
   const base=[knuckles[0]+f*.01,knuckles[1],knuckles[2]+s*f*.012]
   limb(arm,skin,base,[base[0]-.066+f*.01,base[1]-.039+f*.006,base[2]+s*(.035+f*.009)],.011,.008)
  }
 }
 const stripe=limb(body,red,[-.149,1.097,-.279],[-.149,1.097,.088],.081,.083)
 const zip=mesh(body,new T.TubeGeometry(new T.CatmullRomCurve3([new V(-.06,1.14,-.066),new V(.04,.987,.0),new V(.158,.782,.083)]),12,.007,6,false),panel)
 return {board,body,arms,head}
}
