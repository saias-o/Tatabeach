import {fogShader,skyLayer} from './atmosphere.js'
import * as T from 'three'
const V=T.Vector3
export const sun=new V(.189,.176,-1).normalize()
export const clock={value:0}, travel={value:0}, rider={value:new V()}, wind={value:0}
function noiseMap(){
 const n=1024, data=new Uint8Array(n*n*4)
 let seed=217
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const r=Float32Array.from({length:n*n},rand)
 function noise(x,y,k){
  x*=k;y*=k
  let a=x|0,b=y|0,f=x-a,g=y-b
  f*=f*(3-2*f);g*=g*(3-2*g)
  const c=(a+1)%k,d=(b+1)%k
  return (r[a+b*n]*(1-f)+r[c+b*n]*f)*(1-g)+(r[a+d*n]*(1-f)+r[c+d*n]*f)*g
 }
 for(let i=0;i<n*n;i++){
  const x=i%n/n,y=(i/n|0)/n
  let f=0,h=0
  for(let k=0;k<8;k++){
   const v=noise(x,y,8<<k)-.5
   f+=v*.58*Math.pow(.58,k)
   if(k>=3)h+=v*.62*Math.pow(.56,k-3)
  }
  let a=4,b=4
  for(let j=-1;j<2;j++)for(let l=-1;l<2;l++){
   const u=(x*32|0)+j,v=(y*32|0)+l,p=(u+32)%32+((v+32)%32)*n
   const d=(u+r[p]-x*32)**2+(v+r[p+55]-y*32)**2
   if(d<a){b=a;a=d}else if(d<b)b=d
  }
  data[4*i]=r[i]*255
  data[4*i+1]=T.MathUtils.clamp((f+.5)*255,0,255)
  data[4*i+2]=Math.min(255,(Math.sqrt(b)-Math.sqrt(a))*500)
  data[4*i+3]=T.MathUtils.clamp((h+.5)*255,0,255)
 }
 const t=new T.DataTexture(data,n,n)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipMapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true
 return t
}
export const uniforms={mundaka:{value:0},east:{value:0},pipeline:{value:0},relief:{value:1},summer:{value:0},coastal:{value:0},brittany:{value:0},tex:{value:noiseMap()},time:clock,run:travel,sun:{value:sun},player:rider,turn:wind,chase:{value:0}}
const common=`
uniform sampler2D tex,cloudAtlas;
uniform vec3 sun,player;
uniform float time,run,turn,chase,summer,pipeline,east,mundaka;
${fogShader}
float fb(vec2 p){return texture2D(tex,p).g;}
float fine(vec2 p){return texture2D(tex,p).a;}
float sat(float v){return clamp(v,0.,1.);}
float sq(float v){return v*v;}
vec3 atmosphere(vec3 d){
 float m=length(d-sun);
 float h=max(0.,d.y);
 float facing=exp(-1.68*m);
 vec3 horizon=mix(vec3(.99,.623,.51),vec3(1.,.809,.45),facing);
 vec3 dusk=mix(vec3(.435,.45,.695),vec3(.85,.46,.54),facing);
 vec3 c=mix(horizon,dusk,1.-exp(-h*6.2));
 c=mix(c,vec3(.11,.285,.548),smoothstep(.062,.66,h));
 c=mix(c,vec3(.043,.106,.29),smoothstep(.55,1.,h));
 c+=vec3(.59,.236,.054)*exp(-4.3*m);
 vec3 day=mix(vec3(.81,.939,.99),vec3(.071,.493,.839),1.-exp(-h*4.48));
 day=mix(day,vec3(.024,.225,.654),smoothstep(.38,1.,h));
 return mix(c,day,summer);
}
`
export function seaLevel(x,z,t){
 const w=4.35+.46*Math.sin(z*.26+t*.82)+.22*Math.sin(z*.53-t*1.17)
 return w*Math.exp(-(((x-5)/3.18)**2))+.055*Math.sin(x*2+z*.55+t*2)+.04*Math.sin(x*3.1-z*.87-t*1.8)+.065*Math.sin(x*.65-z*.62+t*1.2)
}
export function makeWorld(scene){
 const sky=new T.Mesh(new T.SphereGeometry(290,48,32),new T.ShaderMaterial({
  uniforms,side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 ray;
  void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
  fragmentShader:common+`
  uniform float brittany,relief;
  varying vec3 ray;
  void main(){
   vec3 d=normalize(ray);
   vec3 col=atmosphere(d);
   float h=max(0.,d.y),m=distance(d,sun);
   ${skyLayer}
   // Solar aureole, disc and the orange extinction band at the horizon.
   float disk=1.-smoothstep(.0305,.033,m);
   col+=vec3(1.,.51,.19)*(.13*exp(-m*5.)+.6*exp(-m*17.))*(1.-.6*cover);
   col=mix(col,vec3(1.28,1.14,.873),disk*(1.-.19*cover));
   col+=vec3(.34,.119,.019)*exp(-m*24.);
   col=mix(col,vec3(1.,.74,.47),.36*exp(-h*57.));
   // Layered volcanic ridgelines
   float u=atan(d.x,-d.z);
   for(int i=0;i<3;i++){
    float a=float(i);
    vec2 p=vec2(u*.58,.35*a+.125);
    float ridge=.037+.15*fb(p)+.038*fb(p*3.6)+.015*fine(p*2.);
    ridge*=1.-smoothstep(-.58,.115-a*.147,u);
    ridge+=.07*(1.-smoothstep(.0,.32,abs(u+.34+a*.16)));
    ridge*=(1.-.21*a)*smoothstep(-1.5,-.87,u);
    ridge*=(1.-brittany*.76)*relief;
    float trees=.004*fine(p*6.)*smoothstep(.0,.02,ridge);
    if(d.y<ridge+trees && ridge>.0001 && d.y>-.15){
     float light=fb(p*3.7+vec2(d.y*.9,d.y*.5))*.17+fine(p+vec2(d.y*.22,d.y*.05))*.11;
     vec3 rock=mix(vec3(.55,.35,.437),vec3(.053,.108,.174),a*.43)+vec3(.81,.8,.54)*light;
     col=mix(col,mix(rock,vec3(1.,.63,.43),.48*exp(-m*3.)+.34*exp(-h*30.)),smoothstep(.0,.021,ridge));
    }
   }
   // Distant Pacific islands, continuous across the panorama seam.
   if(east<.5 && mundaka<.5 && h<.24 && d.y>-.15){
    for(int j=0;j<3;j++){
     float a=float(j);
     vec2 q=d.xz;
     float peaks=.126*exp(-sq((q.x+.71)*5.2))*smoothstep(-.25,.78,q.y)
        +.109*exp(-sq((q.x-.86)*6.8))*smoothstep(-.5,.51,q.y)
        +.072*exp(-sq((q.x-.68)*6.2))*smoothstep(.26,.85,-q.y)
        +.091*exp(-sq((q.y-.08)*5.8))*smoothstep(.54,.92,-q.x);
     vec2 p=q*.83+vec2(.17*a,.35*a);
     float detail=fb(p)*.51+fb(p*2.9)*.26+fine(p)*.23;
     float top=(1.-brittany*.82)*peaks*(.49+detail*1.25)*(.98-.23*a);
     if(h<top&&top>.0015){
      vec3 farCol=mix(vec3(.61,.359,.465),vec3(.153,.192,.33),a*.42);
      farCol+=vec3(.24,.125,.082)*fine(p+vec2(d.y*.39,d.y*.22));
      float haze=.55*exp(-h*30.)+.41*exp(-m*2.7);
      col=mix(col,mix(farCol,vec3(1.,.61,.378),haze),smoothstep(.001,.009,top));
     }
    }
   }
   float grey=dot(col,vec3(.3,.56,.14));
   col=mix(col,mix(col,grey*vec3(.86,1.,1.16),.6)+vec3(.022,.056,.09),brittany);
   if(summer>.0){
    float cloud=smoothstep(.33,.89,cover)*aerial;
    vec3 clear=atmosphere(d);
    vec3 daylight=mix(clear,vec3(.98,.995,1.)*(.92+.08*shaft),.91*cloud);
    daylight+=vec3(1.,.96,.79)*(.36*exp(-5.*m)+.69*exp(-22.*m)+disk);
    col=mix(col,daylight,summer);
   }
   if(east>.5){
    float bank=smoothstep(.35,.91,cover)*aerial;
    if(east<1.5){
     vec3 dawn=mix(vec3(1.,.71,.56),vec3(.188,.514,.764),smoothstep(.0,.54,h));
     dawn=mix(dawn,mix(vec3(1.,.81,.69),vec3(.7,.674,.773),bank),bank);
     col=mix(col,dawn,.68)+vec3(1.,.59,.23)*(.55*exp(-m*3.7)+.62*exp(-m*16.)+disk);
    }else{
     vec3 front=mix(vec3(.824,.847,.816),vec3(.17,.409,.634),smoothstep(.0,.44,h));
     front=mix(front,mix(vec3(1.,.93,.84),vec3(.32,.435,.57),bank),bank);
     col=mix(col,front,.57)+vec3(1.,.79,.52)*(.35*exp(-m*5.)+disk);
    }
   }
   if(mundaka>.5){
    float bank=smoothstep(.22,.96,cover)*aerial;
    vec3 clear=mix(vec3(.99,.88,.71),vec3(.16,.47,.74),1.-exp(-5.4*h));
    vec3 clouds=mix(vec3(1.,.96,.84),vec3(.57,.68,.77),smoothstep(.42,.99,cover)*aerial);
    col=mix(col,mix(clear,clouds,bank),.77);
    col+=vec3(1.,.78,.44)*(.46*exp(-m*3.4)+.74*exp(-m*14.)+disk);
   }
   // Seabirds gliding in the updraft
   for(int i=0;i<5;i++){
    float a=float(i);
    vec2 center=vec2(-.152+a*.054+.093*sin(time*.096+a*.38),.249+.033*sin(a*7.9+time*.24)+a*.007);
    vec2 v=(vec2(u,d.y)-center)*vec2(1.,1.16);
    v.y+=.23*v.x*sin(a+time*.57);
    float s=.014+.005*sin(a*4.8);
    float f=abs(v.x)/s;
    float wing=s*(.38*sin(f*2.75)+f*.32*sin(4.5*time+a));
    float feather=(1.-smoothstep(.52,1.,f))*(1.-smoothstep(.00052,.00164,abs(v.y-wing)));
    col=mix(col,vec3(.095,.152,.176),feather*.84);
   }
   col=mix(col,col*vec3(.79,.88,1.)+vec3(.011,.018,.036),brittany);
   // Below the surface the horizon disappears into the same haze as the bed.
   float submerged=smoothstep(.0,.13,-cameraPosition.y);
   col=mix(col,vec3(.0,.14,.23),submerged*(1.-smoothstep(.01,.21,d.y)));
  gl_FragColor=vec4(col,1.);
  }`
 }))
 sky.renderOrder=-5;scene.add(sky)
 const width=330,depth=395,geo=new T.PlaneGeometry(1,1,width,depth)
 const pos=geo.attributes.position
 for(let j=0;j<=depth;j++)for(let i=0;i<=width;i++){
  let a=i/width,b=j/depth
  pos.setXYZ(j*(width+1)+i,-8+18*a-195*Math.pow(1-a,18)+155*Math.pow(a,22),0,-20+30*b-195*Math.pow(1-b,9))
 }
 const water=new T.Mesh(geo,new T.ShaderMaterial({
 uniforms,side:T.DoubleSide,
 vertexShader:common+`
 varying vec3 world,norm; varying vec2 uvw; varying float lip;
 vec3 wave(vec2 p){
  float x=p.x,z=p.y,t=time;
  float w=4.35+.46*sin(z*.26+t*.82)+.22*sin(z*.53-t*1.17);
  float near=1.-smoothstep(5.,29.,-z);
  float amp=near*(.92+.08*sin(z*.7+t))*(1.-chase*(.54*smoothstep(-5.,3.,z)+.19*smoothstep(-.4,1.9,player.x)));
  float peak=exp(-sq((x-5.)/3.18));
  float y=w*peak*(.32+.68*near)+.055*sin(x*2.+z*.55+t*2.)+.04*sin(x*3.1-z*.87-t*1.8)+.065*sin(x*.65-z*.62+t*1.2);
  float curl=smoothstep(2.4,6.45,x)*(1.-smoothstep(6.45,11.,x))*amp;
  float bump=fb(p*vec2(.11,.055)+vec2(t*.03,-t*.04))-.5;
  float outX=x-curl*(5.93+.46*sin(.5*z+t)+bump*.93);
  y+=curl*(bump*.85+.58*smoothstep(6.0,7.8,x));
  y+=smoothstep(3.,16.,abs(x)+abs(z)*.23)*(.35*sin(x*.86+z*.33+t)+.22*sin(z*.52-x*.49-t*.91)+1.2*bump);
  return vec3(outX,y,z);
 }
 void main(){
  uvw=position.xz;world=wave(uvw);
  vec3 dx=wave(uvw+vec2(.035,0))-world,dz=wave(uvw+vec2(0,.035))-world;
  norm=normalize(cross(dz,dx));
  lip=smoothstep(4.75,5.94,uvw.x)*(1.-smoothstep(5.96,6.88,uvw.x));
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`,
 fragmentShader:common+`
  uniform float brittany;
 varying vec3 world,norm; varying vec2 uvw; varying float lip;
 uniform sampler2D mirrorMap;
 uniform mat4 mirrorMatrix;
 void main(){
  vec3 V=normalize(cameraPosition-world);
  float dist=length(cameraPosition-world);
  vec2 p=uvw;
  float t=time;
  vec2 q=vec2(p.x+t*.74,p.y-run*.78);
  vec2 uv=q*vec2(.115,.054);
  vec4 a=texture2D(tex,uv);
  vec4 b=texture2D(tex,q*vec2(.037,.045)+vec2(t*.019,t*.023)+a.g*.013);
  vec4 c=texture2D(tex,q.yx*vec2(.13,.21)-vec2(t*.04,t*.08)+b.a*.024);
  vec3 N=normalize(norm);
  if(dot(N,V)<0.)N=-N;
  float height=sat(world.y/4.2);
  float amount=(.29-.14*height)*(1.-.65*smoothstep(14.,55.,dist));
  vec2 slope=(a.ga-.5)*vec2(.74,.37)+(b.ag-.5)*vec2(.87,.41)+(c.ag-.5)*vec2(.25,.55);
  N=normalize(N+amount*vec3(slope.x,slope.x*.48,slope.y));
  vec3 R=reflect(-V,N);
  float ndv=sat(dot(N,V));
  float fres=.045+.91*pow(1.-ndv,4.);
  float light=dot(R,sun);
  vec3 sky=atmosphere(R);
  sky=mix(vec3(.08,.51,.55),sky,smoothstep(-.18,.08,R.y));
  vec3 deep=vec3(.004,.075,.148),shallow=vec3(.016,.53,.56);
  shallow=mix(shallow,vec3(.025,.763,.746),summer);
  deep=mix(deep,vec3(.003,.199,.363),summer);
  float scatter=sat(.24+.54*height+.5*(b.g-.5)+.22*(a.g-.5)+.13*N.y);
  if(east>1.5){shallow=vec3(.074,.525,.489);deep=vec3(.018,.169,.252);}
  if(mundaka>.5){
   // An oblique sandbank, with a deeper channel running past the harbour.
   float sand=1.-smoothstep(7.,41.,abs(world.z-.39*world.x-10.+6.*(b.g-.5)));
   sand*=1.-smoothstep(9.,33.,world.x);
   deep=mix(vec3(.018,.138,.212),vec3(.018,.276,.29),sand);
   shallow=mix(vec3(.043,.49,.45),vec3(.109,.721,.594),max(height,sand));
   scatter=sat(scatter+.09*sand+.2*height);
  }
  if(pipeline>.5){
   vec4 shelf=texture2D(tex,world.xz*.0067+vec2(.1,.3));
   float sand=1.-smoothstep(-39.,12.,world.z+9.*(shelf.g-.5));
   float reef=smoothstep(.22,.75,shelf.g+.26*(b.a-.5))*(1.-sand);
   deep=mix(vec3(.015,.141,.281),vec3(.03,.335,.329),reef);
   shallow=mix(vec3(.02,.53,.58),vec3(.077,.785,.728),max(sand,height));
   scatter=sat(scatter+.31*sand-.08*reef);
  }
  vec3 col=mix(deep,shallow,scatter);
  col+=vec3(.008,.265,.165)*smoothstep(.49,1.,height)*(.4+b.a)*smoothstep(-.86,.05,N.y);
  col+=vec3(.0,.055,.08)*sin(a.g*5.+b.g*4.);
  col=mix(col,sky,fres*.87);
  vec4 projected=mirrorMatrix*vec4(world.x,0.,world.z,1.);
  vec2 mirrorUV=projected.xy/projected.w*.5+.5;
  mirrorUV+=vec2(.079,.116)*slope+.014*vec2(N.x,N.z);
  vec4 reflected=texture2D(mirrorMap,clamp(mirrorUV,.002,.998));
  float valid=smoothstep(.0,.045,min(min(mirrorUV.x,mirrorUV.y),min(1.-mirrorUV.x,1.-mirrorUV.y)));
  vec3 tint=pow(max(reflected.rgb,vec3(0.)),vec3(.4545))*vec3(.94,1.,1.);
  col=mix(col,tint,valid*reflected.a*(.37+.49*fres)*(1.-smoothstep(.26,1.3,world.y)));
  col+=vec3(.15,.24,.25)*pow(sat(dot(R,normalize(vec3(.4,.6,-1.)))),12.);
  // Sun glints, reflected light and streaks of trapped air
  float glint=pow(max(light,0.),510.);
  col+=vec3(1.,.566,.202)*(glint*2.4+.49*pow(max(light,0.),47.));
  float filaments=1.-smoothstep(.012,.14,b.b+a.a*.27-.12);
  float lace=sat((a.g-.44)*2.5+.56*(b.a-.5)+.33*(c.a-.5));
  float wakeZ=world.z-player.z;
  float path=world.x-player.x+turn*wakeZ*.24;
  float edge=abs(path)-.22-.38*wakeZ;
  float wake=(1.-smoothstep(.02,.26+.35*max(wakeZ,0.),abs(edge)+.35*(a.a-.5)))*smoothstep(-.46,.63,wakeZ)*(1.-smoothstep(2.,7.,wakeZ));
  float shore=1.-smoothstep(-7.,-1.,p.x);
  float foam=lip*1.22+shore*.41+wake*1.04+lace*.47+filaments*.26+(c.a-.5)*.71+(b.g-.5)*.75;
  foam=smoothstep(.53,1.12,foam);
  col+=vec3(.21,.42,.42)*(filaments*.31+lace*.31)*(.32+height+shore);
  float ripples=fine(q*vec2(.21,.048)+.058*b.ga);
  col+=vec3(.029,.069,.083)*smoothstep(.56,.82,ripples)*(1.+height);
  float suds=fine(uv*4.+.033*a.ga);
  foam=sat(foam+(suds-.42)*foam*1.1);
  col=mix(col,vec3(.74,.9,.93)+.25*(a.a+c.a-.86),foam);
  col+=smoothstep(.64,.83,suds)*vec3(.33,.56,.63)*(.11+wake+lip+lace*.54);
  col*=1.-.15*smoothstep(5.92,6.85,p.x)*(1.-smoothstep(7.,8.,p.x));
  float shadow=exp(-sq(path*2.5)-sq(wakeZ*.9))*exp(-max(0.,player.y-world.y)*2.);
  col*=1.-shadow*.64;
  if(east>.5&&east<1.5&&world.z<71.){
   // Pair of piles every four metres, following the changes in deck width.
   float bay=4.*floor(world.z*.25+.5);
   float span=bay>=52.?7.:bay<=-12.?6.:3.;
   vec2 pier=vec2(abs(world.x-34.)-span,world.z-bay);
   float shade=(1.-smoothstep(-.35,1.1,abs(world.x-31.)-span))*(1.-smoothstep(64.,67.,world.z));
   col*=1.-.39*shade;
   float ring=length(pier)+.58*(a.g-.5);
   float wash=(1.-smoothstep(.29,.98,ring))*(1.-step(65.,bay));
   col=mix(col,vec3(.88,.947,.951),wash*smoothstep(.16,.71,b.a+.29*lace));
  }
  col=mix(seaMist(col,world),col,summer*.8);
  col=mix(col,col*vec3(.79,.88,1.)+vec3(.011,.018,.036),brittany);
  gl_FragColor=vec4(col,1.);
 }`
 }))
 water.frustumCulled=false;scene.add(water);return water
}
