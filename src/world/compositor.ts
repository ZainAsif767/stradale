import { HalfFloatType, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, UnsignedByteType, Vector2, WebGLRenderTarget, type WebGLRenderer } from "three"
import type { Uniforms } from "./shaders/common"
import { screenVertex } from "./shaders/dawn"
import { resolve } from "./shaders/resolve"

export function compositor(gl: WebGLRenderer, shared: Uniforms) {
  const context = gl.getContext()
  const floats = gl.extensions.has("EXT_color_buffer_float")
  const target = () => new WebGLRenderTarget(1, 1, {
    samples: Math.min(4, gl.capabilities.maxSamples), type: floats ? HalfFloatType : UnsignedByteType
  })
  const a = target(), b = target()
  function size(width: number, height: number) {
    for (const buffer of [a,b]) {
      buffer.setSize(width, height)
      gl.setRenderTarget(buffer)
      if (context.checkFramebufferStatus(context.FRAMEBUFFER) !== context.FRAMEBUFFER_COMPLETE) {
        gl.setRenderTarget(null)
        buffer.dispose()
        buffer.texture.type = UnsignedByteType
        buffer.samples = 0
      }
    }
    gl.setRenderTarget(null)
  }
  const scene = new Scene()
  const lens = new OrthographicCamera(-1,1,1,-1,0,1)
  const parameters = {
    ...shared, outgoing: { value: a.texture }, incoming: { value: b.texture },
    center: { value: new Vector2() }, extent: { value: new Vector2() },
    lab: { value: 0 }, dawn: { value: 0 }, hero: { value: 0 }, vertical: { value: 0 }, two: { value: 0 }
  }
  const plane = new Mesh(new PlaneGeometry(2,2), new ShaderMaterial({
    uniforms: parameters, vertexShader: screenVertex, fragmentShader: resolve,
    depthTest: false, depthWrite: false
  }))
  plane.frustumCulled = false
  scene.add(plane)
  return {
    a, b, size, parameters,
    draw() {
      gl.setRenderTarget(null)
      gl.render(scene, lens)
    },
    dispose() {
      a.dispose()
      b.dispose()
      plane.geometry.dispose()
      plane.material.dispose()
    }
  }
}
