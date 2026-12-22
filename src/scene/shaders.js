// GLSL. Everything outputs linear light; the composer converts to sRGB at the end.

const PARTICLE_POS = `
precision highp sampler2D;
uniform sampler2D uForm; uniform float uA,uB,uMix,uT,uRot,uStag,uDrift,uWave,uFog; uniform vec3 uEarth; uniform vec3 uPtr; uniform float uAspect;
float h1(float n){return fract(sin(n*12.9898+4.1)*43758.5453);}
vec4 F(float id,float k){int i=int(id+.5);return texelFetch(uForm,ivec2(i%128,i/128+int(k+.5)*128),0);}
vec3 spin(vec3 p){p-=uEarth;float c=cos(uRot),s=sin(uRot);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s)+uEarth;}
vec4 P(float id){
  vec4 a=F(id,uA),b=F(id,uB);
  if(abs(uA-8.)<.5)a.xyz=spin(a.xyz); if(abs(uB-8.)<.5)b.xyz=spin(b.xyz);
  float r=h1(id*.137);
  float m=smoothstep(0.,1.,clamp(uMix*(1.+uStag)-r*uStag,0.,1.));
  vec4 p=mix(a,b,m); float s=sin(m*3.14159)*uStag;
  p.xyz+=s*7.*vec3(sin(r*40.+m*2.),cos(r*31.),sin(r*57.+1.));
  p.xyz+=uDrift*vec3(sin(uT*.4+r*60.),cos(uT*.33+r*80.),sin(uT*.27+r*30.));
  p.y+=uWave*(sin(p.x*.13+uT*.55)+cos(p.z*.17+uT*.4+p.x*.05));
  return p;
}
void push(inout vec4 c){vec2 d=c.xy/c.w-uPtr.xy;d.x*=uAspect;float f=exp(-dot(d,d)*16.)*uPtr.z;c.xy+=normalize(d+1e-5)*f*.07*c.w;}
`;

export const particleVert = PARTICLE_POS + `
uniform float uPx,uSize; varying float vL,vR,vSoft;
void main(){
  vec4 p=P(position.x); vec4 mv=viewMatrix*vec4(p.xyz,1.); float d=-mv.z;
  gl_Position=projectionMatrix*mv; push(gl_Position);
  float s=uSize*uPx*(.55+sqrt(p.w)*1.25)/max(d,.1);
  vSoft=smoothstep(10.,3.,d);
  gl_PointSize=clamp(s*(1.+vSoft*1.4),1.,uPx*.075);
  vL=(.22+p.w*.62)*exp(-d*uFog)*smoothstep(.6,3.,d)*(1.-vSoft*.72)*min(1.,s*s*.6+.15)*step(.001,p.w);
  vR=position.y; if(p.w<=0.)gl_Position=vec4(2.,2.,2.,1.);
}`;
export const particleFrag = `
uniform vec3 uC1,uC2; uniform float uOp,uSquare; varying float vL,vR,vSoft;
void main(){
  vec2 q=gl_PointCoord-.5; float r=length(q)*2.;
  float core=smoothstep(.5,.0,r), halo=pow(max(0.,1.-r),2.4);
  float disc=smoothstep(1.,.75,r)*.2;
  float a=mix(core*1.2+halo*.6,disc,vSoft);
  float sq=step(max(abs(q.x),abs(q.y)*1.9),.42);
  a=mix(a,sq,uSquare*step(.45,vR));
  vec3 c=mix(uC1,uC2,vR); c=mix(c,vec3(1.),clamp(vL*.55,0.,.85));
  gl_FragColor=vec4(c*a*vL*uOp,1.);
}`;

