import * as T from 'three'
import {uniforms} from './ocean.js'

// Low-resolution mirrored view of nearby objects, refracted by the ocean normals.
export function reflections(renderer,scene,camera,coastMesh,boat,riders,gates){
 const target=new T.WebGLRenderTarget(640,360,{depthBuffer:true})
 target.texture.colorSpace=T.SRGBColorSpace
 const mirror=new T.PerspectiveCamera(),flip=new T.Matrix4().makeScale(1,-1,1)
 const vp=new T.Matrix4(),old=new T.Color()
 uniforms.mirrorMap={value:target.texture}
 uniforms.mirrorMatrix={value:vp}
 for(const group of [coastMesh,boat,...riders.map(r=>r.board),...gates.map(g=>g.group)]){
  group.traverse(o=>o.layers.enable(1))
 }
 mirror.layers.set(1)
 for(const o of scene.children)if(o.isLight)o.layers.enable(1)
 return ()=>{
  camera.updateMatrixWorld()
  mirror.matrixAutoUpdate=false
  mirror.matrix.multiplyMatrices(flip,camera.matrixWorld)
  mirror.matrixWorldNeedsUpdate=true
  mirror.updateMatrixWorld(true)
  mirror.projectionMatrix.copy(camera.projectionMatrix)
  mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
  vp.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
  const alpha=renderer.getClearAlpha()
  renderer.getClearColor(old)
  renderer.setClearColor(0,0)
  renderer.setRenderTarget(target)
  renderer.shadowMap.enabled=false
  renderer.render(scene,mirror)
  renderer.shadowMap.enabled=true
  renderer.setRenderTarget(null)
  renderer.setClearColor(old,alpha)
 }
}
export function sparkle(scene){
 const geo=new T.BufferGeometry(),dots=[]
 for(let i=0;i<126;i++)dots.push(Math.random(),Math.random(),Math.random())
 geo.setAttribute('position',new T.Float32BufferAttribute(dots,3))
 const u={life:{value:1},origin:{value:new T.Vector3()},tint:{value:new T.Color()},px:{value:1}}
 const points=new T.Points(geo,new T.ShaderMaterial({
  uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
  uniform float life,px;
  uniform vec3 origin;
  varying float opacity;
  void main(){
   vec3 r=position;
   float a=6.283*r.x;
   float l=.91+life*(1.+r.y*2.7);
   vec3 p=origin+vec3(l*cos(a),l*sin(a)+life*(r.z*1.6-2.8*life),life*(3.6+1.6*r.z));
   vec4 eye=viewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*eye;
   gl_PointSize=clamp(px*(.018+r.z*.026)/max(.4,-eye.z),1.,20.);
   opacity=(1.-life)*(1.-life)*(.4+r.z);
  }`,
  fragmentShader:`
  uniform vec3 tint;
  varying float opacity;
  void main(){
   float d=distance(gl_PointCoord,vec2(.5))*2.;
   gl_FragColor=vec4(tint+vec3(.39),opacity*(1.-smoothstep(.0,.93,d)));
  }`
 }))
 points.frustumCulled=false;points.renderOrder=8;points.visible=false
 scene.add(points)
 return {
  launch(p,blue){
   u.life.value=0;u.origin.value.copy(p)
   u.tint.value.set(blue?0x2fe5ff:0xff9a32)
  },
  update(dt,h,active){
   u.px.value=h
   u.life.value=active?u.life.value+dt*1.24:1
   points.visible=u.life.value<1
  }
 }
}
// Water beads cling briefly to the sides of the lens after landing.
export function droplets(scene){
 const geo=new T.BufferGeometry(),data=[]
 for(let i=0;i<45;i++)data.push((i%2?1:-1)*(.49+.51*Math.random()),Math.random()*1.92-.96,Math.random())
 geo.setAttribute('position',new T.Float32BufferAttribute(data,3))
 const u={age:{value:1},h:{value:1}}
 const beads=new T.Points(geo,new T.ShaderMaterial({
  uniforms:u,transparent:true,depthTest:false,depthWrite:false,
  vertexShader:`
   uniform float age,h;
   varying float opacity,r;
   void main(){
    r=position.z;
    gl_Position=vec4(position.xy-vec2(0.,age*age*(.27+r*.46)),0.,1.);
    gl_PointSize=max(1.,h*(.007+.04*r*r));
    opacity=(1.-age)*.84;
   }`,
  fragmentShader:`
   varying float opacity,r;
   void main(){
    vec2 p=gl_PointCoord*2.-1.;
    p.x*=1.+.21*r;
    float d=length(p);
    float rim=smoothstep(.55,.95,d);
    float spec=1.-smoothstep(.0,.27,length(p+vec2(.34,.48)));
    vec3 col=mix(vec3(.02,.18,.22),vec3(.96,.99,1.),smoothstep(-.4,.75,p.y)+spec);
    gl_FragColor=vec4(col,opacity*(.13+.54*rim+spec)*(1.-smoothstep(.79,1.,d)));
   }`
 }))
 beads.frustumCulled=false;beads.renderOrder=10;beads.visible=false;scene.add(beads)
 return (dt,height,landed,active)=>{
  u.h.value=height
  u.age.value=active?(landed?0:u.age.value+dt*.98):1
  beads.visible=u.age.value<1
 }
}
