import { common, declarations } from "./common"

export const flowVertex = declarations + `
attribute vec4 flow;
uniform float split;
varying vec4 vLine;
void main(){
  vec3 p=position;
  float spin=flow.y*4.*sin(uFlap)*flow.w*split;
  vec2 hub=vec2(.1,flow.y*1.32);
  p.yz=mix(p.yz,vec2(.78*p.y,1.4*p.z),split);
  p.yz=hub+mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*(p.yz-hub);
  vec4 v=modelViewMatrix*vec4(p,1.);
  float pixel=-v.z*2./(projectionMatrix[1][1]*uResolution.y);
  p+=normal*max((.002+.0018*flow.z),pixel*(.56+.18*flow.z));
  vLine=vec4(flow.x,flow.z,p.x,flow.y);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}
`

export const flowFragment = common + `
varying vec4 vLine;
uniform float split;
void main(){
  float a=vLine.x*20.-uTime*uSpeed*.014;
  float ray=pow(.5+.5*cos(a*6.283185),8.);
  float fade=smoothstep(-4.85,-1.7,vLine.z)*(1.-smoothstep(2.,5.,vLine.z));
  float front=mix(1.,.48,smoothstep(-.1,1.,vLine.w));
  float visibility=fade*front*(.28+.72*min(1.,uSpeed/50.));
  vec3 ink=mix(uTitanium,uRosso,vLine.y);
  float alpha=visibility*mix(.108+.29*ray,.58+.39*ray,vLine.y);
  gl_FragColor=vec4(ink*mix(.49,1.06,vLine.y),alpha);
}
`
