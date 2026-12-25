/**
 * The night: a slowly turning galaxy with real depth of field, and snow
 * falling in front of it, drawn as soft points in one WebGL canvas.
 *
 * Stars close to the cursor drift gently aside and ease back once it has
 * gone. The rest of the sky does not react.
 */
const STAR_VERTEX = `
precision highp float;
attribute vec4 aLook;  /* size, brightness, warmth, seed */
attribute vec4 aAt;    /* x and y in px from the middle, depth, perspective */
attribute vec2 aState; /* opened, touched */
uniform vec2 uRes;
uniform vec4 uWords;
uniform float uDpr, uTime, uNight;
varying vec3 vColor;
varying float vLight, vSpike;

void main(){
  float seed = aLook.w, open = aState.x, touch = aState.y;
  vec2 px = aAt.xy, view = uRes / uDpr;

  /* Out of focus away from the middle distance. A star near the cursor sharpens a little. */
  float blur = smoothstep(.3, 1.9, abs(aAt.z)) * (3. + 6. * fract(seed * 7.3)) + max(0., aAt.w - 1.7) * 7.;
  blur *= 1. - .3 * touch;
  float size = aLook.x * mix(.95, 1.45, clamp(aAt.w - .5, 0., 1.));
  float light = aLook.y * (.78 + .22 * sin(uTime * (.5 + seed * 1.6) + seed * 40.));
  light *= pow(size / (size + blur), 1.15) * open * (1. + 1.4 * (1. - open));

  /* Stars behind the words step back so the words stay easy to read. */
  vec2 q = abs(px - uWords.xy) - uWords.zw;
  float over = 1. - smoothstep(0., 34., max(q.x, q.y));
  light *= 1. - over * .6;

  size *= 1. + .1 * touch;
  light *= 1. + .35 * touch;

  vSpike = step(.55, fract(seed * 91.7)) * step(1.75, aLook.x) * (1. - smoothstep(.5, 3., blur));
  vLight = light * uNight;
  vec3 warm = vec3(1., .83, .62), cool = vec3(.70, .81, 1.);
  vColor = mix(vec3(1.), mix(cool, warm, aLook.z), .8);

  gl_Position = vec4(px / view * 2., 0., 1.);
  gl_PointSize = min(220., (size + blur) * mix(11., 40., vSpike) * uDpr);
}`

const STAR_FRAGMENT = `
precision highp float;
varying vec3 vColor;
varying float vLight, vSpike;
void main(){
  vec2 c = gl_PointCoord * 2. - 1.;
  float d = length(c);
  if (d > 1. || vLight < .004) discard;
  vec2 u = c * mix(5.5, 20., vSpike);
  float r2 = dot(u, u);
  float v = exp(-r2 * 1.15) + .3 * exp(-sqrt(r2) * .95);
  v += vSpike * .55 * (exp(-abs(u.x) * .34) * exp(-u.y * u.y * 9.) + exp(-abs(u.y) * .34) * exp(-u.x * u.x * 9.));
  v *= (1. - d * d) * vLight;
  vec3 col = min(vec3(1.), mix(vColor, vec3(1.), exp(-r2 * 2.) * .75) * v);
  gl_FragColor = vec4(col, max(col.r, max(col.g, col.b)));
}`

