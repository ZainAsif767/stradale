import { ExtrudeGeometry, Shape } from "three"

export function diffuserFin() {
  const profile = new Shape()
  profile.moveTo(-.812, .10)
  profile.lineTo(-.766, .147)
  profile.lineTo(.782, .147)
  profile.lineTo(.812, .117)
  profile.lineTo(.812, -.087)
  profile.lineTo(.746, -.147)
  profile.lineTo(-.621, -.147)
  profile.lineTo(-.773, -.052)
  profile.closePath()
  const blade = new ExtrudeGeometry(profile, {
    depth: .012, bevelSegments: 1, bevelThickness: .006, bevelSize: .008
  })
  return blade.translate(0, 0, -.006)
}