export const edgeVert = PARTICLE_POS + `
attribute float aS; uniform float uDraw; varying float vT,vS,vA;
void main(){
  vec4 p=P(position.x),o=P(position.y); vec4 mv=viewMatrix*vec4(p.xyz,1.); float d=-mv.z;
  gl_Position=projectionMatrix*mv; push(gl_Position);
  vT=position.z; vS=aS; float len=distance(p.xyz,o.xyz);
  vA=exp(-d*uFog*1.15)*smoothstep(.4,5.,d)*(1.-smoothstep(5.,13.,len))*smoothstep(aS*.8,aS*.8+.2,uDraw)*(.55+.25*min(p.w,3.));
}`;
export const edgeFrag = `
uniform vec3 uC1,uC2; uniform float uOp,uT,uPulse,uDraw; varying float vT,vS,vA;
void main(){
  float grow=clamp((uDraw-vS*.8)*5.,0.,1.); if(vT>grow)discard;
  float k=fract(vS*17.+uT*(.08+vS*.14)); float on=step(.86,fract(vS*91.));
  float pulse=exp(-pow((vT-k*1.6+.3)*7.,2.))*on*uPulse;
  vec3 c=mix(uC1,uC2,fract(vS*7.3));
  gl_FragColor=vec4((c*.42+pulse*(c+.9)*1.5)*vA*uOp,1.);
}`;

export const arcVert = `attribute float aT,aS;varying float vT,vS,vF;
void main(){vT=aT;vS=aS;vec4 w=modelMatrix*vec4(position,1.);vec4 mv=viewMatrix*w;
gl_Position=projectionMatrix*mv;vF=1.;}`;
export const arcFrag = `uniform float uT,uDraw,uOp;varying float vT,vS;
void main(){if(vT>uDraw*(1.+vS)-vS)discard;float k=fract(uT*.16+vS*5.);
float p=exp(-pow((vT-k*1.3+.15)*9.,2.));vec3 c=mix(vec3(.1,.18,1.),vec3(.35,.2,.9),vS);
gl_FragColor=vec4((c*.34+p*vec3(.9,.95,1.2))*uOp,1.);}`;

