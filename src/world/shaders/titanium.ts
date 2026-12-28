import { common } from "./common"
import { carbon } from "./carbon"

export const titanium = `
float lambdaG(vec3 X,vec3 N,vec3 T,vec3 B,vec2 alpha){
  float nX=max(.0001,dot(N,X));
  vec2 slope=vec2(dot(T,X),dot(B,X))*alpha/nX;
  return .5*(sqrt(1.+dot(slope,slope))-1.);
}
vec3 ggx(vec3 L,vec3 V,vec3 N,vec3 T,vec3 B,vec2 alpha,vec3 F){
  vec3 H=normalize(V+L);
  float nV=max(.0001,dot(N,V)),nL=max(.0001,dot(N,L)),nH=max(.0001,dot(N,H));
  vec2 slope=vec2(dot(T,H),dot(B,H))/alpha;
  float shape=dot(slope,slope)+nH*nH;
  float D=1./(PI*alpha.x*alpha.y*shape*shape);
  float G=1./(1.+lambdaG(V,N,T,B,alpha)+lambdaG(L,N,T,B,alpha));
  return D*G*F/(4.*nV*nL);
}
vec3 lighting(vec3 irradiance,vec3 L,vec3 V,vec3 N,vec3 T,vec3 B,vec3 albedo,float metal) {
  float nL=dot(N,L);
  if(nL<=0.)return vec3(0.);
  float schlick=pow(1.-saturate01(dot(V,normalize(V+L))),5.);
  vec3 F=mix(mix(vec3(.04),albedo,metal),vec3(1.),schlick);
  vec3 Fc=vec3(.04+.96*schlick);
  vec3 base=(1.-metal)*(1.-F)*albedo/PI+ggx(L,V,N,T,B,mix(vec2(.26,.38),vec2(.10,.32),metal),F);
  return irradiance*nL*((1.-Fc)*base+ggx(L,V,N,T,B,vec2(.055),Fc));
}
vec3 studio(vec3 R,float grain){
  float y=R.y+.16*R.x;
  float strip=smoothstep(.36,.41,y)*(1.-smoothstep(.42,.83,y));
  float panel=smoothstep(-.12,.28,y)*(1.-smoothstep(.28,.39,y));
  float edge=smoothstep(-.84,-.48,y)*(1.-smoothstep(-.47,-.44,y));
  float rim=smoothstep(.16,.96,-R.z);
  return uTitanium*(.014+1.65*strip+.36*panel+.38*edge+rim*(.52+1.5*strip))*(.98+grain*.04);
}
vec3 finish(vec3 N,vec3 V,vec3 T,vec3 B,vec3 albedo,float metal,float grain) {
  vec3 R=reflect(-V,N);
  float edge=pow(1.-saturate01(dot(V,N)),5.);
  float Fc=.04+.96*edge;
  vec3 F=mix(mix(vec3(.04),albedo,metal),vec3(1.),edge);
  vec3 light=studio(R,grain)*((1.-Fc)*F+Fc);
  light+=lighting(uTitanium*3.2,normalize(vec3(-3,5,2)),V,N,T,B,albedo,metal);
  light+=lighting(uTitanium*1.8,normalize(vec3(2,2,-4)),V,N,T,B,albedo,metal);
  light+=lighting(uMuted*.35,normalize(vec3(1,1,3)),V,N,T,B,albedo,metal);
  return light;
}
`

