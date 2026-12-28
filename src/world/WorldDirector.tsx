import { useLayoutEffect, useRef } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import { Group, InstancedMesh, Mesh, PlaneGeometry, Raycaster, RepeatWrapping, ShaderMaterial, TextureLoader, Vector2, type WebGLRenderer } from "three"
import type { Runtime } from "@/runtime/createRuntime"
import { smooth } from "@/runtime/rail"
import { aeroRig } from "./rigs/AeroRig"
import { materialPlates } from "./rigs/MaterialPlates"
import { thermalCore } from "./rigs/ThermalCore"
import { uniforms } from "./shaders/common"
import { dawn, screenVertex } from "./shaders/dawn"
import { cameraRail } from "./camera"
import { compositor } from "./compositor"
import { studio } from "./studio"

function prepare(gl: WebGLRenderer, runtime: Runtime) {
  const tow = new TextureLoader().load("/forged-carbon.svg", () => { runtime.dirty = true })
  tow.wrapS = tow.wrapT = RepeatWrapping
  tow.anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy())
  const shared = uniforms(tow)
  const { scene, environment } = studio(gl)
  const rig = cameraRail(runtime)
  const { camera } = rig
  const tunnel = aeroRig(shared), core = thermalCore(shared), plates = materialPlates(shared)
  const track = new Mesh(new PlaneGeometry(2,2), new ShaderMaterial({
    uniforms: { ...shared, inverseProjection: { value: camera.projectionMatrixInverse }, cameraWorld: { value: camera.matrixWorld } },
    vertexShader: screenVertex, fragmentShader: dawn
  }))
  track.frustumCulled = false
  const groups = [tunnel.group,tunnel.group,core.group,tunnel.group,plates.group,track]
  scene.add(tunnel.group,core.group,plates.group,track)
  const pass = compositor(gl, shared)
  const out = pass.parameters
  const ray = new Raycaster()
  const pointer = new Vector2()
  const viewport = new Vector2()
  const size = new Vector2()
  runtime.pick = (x,y) => {
    if (runtime.rail.settled !== 4) return -1
    pointer.set(x * 2 / viewport.x - 1, 1 - y * 2 / viewport.y)
    ray.setFromCamera(pointer, camera)
    const hit = ray.intersectObjects(plates.plates, false)[0]
    return hit ? plates.plates.findIndex(plate => plate === hit.object) : -1
  }
  let lastProgress = -1
  function resize() {
    lastProgress = -1
    gl.getSize(viewport)
    rig.resize(viewport.x,viewport.y)
    gl.getDrawingBufferSize(size)
    shared.uResolution.value.copy(size)
    pass.size(size.x,size.y)
  }
  runtime.resize = resize
  resize()
  gl.compile(scene, camera)
  function render(k: number, dest: typeof pass.a) {
    for (const child of scene.children) if (child instanceof Group || child === track) child.visible = groups[k] === child
    gl.setRenderTarget(dest)
    gl.render(scene, camera)
  }
  function sample() {
    if (!runtime.motion || !runtime.regions.length || gl.getContext().isContextLost()) return
    if (!gl.getDrawingBufferSize(size).equals(shared.uResolution.value)) resize()
    const { time, rail, lab, regions } = runtime
    const { i,j,b,weights: w,p } = rail
    if (lastProgress === p && rail.settled >= 4 && !runtime.dirty) return
    lastProgress = p
    rig.sample()
    shared.uProgress.value = p
    shared.uTime.value = time
    shared.uBlend.value = b
    shared.uSpeed.value = 60 + (lab.v - 60)*w[3]
    shared.uHeat.value = .82 + (lab.heat - .82)*w[3]
    shared.uLoad.value = lab.load*w[3]
    shared.uFlap.value = Math.PI*14/180*(1-w[3]) + lab.angle*w[3]
    if (i === 3) shared.uFlap.value *= 1-b
    shared.uCamera.value.copy(camera.position)
    if (w[0]+w[1]+w[3] > 0) tunnel.sample(1-w[0],i === 1 ? b : 0,Math.min(.035,lab.load/180000)*w[3],(lab.trim-100)*.002*w[3])
    if (w[2]) core.sample(2*Math.PI*.12*time+Math.PI*smooth(1.18,1.82,5*p), i === 2 ? b : 0)
    if (w[4]) plates.sample(i === 3 ? b : 1,i === 4 ? b : 0,runtime.material)
    const two = i !== 0 && b > 0 && b < 1
    out.two.value = Number(two)
    out.vertical.value = Number(i === 4)
    out.lab.value = w[3]
    out.dawn.value = w[5]
    out.hero.value = w[0]
    out.center.value.set(.5+.5*rig.center.x,.5+.5*rig.center.y)
    out.extent.value.set((regions[i].width*(1-b)+regions[j].width*b)/viewport.x*.5,
      (regions[i].height*(1-b)+regions[j].height*b)/viewport.y*.5)
    render(b === 1 ? j : i, pass.a)
    if (two) render(j,pass.b)
    pass.draw()
  }
  return {
    sample, dispose() {
      runtime.pick = undefined
      runtime.resize = undefined
      scene.traverse(node => {
        if (node instanceof Mesh) {
          node.geometry.dispose()
          node.material.dispose()
        }
        if (node instanceof InstancedMesh) node.dispose()
      })
      tow.dispose()
      environment.dispose()
      pass.dispose()
      scene.clear()
    }
  }
}

export default function WorldDirector({ runtime, loaded }: { runtime: Runtime; loaded: () => void }) {
  const gl = useThree(state => state.gl)
  const advance = useThree(state => state.advance)
  const director = useRef<ReturnType<typeof prepare> | null>(null)
  useLayoutEffect(() => {
    const canvas = gl.domElement
    const lost = (event: Event) => { event.preventDefault(); runtime.failed() }
    canvas.addEventListener("webglcontextlost", lost)
    try {
      director.current = prepare(gl,runtime)
      runtime.advance = advance
      loaded()
    } catch {
      runtime.failed()
    }
    return () => {
      canvas.removeEventListener("webglcontextlost", lost)
      runtime.advance = undefined
      director.current?.dispose()
      director.current = null
    }
  }, [gl, runtime, advance, loaded])
  useFrame(() => director.current?.sample(), 1)
  return null
}