// The liquid surface. kind 0 is the sheet, kinds 1+ are ribbons folding through it.
export const surfVert = `
uniform float uT,uKind,uEvo,uAmp; uniform vec3 uHit; varying vec3 vW,vN; varying vec2 vU;
vec3 sheet(vec2 u){
  vec2 p=u*vec2(62.,46.);
  vec2 q=p+vec2(4.2*sin(p.y*.11+uT*.11),3.6*sin(p.x*.12-uT*.09));
  float h=2.7*sin(q.x*.115+q.y*.05+uT*.12)+1.25*sin(q.x*.21-q.y*.07-uT*.1)+.7*sin(q.y*.1+uT*.09);
  float r=distance(p,uHit.xy); h+=uHit.z*sin(r*.9-uT*3.2)*exp(-r*.14)*.8;
  return vec3(p.x,h*uAmp,p.y);
}
vec3 ribbon(vec2 u){
  float s=uKind*2.17, x=u.x; float a=s+x*2.1+sin(uT*.13+s)*.35;
  vec3 c=vec3(x*52.,8.+4.*uKind*.5+7.5*sin(x*2.3+s+uT*.07)+x*x*7.,-16.-uKind*3.+9.*cos(x*1.7+s*1.3));
  float w=(7.5+2.5*sin(s))*u.y*(1.-.35*x*x);
  return c+w*vec3(.18*sin(a*1.3),cos(a),sin(a))+vec3(0.,.9*sin(u.y*3.+x*5.+uT*.2),0.);
}
vec3 S(vec2 u){return uKind<.5?sheet(u):ribbon(u);}
void main(){
  vec2 u=uv*2.-1.; vU=u; vec3 p=S(u),a=S(u+vec2(.004,0.))-p,b=S(u+vec2(0.,.004))-p;
  vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*cross(b,a)+vec3(0.,1e-6,0.));
  gl_Position=projectionMatrix*viewMatrix*w;
}`;
export const surfFrag = `
uniform float uT,uKind,uEvo,uOp,uFog; varying vec3 vW,vN; varying vec2 vU;
float band(float x,float c,float w){x=(x-c)/w;return exp(-x*x);}
// A dark studio with a few long lamps in it. The surface is mostly what it reflects.
vec3 studio(vec3 d){
  vec3 c=vec3(.0015,.002,.006);
  c+=vec3(.035,.10,1.)*.95*band(d.y+.35*d.x,.36,.2);
  c+=vec3(.55,.68,1.)*.8*band(d.y-.3*d.x,.7,.09)*smoothstep(-.1,.7,d.x);
  c+=vec3(.20,.10,.75)*.6*band(d.x+.35*d.y,-.52,.16);
  c+=vec3(.02,.05,.42)*.8*band(d.x-.2*d.z,.62,.3);
  c+=vec3(.45,.35,1.)*(.35+.5*uEvo)*band(d.y+.5*d.z,.05,.05);
  c+=uEvo*vec3(.5,.55,1.)*.5*band(d.x+.6*d.y,.18,.06);
  return c;
}
void main(){
  vec3 v=normalize(cameraPosition-vW),n=vN/max(length(vN),1e-3); if(dot(n,v)<0.)n=-n;
  float nv=clamp(dot(n,v),0.,1.),f=pow(1.-nv,3.); vec3 r=reflect(-v,n);
  vec3 k=vec3(.03,-.02,.015)*(.6+f);
  vec3 c=vec3(studio(normalize(r+k)).r,studio(r).g,studio(normalize(r-k)).b);
  c*=.35+1.25*f+.25*(1.-nv);
  float d=distance(cameraPosition,vW),edge;
  if(uKind<.5){
    edge=smoothstep(1.,.72,abs(vU.x))*smoothstep(1.,.7,abs(vU.y));
    if(uEvo>0.){
      vec2 g=vU*vec2(31.,23.);vec2 w=fwidth(g);vec2 l=smoothstep(w*1.4,w*.2,abs(fract(g-.5)-.5));
      vec2 id=floor(g+.5);float h=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5);
      float line=max(l.x*step(.45,fract(h*7.)),l.y*step(.45,fract(h*13.)));
      c+=uEvo*line*mix(vec3(.05,.1,.8),vec3(.3,.2,.9),h)*(.35+.65*sin(uT*.7+h*40.));
    }
  }else{
    edge=smoothstep(1.,.62,abs(vU.x));
    c+=vec3(.3,.45,1.)*.8*pow(abs(vU.y),26.)*(.4+f);
    c*=.95;
  }
  float near=smoothstep(1.2,7.,d);
  float a=uKind<.5?mix(.35,.94,near):clamp(.25+dot(c,vec3(.5)),0.,.92);
  a*=edge*uOp*near; float fog=exp(-d*uFog*.8);
  if(!(dot(c,c)<1e4))c=vec3(0.); if(!(a>=0.))a=0.;
  gl_FragColor=vec4(min(c,vec3(3.))*fog,a);
}`;

// Glass architecture
export const glassVert = `
attribute vec3 aLook; varying vec2 vD,vUv2; varying vec3 vLook,vNn,vV; varying float vDist;
void main(){
  vec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  vec3 an=abs(normal); vD=an.x>.5?sc.zy:an.y>.5?sc.xz:sc.xy; vUv2=uv; vLook=aLook;
  vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vNn=normalize(mat3(instanceMatrix)*(normal/(sc*sc))); vV=cameraPosition-w.xyz; vDist=length(vV);
  gl_Position=projectionMatrix*viewMatrix*w;
}`;
export const glassFrag = `
uniform float uOp,uFog,uT; varying vec2 vD,vUv2; varying vec3 vLook,vNn,vV; varying float vDist;
void main(){
  vec2 e=min(vUv2,1.-vUv2)*vD; float m=min(e.x,e.y),w=max(fwidth(m),.015);
  float edge=smoothstep(w*2.2,0.,m-.02), thin=smoothstep(.6,.2,min(vD.x,vD.y));
  vec3 ice=vec3(.62,.76,.95),blu=vec3(.045,.13,.78),vio=vec3(.2,.13,.7);
  vec3 c=mix(ice,blu,smoothstep(.25,.75,vLook.x)); c=mix(c,vio,step(.93,vLook.x)*.7);
  float f=pow(clamp(1.-abs(dot(normalize(vNn),normalize(vV))),0.,1.),2.);
  float sheen=.5+.5*sin(vUv2.x*2.6+vUv2.y*3.4+vLook.z*20.+uT*.25);
  float big=clamp(min(vD.x,vD.y)/3.,.25,1.);
  float fill=(mix(.012,.15,vUv2.y*vUv2.y)*(.25+.9*sheen)+f*.03)*big;
  vec3 col=c*fill*vLook.y+mix(c,vec3(.8,.9,1.),.5)*(edge*.11+thin*.2)*(.22+pow(vLook.z,5.)*3.2)*vLook.y;
  col*=exp(-vDist*uFog)*smoothstep(1.,6.,vDist)*uOp;
  gl_FragColor=vec4(col,1.);
}`;