const SNOW_VERTEX = `
precision highp float;
attribute vec4 aFlake; /* x, y, depth, seed */
uniform vec2 uRes;
uniform vec3 uHand; /* cursor in px from the middle, and how present it is */
uniform float uDpr, uTime, uFall, uWind, uAmount, uNight;
varying float vAlpha, vSoft;
void main(){
  vec2 view = uRes / uDpr;
  float depth = aFlake.z, seed = aFlake.w;
  float near = step(.9, depth);
  float speed = mix(9., 27., depth) + near * 12.;
  vec2 box = view + 60.;
  float x = aFlake.x * box.x + uWind * (.35 + depth) + sin(uTime * (.16 + seed * .3) + seed * 40.) * (7. + 15. * fract(seed * 5.));
  float y = aFlake.y * box.y + uFall * speed;
  vec2 px = mod(vec2(x, y), box) - 30.;
  /* Flakes slip around the cursor. */
  vec2 away = px - vec2(view.x * .5 + uHand.x, view.y * .5 - uHand.y);
  px += away * exp(-dot(away, away) / 5600.) * .4 * uHand.z;
  float size = mix(2.2, 5.6, depth * depth) + near * (8. + 10. * fract(seed * 3.));
  vSoft = near;
  float here = smoothstep(0., .12, uAmount - fract(seed * 17.));
  vAlpha = here * mix(mix(.4, .95, depth), .2, near) * mix(.75, 1., uNight);
  gl_Position = vec4(px.x / view.x * 2. - 1., 1. - px.y / view.y * 2., 0., 1.);
  gl_PointSize = size * 1.9 * uDpr;
}`

const SNOW_FRAGMENT = `
precision highp float;
varying float vAlpha, vSoft;
void main(){
  float d = length(gl_PointCoord * 2. - 1.);
  float v = mix(exp(-d * d * 2.6) * (1. - d * d), exp(-d * d * 3.) * (1. - d), vSoft) * vAlpha;
  if (v < .004) discard;
  gl_FragColor = vec4(vec3(.95, .97, 1.) * v, v);
}`

/** The cursor, in px from the middle of the window with y upwards. The slow copy trails behind it, for the snow. */
export type Hand = { x: number; y: number; here: boolean; slowX: number; slowY: number; slowOn: number }

export type SkyFrame = {
  time: number
  spin: number
  open: number
  /** 1 at night, 0 by day. */
  night: number
  fall: number
  wind: number
  amount: number
  /** Seconds since the last frame. Zero keeps the stars where they are. */
  dt: number
  hand: Hand
  /** Centre and half size of the words, in px from the middle of the window. */
  words: [number, number, number, number]
}

function seeded(seed: number) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

/** Two long arms made of clusters, a loose core, and stars scattered all around. */
function buildStars(count: number) {
  const random = seeded(20)
  const normal = () => (random() + random() + random() + random() - 2) * 0.86
  const pos = new Float32Array(count * 3)
  const look = new Float32Array(count * 4)
  const onArm = (t: number, arm: number) => {
    const r = 0.2 * Math.exp(t * 0.3)
    const a = t + arm * Math.PI
    return [Math.cos(a) * r, Math.sin(a) * r, r]
  }
  const clusters = Array.from({ length: 120 }, (_, i) => {
    const [x, z, r] = onArm(random() * 6.9, i % 2)
    return { x: x + normal() * 0.07 * r, z: z + normal() * 0.07 * r, spread: (0.02 + random() * 0.05) * (0.5 + r) }
  })
  for (let i = 0; i < count; i++) {
    const kind = random()
    let x = 0
    let y = 0
    let z = 0
    if (kind < 0.42) {
      const c = clusters[Math.floor(random() * clusters.length)]
      x = c.x + normal() * c.spread
      z = c.z + normal() * c.spread
      y = normal() * c.spread * 0.7
    } else if (kind < 0.66) {
      const [ax, az, r] = onArm(random() * 6.9, random() < 0.5 ? 0 : 1)
      x = ax + normal() * 0.16 * r
      z = az + normal() * 0.16 * r
      y = normal() * 0.06
    } else {
      const a = random() * Math.PI * 2
      const r = Math.sqrt(random()) * 2.7
      x = Math.cos(a) * r
      z = Math.sin(a) * r
      y = normal() * 0.95
    }
    const r = Math.hypot(x, z)
    const roll = random()
    const size = roll < 0.74 ? 0.55 + random() * 0.55 : roll < 0.95 ? 1.1 + random() * 0.75 : 1.8 + random() * 0.9
    pos.set([x, y, z], i * 3)
    look.set([size, (0.42 + random() * 0.58) * (0.6 + size * 0.28), Math.min(1, Math.max(0, 1.05 - r * 0.72 + normal() * 0.35)), random()], i * 4)
  }
  return { pos, look }
}

