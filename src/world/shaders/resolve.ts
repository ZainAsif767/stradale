import { common } from "./common"

export const resolve = common + `
uniform sampler2D outgoing,incoming;
uniform vec2 center,extent;
uniform float two,vertical,lab,dawn,hero;
varying vec2 vUv;
void main(){
  float u=mix(vUv.x,vUv.y,vertical);
  float e=1./mix(uResolution.x,uResolution.y,vertical);
  float c=mix(-e,1.+e,uBlend);
  float coverage=two*(1.-smoothstep(c-e,c+e,u));
  vec3 light=texture2D(outgoing,vUv).rgb;
  if(coverage>0.)light=mix(light,texture2D(incoming,vUv).rgb,coverage);
  vec2 q=(vUv-center)/extent;
  float bg=1.-smoothstep(.0,1.18,length(q*vec2(.72,1.)));
  float footprint=1.-smoothstep(.25,1.,length((q+vec2(0.,.47))*vec2(1.38,7.)));
  vec3 ground=vec3(.009,.0097,.0112);
  float room=1.-dawn;
  float shadow=1.-smoothstep(.006,.055,light.g);
  light+=room*shadow*(uMuted*.046*bg-ground*footprint*.72);
  float low=mix(1.03,.80,hero);
  float edge=smoothstep(-1.04-.17*hero,-.78,q.x)*(1.-smoothstep(low-.22,low,-q.y))*(1.-smoothstep(.78,1.04,q.y));
  edge*=1.-.84*smoothstep(.935,1.,vUv.x);
  edge*=1.-lab*(1.-smoothstep(-1.,-.86,q.x));
  edge*=1.-lab*smoothstep(.86,1.03,q.x);
  light=mix(ground,light,mix(edge,1.,dawn));
  gl_FragColor=vec4(light,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`
