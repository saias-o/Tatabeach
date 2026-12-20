import {createSwash,shoreVertex,shoreFragment} from './swash.js'
import {railSpray} from './rail-spray.js'
import {shape,skin,skinStart,skinScale,buildBarrel} from './barrel.js'
import * as T from 'three'
import {uniforms} from './ocean.js'
import {fogShader} from './atmosphere.js'
import {outside,soupEarly,lineup,channels,channelStart,channelSlope} from './session.js'
const O=outside.toFixed(2)
const cuts=`
uniform vec4 paths[2];
uniform vec2 reaches,bends;
uniform float crestFoam;
float axisX(vec4 path,float z){
 return mix(path.x,path.y,smoothstep(${channelStart.toFixed(1)},path.y<0.?bends.x:bends.y,z));
}
float bankEdge(vec4 path,float x,float z){
 return abs(x-axisX(path,z))-path.z;
}
float channelAt(float x,float z){
 float edge=min(bankEdge(paths[0],x,z),bankEdge(paths[1],x,z));
 return 1.-smoothstep(0.,${channelSlope.toFixed(1)},edge);
}
`

// Match the section and water functions in session.js. Only the near field is
// tessellated densely. World-space sampling keeps the texture fixed to the sea.
const functions=`
uniform vec4 sets[9];
${cuts}
${shape}
uniform vec2 origin;
uniform float time;
vec3 profile(vec4 w,float x){
 float u=x-w.y;
 // Whitewater waves carry 32 pi in their phase, invisible to sin and cos.
 float soup=step(50.,w.z),lead=14.+${O}+${soupEarly.toFixed(1)}*soup;
 float z=w.x+.0024*u*u+.48*sin(.14*u+w.z);
 float shoal=1.-smoothstep(10.+${O}+14.*soup,45.+${O}+14.*soup,z);
 float channel=channelAt(x,z);
 float energy=(1.-.24*smoothstep(9.,65.,abs(u)))*(1.-smoothstep(76.,151.,abs(u)))*smoothstep(-44.,-22.,z);
 energy*=1.-smoothstep(${(lineup+72).toFixed(1)},${(lineup+119).toFixed(1)},z);
 if(mundaka>.5)energy*=1.-smoothstep(13.,36.,x);
 float spent=soup*(1.-smoothstep(-29.,-8.+${O},z));
 float h=w.w*energy*(.44+.56*shoal)*(1.-.06*(1.-cos(.21*u+w.z))*smoothstep(0.,18.,abs(u)))*(1.-.42*spent);
 h=mix(h,min(.34,h*.09),channel);
 float peel=mundaka>.5?6.-.52*u:.45*abs(u);
 float foam=(1.-channel)*shoal*energy*smoothstep(0.,1.3,h)*smoothstep(-10.,4.,lead-z-mix(peel,.16*abs(u),soup));
 return vec3(z,h,foam);
}
vec2 surface(vec2 p){
 float y=.081*sin(.57*p.x+.48*p.y+1.4*time)+.06*sin(1.38*p.x-.71*p.y+time*1.7)+.035*sin(2.28*p.y+.29*p.x+time*2.35);
 y=mix(.046*sin(.18*p.x+1.63*time),y,smoothstep(-45.,-35.,p.y));
 float f=0.;
 for(int i=0;i<9;i++){
  vec4 w=sets[i];
  if(w.w<.01||abs(p.y-w.x)>72.)continue;
  vec3 s=profile(w,p.x);
  float d=(s.x-p.y)/widths[i],width=d>0.?6.6-3.52*s.z:6.45;
  float u=d/width;
  y+=s.y*exp(-u*u);
  float lip=(d>0.?exp(-d*d*1.24):exp(-d*d*.148));
  float opening=hollow[i]*curl(p.x,w,s);
  float face=opening*(1.-smoothstep(4.7,5.6,d));
  float boil=(d-6.1)/1.55;
  float impact=opening*(.75*exp(-boil*boil)+.8*smoothstep(5.5,7.8,d)*exp(-max(d-7.8,0.)*.075));
  // A clean face stays translucent below its crest. A spent breaker
  // carries a much wider sheet of aerated water all the way to its toe.
  float soup=step(50.,w.z);
  float roller=smoothstep(-1.2,.2,d)*(1.-smoothstep(mix(.4,3.8,soup),mix(2.6,7.4,soup),d));
  float carpet=(1.-smoothstep(-.4,.4,d))*exp(min(d,0.)*.085);
  f=max(f,(1.-.9*face)*s.z*(lip+.28*exp(-abs(d)*.26)+mix(.57,1.42,soup)*roller+mix(.34,.91,soup)*carpet)+impact);
 }
 return vec2(y,f*crestFoam);
}
`
// A foam puff: a lit ball with a frayed outline and darker pores.
const puff=`
 uniform sampler2D tex;
 uniform float time,summer,brittany,mundaka,barrelCover,takeoffView;
 uniform vec3 sun,player;
 varying float opacity,r,rad;
 varying vec3 light,centre,ground;
 ${fogShader}
 void main(){
  vec2 p=gl_PointCoord*2.-1.;p.y=-p.y;
  vec2 uv=gl_PointCoord*.8+r*vec2(7.3,3.1);
  float n=texture2D(tex,uv).g,m=texture2D(tex,uv*2.6+.37).a;
  // Cauliflower outline: lobes around the rim plus fine fraying.
  float ang=atan(p.y,p.x);
  float lobes=.08*sin(5.*ang+r*40.)+.05*sin(9.*ang+r*17.);
  float d=length(p)*(1.+lobes)+.42*(n-.5)+.2*(m-.5);
  float alpha=opacity*(1.-smoothstep(.52,.94,d));
  // Where on the sprite this pixel sits in the world, and how far above the water.
  vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
  vec3 up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
  vec3 at=centre+(right*p.x+up*p.y)*rad;
  // The translucent curtain should hide spray from distant breakers.
  if(mundaka>.5)alpha*=1.-barrelCover*smoothstep(18.,36.,distance(player,at));
  // Fade only spray crossing the line of sight to the deck. Whitewater
  // behind the rider and the breaking shoulders keep their full density.
  float clearView=max(mundaka,takeoffView);
  if(clearView>0.&&distance(cameraPosition,at)<10.){
   vec3 view=player+vec3(0.,.48,0.)-cameraPosition;
   vec3 delta=at-cameraPosition;
   float t=clamp(dot(view,delta)/max(.01,dot(view,view)),0.,1.);
   alpha*=1.-clearView*mix(.88,.975,takeoffView)*(1.-smoothstep(.5,1.52,length(delta-t*view)));
  }
  float water=ground.x+dot(ground.yz,at.xz-centre.xz);
  float above=(at.y-water)*inversesqrt(1.+dot(ground.yz,ground.yz));
  alpha*=smoothstep(.0,.45*rad+.05,above);
  if(alpha<.01)discard;
  // Billows: a sphere normal bent by the noise, lit by the sun and the sky above.
  vec3 normal=normalize(vec3(p+1.3*vec2(n-.5,m-.5),.75*sqrt(max(0.,1.-dot(p,p)))+.1));
  float key=max(0.,dot(normal,light));
  float lit=.4+.48*key+.26*(.5+.5*normal.y);
  lit+=.3*smoothstep(.5,.86,d)*(1.-key);
  // Same palette as the foam on the water, then the same haze and grading.
  vec3 col=mix(vec3(.5,.69,.75),vec3(.985,.995,1.),clamp(lit,0.,1.));
  col=mix(col,vec3(.42,.66,.7),.35*(1.-smoothstep(.0,.6,above/(rad+.01))));
  col=mix(seaMist(col,at),col,summer*.8);
  col=mix(col,col*vec3(.79,.88,1.)+vec3(.011,.018,.036),brittany);
  gl_FragColor=vec4(col,alpha);
 }`