const clamp = (v: number, low: number, high: number) => (v < low ? low : v > high ? high : v)

/** How far the cursor reaches, and about how far a star steps aside, in px. */
const REACH = 135
const ASIDE = 26
const TILT = 0.46
const LEAN = 0.2
const CAMERA = 3.1

/**
 * Works out where every star is: its place in the turning galaxy plus its step
 * aside from the cursor. `data` holds six numbers per star, in the order the
 * shader reads them.
 */
function createPlaces(pos: Float32Array, look: Float32Array, count: number) {
  const data = new Float32Array(count * 6)
  /** How far each star has stepped aside (x, y), and how fast it is moving (x, y). */
  const shift = new Float32Array(count * 4)
  const ct = Math.cos(TILT)
  const st = Math.sin(TILT)
  const cl = Math.cos(LEAN)
  const sl = Math.sin(LEAN)

  return {
    data,
    update({ spin, open: opening, dt, hand }: SkyFrame) {
      const w = window.innerWidth
      const h = window.innerHeight
      const scale = Math.max(w * 0.47, h * 0.56)

      for (let i = 0; i < count; i++) {
        const p = i * 3
        const l = i * 4
        const o = i * 6
        const seed = look[l + 3]
        const r = Math.hypot(pos[p], pos[p + 2])

        // Opening: stars spread out from the middle, the centre first.
        const t = clamp(opening * 2.2 - r * 0.4 - seed * 0.12, 0, 1)
        const open = 1 - (1 - t) ** 3
        const turn = spin - (1 - open) * 1.1
        const grow = 0.25 + 0.75 * open
        const c = Math.cos(turn)
        const s = Math.sin(turn)
        const x = (pos[p] * c - pos[p + 2] * s) * grow
        const y = pos[p + 1] * grow
        const z = (pos[p] * s + pos[p + 2] * c) * grow

        // Tilt the disc towards us, then lean it a little.
        const ty = y * ct - z * st
        const depth = y * st + z * ct
        const persp = CAMERA / Math.max(0.35, CAMERA - depth)
        let sx = (x * cl - ty * sl) * persp * scale + 0.02 * w
        let sy = (x * sl + ty * cl) * persp * scale + 0.1 * h

        // Making room for the cursor: a small step aside, taken slowly and without any bounce.
        const dx = sx - hand.x
        const dy = sy - hand.y
        const d2 = dx * dx + dy * dy
        const near = hand.here && d2 < REACH * REACH ? (1 - d2 / (REACH * REACH)) ** 2 : 0
        if (dt > 0 && (near > 0 || shift[l] !== 0 || shift[l + 1] !== 0)) {
          const own = (seed * 7.77) % 1
          const off = (((seed * 13.13) % 1) - 0.5) * 0.8
          const far = (ASIDE * (0.7 + 0.6 * own) * near) / Math.sqrt(d2 + 200)
          const toX = (dx * Math.cos(off) - dy * Math.sin(off)) * far
          const toY = (dx * Math.sin(off) + dy * Math.cos(off)) * far
          const pace = (near > 0 ? 3 : 2.1) * (0.85 + 0.3 * own)
          shift[l + 2] += ((toX - shift[l]) * pace * pace - 2 * pace * shift[l + 2]) * dt
          shift[l + 3] += ((toY - shift[l + 1]) * pace * pace - 2 * pace * shift[l + 3]) * dt
          shift[l] += shift[l + 2] * dt
          shift[l + 1] += shift[l + 3] * dt
          if (near === 0 && Math.abs(shift[l]) + Math.abs(shift[l + 1]) + Math.abs(shift[l + 2]) + Math.abs(shift[l + 3]) < 0.02) shift.fill(0, l, l + 4)
          sx += shift[l]
          sy += shift[l + 1]
        }
        const touch = data[o + 5] + (near - data[o + 5]) * (1 - Math.exp(-2.5 * dt))

        data[o] = sx
        data[o + 1] = sy
        data[o + 2] = depth
        data[o + 3] = persp
        data[o + 4] = open
        data[o + 5] = touch
      }
    },
  }
}

