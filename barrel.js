import * as T from 'three'
import {uniforms} from './ocean.js'
import {outside,lineup} from './session.js'
const O=outside.toFixed(2),L=lineup.toFixed(2)

// Matched to curlAt in session.js. The lower face remains the navigable heightfield.
export const shape=`
uniform float hollow[9],widths[9],mundaka;
float curl(float x,vec4 w,vec3 profileAt){
 float z=profileAt.x;
 float c=smoothstep(-34.,-24.,z)*(1.-smoothstep(8.+${O},19.+${O},z))*smoothstep(.46,.86,profileAt.y);
 vec4 path=x<w.y?paths[0]:paths[1];
 if(mundaka<.5||x<w.y)c*=smoothstep(13.,clamp(bankEdge(path,w.y,z),14.,36.),bankEdge(path,x,z));
 if(mundaka>.5){
  float along=w.y-x,launch=w.y-4.5+4.12*max(0.,${L}+2.-w.x);
  float front=min(launch,clamp(14.+(${L}+7.-w.x)*1.71,10.,72.));
  float tail=max(-9.,(${L}-w.x)*1.34);
  return c*smoothstep(tail-6.,tail+1.,along)*(1.-smoothstep(front-6.,front+4.,along));
 }
 float span=clamp(20.+(9.+${O}-z)*1.75,17.,72.);
 return c*(1.-smoothstep(span-7.,span+4.,abs(x-w.y)));
}
`
// The water of a hollow wave, shared by the overturning lip and the face that
// feeds it. t runs along the arc: negative down the face, 0 where the lip leaves
// the face, 1 at the foot of the curtain. Needs tex, time and sun.
export const skinStart=1.7,skinScale=.0685
export const skin=`
vec3 barrelSkin(float x,float t,vec3 N,vec3 V,out vec4 a,out vec4 b,out vec4 e,out float streak,out float vein,out float l,out vec3 n,out float glow){
 vec2 uv=vec2(x*.094,t*.45-.23*time);
 a=texture2D(tex,uv*vec2(.44,.55)+vec2(time*.013,0.));
 b=texture2D(tex,uv*vec2(2.3,.77)+.069*a.ga);
 e=texture2D(tex,uv*vec2(4.7,1.3)+.048*b.ga);
 streak=texture2D(tex,vec2(uv.x*5.,uv.y*.39)+.032*b.ag).a;
 vein=1.-smoothstep(.0,.13,b.b+.13*(a.a-.6));
 l=.52*a.g+.25*b.a+.23*e.g;
 n=normalize(N+vec3(b.g-.5,e.a-.5,a.g-.5)*.37);
 float edge=pow(1.-clamp(abs(dot(n,V)),0.,1.),2.6);
 float ray=pow(max(0.,dot(reflect(-V,n),sun)),24.);
 // Thin water near the top of the arc lets the light through.
 float thin=smoothstep(-.42,.32,t)*(1.-smoothstep(.62,.95,t));
 glow=smoothstep(.22,.84,l+.16*streak+.14*t+.09*thin);
 vec3 col=mix(vec3(.006,.092,.164),vec3(.008,.66,.65),glow);
 col=mix(col,vec3(.37,1.,.87),smoothstep(.55,1.,t)*(.18+.55*glow));
 col+=vec3(.02,.15,.13)*thin*glow;
 col+=vec3(.19,.42,.45)*(.23*vein+edge*.68+.41*streak*streak+.63*ray);
 // Deep blue in the hollow at Pipe, with light filtering through its lip.
 if(pipeline>.5){
  float backlight=smoothstep(.03,.46,t)*(.42+.58*glow);
  col*=mix(vec3(.39,.54,.73),vec3(.76,.91,1.),backlight);
  col+=vec3(.012,.068,.093)*smoothstep(.18,.63,t);
 }
 if(mundaka>.5){
  // Jade in the thin lip and bottle green along the shaded wall.
  float glass=smoothstep(.04,.62,t)*(.41+.59*glow);
  col*=mix(vec3(.47,.59,.56),vec3(.72,.79,.69),glass);
  col+=vec3(.18,.15,.07)*glass*glass+vec3(.0,.046,.054);
  float crest=smoothstep(.12,.35,t)*(1.-smoothstep(.41,.6,t));
  col+=vec3(.22,.31,.25)*crest*smoothstep(.15,.83,glow+.23*streak);
 }
 // Sky caught on the curve gives the arc its volume.
 float fres=pow(1.-clamp(abs(dot(n,V)),0.,1.),4.);
 col=mix(col,vec3(.62,.82,.93),.32*fres);
 col*=.86+.22*clamp(n.y*.5+.5,0.,1.);
 return col;
}`
export function buildBarrel(scene,functions){
 const material=new T.ShaderMaterial({
  uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,
  vertexShader:functions+`
   uniform int live[9];
   uniform sampler2D tex;
   varying vec3 waterPoint;
   varying vec4 layer;
   void main(){
    int k=live[gl_InstanceID];
    vec4 w=sets[k];
    if(hollow[k]<.5){gl_Position=vec4(3.,3.,3.,1.);return;}
    float x=w.y+position.x*156.;
    vec3 part=profile(w,x);
    float c=curl(x,w,part);
    float cc=sqrt(c),v=.5+position.y,t=v*(.15+.85*cc),lift=.35+.65*cc;
    float ripple=texture2D(tex,vec2(.123*x,.099*v-.16*time)).a-.5;
    float grain=texture2D(tex,vec2(.044*x+.01*time,.063*v-.07*time)).g-.5;
    float scale=widths[k];
    float h=part.y,base=surface(vec2(x,part.x-${skinStart.toFixed(2)}*scale)).x+.03;
    lift*=mix(.78,1.,smoothstep(1.,4.,h));
    if(mundaka>.5)base-=.14;
    vec2 P0,P1,P2,P3;float s;
    if(t<.25){
     s=t/.25;
     P0=vec2(${skinStart.toFixed(2)},base);P1=vec2(.82,base+1.3*lift);P2=vec2(-.12,h+.95*lift);P3=vec2(1.3,h+1.38*lift);
    }else{
     s=(t-.25)/.75;
     P0=vec2(1.3,h+1.38*lift);P1=vec2(3.75,h+2.1*lift);P2=vec2(6.95,h+.95*lift);P3=vec2(5.75,-.4);
    }
    float u=1.-s;
    vec2 P=u*u*u*P0+3.*s*u*u*P1+3.*s*s*u*P2+s*s*s*P3;
    float d=P.x,y=P.y,free=smoothstep(.0,.12,t);
    d+=free*t*(.55*grain+.23*ripple+.12*sin(x*.93+time*.87));
    y+=free*(t*(.73*grain+.31*ripple)+.076*sin(1.38*x-.71*part.x+time*1.7));
    waterPoint=vec3(x,y,part.x-d*scale);
    layer=vec4(x,t,c,v);
    gl_Position=projectionMatrix*viewMatrix*vec4(waterPoint,1.);
   }`,
  fragmentShader:`
   uniform sampler2D tex;
   uniform float time;
   uniform vec3 sun,player;
   uniform float pipeline,mundaka,crestFoam;
   varying vec3 waterPoint;
   varying vec4 layer;
   ${skin}
   void main(){
    float x=layer.x,t=layer.y,c=layer.z;
    vec3 V=normalize(cameraPosition-waterPoint);
    float dist=length(cameraPosition-waterPoint);
    vec3 N=normalize(cross(dFdx(waterPoint),dFdy(waterPoint)));
    vec4 a,b,e;float streak,vein,l,glow;vec3 n;
    vec3 col=barrelSkin(x,t,N,V,a,b,e,streak,vein,l,n,glow);
    float wash=smoothstep(.81,1.,t+.16*(e.g-.45))+.51*smoothstep(.59,.82,l+.12*vein)*smoothstep(.3,.6,t);
    wash+=smoothstep(.65,.97,layer.w)*smoothstep(.1,.67,1.-c)*1.3;
    // Lace of foam running down the falling curtain, thicker toward its foot.
    float lace=smoothstep(.5,.95,t)*smoothstep(.5,.78,.55*streak+.45*e.g+.25*t+.12*vein);
    wash+=lace*(.55+.6*smoothstep(.8,1.,t));
    // Whitewater where the barrel is still forming or closing, at both ends.
    float ends=1.-smoothstep(.2,.72,c);
    wash+=ends*smoothstep(.25,.75,t+.35*(a.g-.5)+.25*(e.a-.5))*1.4;
    float lit=.62+.38*clamp(dot(n,sun)+.3,0.,1.);
    vec3 froth=mix(vec3(.55,.73,.79),vec3(.985,.995,1.),lit)*(.88+.16*b.a);
    col=mix(col,froth,clamp(wash,0.,1.)*mix(crestFoam,1.,smoothstep(.66,.97,t)));
    col=mix(col,vec3(.72,.877,.96),.67*smoothstep(26.,110.,dist));
    float opacity=smoothstep(.01,.29,c)*(1.-smoothstep(.91,1.,layer.w)*(1.-smoothstep(.66,.93,c)));
    // Frayed foot instead of a clean cut where the lip meets the water.
    opacity*=1.-smoothstep(.9,1.,t)*smoothstep(.35,.75,e.g+.3*(b.a-.5));
    opacity*=smoothstep(.25,1.42,dist);
    // The sheet grows out of the face with the same water, so the join fades in.
    // At Mundaka keep the wall solid in the hollow, then feather the open end.
    float joinLength=mundaka>.5?mix(.126,.031,smoothstep(.48,.97,c)):.07;
    opacity*=smoothstep(.0,joinLength,t);
    if(mundaka>.5)opacity*=smoothstep(.0,.63,c);
    float nearHero=1.-smoothstep(.6,2.,length(waterPoint.xz-player.xz));
    opacity*=1.-.72*nearHero*smoothstep(.12,1.,player.y+1.8-waterPoint.y);
    gl_FragColor=vec4(col,opacity*(mundaka>.5?.99:.91+.08*glow));
   }`
 })
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1,420,36),material,9)
 mesh.frustumCulled=false;mesh.renderOrder=-1;mesh.visible=false;scene.add(mesh)
 return mesh
}
