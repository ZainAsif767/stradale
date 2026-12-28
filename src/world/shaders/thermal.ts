import { common } from "./common"

export const thermal = common + `
varying vec2 vUv;
void main(){
  float h=clamp(uHeat+.035*sin(2.*PI*1.4*uTime),0.,1.);
  float M=smoothstep(.02,.1,vUv.x)*(1.-smoothstep(.9,.98,vUv.x));
  vec3 emission=M*4.*pow(h,3.)*mix(uRosso,uGold,pow(h,4.));
  gl_FragColor=vec4(uCarbon+emission,1.);
}
`
