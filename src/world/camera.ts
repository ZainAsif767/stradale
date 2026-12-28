import { CubicBezierCurve3, PerspectiveCamera, Vector3 } from "three"
import type { Runtime } from "@/runtime/createRuntime"
import { station } from "./geometry/loft"

const keys = [
  [[-3.6,1.35,6.2],[],[-2.7,1.55,6.6],[0,.12,0],34],
  [[2.8,1.95,4.8],[1.4,2.25,5.5],[3.3,1.65,4.1],[0,.18,0],36],
  [[1.25,.72,3.65],[2.4,.95,3.3],[.6,.65,3.95],[0,0,0],32],
  [[-2.6,2.4,5.8],[-1.8,2.1,5.6],[-3.1,2.55,6.3],[0,.10,0],38],
  [[.65,.48,5.6],[-.55,.70,5.9],[1.1,.35,5],[0,0,0],34],
  [[0,.22,2.8],[.15,.24,3.7],[],[0,.05,-26],48]
] as const

const poses = keys.map(([p, incoming, outgoing, look, fov]) => ({
  p: new Vector3(...p), incoming: new Vector3(...incoming), outgoing: new Vector3(...outgoing), look: new Vector3(...look), fov
}))
const curves = poses.slice(0,5).map((key, i) => new CubicBezierCurve3(key.p, key.outgoing, poses[i+1].incoming, poses[i+1].p))

function bounds(k: number) {
  const points = []
  if (!k) {
    for (let i = 0; i <= 64; i++) {
      const s = station(i / 64)
      for (let j = 0; j < 48; j++) {
        const t = j * Math.PI / 24
        points.push(new Vector3(s.x, s.height * Math.sin(t) + s.spine + s.x * .09, s.width * Math.cos(t)))
      }
    }
  } else {
    const [x,y,z] = k === 1 || k === 3 ? [1.35,.72,1.91] : k === 2 ? [.85,.86,.88] : [1.89,.75,.36]
    for (const a of [-1,1]) for (const b of [-1,1]) for (const c of [-1,1]) points.push(new Vector3(a*x,b*y,c*z))
  }
  return points
}

export function cameraRail(runtime: Runtime) {
  const camera = new PerspectiveCamera(34, 1, .04, 350)
  const target = new Vector3(), axis = new Vector3()
  const fit = new Float64Array(6)
  const centers = poses.map(() => new Vector3())
  const vertices = poses.map((_, index) => bounds(index))
  const local = new Vector3()
  function resize(width: number, height: number) {
    if (!runtime.regions.length) return
    camera.aspect = width / height
    for (let k = 0; k < 5; k++) {
      const { p, look, fov } = poses[k]
      camera.position.copy(p)
      camera.lookAt(look)
      camera.updateMatrixWorld()
      const { x,y,width: w,height: h } = runtime.regions[k]
      centers[k].set(2*(x+w/2)/width-1,1-2*(y+h/2)/height,0)
      const focal = .5*height/Math.tan(fov * Math.PI / 360)
      let dolly = -Infinity
      for (const vertex of vertices[k]) {
        local.copy(vertex).applyMatrix4(camera.matrixWorldInverse)
        dolly = Math.max(dolly, local.z + focal * Math.max(Math.abs(local.x) / (.46*w), Math.abs(local.y) / (.46*h)))
      }
      fit[k] = Math.max(0,dolly)
    }
  }
  const center = new Vector3()
  function sample() {
    const { i,j,b } = runtime.rail
    curves[i].getPoint(b, camera.position)
    target.lerpVectors(poses[i].look, poses[j].look, b)
    axis.subVectors(camera.position, target).normalize()
    camera.position.addScaledVector(axis, fit[i]*(1-b) + fit[j]*b)
    camera.fov = poses[i].fov * (1-b) + poses[j].fov*b
    camera.lookAt(target)
    camera.updateProjectionMatrix()
    center.lerpVectors(centers[i], centers[j], b)
    camera.projectionMatrix.elements[8] = -center.x
    camera.projectionMatrix.elements[9] = -center.y
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    camera.updateMatrixWorld()
  }
  return { camera, center, resize, sample }
}
