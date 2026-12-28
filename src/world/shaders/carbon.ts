import { common } from "./common"

export const carbon = `
uniform sampler2D uTow;
vec3 forgedCarbon(vec2 p,vec3 reflection){
  float fibre=texture2D(uTow,p).g;
  float sheen=fibre*fibre;
  return uCarbon+uMuted*(.008+1.52*sheen)+reflection*(.21+2.1*sheen)/(1.+3.8*reflection);
}
vec3 carbonWeave(vec2 p,inout vec3 n,vec3 T,vec3 B) {
  vec2 patchUV=p/.008;
  float theta=hash(floor(patchUV))*PI;
  vec2 weave=mat2(cos(theta),sin(theta),-sin(theta),cos(theta))*p/.002;
  float parity=mod(floor(weave.x)+floor(weave.y),2.);
  float filterWeight=1.-smoothstep(.4,2.,length(fwidth(p/.002)));
  float thread=mix(weave.x,weave.y,parity);
  float offset=sin(PI*2.*thread)*filterWeight;
  n=normalize(n+.045*offset*mix(T,B,parity));
  return mix(uCarbon,uSlate,.5+.44*offset);
}
`

export const finFragment = common + `
varying vec3 vNormal,vPosition,vLocal;
void main(){
  vec3 N=normalize(vNormal),V=normalize(uCamera-vPosition);
  vec2 p=vLocal.xy;
  vec2 tow=mat2(.8,.6,-.6,.8)*p/.012;
  float warp=step(2.,mod(floor(tow.x)+floor(tow.y),4.));
  float thread=mix(tow.x,tow.y,warp);
  float detail=1.-smoothstep(.46,1.45,length(fwidth(tow)));
  float twill=(warp-.5+.28*cos(2.*PI*thread))*detail;
  float reflection=exp(-pow(abs(p.x+.48*p.y+.25+.38*V.x)*2.7,2.));
  float fresnel=pow(1.-saturate01(dot(N,V)),3.);
  float exposure=.68+.32*smoothstep(-.14,.1,p.y);
  vec3 face=uSlate+uMuted*exposure*(.043+.078*reflection+(.04+.034*reflection)*twill+.13*fresnel);
  float lead=min(p.x+.812+.257*(p.y-.10),p.y+.147+.625*(p.x+.621));
  float edge=min(lead,.812-p.x);
  float bevel=1.-smoothstep(.85,.99,abs(N.z));
  float land=max(1.-smoothstep(.023,.03,edge),smoothstep(.132,.139,p.y));
  float lamp=saturate01(dot(N,normalize(vec3(-.58,.77,.26))));
  float brush=hash(floor(p*vec2(14.,660.)));
  vec3 metal=uTitanium*(.085+.13*reflection+.038*brush+bevel*(.18+.82*lamp));
  metal+=uTitanium*.32*line(lead-.008,.005);
  face*=1.-.76*line(edge-.036,.005);
  face+=uMuted*line(p.y+.134,.002)*.16;
  gl_FragColor=vec4(mix(face,metal,max(land,bevel)),1.);
}
`
