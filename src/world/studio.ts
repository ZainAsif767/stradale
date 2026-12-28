import { BackSide, Color, DirectionalLight, Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, Scene, Vector3, type WebGLRenderer } from "three"
import { swatches } from "./shaders/common"

export function studio(gl: WebGLRenderer) {
  const room = new Scene()
  room.background = swatches.carbon
  const reflector = new PlaneGeometry(12, 2.4)
  const paint = new MeshBasicMaterial({ color: swatches.titanium.clone().multiplyScalar(6), side: BackSide })
  for (const position of [new Vector3(-1, 3, 2), new Vector3(1, .7, -3)]) {
    const source = new Mesh(reflector, paint)
    source.position.copy(position)
    source.lookAt(position.multiplyScalar(2))
    room.add(source)
  }
  const generator = new PMREMGenerator(gl)
  const environment = generator.fromScene(room, .02, .05, 30, { size: 128 })
  generator.dispose()
  reflector.dispose()
  paint.dispose()
  const scene = new Scene()
  scene.environment = environment.texture
  scene.background = new Color(.009,.0097,.0112)
  function light(x: number, y: number, z: number, intensity: number, color = swatches.titanium) {
    const lamp = new DirectionalLight(color, intensity)
    lamp.position.set(x,y,z).normalize()
    scene.add(lamp)
  }
  light(-3,5,2,3.2)
  light(2,2,-4,1.8)
  light(1,1,3,.35,swatches.muted)
  return { scene, environment }
}
