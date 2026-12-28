import { DoubleSide, Group, InstancedMesh, Mesh, Object3D, ShaderMaterial } from "three"
import { loft } from "../geometry/loft"
import { diffuserFin } from "../geometry/diffuser"
import { streamlines } from "../geometry/streamlines"
import { surfaceVertex, type Uniforms } from "../shaders/common"
import { shellFragment } from "../shaders/titanium"
import { finFragment } from "../shaders/carbon"
import { flowFragment, flowVertex } from "../shaders/flow"

const vertex = `
uniform float split, band, uFlap, trim;
varying vec3 vPosition,vNormal;
varying vec2 vUv,vSection;
void main(){
  float chord=uv.y*3.-band;
  float span=uv.x*2.-1.;
  float t=chord*3.141593*2.;
  float x=-cos(t)*.57;
  float y=-sin(t)*.049+.10*x*x;
  vSection=vec2(x,y);
  float a=uFlap*(.58+band*.26)+trim;
  vec3 target=vec3((x+.285)*cos(a)-y*sin(a)-.285+(band-1.)*.78+.21*span*span,
    (x+.285)*sin(a)+y*cos(a)+(band-1.)*.31+.075*span*span,span*1.91);
  float dx=sin(t)*.57;
  vec3 n=vec3(-cos(t)*.049+.2*x*dx,-dx,0.);
  n.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*n.xy;
  n.z=-dot(n.xy,vec2(.42,.15))*span/1.91;
  n=normalize(n);
  vPosition=(modelMatrix*vec4(mix(position,target,split),1.)).xyz;
  vNormal=normalize(vec3(vec4(normalMatrix*mix(normal,n,split),0.)*viewMatrix));
  vUv=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(vPosition,1.);
}
`

export function aeroRig(shared: Uniforms) {
  const group = new Group()
  const split = { value: 0 }, trim = { value: 0 }
  const full = loft(0, 48)
  const normals = full.getAttribute("normal")
  for (let k = 0; k < 3; k++) {
    const mesh = loft(k * 16, (k + 1) * 16)
    const n = mesh.getAttribute("normal")
    for (let i = 0; i < 65; i++) {
      for (let j = 0; j <= 16; j++) {
        const index = i * 49 + k * 16 + j
        n.setXYZ(i * 17 + j, normals.getX(index), normals.getY(index), normals.getZ(index))
      }
    }
    const shell = new Mesh(mesh, new ShaderMaterial({
      uniforms: { ...shared, split, trim, band: { value: k } },
      side: DoubleSide, vertexShader: vertex, fragmentShader: shellFragment
    }))
    shell.frustumCulled = false
    group.add(shell)
  }
  full.dispose()
  const flow = new Mesh(streamlines(), new ShaderMaterial({
    uniforms: { ...shared, split }, transparent: true, depthWrite: false, side: DoubleSide,
    forceSinglePass: true, vertexShader: flowVertex, fragmentShader: flowFragment
  }))
  flow.name = "Tunnel"
  flow.frustumCulled = false
  const fins = new InstancedMesh(diffuserFin(), new ShaderMaterial({
    uniforms: shared, vertexShader: surfaceVertex, fragmentShader: finFragment
  }), 9)
  const mount = new Object3D()
  mount.rotation.z = .17
  for (let i = 0; i < 9; i++) {
    mount.position.set(.18, 0, (i - 4) * .37)
    mount.updateMatrix()
    fins.setMatrixAt(i, mount.matrix)
  }
  group.add(flow, fins)
  return {
    group,
    sample(amount: number, retraction: number, compression: number, setting: number) {
      split.value = amount
      trim.value = setting
      group.position.y = -compression
      group.rotation.z = .09 * (1 - amount)
      fins.visible = amount > .01
      fins.scale.y = amount * (1 - .3 * retraction)
      fins.scale.z = amount
      fins.position.y = -.58 * amount
    }
  }
}