export function createStarfield(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false })
  if (!gl) return null

  const program = (vertex: string, fragment: string) => {
    const p = gl.createProgram()!
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader))
      gl.attachShader(p, shader)
    }
    gl.linkProgram(p)
    const cache = new Map<string, WebGLUniformLocation | null>()
    return {
      p,
      u: (name: string) => {
        if (!cache.has(name)) cache.set(name, gl.getUniformLocation(p, name))
        return cache.get(name)!
      },
    }
  }
  const stars = program(STAR_VERTEX, STAR_FRAGMENT)
  const snow = program(SNOW_VERTEX, SNOW_FRAGMENT)

  const buffer = (data: Float32Array) => {
    const b = gl.createBuffer()!
    gl.bindBuffer(gl.ARRAY_BUFFER, b)
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    return b
  }
  const attribute = (p: WebGLProgram, name: string, b: WebGLBuffer, size: number, stride = 0, offset = 0) => {
    const at = gl.getAttribLocation(p, name)
    gl.bindBuffer(gl.ARRAY_BUFFER, b)
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, offset)
  }

  const small = Math.min(window.innerWidth, window.innerHeight) < 600
  const starCount = small ? 1500 : 2300
  const built = buildStars(starCount)
  const lookBuffer = buffer(built.look)
  const live = createPlaces(built.pos, built.look, starCount)
  const liveBuffer = gl.createBuffer()!
  gl.bindBuffer(gl.ARRAY_BUFFER, liveBuffer)
  gl.bufferData(gl.ARRAY_BUFFER, live.data, gl.DYNAMIC_DRAW)

  const flakeCount = small ? 190 : 380
  const flakes = new Float32Array(flakeCount * 4)
  for (let i = 0; i < flakeCount; i++) flakes.set([Math.random(), Math.random(), Math.random() ** 1.5, Math.random()], i * 4)
  const flakeBuffer = buffer(flakes)

  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  let dpr = 1

  return {
    resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(window.innerWidth * dpr)
      canvas.height = Math.round(window.innerHeight * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
    },
    draw(f: SkyFrame) {
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      if (f.night > 0.003) {
        live.update(f)
        gl.useProgram(stars.p)
        gl.bindBuffer(gl.ARRAY_BUFFER, liveBuffer)
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, live.data)
        attribute(stars.p, 'aLook', lookBuffer, 4)
        attribute(stars.p, 'aAt', liveBuffer, 4, 24, 0)
        attribute(stars.p, 'aState', liveBuffer, 2, 24, 16)
        gl.uniform2f(stars.u('uRes'), canvas.width, canvas.height)
        gl.uniform4f(stars.u('uWords'), ...f.words)
        gl.uniform1f(stars.u('uDpr'), dpr)
        gl.uniform1f(stars.u('uTime'), f.time)
        gl.uniform1f(stars.u('uNight'), f.night)
        gl.drawArrays(gl.POINTS, 0, starCount)
      }
      gl.useProgram(snow.p)
      attribute(snow.p, 'aFlake', flakeBuffer, 4)
      gl.uniform2f(snow.u('uRes'), canvas.width, canvas.height)
      gl.uniform3f(snow.u('uHand'), f.hand.slowX, f.hand.slowY, f.hand.slowOn)
      gl.uniform1f(snow.u('uDpr'), dpr)
      gl.uniform1f(snow.u('uTime'), f.time)
      gl.uniform1f(snow.u('uFall'), f.fall)
      gl.uniform1f(snow.u('uWind'), f.wind)
      gl.uniform1f(snow.u('uAmount'), f.amount)
      gl.uniform1f(snow.u('uNight'), f.night)
      gl.drawArrays(gl.POINTS, 0, flakeCount)
    },
  }
}
