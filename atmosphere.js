import * as T from 'three'

// Integrate the cloud layer once. The panorama stores premultiplied light and
// opacity, with extra angular resolution close to the horizon.
export function bakeClouds(renderer,uniforms){
 const rt=new T.WebGLRenderTarget(2048,512,{depthBuffer:false,wrapS:T.RepeatWrapping,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const scene=new T.Scene(),camera=new T.Camera()
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{tex:uniforms.tex,sun:uniforms.sun},
  vertexShader:`varying vec2 vUV;
   void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
   varying vec2 vUV;
   uniform sampler2D tex;
   uniform vec3 sun;
   float sat(float x){return clamp(x,0.,1.);}
   float density(vec3 p){
    vec2 uv=p.xz*vec2(.036,.054)+vec2(.483,.742);
    vec4 lo=textureLod(tex,uv,0.);
    vec2 eddy=vec2(lo.a-.5,lo.g-.5);
    vec4 mid=textureLod(tex,uv*2.35+.061*eddy+p.y*vec2(.043,.061),0.);
    vec4 hi=textureLod(tex,uv*4.85+.023*mid.ag-p.y*.09,0.);
    float f=.57*lo.g+.22*mid.g+.115*mid.a+.095*hi.a;
    float base=.91+.105*hi.g+.04*lo.a;
    float profile=smoothstep(base,base+.075,p.y)*(1.-smoothstep(1.11,1.56,p.y));
    return smoothstep(.497,.659,f-.18*(1.-profile))*profile;
   }
   void main(){
    float az=(vUV.x-.5)*6.2831853;
    float el=vUV.y*vUV.y*1.570796;
    vec3 ray=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el));
    float hs=sqrt(ray.y*ray.y+.0029);
    float facing=exp(-2.2*length(ray-sun));
    float phase=pow(max(0.,dot(ray,sun)),10.);
    vec3 col=vec3(0.);
    float transmit=1.;
    float jitter=textureLod(tex,gl_FragCoord.xy/1024.,0.).r;
    for(int i=0;i<20;i++){
     float y=.94+(.14+.8*jitter+float(i))*.031;
     vec3 p=vec3(ray.x*y/hs,y,ray.z*y/hs);
     float n=density(p);
     if(n<.005)continue;
     float shadow=density(p+.14*sun)*.72+density(p+.46*sun)*.53+density(p+1.05*sun)*.29;
     float light=exp(-2.6*shadow);
     float scatter=pow(1.-n,2.)*.26;
     float alpha=1.-exp(-.51*n/max(.21,hs));
     vec3 ambient=mix(vec3(.253,.25,.395),vec3(.69,.651,.781),smoothstep(.95,1.45,y));
     ambient+=vec3(.24,.067,.017)*facing;
     vec3 sunlight=vec3(1.,.51,.218)*(.52+.54*facing+.36*phase);
     vec3 c=ambient+sunlight*(light+scatter);
     col+=c*alpha*transmit;
     transmit*=1.-alpha;
     if(transmit<.012)break;
    }
    gl_FragColor=vec4(col,1.-transmit);
   }`
 }))
 quad.frustumCulled=false;scene.add(quad)
 renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null)
 quad.geometry.dispose();quad.material.dispose()
 uniforms.cloudAtlas={value:rt.texture}
}
// Analytic integration of exponential height fog between camera and surface.
// Broad wind-driven noise breaks the haze into banks above the reef.
export const fogShader=`
vec3 seaMist(vec3 col,vec3 p){
 vec3 delta=p-cameraPosition;
 float d=length(delta);
 if(d<9.)return col;
 vec3 dir=delta/max(d,.01);
 float dh=delta.y*.155;
 float avg=abs(dh)<.02?1.-.5*dh:(1.-exp(-dh))/dh;
 float height=min(1.,exp(-cameraPosition.y*.155)*avg);
 vec2 uv=(cameraPosition.xz+.6*delta.xz)*.004+vec2(.0019*time,0.);
 float bank=.59+.84*texture2D(tex,uv).g;
 float optical=(.0015+.0052*height*bank)*(d-9.);
 float scatter=1.-exp(-optical);
 float glare=pow(clamp(dot(dir,sun),0.,1.),8.);
 vec3 haze=mix(vec3(.613,.465,.596),vec3(1.08,.644,.33),glare);
 haze+=vec3(.21,.105,.038)*height;
 return mix(col,haze,scatter*.87);
}
`
export const skyLayer=`
   vec2 uv=d.xz*vec2(.042,.073)/(h+.085)+vec2(time*.00039,0.);
   float cirrus=fb(uv*vec2(.73,3.8)+fb(uv*1.23)*.038);
   col=mix(col,vec3(.99,.664,.685),.29*smoothstep(.43,.76,cirrus)*smoothstep(.035,.36,h));
   float azimuth=atan(d.x,-d.z);
   vec2 atlasUV=vec2(.5+azimuth*.15915494+time*.00024,sqrt(asin(min(1.,h))*.63661977));
   vec4 layer=textureLod(cloudAtlas,atlasUV,.85);
   float cover=layer.a;
   float aerial=smoothstep(.003,.149,h)*(.93-.24*exp(-6.*m));
   col=col*(1.-cover*aerial)+layer.rgb*aerial;
   float shaft=fb(d.xz*vec2(.47,.19)+.23*(h-sun.y)+time*.0007);
   col+=vec3(1.,.566,.238)*(.075+.31*shaft)*exp(-4.9*m)*(1.-cover*.77);
`
