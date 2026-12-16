import * as T from 'three'
import maps from './materials.json'
// Poly Haven CC0. Each material uses sRGB colour, OpenGL normals and AO/roughness/height.
const names=['sand','path','lawn','lime','slates','masonry','timber','cliff','chips']
const loaded=new Map()
export function surfaces(...ids){
 const u={}
 for(const i of ids){
  const key=names[i]
  if(!loaded.has(i)){
   const textures=maps[i].map((src,j)=>{
    const tex=new T.TextureLoader().load('data:image/webp;base64,'+src)
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.anisotropy=j===0?4:2
    return tex
   })
   loaded.set(i,textures)
  }
  loaded.get(i).forEach((value,j)=>u[key+j]={value})
 }
 return u
}
export const brdf=`
 // RGB inputs and outputs in the working display space of the coastal shaders.
 // Evaluate a dielectric GGX lobe and a Lambert term in linear light.
 vec3 surface(sampler2D baseMap,sampler2D normalMap,sampler2D properties,vec2 uv,
              vec3 positionWS,vec3 normalWS,vec3 tangentWS,vec3 tint,float damp,float depth,float strength){
  vec3 N=normalize(normalWS);
  vec3 T=normalize(tangentWS-dot(tangentWS,N)*N);
  vec3 B=cross(N,T);
  vec3 V=normalize(cameraPosition-positionWS);
  vec3 arm=texture2D(properties,uv).rgb;
  vec2 slope=vec2(dot(V,T),dot(V,B));
  uv+=slope*depth*(arm.b-.5)/max(.4,dot(N,V));
  vec3 albedo=texture2D(baseMap,uv).rgb*tint;
  vec3 detail=texture2D(normalMap,uv).rgb*2.-1.;
  vec3 n=normalize(N*max(.35,detail.z)+strength*(T*detail.x+B*detail.y));
  float rough=clamp(arm.g*(1.-damp*.81),.17,.98);
  float occlusion=.28+.72*arm.r;
  vec3 L=normalize(vec3(.48,.59,-.76));
  vec3 H=normalize(V+L);
  float nl=max(dot(n,L),0.), nv=max(dot(n,V),.035);
  float nh=max(dot(n,H),0.),vh=max(dot(V,H),.0);
  float a=rough*rough,a2=a*a,den=nh*nh*(a2-1.)+1.;
  float D=a2/(3.141593*den*den+.00001);
  float k=(rough+1.)*(rough+1.)*.125;
  float vis=.25/((nv*(1.-k)+k)*(nl*(1.-k)+k));
  float F=.04+.96*pow(1.-vh,5.);
  float sky=.52+.19*n.y;
  vec3 light=mix(vec3(1.,.736,.487),vec3(.86,.923,1.),brittany);
  vec3 diffuse=albedo*albedo*(1.-.49*damp);
  vec3 skyLight=vec3(.8,.897,1.08)*sky*occlusion;
  vec3 direct=(diffuse*(1.-F)+3.14159*F*D*vis)*light*nl*1.02;
  vec3 R=reflect(-V,n);
  float grazing=pow(1.-nv,4.);
  vec3 horizon=mix(vec3(1.,.56,.34),vec3(.52,.7,1.),brittany);
  vec3 env=mix(horizon,vec3(.21,.41,.69),smoothstep(.0,.66,R.y));
  vec3 reflection=env*(.038+grazing*.72)*(1.-rough*.92)*occlusion;
  vec3 linear=diffuse*skyLight+direct+reflection;
  return sqrt(max(linear,vec3(0.))/(1.+max(vec3(0.),linear-.73)*.86));
 }
`
export const slots=(...ids)=>'uniform float brittany;\n'+ids.map(i=>'uniform sampler2D '+names[i]+'0,'+names[i]+'1,'+names[i]+'2;').join('\n')+brdf


// Start decoding while the menu loads. WebGL uploads each set only at first use.
surfaces(0,1,2,3,4,5,6)
