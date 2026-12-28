import { Color, Vector2, Vector3, type Texture } from "three"

export const swatches = {
  carbon: new Color("#08090B"), slate: new Color("#101216"),
  titanium: new Color("#E6E9EE"), muted: new Color("#9BA3B0"),
  rosso: new Color("#E11D2E"), gold: new Color("#D4AF6A")
}

export function uniforms(tow: Texture) {
  return {
    uProgress: { value: 0 }, uBlend: { value: 0 }, uTime: { value: 0 },
    uSpeed: { value: 60 }, uFlap: { value: .244 }, uLoad: { value: 0 },
    uHeat: { value: .82 }, uResolution: { value: new Vector2() }, uCamera: { value: new Vector3() },
    uTow: { value: tow }, uCarbon: { value: swatches.carbon }, uSlate: { value: swatches.slate },
    uTitanium: { value: swatches.titanium }, uMuted: { value: swatches.muted },
    uRosso: { value: swatches.rosso }, uGold: { value: swatches.gold }
  }
}

export type Uniforms = ReturnType<typeof uniforms>

export const declarations = `
uniform float uProgress,uBlend,uTime,uSpeed,uFlap,uLoad,uHeat;
uniform vec3 uCarbon,uSlate,uTitanium,uMuted,uRosso,uGold,uCamera;
uniform vec2 uResolution;
const float PI=3.14159265359;
float saturate01(float x){return clamp(x,0.,1.);}
`

export const common = declarations + `
float line(float d,float w){
  float aa=max(fwidth(d)*.65,.0001);
  return 1.-smoothstep(w-aa,w+aa,abs(d));
}
float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
`

export const surfaceVertex = `
varying vec3 vPosition,vNormal,vLocal;
varying vec2 vUv;
void main(){
  vLocal=position;
  vec4 local=vec4(position,1.);
  vec3 n=normal;
  #ifdef USE_INSTANCING
    local=instanceMatrix*local;
    n=mat3(instanceMatrix)*n;
  #endif
  vPosition=(modelMatrix*local).xyz;
  vNormal=normalize(vec3(vec4(normalMatrix*n,0.)*viewMatrix));
  vUv=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(vPosition,1.);
}
`
