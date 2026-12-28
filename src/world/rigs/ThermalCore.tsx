import { BoxGeometry, CylinderGeometry, DirectionalLight, Group, InstancedMesh, LatheGeometry, Mesh, MeshStandardMaterial, Object3D, ShaderMaterial, TorusGeometry, Vector2, type BufferGeometry, type Material } from "three"
import { surfaceVertex, swatches, type Uniforms } from "../shaders/common"
import { vane } from "../geometry/turbine"
import { thermal } from "../shaders/thermal"

export function thermalCore(shared: Uniforms) {
  const group = new Group()
  const rotor = new Group(), casing = new Group()
  group.add(casing, rotor)
  const bankRim = new DirectionalLight("#c5dbf6", 2.15)
  bankRim.position.set(.86, -.46, -1.28)
  casing.add(bankRim)
  const steel = new MeshStandardMaterial({ color: swatches.titanium, metalness: .95, roughness: .25 })
  const graphite = new MeshStandardMaterial({ color: swatches.muted, metalness: .95, roughness: .38 })
  const black = new MeshStandardMaterial({ color: swatches.slate, metalness: .8, roughness: .4 })
  const brass = new MeshStandardMaterial({ color: swatches.gold, metalness: .96, roughness: .3 })
  const slot = new ShaderMaterial({ uniforms: shared, vertexShader: surfaceVertex, fragmentShader: thermal })
  function disk(radius: number, z: number, depth: number, material: Material, parent = rotor, sides = 120) {
    const part = new Mesh(new CylinderGeometry(radius, radius, depth, sides), material)
    part.position.z = z
    part.rotation.x = Math.PI / 2
    parent.add(part)
  }
  function ring(radius: number, z: number, width: number, material: Material, parent = rotor) {
    const part = new Mesh(new TorusGeometry(radius, width, 12, 144), material)
    part.position.z = z
    parent.add(part)
  }
  const matrix = new Object3D()
  function bank(geometry: BufferGeometry, offset: number, material: Material) {
    const instances = new InstancedMesh(geometry, material, 12)
    for (let i = 0; i < 12; i++) {
      const a = (i < 6 ? 1 : -1) * Math.PI / 6
      matrix.rotation.set(0, 0, a)
      matrix.position.set(-Math.sin(a) * offset, Math.cos(a) * offset - .35, .34 - i % 6 * .31)
      matrix.updateMatrix()
      instances.setMatrixAt(i, matrix.matrix)
    }
    casing.add(instances)
  }
  const crown = [
    [.115, -.016], [.115, .009], [.109, .016], [.091, .016],
    [.085, .011], [.085, .004], [.079, .002], [0, .002]
  ].map(([radius, height]) => new Vector2(radius, height))
  bank(new CylinderGeometry(.14, .14, 1.08, 64), .73, graphite)
  bank(new CylinderGeometry(.148, .148, .12, 64), 1.17, steel)
  bank(new CylinderGeometry(.134, .134, .02, 64), 1.25, slot)
  bank(new LatheGeometry(crown, 64), 1.28, black)
  bank(new CylinderGeometry(.15, .15, .15, 64), .78, black)
  disk(.815, .32, .29, graphite, casing)
  const ticks = new InstancedMesh(new BoxGeometry(.004, .002, .04), black, 120)
  for (let i = 0; i < ticks.count; i++) {
    const angle = 2 * Math.PI * i / ticks.count
    const major = i % 5 === 0
    matrix.rotation.set(0, 0, angle)
    matrix.position.set(-.815 * Math.sin(angle), .815 * Math.cos(angle), major ? .403 : .423)
    matrix.scale.set(major ? 1.65 : 1, 1, major ? 2 : 1)
    matrix.updateMatrix()
    ticks.setMatrixAt(i, matrix.matrix)
  }
  casing.add(ticks)
  matrix.scale.setScalar(1)
  disk(.79, .465, .03, black)
  ring(.804, .488, .02, steel, casing)
  ring(.738, .504, .026, graphite)
  ring(.689, .5, .008, slot)
  const vanes = new InstancedMesh(vane(), steel, 36)
  const recesses = new InstancedMesh(new BoxGeometry(.026, .265, .02), slot, 36)
  const screws = new InstancedMesh(new CylinderGeometry(.017, .017, .013, 6), steel, 36)
  for (let i = 0; i < 36; i++) {
    const t = i * Math.PI / 18
    for (const [mesh, r, z, d] of [[vanes,0,.507,0],[recesses,.543,.532,-.10],[screws,.77,.501,0]] as const) {
      matrix.position.set(-Math.sin(t+d)*r, Math.cos(t+d)*r, z)
      matrix.rotation.set(0,0,t+d)
      if (mesh === screws) matrix.rotateX(Math.PI / 2)
      matrix.updateMatrix()
      mesh.setMatrixAt(i, matrix.matrix)
    }
  }
  rotor.add(vanes, recesses, screws)
  ring(.68, .52, .006, brass)
  ring(.779, .492, .003, brass)
  ring(.411, .549, .009, slot)
  disk(.393, .58, .163, graphite)
  ring(.394, .643, .012, steel)
  ring(.35, .66, .011, slot)
  disk(.32, .646, .085, black)
  ring(.247, .69, .006, graphite)
  ring(.256, .69, .005, steel)
  ring(.296, .69, .01, brass)
  disk(.225, .69, .04, steel)
  disk(.189, .713, .036, graphite)
  disk(.12, .744, .06, steel, rotor, 8)
  disk(.08, .775, .008, black, rotor, 8)
  group.rotation.y = -.25
  return {
    group, sample(angle: number, exit: number) {
      rotor.rotation.z = angle
      casing.scale.setScalar(1 - .18 * exit)
      group.rotation.y = -.25 * (1 - exit)
    }
  }
}
