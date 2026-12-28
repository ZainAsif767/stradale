import { common } from "./common"
import { carbon } from "./carbon"
import { titanium } from "./titanium"

export const surfaces = common + carbon + titanium + `
uniform float kind,selected;
varying vec3 vNormal,vPosition;
varying vec2 vUv;
void main(){
  vec3 V=normalize(uCamera-vPosition),N=normalize(vNormal);
  vec3 T=normalize(cross(vec3(0,1,0),N+vec3(.0001,0.,0.)));
  vec3 B=normalize(cross(N,T));
  vec2 p=vUv;
  float grain=hash(floor(p*650.));
  float brushed=hash(floor(vec2(p.x*8.,p.y*1060.)));
  vec3 ink;
  if(kind<.5){
    vec3 coat=finish(N,V,T,B,uSlate,0.,grain);
    ink=forgedCarbon(p*.97+.5,coat);
  }else if(kind<1.5){
    ink=finish(N,V,T,B,.58*uTitanium,1.,brushed)*(.85+.24*brushed)+uMuted*(.27+.23*cos(p.y*5.+p.x*3.));
  }else if(kind<2.5){
    ink=uRosso*(.24+.38*grain+.19*abs(p.y))+uMuted*pow(1.-abs(dot(V,N)),3.);
  }else if(kind<3.5){
    float d=length(p+vec2(.33,.08));
    float holes=line(length(fract(vec2(d*10.,atan(p.y+.08,p.x+.33)*8.))-.5),.098);
    ink=mix(uMuted*(.14+.18*grain+.06*sin(d*400.)),uCarbon,holes);
  }else{
    float fresnel=pow(1.-abs(dot(V,N)),5.);
    ink=uSlate+mix(.04,1.,fresnel)*studio(reflect(-V,N),grain)+.13*uMuted*smoothstep(-.18,.22,p.x+p.y);
    float tick=line(fract(p.y*32.)-.5,.027)*step(p.x,-.22+.06*step(.79,fract(p.y*6.4)));
    ink+=uGold*tick;
    ink+=uRosso*line(p.y-.08,.004);
  }
  float edge=max(abs(p.x)/.32,abs(p.y)/.66);
  ink+=smoothstep(.96,.998,edge)*uMuted*.48;
  ink+=selected*line(p.y+.637,.003)*uRosso;
  gl_FragColor=vec4(ink,1.);
}
`
