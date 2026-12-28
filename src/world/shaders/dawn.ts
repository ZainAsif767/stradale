import { common } from "./common"

export const screenVertex = `
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
`

export const dawn = common + `
uniform mat4 inverseProjection, cameraWorld;
varying vec2 vUv;
void main(){
  vec3 d=normalize(mat3(cameraWorld)*(inverseProjection*vec4(vUv*2.-1.,1.,1.)).xyz);
  float aa=max(fwidth(d.y),.0001);
  float glow=.85*exp(-abs(d.y)/.012);
  vec3 sky=uCarbon+uRosso*glow+uRosso*.10*exp(-abs(d.y)/.069);
  sky+=uGold*line(d.y,.0007)*(.25+.75*pow(max(0.,1.-abs(d.x)),8.));
  float landscape=smoothstep(.75,1.1,uResolution.x/uResolution.y);
  float edge=mix(1.,smoothstep(.23,.51,vUv.x),landscape);
  if(d.y<-.0001){
    float t=-uCamera.y/d.y;
    vec2 world=(uCamera+t*d).xz;
    vec2 stone=world/.003;
    float grain=mix(hash(floor(stone)),.5,smoothstep(.6,2.5,length(fwidth(stone))));
    vec2 grit=world*294.;
    float asphalt=mix(hash(floor(grit)),.5,smoothstep(.4,2.,length(fwidth(grit))));
    float lane=abs(world.x)-3.5;
    float paint=line(lane,.075);
    float kerb=line(lane-.55,.36)*smoothstep(.11,.16,abs(lane));
    float stripe=smoothstep(-.06,.06,sin(world.y*1.32));
    float seam=line(fract(world.y*.165)-.5,.003);
    vec3 road=uSlate*(.86+1.7*grain+asphalt)+uMuted*.022*seam;
    road+=uRosso*(pow(1.-abs(d.y),22.)*.08+.2*glow)*(.45+grain);
    road+=paint*uTitanium*.37+kerb*mix(uRosso,uTitanium,stripe)*.37;
    road+=uMuted*.22*line(abs(world.x)-1.58,.044)*step(.54,fract(world.y*.125));
    road+=uMuted*.19*line(abs(world.x)-.58,.008)*(1.-smoothstep(-1.,1.,world.y));
    road+=uRosso*.095*line(abs(world.x)-.55,.009);
    float runoff=1.-smoothstep(.02,.69,abs(world.x));
    road+=uRosso*.048*runoff*asphalt;
    road+=uMuted*.18*line(world.y-mix(1.22,1.68,landscape),.018)*step(.18,abs(world.x));
    road=mix(road,uSlate,smoothstep(80.,300.,t));
    sky=mix(sky,road,smoothstep(0.,aa,-d.y));
  }
  gl_FragColor=vec4(mix(vec3(.009,.0097,.0112),sky,.018+.982*edge),1.);
}
`