export const shellFragment = common + carbon + titanium + `
varying vec3 vNormal,vPosition;
varying vec2 vUv,vSection;
uniform float split, band;
vec3 wingFinish(vec3 N,vec3 V){
  float span=vUv.x;
  float chord=abs(vUv.y*3.-band-.5)*2.;
  float tip=min(span,1.-span);
  float brush=hash(floor(vec2(span*18.,vSection.x*740.)));
  if(tip<.00001){
    vec2 cap=vec2(vSection.x/.57,(vSection.y-.1*vSection.x*vSection.x)/.049);
    float border=smoothstep(.73,.93,length(cap));
    float stud=length(vec2(abs(vSection.x)-.31,cap.y*.049));
    vec3 inset=uMuted*(.11+.12*cap.x*cap.x+.07*brush);
    inset*=1.-.85*line(stud,.012);
    inset+=uTitanium*line(stud-.013,.003);
    return mix(inset,uTitanium*(.43+.23*brush),border);
  }
  if(dot(N,V)<0.)N=-N;
  vec3 B=normalize(cross(N,vec3(0,0,1)));
  vec3 T=cross(B,N);
  vec3 coat=finish(N,V,T,B,uSlate,0.,brush);
  vec2 p=vec2(span*3.82,vSection.x)+band*vec2(.94,.69);
  vec3 face=forgedCarbon(p*.64,coat);
  float edge=max(smoothstep(.832,.853,chord),1.-smoothstep(.09,.114,chord));
  edge=max(edge,1.-smoothstep(.005,.009,tip));
  vec3 brushed=finish(N,V,T,B,.58*uTitanium,1.,brush);
  vec3 metal=uTitanium*(.12+.09*brush)+brushed*(.62+.26*brush)/(1.+.55*brushed);
  metal+=uTitanium*.39*line(chord-.867,.011);
  face*=1.-.8*line(chord-.817,.012);
  face=mix(face,uRosso,line(chord-.77,.01));
  return mix(face,metal,edge);
}
vec3 shellFinish(vec3 N,vec3 V){
  if(!gl_FrontFacing)N=-N;
  vec3 B=normalize(cross(N,vec3(1,0,0)));
  vec3 T=normalize(cross(B,N));
  float u=vUv.x;
  float a=vUv.y;
  float shoulder=abs(a-.5)*2.;
  float arc=sin(PI*u);
  vec3 weave=carbonWeave(vec2(u*4.6,a*4.),N,T,B);
  float grain=hash(floor(vUv*vec2(540.,1450.)));
  float dark=smoothstep(.556,.565,shoulder);
  float window=smoothstep(.3,.65,u)*(1.-smoothstep(.74,.94,u));
  float glass=1.-smoothstep(.215*window,.215*window+.008,shoulder);
  vec3 alloy=uTitanium*.58*(.965+.07*grain);
  vec3 base=finish(N,V,T,B,mix(alloy,weave,dark),1.-dark,grain);
  base=mix(base,base*.05+uCarbon+.12*uMuted*pow(1.-abs(dot(N,V)),4.),glass);
  base*=1.-.9*line(shoulder-.222*window,.0035)*smoothstep(.32,.52,u);
  float shoulderLine=shoulder-.418-.042*sin(u*PI);
  base*=1.-.76*line(shoulderLine,.002)*smoothstep(.01,.17,u);
  base+=.32*uTitanium*line(shoulderLine+.006,.002);
  float gill=fract((u-.034*shoulder)*66.);
  float scoop=smoothstep(.36,.382,shoulder)*(1.-smoothstep(.413,.425,shoulder))*smoothstep(.708,.713,u)*(1.-smoothstep(.841,.846,u));
  base=mix(base,uSlate,scoop*line(gill-.5,.27));
  base+=uTitanium*.5*scoop*line(gill-.16,.07);
  base*=.83+.17*arc;
  base*=1.-.65*line(shoulder-.56,.004);
  base+=.36*uTitanium*line(shoulder-.546,.002);
  float inset=smoothstep(.565,.595,shoulder)*(1.-smoothstep(.65,.78,shoulder));
  base*=1.-.86*inset;
  float rail=line(shoulder-.583,.004)*smoothstep(.01,.07,u)*(1.-smoothstep(.80,.99,u));
  base+=rail*uRosso*1.3;
  base+=line(shoulder-.79,.004)*.26*uMuted;
  base*=1.-.74*line(u-.79+.04*cos(PI*shoulder),.001);
  base*=1.-.65*line(u-.18-.02*cos(PI*shoulder),.0008);
  float slot=abs(fract(u*64.)-.5);
  float vents=smoothstep(.68,.7,u)*(1.-smoothstep(.82,.83,u))*smoothstep(.605,.62,shoulder)*(1.-smoothstep(.735,.75,shoulder));
  base=mix(base,uCarbon*.45,vents*(1.-smoothstep(.18,.29,slot)));
  return base;
}
void main(){
  vec3 V=normalize(uCamera-vPosition),N=normalize(vNormal);
  vec3 base=vec3(0.);
  if(split<1.)base=shellFinish(N,V);
  if(split>0.)base=mix(base,wingFinish(N,V),split);
  gl_FragColor=vec4(base,1.);
}
`