// Background light: never a flat colour, never still
export const bgVert = `varying vec2 vP;void main(){vP=position.xy;gl_Position=vec4(position.xy,1.,1.);}`;
export const bgFrag = `
uniform vec3 uTop,uLow,uGlow; uniform vec2 uAt; uniform float uT,uRays,uAspect; varying vec2 vP;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){
  vec2 p=vec2(vP.x*uAspect,vP.y);
  vec3 c=mix(uLow,uTop,smoothstep(-1.1,.9,vP.y));
  float cloud=n(p*1.1+vec2(uT*.03,-uT*.02))*.6+n(p*2.7-vec2(uT*.04,uT*.01))*.4;
  c+=uGlow*exp(-dot(p-uAt,p-uAt)*.9)*(.35+cloud);
  vec2 s=p-vec2(.35,1.9); float a=atan(s.x,-s.y);
  float r=n(vec2(a*9.+uT*.05,uT*.07))*n(vec2(a*23.-uT*.06,3.));
  c+=uRays*vec3(.10,.17,.62)*r*r*3.*smoothstep(3.4,.6,length(s));
  c+=(h(gl_FragCoord.xy+fract(uT))-.5)/200.;
  gl_FragColor=vec4(max(c,0.),1.);
}`;

export const earthVert = `varying vec3 vN,vV;void main(){vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`;
export const earthFrag = `uniform float uOp;varying vec3 vN,vV;void main(){float f=1.-max(dot(vN,vV),0.);
float sun=smoothstep(-.35,1.,dot(vN,normalize(vec3(-.55,.6,.55))));
vec3 c=vec3(.002,.004,.016)+vec3(.012,.03,.16)*sun*.45+vec3(.05,.13,.9)*pow(max(f,0.),3.5)*(.25+sun);gl_FragColor=vec4(c,uOp);}`;
export const airFrag = `uniform float uOp;varying vec3 vN,vV;void main(){float f=max(dot(-vN,vV),0.);
float sun=smoothstep(-.5,1.,dot(vN,normalize(vec3(-.55,.6,.55))));
gl_FragColor=vec4(vec3(.06,.15,.95)*pow(f,3.2)*(.3+1.3*sun)*uOp*2.2,1.);}`;

// Product screens
export const panelVert = `varying vec2 vU;varying vec3 vV,vN;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vV=normalize(cameraPosition-w.xyz);vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
export const panelFrag = `uniform sampler2D uMap;uniform float uOp;varying vec2 vU;varying vec3 vV,vN;
void main(){vec4 t=texture2D(uMap,vU);if(t.a<.01)discard;float g=dot(reflect(-vV,vN),normalize(vec3(-.4,.75,.6)));
float s=smoothstep(.72,.9,g+.12*vU.x)*.035+pow(clamp(1.-abs(dot(vN,vV)),0.,1.),3.)*.12;
gl_FragColor=vec4(t.rgb*(gl_FrontFacing?.86:.25)+s*vec3(.6,.72,1.),t.a*uOp);}`;
