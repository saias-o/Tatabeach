import * as T from 'three'
import {beachGrade,swashAt} from './session.js'

// Two rows shared by the sand and sea. The first is run-up, wet limit, flow,
// and residual foam. The second locates the two moving whitewater fronts.
const samples=1024,start=-140,spacing=.375
export function createSwash(uniforms){
 const data=new Uint16Array(samples*8),b=[]
 const map=new T.DataTexture(data,samples,2,T.RGBAFormat,T.HalfFloatType)
 map.magFilter=map.minFilter=T.LinearFilter
 uniforms.surfLine={value:map}
 uniforms.shoreShape={value:new T.Vector2()}
 return s=>{
  uniforms.shoreShape.value.set(s.spot,beachGrade(s.spot))
  for(let i=0;i<samples;i++){
   swashAt(s,start+spacing*i,b)
   for(let j=0;j<4;j++){
    data[i*4+j]=T.DataUtils.toHalfFloat(b[j])
    data[(samples+i)*4+j]=T.DataUtils.toHalfFloat(b[4+j])
   }
  }
  map.needsUpdate=true
 }
}

export const shoreUniforms=`
 uniform sampler2D surfLine;
 uniform vec2 shoreShape;
 vec4 surfRow(float x,float row){
  return texture2D(surfLine,vec2((x+${(.5*spacing-start).toFixed(5)})/${(spacing*samples).toFixed(1)},row));
 }
`

// Share the shoreward extension of the water surface with Session.water().
// Rollers flatten and turn into a shallow sheet as they climb the beach.
export const shoreVertex=shoreUniforms+`
 varying vec2 foamFront;
 vec2 roll(float z,float crest,float h){
  float d=crest-z,u=d/(d>0.?1.13:2.63);
  float foam=smoothstep(-6.,-.6,d)*(1.-smoothstep(.41,1.58,d));
  return vec2(h*exp(-u*u),foam*smoothstep(.0,.28,h));
 }
 vec3 shoal(vec2 p,float y){
  float z=p.y;
  vec4 fronts=surfRow(p.x,.75);
  vec2 mainRoll=roll(z,fronts.x,fronts.y);
  vec2 smallRoll=roll(z,fronts.z,fronts.w);
  float sheet=surfRow(p.x,.25).r;
  float level=y*(.19+.81*smoothstep(-42.,-33.,z))+
   (mainRoll.x+smallRoll.x)*smoothstep(-47.,-42.,z)+(1.-smoothstep(-44.,-38.,z))*sheet;
  return vec3(level,mainRoll.y,smallRoll.y);
 }
`

// Mirror the terrain's cross-shore section in the swash zone. The real mesh
// still depth-tests all the water, including the rocks and higher dunes.
export const shoreFragment=shoreUniforms+`
 varying vec2 foamFront;
 float beachBed(vec2 p){
  float x=p.x,z=p.y,spot=shoreShape.x;
  float shore=.82*sin(.113*x+spot)+.43*sin(.28*x+.7*spot)+.19*sin(.57*x-spot);
  float t=-44.-z;
  if(spot==5.)t-=smoothstep(126.,260.,abs(x))*27.;
  float bed=shoreShape.y*(t-shore*(1.-smoothstep(4.,8.,abs(t))));
  if(spot==0.||spot==3.)bed+=smoothstep(2.,25.,abs(x)-19.)*smoothstep(0.,9.,t)*
    (.6+.53*sin(.23*x+.32*z)+.27*cos(x*.61-z*.29));
  if(spot==5.)bed-=14.*smoothstep(194.,258.,abs(x));
  else if(spot==2.)bed-=10.*smoothstep(242.,302.,x);
  else if(spot==8.&&x<0.)bed-=14.*smoothstep(70.,101.,-x);
  else bed-=14.*smoothstep(107.,145.,abs(x));
  return bed;
 }
 // White crests, open lace, scattered bubbles and a thin sunlit rim.
 // Anchor the foam to the front as it advances and drains, not to the camera.
 void washColor(vec3 pos,vec3 N,float fres,inout vec3 col,inout float alpha){
  vec2 p=pos.xz;
  float z=p.y;
  vec4 line=surfRow(p.x,.25);
  float depth=pos.y-beachBed(p);
  if(depth>1.3&&z< -47.)return;
  float shore=1.-smoothstep(-41.,-36.5,z);
  float roller=max(foamFront.x,foamFront.y*.88);
  float shallow=1.-smoothstep(.08,1.02,depth);
  float sheet=1.-smoothstep(-44.,-39.,z);
  float shift=.78*line.x/shoreShape.y+.13*sin(time*1.35+.35*p.x);
  vec2 q=vec2(p.x+.16*sin(.7*z+time),z+shift*sheet+.32*line.z);
  vec4 drifts=texture2D(tex,q*.034+vec2(.014*time,0.));
  vec2 bent=q+.68*(drifts.ga-.5);
  vec4 mesh=texture2D(tex,bent*vec2(.081,.109)+vec2(0.,.062*time));
  vec4 pores=texture2D(tex,bent*.31+.059*mesh.ga+vec2(0.,.18*time));
  vec4 specks=texture2D(tex,bent*.83+.017*pores.ag);
  float rift=drifts.g-.5,fizz=pores.a-.5;
  // Deeper pockets of water hollow out the sheet. Two scales of cells
  // leave a bright network between them, then break up into small flecks.
  float edge=depth-.044+.132*(mesh.g-.5)+.095*fizz+.054*(specks.g-.5);
  float rim=1.-smoothstep(.009,.079,edge);
  float lace=1.-smoothstep(.013,.18,mesh.b+.1*fizz);
  float air=1.-smoothstep(.018,.19,pores.b+.08*(mesh.a-.5));
  float mass=.31*shallow+.16*sheet*line.a+.64*roller+.53*rim;
  float clusters=mass+.9*rift+.89*(mesh.g-.5)+.42*fizz;
  float foam=smoothstep(.43,.75,clusters+.23*lace+.18*air);
  foam=max(foam,(.52*lace+.37*air)*smoothstep(.13,.41,mass));
  float holes=smoothstep(.22,.6,pores.b+.48*(mesh.a-.54)+.37*(drifts.a-.5));
  float bubbles=smoothstep(.14,.55,specks.b+.35*(pores.a-.5));
  float froth=mix(.91,1.,specks.a)-.44*holes-.23*bubbles;
  foam=max(foam,rim*.92)*mix(froth,1.,.51*rim+.14*roller);
  float white=min(.7,.44*roller+.21*rim+.25*shallow*line.a);
  foam=mix(foam,1.,white*(.7+.5*mesh.g));
  float thin=shallow*(1.-smoothstep(.1,.98,foam));
  vec3 lagoon=mix(vec3(.108,.48,.48),vec3(.18,.72,.69),summer);
  vec3 reflected=mix(vec3(.77,.82,.86),vec3(.79,.92,.99),summer);
  col=mix(col,mix(lagoon,reflected,min(.93,fres+.16)),thin*.66);
  vec3 pearl=mix(vec3(.58,.73,.77),vec3(1.,.997,.97),
    clamp(.65+.25*N.y+.38*(mesh.g-.5)+.45*fizz,0.,1.));
  pearl+=vec3(.051)*rim+.18*(specks.a-.5);
  col=mix(col,pearl,foam);
  float glass=.16+.55*fres+.84*smoothstep(.015,.68,edge);
  float coverage=smoothstep(-.017,.022,edge)*min(1.,glass+.91*foam);
  alpha=mix(1.,coverage,shore);
 }
`

