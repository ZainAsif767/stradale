import { streamlines } from "./streamlines"

export type Air = {
  /** Distance the air has travelled, grows with speed */
  phase: number
  /** Photo x the smoke has reached */
  front: number
  /** 0..1, how brightly the smoke is lit */
  light: number
  /** 0..1 of top speed: stretches the streaks */
  speed: number
}

export type View = { x: number; y: number; width: number; height: number; cssWidth: number; cssHeight: number }

/** Noise and sway both repeat after this much travel, so the phase can wrap here without a visible jump. */
export const PHASE_WRAP = 512
const LATTICE = 256
const UNIT = 100
const MAX_PIXELS = 3_200_000
const STRIDE = 10

const VERTEX = `
attribute vec2 a_at;
attribute vec2 a_normal;
attribute vec4 a_flow; // side, travel time, seed, light
attribute vec2 a_kind; // sway, red
uniform vec4 u_view;
uniform vec2 u_size;
uniform float u_reach;
uniform float u_phase;
uniform float u_speed;
varying vec4 v_flow;
varying float v_x;
varying float v_red;
void main() {
  float loose = smoothstep(1090.0, 1340.0, a_at.x);
  float wave = sin(a_flow.y * 1.9 - u_phase * 0.7363107781851077 + a_flow.z * 40.0) + 0.5 * sin(a_flow.y * 4.3 - u_phase * 1.6444274046133 + a_flow.z * 90.0);
  vec2 at = a_at + a_normal * wave * a_kind.x * (0.035 + loose * 0.75) * (0.4 + 0.6 * u_speed);
  vec2 px = (at - u_view.xy) / u_view.zw * u_size + a_normal * a_flow.x * u_reach * (1.0 + 0.35 * a_kind.y + loose * 0.9);
  vec2 clip = px / u_size * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_flow = a_flow;
  v_x = a_at.x;
  v_red = a_kind.y;
}`

const FRAGMENT = `
precision highp float;
uniform vec3 u_smoke;
uniform vec3 u_red;
uniform float u_phase;
uniform float u_front;
uniform float u_light;
uniform float u_speed;
uniform float u_core;
varying vec4 v_flow;
varying float v_x;
varying float v_red;
float hash(float n) { return fract(sin(mod(n, ${LATTICE}.0) * 12.9898) * 43758.5453); }
float noise(float x) {
  float i = floor(x);
  float f = fract(x);
  return mix(hash(i), hash(i + 1.0), f * f * (3.0 - 2.0 * f));
}
void main() {
  float d = abs(v_flow.x);
  float at = v_flow.y - u_phase;
  float lane = floor(v_flow.z * ${LATTICE}.0);
  float body = noise(at * 0.5 + lane);
  float puff = noise(at + lane * 3.0);
  float grain = noise(at * 4.0 + lane * 7.0);
  float thick = 0.55 * body + 0.33 * puff + 0.12 * grain;
  float streak = smoothstep(0.36, 0.74, thick);
  float density = mix(0.35 + 0.6 * thick, 0.1 + 1.35 * streak, 0.45 + 0.55 * u_speed);
  density = mix(density, 0.72 + 0.5 * streak, v_red);
  float core = exp(-d * d * u_core);
  float halo = exp(-d * d * 5.0) * (1.0 - d);
  float tip = u_front + (hash(lane) - 0.5) * 90.0 + (puff - 0.5) * 50.0;
  float reached = 1.0 - smoothstep(tip - 150.0, tip, v_x);
  float shape = core * density + halo * (0.06 + 0.3 * streak);
  float a = clamp(shape * v_flow.w * u_light * reached, 0.0, 1.0);
  gl_FragColor = vec4(mix(u_smoke, u_red, v_red) * a, a);
}`

function program(gl: WebGLRenderingContext) {
  const made = gl.createProgram()
  if (!made) return null
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT]
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(made, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(made)
  return gl.getProgramParameter(made, gl.LINK_STATUS) ? made : null
}