// Each puff carries the water plane under it, so the fragment shader can fade it
// out before the flat sprite cuts into the wave.
const softVertex=`
 varying vec3 centre,ground;
 varying float rad;
 void soft(vec3 p,float px,float dist){
  centre=p;rad=px*dist/(pixelH*projectionMatrix[1][1]);
  float h0=surface(p.xz).x;
  ground=vec3(h0,(surface(p.xz+vec2(.45,0.)).x-h0)/.45,(surface(p.xz+vec2(0.,.45)).x-h0)/.45);
 }`
export function createBreak(scene,hero){
 const sets=Array.from({length:9},()=>new T.Vector4())
 Object.assign(uniforms,{sets:{value:sets},origin:{value:new T.Vector2()},flow:{value:new T.Vector3()},chop:{value:0}})
 uniforms.barrelCover={value:0};uniforms.live={value:new Int32Array(9)}
 uniforms.finger={value:new T.Vector4()}
 uniforms.rockFoam={value:uniforms.tex.value};uniforms.hasRocks={value:0}
 uniforms.widths={value:new Float32Array(9)}
 uniforms.hollow={value:new Float32Array(9)}
 uniforms.paths={value:[new T.Vector4(),new T.Vector4()]}
 uniforms.reaches={value:new T.Vector2()}
 uniforms.bends={value:new T.Vector2()}
 uniforms.crestFoam={value:1}
 uniforms.takeoffView={value:0}
 const tube=buildBarrel(scene,functions)
 const updateSwash=createSwash(uniforms)
 // Fixed rows keep the final breaker resolved even from the offshore camera.
 // They share the original grid's columns and the same seam at z = -27.
 const N=224,back=9,rows=back+45,geo=new T.PlaneGeometry(1,1,N,N+rows)
 const pos=geo.attributes.position
 const offset=a=>a*14+Math.pow(a,5)*48+Math.pow(a,13)*170
 for(let j=0;j<=N+rows;j++)for(let i=0;i<=N;i++){
  const z=j<back?-54-2.8*(back-j)**2:j<rows?-54+.6*(j-back):offset((j-rows)/N*2-1)
  pos.setXYZ(j*(N+1)+i,offset(i/N*2-1),j<rows?1:0,z)
 }
 const frag=hero.material.fragmentShader
 .replace('uniform sampler2D mirrorMap;', 'uniform sampler2D mirrorMap,rockFoam; uniform float hasRocks; uniform vec3 flow; uniform float chop,barrelCover; varying vec2 skinFace;'+cuts+skin+shoreFragment)
 // Under a barrel the face takes the lip's water, so face and lip read as one curl.
 .replace('  // Sun glints',`  if(skinFace.y>.002){
   vec4 sa,sb,se;float sst,svn,sl,sg;vec3 sn;
   vec3 sc=barrelSkin(world.x,skinFace.x,N,V,sa,sb,se,sst,svn,sl,sn,sg);
   col=mix(col,mix(sc,vec3(.72,.877,.96),.67*smoothstep(26.,110.,dist)),skinFace.y);
  }
  vec3 faceTint=col;
  // Sun glints`)
 .replace('col+=vec3(.21,.42,.42)*(filaments*.31+lace*.31)','col+=(1.-skinFace.y)*vec3(.21,.42,.42)*(filaments*.31+lace*.31)')
 .replace('vec2(p.x+t*.74,p.y-run*.78)','vec2(p.x+.32*t,p.y+.92*t)')
 .replace('float wakeZ=world.z-player.z;','vec2 dif=world.xz-player.xz; float wakeZ=dot(dif,vec2(-flow.x,flow.y));')
 .replace('float path=world.x-player.x+turn*wakeZ*.24;', 'float path=dot(dif,flow.yx)+turn*wakeZ*.17;')
 .replace('float shore=1.-smoothstep(-7.,-1.,p.x);','wake*=flow.z;float shore=.24+.57*(1.-smoothstep(-53.,-37.,p.y));')
 .replace('float foam=lip*1.22','float foam=lip*1.04')
 .replace('vec3(.33,.56,.63)*(.11+wake+lip+lace*.54)','vec3(.16,.23,.27)*(.11+wake+min(lip,.5)+lace*.4)')
 .replace('col=mix(col,vec3(.74,.9,.93)+.25*(a.a+c.a-.86),foam);',`
  float cells=texture2D(tex,p*.19+vec2(.011*t,-.047*t)+.02*b.ga).b;
  float pores=texture2D(tex,p*.53-vec2(.03*t,.09*t)+.03*a.ga).b;
  float holes=mix(.72,1.,smoothstep(.02,.16,cells))*mix(.8,1.,smoothstep(.03,.2,pores));
  float thick=sat(lip*1.6);
  foam=sat(foam*mix(.78,1.08,holes)+thick*.22*holes)*(1.-.85*skinFace.y*(1.-.15*wake));
  vec2 bankUV=(p-(mundaka>.5?vec2(15.,-41.):vec2(56.,-56.)))/vec2(64.,128.);
  if(hasRocks>.5&&bankUV.x>0.&&bankUV.x<1.&&bankUV.y>0.&&bankUV.y<(mundaka>.5?1.:.75)){
   float edge=texture2D(rockFoam,bankUV).r;
   if(mundaka>.5)edge*=smoothstep(.0,.06,bankUV.x)*(1.-smoothstep(.9,1.,bankUV.x));
   float pulse=.5+.5*sin(t*1.72+edge*8.+p.y*.28+b.g);
   float wash=smoothstep(.36,.97,edge+.11*pulse+.26*thick+.45*(b.g-.5));
   foam=max(foam,wash*holes*sat(.42+.33*pulse+.82*(c.g-.41)+.56*(a.a-.47)+filaments*.39));
   col=mix(col,vec3(.21,.6,.57),wash*.41);
  }
  float lit=sat(.58+.42*dot(N,sun)+.25*N.y);
  vec3 froth=mix(vec3(.5,.69,.75),vec3(.985,.995,1.),lit)*(.9+.1*holes);
  froth=mix(froth,vec3(.66,.83,.87),(1.-holes)*.3*(1.-thick));
  col=mix(col,froth,foam);
  col+=vec3(.18,.27,.28)*smoothstep(.0,.35,foam)*(1.-smoothstep(.35,.8,foam))*.4;`)
 .replace('col*=1.-.15*smoothstep(5.92,6.85,p.x)*(1.-smoothstep(7.,8.,p.x));','col+=vec3(.017,.044,.023)*smoothstep(.2,1.,height);')
 .replace('float height=sat(world.y/4.2);','float height=sat(world.y/5.4);')
 .replace('col=mix(seaMist(col,world)', `
  // Ease surface glitter and foam out as the wall rises into the lip.
  if(mundaka>.5)col=mix(col,faceTint,smoothstep(-.095,.0,skinFace.x)*smoothstep(.25,1.,skinFace.y));
  // Deep, unbroken water. Streaks travel along the bend of the current
  // and die out at the same offshore distance as the paddle force.
  float band=channelAt(p.x,p.y)*smoothstep(-44.,-36.,p.y);
  if(band>.001){
   bool first=abs(p.x-axisX(paths[0],p.y))<abs(p.x-axisX(paths[1],p.y));
   vec4 pathData=first?paths[0]:paths[1];
   float endZ=first?reaches.x:reaches.y;
   band*=1.-smoothstep(endZ-21.,endZ,p.y);
   float across=p.x-axisX(pathData,p.y);
   vec2 drift=vec2(across*.18,(p.y-time*pathData.w)*.017);
   vec4 threads=texture2D(tex,drift+.028*b.ga+.022*texture2D(tex,drift*.38).ag);
   vec3 trench=mix(vec3(.006,.145,.246),vec3(.017,.43,.52),threads.g);
   col=mix(col,trench,.68*band*(1.-.6*wake));
   float trails=smoothstep(.57,.84,threads.a+.22*(threads.g-.5));
   col+=vec3(.33,.64,.65)*trails*band*(.17+.067*pathData.w);
  }
  float coverage=1.;
  if(world.z< -27.&&world.z> -90.)washColor(world,N,fres,col,coverage);
  if(coverage<.01)discard;
  col=mix(seaMist(col,world)`)
 .replace('gl_FragColor=vec4(col,1.);', `
  float submerged=smoothstep(.0,.13,-cameraPosition.y);
  float nearDiver=1.-smoothstep(.92+3.1*chop,2.26+4.*chop,length(world.xz-player.xz));
  col=mix(col,vec3(.02,.24,.31),chop*.32);
  col=mix(col,vec3(.0,.14,.23),submerged*smoothstep(4.,28.,dist));
  gl_FragColor=vec4(col,coverage*(1.-.89*max(chop,flow.z*.19*(1.-barrelCover))*nearDiver));`)
 const ocean=new T.Mesh(geo,new T.ShaderMaterial({uniforms,side:T.DoubleSide,transparent:true,
 vertexShader:functions+shoreVertex+`
 varying vec3 world,norm; varying vec2 uvw; varying float lip; varying vec2 skinFace;
 void main(){
  vec2 p=position.xz+floor(origin*8.)*.125;
  p.y=position.y>.5?position.z:max(-27.,p.y);
  foamFront=vec2(0.);
  skinFace=vec2(0.);
  for(int i=0;i<9;i++){
   if(hollow[i]<.5)continue;
   vec4 w=sets[i];
   vec3 s=profile(w,p.x);
   float d=(s.x-p.y)/widths[i],k=curl(p.x,w,s)*smoothstep(-1.6,-.3,d)*(1.-smoothstep(3.9,5.6,d));
   if(k>skinFace.y)skinFace=vec2((${skinStart.toFixed(2)}-d)*${(skinScale*1.56).toFixed(4)},k);
  }
  vec2 level=surface(p);
  vec2 stepX=vec2(.045,0.),stepZ=stepX.yx;
  float sx=surface(p+stepX).x,sz=surface(p+stepZ).x;
  if(p.y< -27.&&p.y> -90.){
   vec3 surf=shoal(p,level.x);
   level.x=surf.x;foamFront=surf.yz;
   sx=shoal(p+stepX,sx).x;sz=shoal(p+stepZ,sz).x;
  }
  float dx=sx-level.x,dz=sz-level.x;
  norm=normalize(vec3(-dx,.045,-dz));
  world=vec3(p.x,level.x,p.y);uvw=p;lip=level.y;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`,fragmentShader:frag}))
 ocean.renderOrder=-2;ocean.frustumCulled=false;scene.add(ocean)
 // Wave mist is independent of the rider. Only draw the board spray and
 // fingertip trail when surfing, never while swimming or paddling.
 const waveCount=30000,boardEnd=waveCount+7100,handEnd=boardEnd+500
 const points=[],g=new T.BufferGeometry()
 for(let i=0;i<handEnd;i++)points.push(Math.random(),Math.random(),Math.random())
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 const mist=new T.Points(g,new T.ShaderMaterial({
  uniforms,depthWrite:false,transparent:true,
  vertexShader:functions+`
   uniform float pixelH,turn,burst,barrelCover;
   uniform vec3 flow;
   uniform vec4 finger;
   uniform vec3 player,sun;
   varying float opacity,r;
   varying vec3 light;
   ${softVertex}
   void main(){
    vec3 k=position;
    r=k.x;
    float a=fract(r+time*(.8+.51*k.y)),size;
    vec3 p;
    if(gl_VertexID<${waveCount}){
     int i=gl_VertexID%9;
     vec4 w=sets[i];
     float x=w.y+(k.z-.5)*190.;
     vec3 s=profile(w,x);
     if(w.w<.01||s.z<.035){gl_Position=vec4(3.,3.,3.,1.);gl_PointSize=1.;opacity=0.;return;}
     float v=k.y*2.-1.;
     p=vec3(x,s.y+.08+a*(.57+v*1.1)-1.96*a*a,s.x-.4-a*1.97+v*.54);
     float canopy=hollow[i]*curl(x,w,s);
     opacity=(1.-a)*s.z*.8*(1.-canopy*.92);
     size=(.28+fract(138.*r))*mix(.52,1.,smoothstep(.75,3.5,s.y));
     if(k.y>.82){p.y+=1.38*a;p.z+=a*3.1;opacity*=.38;}
     else if(k.y>.21){
      p.z-=s.z*(.67+.46*sin(.34*x+time*1.36));p.y+=.21;
      size*=1.33;
     }
     if(canopy>.5&&k.y<.76){
      p.z=s.x-(5.67+.46*v+.35*a)*widths[i];
      p.y=.19+1.42*a*(.68+v)-a*a;
      opacity=canopy*(1.-a)*.74;
     }
     if(canopy<.5&&w.z<50.){opacity*=.63;size*=.76;}
     opacity*=crestFoam;size*=sqrt(crestFoam);
     opacity*=smoothstep(.42,2.35,distance(origin,p.xz));
    }else{
     float side=sign(k.y-.5),h=fract(k.y*2.);
     float force=flow.z*(.5+.45*abs(turn))+burst;
     p=player;
     vec2 back=vec2(-flow.x,flow.y),right=flow.yx;
     float f=a*(.8+flow.z*3.95)+k.z*.44-.24;
     float reach=side*(.21+(.13+1.96*k.z)*a*(.21+force));
     p.xz+=right*(reach+turn*.87*a)+back*f;
     p.y+=.08*k.z+a*h*h*(.76+force*2.3)-a*a*2.8;
     opacity=(1.-a)*(.46+.39*h)*min(1.,force*1.8);
     size=(.018+.12*k.z*k.z)*(1.+a);
     if(gl_VertexID>=${waveCount+5800}){size*=.25;opacity*=1.33;p.y+=a*.76*force;}
     // Keep the outside rail and the grabbing hand visible inside the tube.
     opacity*=1.-.77*barrelCover;size*=1.-.47*barrelCover;
     opacity*=mix(crestFoam,1.,.52);
    }
    if(gl_VertexID>=${boardEnd}){
     p=finger.xyz+vec3(-flow.x*a*(.29+k.z*.66),a*(.36+.5*k.y)-.68*a*a,(r-.5)*.084-.09*a);
     size=.014+.052*k.z;
     opacity=finger.w*(1.-a)*.98;
    }
    vec4 eye=viewMatrix*vec4(p,1.);
    light=normalize((viewMatrix*vec4(.55*sun+vec3(0.,1.,0.),0.)).xyz);
    gl_Position=projectionMatrix*eye;
    gl_PointSize=clamp(pixelH*size/max(.1,-eye.z),1.,160.);
    soft(p,gl_PointSize,-eye.z);
   }`,
  fragmentShader:puff
 }))
 Object.assign(uniforms,{pixelH:{value:1},burst:{value:0}})
 mist.frustumCulled=false;scene.add(mist)
 // Short-lived bubbles rolling over the last two crests. They end where the
 // sheet spreads out so nothing floats over the sand after the water drains.
 const sprayGeometry=new T.BufferGeometry(),seeds=[]
 for(let i=0;i<3200;i++)seeds.push(Math.random(),Math.random(),Math.random())
 sprayGeometry.setAttribute('position',new T.Float32BufferAttribute(seeds,3))
 const wash=new T.Points(sprayGeometry,new T.ShaderMaterial({
  uniforms,depthWrite:false,transparent:true,
  vertexShader:functions+shoreVertex+`
   uniform float pixelH;
   uniform vec3 sun;
   varying float opacity,r,rad;
   varying vec3 light,centre,ground;
   void main(){
    vec3 k=position;r=k.x;
    float x=(k.z-.5)*156.+floor(origin.x/32.)*32.;
    vec4 line=surfRow(x,.75);
    vec2 crest=gl_VertexID%2==0?line.xy:line.zw;
    float a=fract(time*(.89+k.y*.55)+k.x);
    float power=smoothstep(.04,.33,crest.y)*smoothstep(-44.1,-41.8,crest.x);
    float fade=1.-smoothstep(54.,77.,abs(x-origin.x));
    if(power*fade<.02){gl_Position=vec4(3.,3.,3.,1.);gl_PointSize=1.;return;}
    vec2 q=vec2(x,crest.x-.13-.84*k.y-.39*a);
    float base=shoal(q,surface(q).x).x;
    centre=vec3(x,base+.019+power*(.35+.64*k.y)*a*(1.-a),q.y);
    ground=vec3(base,0.,.21);
    vec4 eye=viewMatrix*vec4(centre,1.);
    float size=(.11+.28*fract(k.y*9.7)+.21*a)*(.55+.55*power);
    gl_PointSize=clamp(pixelH*size/max(.1,-eye.z),1.,104.);
    rad=gl_PointSize*(-eye.z)/(pixelH*projectionMatrix[1][1]);
    opacity=power*fade*.76*smoothstep(.3,1.8,-eye.z)*sin(a*3.14159);
    light=normalize((viewMatrix*vec4(.55*sun+vec3(0.,1.,0.),0.)).xyz);
    gl_Position=projectionMatrix*eye;
   }`,
  fragmentShader:puff
 }))
 wash.frustumCulled=false;scene.add(wash)
 // Whitewater around a barrel: the boil where the curtain lands, the bursts it
 // throws toward the beach and the spray the offshore wind tears off the lip.
 const churnPoints=[],cg=new T.BufferGeometry()
 for(let i=0;i<16000;i++)churnPoints.push(Math.random(),Math.random(),Math.random())
 cg.setAttribute('position',new T.Float32BufferAttribute(churnPoints,3))
 uniforms.tubes={value:0}
 const churn=new T.Points(cg,new T.ShaderMaterial({
  uniforms,depthWrite:false,transparent:true,
  vertexShader:functions+`
   uniform int live[9];
   uniform float pixelH,tubes;
   uniform vec3 sun;
   varying float opacity,r;
   varying vec3 light;
   ${softVertex}
   void hide(){gl_Position=vec4(3.,3.,3.,1.);gl_PointSize=1.;opacity=0.;}
   void main(){
    int n=int(tubes+.5);
    if(n<1){hide();return;}
    int k=live[gl_VertexID-(gl_VertexID/n)*n];
    vec4 w=sets[k];
    vec3 q=position;r=q.x;
    vec3 mid=profile(w,w.y);
    float span=clamp(20.+(9.+${O}-mid.x)*1.75,17.,72.);
    float x=w.y+(q.z*2.-1.)*(span+5.);
    if(mundaka>.5)x=w.y+15.-q.z*91.;
    vec3 s=profile(w,x);
    float c=curl(x,w,s);
    if(c<.03){hide();return;}
    float j=fract(q.y*91.7+q.z*13.1),e=fract(q.x*37.3+q.y*7.9);
    float a=fract(q.x+time*(.36+.3*q.y));
    float kind=fract(q.x*13.7+q.y*5.3);
    float drift=.09*sin(time*1.3+x*.7);
    vec3 p;float size;
    if(kind<.6){
     // Rolling boil at the foot of the curtain.
     float v=j*2.-1.;
     p=vec3(x+(e-.5)*1.1,-.1+a*(1.+3.4*j*j)-a*a*(.6+1.4*j*j)+drift,s.x-6.15-.55*v-a*(.8+1.9*e));
     size=(.45+1.25*j*j)*(.7+.75*a);
     opacity=c*smoothstep(0.,.06,a)*(1.-a*a)*.95;
    }else if(kind<.76){
     // Bursts thrown toward the beach by the impact.
     p=vec3(x+(e-.5)*.7,.15+a*(1.9+2.*j)-a*a*(2.5+.8*j),s.x-5.9-a*(2.3+2.6*j));
     size=.16+.42*j*(1.-.4*a);
     opacity=c*smoothstep(0.,.05,a)*(1.-a)*.75;
    }else{
     // Spray feathering off the crest, carried offshore by the wind.
     float v=fract(j*5.1);
     p=vec3(x+(e-.5)*.8,s.y+1.05+.3*v+a*(.8+1.3*j)-a*a*1.6,s.x-1.9+1.4*v+a*(2.6+3.4*j));
     size=.05+.2*j*j;
     opacity=c*smoothstep(0.,.1,a)*(1.-a)*.6;
     if(mundaka>.5){
      p.y+=.39+.72*v+.48*a*j;
      p.z-=1.12;
      size*=1.8;
      opacity*=.88*(1.-smoothstep(.54,.96,a));
     }
    }
    float magnitude=mix(.43,1.12,smoothstep(.8,6.,s.y));
    float sprayScale=kind<.76?mix(.38,1.,crestFoam):crestFoam;
    size*=magnitude*sqrt(sprayScale);opacity*=sprayScale;
    if(kind<.76)p.y*=magnitude;
    else p.y=s.y+(p.y-s.y)*magnitude;
    // From inside the barrel the curtain hides the boil and the spray above it.
    vec3 lens=profile(w,cameraPosition.x);
    p.z=s.x+(p.z-s.x)*widths[k];
    float inside=(lens.x-cameraPosition.z)/widths[k];
    float inner=(1.-smoothstep(4.8,5.6,inside))*smoothstep(.6,1.4,inside)*(1.-smoothstep(lens.y+.6,lens.y+1.4,cameraPosition.y));
    opacity*=1.-inner*(kind<.76?.8:1.);
    vec4 eye=viewMatrix*vec4(p,1.);
    opacity*=smoothstep(.7,2.4,-eye.z);
    light=normalize((viewMatrix*vec4(.55*sun+vec3(0.,1.,0.),0.)).xyz);
    gl_Position=projectionMatrix*eye;
    gl_PointSize=clamp(pixelH*size/max(.1,-eye.z),1.,220.);
    soft(p,gl_PointSize,-eye.z);
   }`,
  fragmentShader:puff
 }))
 churn.frustumCulled=false;scene.add(churn)
 // Foam turning over on the front of every broken section, a carpet left behind,
 // spray off the top. Whitewater waves get a thicker roll all the way to the sand.
 const borePoints=[],bg=new T.BufferGeometry()
 for(let i=0;i<48000;i++)borePoints.push(Math.random(),Math.random(),Math.random())
 bg.setAttribute('position',new T.Float32BufferAttribute(borePoints,3))
 const bore=new T.Points(bg,new T.ShaderMaterial({
  uniforms,depthWrite:false,transparent:true,
  vertexShader:functions+`
   uniform float pixelH;
   uniform vec3 sun;
   varying float opacity,r;
   varying vec3 light;
   ${softVertex}
   void hide(){gl_Position=vec4(3.,3.,3.,1.);gl_PointSize=1.;opacity=0.;}
   void main(){
    int k=gl_VertexID-(gl_VertexID/9)*9;
    vec4 w=sets[k];
    if(w.w<.01){hide();return;}
    vec3 q=position;r=q.x;
    float x=w.y+(q.z-.5)*190.;
    vec3 s=profile(w,x);
    float soup=step(50.,w.z),open=hollow[k]*curl(x,w,s);
    if(s.z<.2||s.y<.2||open>.35){hide();return;}
    float j=fract(q.y*91.7+q.z*13.1),e=fract(q.x*37.3+q.y*7.9);
    float a=fract(q.x+time*(.42+.28*q.y));
    float kind=fract(q.x*13.7+q.y*5.3),hh=s.y;
    float roll=min(hh,1.4+2.55*soup+.25*max(0.,hh-4.));
    vec3 p;float size;
    if(kind<.62){
     // The roll: foam turning over on the front of the broken section.
     float th=6.2832*(a+e),rad=.36*roll*(.6+.5*j);
     p=vec3(x+(e-.5)*1.3,hh*mix(.89,.56,soup)+rad*cos(th)+.04,s.x-mix(.55,1.68,soup)-rad*sin(th)-j*mix(.81,1.76,soup));
     size=(.6+1.*j)*(.6+.35*roll)*(1.+.2*soup);
     opacity=s.z*(.75+.25*j)*smoothstep(0.,.08,a)*(1.-smoothstep(.82,1.,a))*(1.-open*2.6);
    }else if(kind<.8){
     // A carpet of foam left behind the broken wave.
     float back=a*(4.+7.*j);
     p=vec3(x+(e-.5)*1.6,hh*exp(-back*back/41.6)+.06+.12*j,s.x+.3+back);
     size=(.7+1.1*j)*(1.+.3*soup);
     opacity=s.z*(1.-a)*(.5+.25*soup)*smoothstep(0.,.06,a)*(1.-open*2.6);
    }else{
     // Spray thrown off the top of the roll.
     p=vec3(x+(e-.5),hh*.92+a*(.45+.9*j)-a*a*1.4,s.x-.35-a*(1.1+1.7*j));
     size=.1+.28*j;
     opacity=s.z*(1.-a)*.6;
    }
    size*=mix(.65,1.,soup)*mix(.54,1.,smoothstep(.8,3.4,hh));
    opacity*=mix(.42,1.,soup)*crestFoam;size*=sqrt(crestFoam);
    p.z=s.x+(p.z-s.x)*widths[k];
    opacity*=smoothstep(.72,2.24,distance(origin,p.xz));
    vec4 eye=viewMatrix*vec4(p,1.);
    opacity*=smoothstep(.7,2.4,-eye.z);
    light=normalize((viewMatrix*vec4(.55*sun+vec3(0.,1.,0.),0.)).xyz);
    gl_Position=projectionMatrix*eye;
    gl_PointSize=clamp(pixelH*size/max(.1,-eye.z),1.,240.);
    soft(p,gl_PointSize,-eye.z);
   }`,
  fragmentShader:puff
 }))
 bore.frustumCulled=false;scene.add(bore)
 // A thin overturning sheet projects from the breaking section. Its underside
 // shades the wave face, while the rider stays on the continuous height field.
 const strip=new T.PlaneGeometry(1,1,240,12)
 const folds=new T.InstancedMesh(strip,new T.ShaderMaterial({
  uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,
  vertexShader:functions+`
   uniform sampler2D tex;
   varying vec2 uvLip;
   varying float opacity;
   void main(){
    vec4 w=sets[gl_InstanceID];
    float x=w.y+position.x*190.;
    vec3 s=profile(w,x);
    float v=.5+position.y;
    float n=texture2D(tex,vec2(.058*x+time*.023,.07*v-.1*time)).g-.5;
    float b=s.z*smoothstep(.35,2.5,s.y)*smoothstep(1.35,4.,distance(origin,vec2(x,s.x)));
    b*=1.-hollow[gl_InstanceID]*curl(x,w,s);
    float extent=(1.48+.38*sin(.34*x+time*1.36)+n*1.14)*b;
    float z=s.x-.12-v*extent*widths[gl_InstanceID];
    float y=s.y-.11+b*(.41*sin(v*3.4)-v*v*v*(.75+n*.87)+.33*n);
    vec3 p=vec3(x,y,z);
    uvLip=vec2(x*.11,v-.31*time);opacity=b*(1.-smoothstep(.31,1.,v))*sqrt(crestFoam);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   uniform sampler2D tex;
   uniform float time;
   varying vec2 uvLip;
   varying float opacity;
   void main(){
    if(opacity<.065)discard;
    vec4 a=texture2D(tex,uvLip*vec2(.23,.18));
    vec4 b=texture2D(tex,uvLip*vec2(.7,.19)+.05*a.ga);
    float f=smoothstep(.46,.79,.43*a.a+.57*b.g+.23*opacity);
    vec3 c=mix(vec3(.016,.44,.47)+.18*b.a,vec3(.86,.95,.98),f);
    gl_FragColor=vec4(c,opacity*.77);
   }`
 }),9)
 folds.renderOrder=-1;folds.frustumCulled=false;scene.add(folds)
 const spray=railSpray(scene)
 const toggle=active=>{if(!active)tube.visible=spray.points.visible=false;wash.visible=folds.visible=mist.visible=churn.visible=bore.visible=ocean.visible=active;hero.visible=!active}
 toggle(false)
 return {toggle,update(s,px){
  updateSwash(s)
  channels[s.spot].forEach(({beach,outlet,radius,speed,reach,bend},i)=>{
   uniforms.paths.value[i].set(beach,outlet,radius,speed)
   uniforms.bends.value.setComponent(i,bend)
   uniforms.reaches.value.setComponent(i,lineup+reach)
  })
  uniforms.crestFoam.value=s.spot===3||s.spot===5?.26:1
  uniforms.takeoffView.value=s.state==='glide'||s.state==='recover'?1:
   s.state==='surf'?1-T.MathUtils.smoothstep(s.t-s.start,.5,1.35):
   s.state==='paddle'?T.MathUtils.smoothstep(Math.cos(s.h),.1,.65):0
  sets.forEach((v,i)=>{const w=s.waves[i];if(w)v.set(w.z,w.center,w.phase+(w.soup?32*Math.PI:0),w.size);else v.set(0,0,0,0)})
  uniforms.finger.value.w=0;uniforms.barrelCover.value=s.cover
  let live=0
  for(let i=0;i<9;i++){
   const w=s.waves[i],ok=w?.tube&&w.z<20+outside&&w.z>-40
   uniforms.widths.value[i]=w?.width??1
   uniforms.hollow.value[i]=ok?1:0
   if(ok)uniforms.live.value[live++]=i
  }
  tube.visible=churn.visible=live>0;tube.count=live;uniforms.tubes.value=live
  // Ordered from shore to sea. Beyond the outer shoal there is no breaking lip.
  const end=s.waves.findIndex(w=>w.z>45+outside+15)
  folds.count=end<0?s.waves.length:end;folds.visible=folds.count>0
  uniforms.origin.value.set(s.x,s.z);uniforms.pixelH.value=px
  g.setDrawRange(0,!s.standing?waveCount:s.hand>.55?handEnd:boardEnd)
  uniforms.flow.value.set(Math.sin(s.h),Math.cos(s.h),s.state==='surf'?Math.min(1,s.speed*.148):0)
  spray.update(s)
  uniforms.burst.value=s.standing?s.splash*.29:0
  uniforms.chop.value=s.depth
 }}
}
