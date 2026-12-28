import { BoxGeometry, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, ShaderMaterial, Shape } from "three"
import { surfaceVertex, swatches, type Uniforms } from "../shaders/common"
import { surfaces } from "../shaders/materials"

export function materialPlates(shared: Uniforms) {
  const group = new Group()
  const outline = new Shape()
  outline.moveTo(-.314,-.654)
  outline.lineTo(.314,-.654)
  outline.lineTo(.314,.654)
  outline.lineTo(-.314,.654)
  outline.closePath()
  const slab = new ExtrudeGeometry(outline, { depth: .013, bevelThickness: .006, bevelSize: .006, bevelSegments: 3 })
  const plates = Array.from({ length: 5 }, (_, kind) => {
    const surface = new ShaderMaterial({ uniforms: { ...shared, kind: { value: kind }, selected: { value: 0 } }, vertexShader: surfaceVertex, fragmentShader: surfaces })
    const plate = new Mesh(slab, surface)
    plate.rotation.y = -.32
    plate.rotation.x = -.1
    const marking = new Mesh(new BoxGeometry(.07, .008, .005), new MeshStandardMaterial({ color: swatches.gold }))
    marking.position.set(.237, -.583, .021)
    plate.add(marking)
    group.add(plate)
    return plate
  })
  return {
    group, plates,
    sample(spread: number, drop: number, selected: number) {
      for (let i = 0; i < 5; i++) {
        const active = i === selected
        plates[i].position.set((i - 2) * .78 * spread, (active ? .08 : 0) - .45 * drop, (i - 2) * .10)
        plates[i].material.uniforms.selected.value = Number(active)
      }
    }
  }
}