/** One ribbon per streamline, joined into a single strip so the whole field is one draw call. */
function ribbons(scale: number, view: View) {
  const data: number[] = []
  streamlines(scale, view.y, view.y + view.height).forEach(({ points, light, pace, sway, red }, index) => {
    const seed = (index * 0.618034) % 1
    let travel = 0
    points.forEach(([x, y], i) => {
      const [ax, ay] = points[Math.max(0, i - 1)]
      const [bx, by] = points[Math.min(points.length - 1, i + 1)]
      const length = Math.hypot(bx - ax, by - ay) || 1
      if (i > 0) travel += Math.hypot(x - ax, y - ay) / (UNIT * pace[i])
      const vertex = (side: number) => data.push(x, y, -(by - ay) / length, (bx - ax) / length, side, travel, seed, light[i], sway, red ? 1 : 0)
      if (i === 0 && data.length) {
        data.push(...data.slice(-STRIDE))
        vertex(-1)
      }
      vertex(-1)
      vertex(1)
    })
  })
  return new Float32Array(data)
}

function rgb(color: string): [number, number, number] {
  const n = parseInt(color.trim().slice(1), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

export type Smoke = { fit(view: View): void; draw(air: Air): void; dispose(): void }

/** Returns null without WebGL: the photograph and the words stand on their own. */
export function createSmoke(canvas: HTMLCanvasElement, colors: { smoke: string; red: string }): Smoke | null {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: "high-performance" })
  if (!gl) return null

  let made: WebGLProgram | null = null
  let buffer: WebGLBuffer | null = null
  let uniforms: Record<string, WebGLUniformLocation | null> = {}
  let vertices = 0
  let view: View | null = null
  let last: Air | null = null

  function build() {
    if (!gl || gl.isContextLost()) return
    made = program(gl)
    buffer = gl.createBuffer()
    if (!made) return
    gl.useProgram(made)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    let offset = 0
    for (const [name, size] of [["a_at", 2], ["a_normal", 2], ["a_flow", 4], ["a_kind", 2]] as const) {
      const slot = gl.getAttribLocation(made, name)
      gl.enableVertexAttribArray(slot)
      gl.vertexAttribPointer(slot, size, gl.FLOAT, false, STRIDE * 4, offset * 4)
      offset += size
    }
    uniforms = Object.fromEntries(
      ["view", "size", "reach", "phase", "speed", "smoke", "red", "front", "light", "core"].map((name) => [name, gl.getUniformLocation(made!, `u_${name}`)])
    )
    gl.uniform3fv(uniforms.smoke, rgb(colors.smoke))
    gl.uniform3fv(uniforms.red, rgb(colors.red))
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  }

  function fit(next: View) {
    if (!gl || !made || !next.cssWidth || !next.cssHeight) return
    view = next
    const area = next.cssWidth * next.cssHeight
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / area))
    canvas.width = Math.round(next.cssWidth * ratio)
    canvas.height = Math.round(next.cssHeight * ratio)
    gl.viewport(0, 0, canvas.width, canvas.height)
    const scale = next.cssWidth / next.width
    const strip = ribbons(scale, next)
    vertices = strip.length / STRIDE
    gl.bufferData(gl.ARRAY_BUFFER, strip, gl.STATIC_DRAW)
    const reach = Math.min(8, Math.max(4.5, 5.5 * scale))
    gl.uniform4f(uniforms.view, next.x, next.y, next.width, next.height)
    gl.uniform2f(uniforms.size, next.cssWidth, next.cssHeight)
    gl.uniform1f(uniforms.reach, reach)
    const half = scale < 0.75 ? 0.62 : 0.8
    gl.uniform1f(uniforms.core, (reach / half) ** 2 * 0.7)
  }

  function draw(air: Air) {
    if (!gl || !made || !view || gl.isContextLost()) return
    last = air
    gl.uniform1f(uniforms.phase, air.phase)
    gl.uniform1f(uniforms.front, air.front)
    gl.uniform1f(uniforms.light, air.light)
    gl.uniform1f(uniforms.speed, air.speed)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, vertices)
  }

  const lost = (event: Event) => event.preventDefault()
  const restored = () => {
    build()
    if (view) fit(view)
    if (last) draw(last)
  }
  canvas.addEventListener("webglcontextlost", lost)
  canvas.addEventListener("webglcontextrestored", restored)
  build()

  return {
    fit,
    draw,
    dispose() {
      canvas.removeEventListener("webglcontextlost", lost)
      canvas.removeEventListener("webglcontextrestored", restored)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(made)
      made = null
    }
  }
}
