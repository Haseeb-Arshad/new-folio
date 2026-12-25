/**
 * Sunlight through a window, drawn on the page. A small WebGL shader lays the
 * light of a paned window across a wall, with leaves moving in front of it.
 * The angle, height and colour of the light follow the Sun.
 */
const VERTEX = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`

const FRAGMENT = `
precision highp float;
uniform vec2 uRes;
uniform float uTime, uAlt, uAz, uIntro;
uniform sampler2D uLeaves;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float inside(float d, float b){ return smoothstep(-b, b, d); }

float leafShade(vec2 uv, float blur){
  float bias = log2(max(1., blur * 420.));
  float s = texture2D(uLeaves, uv, bias).r * 2.;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * .7854 + .4;
    float r = blur * (mod(float(i), 2.) < .5 ? 1. : .55);
    s += texture2D(uLeaves, uv + vec2(cos(a), sin(a)) * r, bias).r;
  }
  return s / 10.;
}

/* Two tall windows side by side, each with three columns and four rows of panes. */
float panes(vec2 p, float b){
  const float W = .74, H = 1.2, GAP = .2;
  float i = clamp(floor(p.x / (W + GAP) + .5), -1., 1.);
  float x = p.x - i * (W + GAP);
  float m = inside(W * .5 - abs(x), b) * inside(H * .5 - abs(p.y), b);
  float bar = .009;
  m *= 1. - inside(bar - abs(abs(x) - W / 6.), b * .8);
  m *= 1. - inside(bar - abs(p.y), b * .8);
  m *= 1. - inside(bar - abs(abs(p.y) - H / 4.), b * .8);
  return m;
}

void main(){
  vec2 f = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float unit = min(uRes.y, uRes.x * 1.5);
  float aspect = uRes.x / unit;
  vec2 q = vec2(f.x - .5 * uRes.x, f.y - .5 * uRes.y) / unit;

  /* -1 at sunrise side, 0 due south, 1 at sunset side */
  float a = clamp((uAz - 180.) / 80., -1.3, 1.3);
  float high = clamp(uAlt / 60., 0., 1.);

  /* The window, sheared and stretched the way a slanting beam lays it down. */
  vec2 p = q - vec2((.2 - .2 * a) * aspect, -.06 + .06 * high);
  p.x -= (.62 - .3 * a) * p.y;
  p.y += (.2 - .06 * a) * p.x;
  p.y /= mix(.92, 1.16, high);
  p /= 1. + .16 * (q.y + .5);

  float blur = .012 + .026 * clamp(q.y + .5, 0., 1.);
  float window = panes(p, blur);

  /* Leaves outside, moving a little more towards the tips. */
  vec2 l = p * vec2(.62, .62) + vec2(.5, .44);
  float gust = .6 + .4 * sin(uTime * .11);
  vec2 sway = vec2(sin(uTime * .5 + l.y * 5.) + .5 * sin(uTime * .83 + l.x * 9.), cos(uTime * .41 + l.x * 6.)) * .0065 * gust * (.3 + l.y);
  float near = leafShade(l + sway, .0035 + blur * .12);
  float far = leafShade(vec2(1.3 - l.x * .8, l.y * .78 + .1) + sway.yx * 1.5, .016);
  float through = (1. - .86 * near) * (1. - .42 * far);

  float beam = window * through;
  float glow = exp(-dot(p, p) * 1.5);

  /* Day: a cool wall lit by the sky, and warm light where the Sun reaches it. */
  float low = 1. - smoothstep(3., 25., uAlt);
  float strength = smoothstep(-.9, 9., uAlt) * uIntro;
  vec3 shade = mix(vec3(.800, .832, .868), vec3(.835, .800, .815), low);
  shade += .035 * (1. - f.y / uRes.y);
  vec3 lit = mix(vec3(1., .985, .945), vec3(1., .872, .720), low);
  vec3 day = mix(shade, lit, clamp(glow * .30 * strength + beam * .92 * strength, 0., 1.));

  vec3 col = day;
  col += (hash(f + fract(uTime)) - .5) / 170.;
  gl_FragColor = vec4(col, 1.);
}`

/** A square of overlapping branches, drawn once and used as a shadow. */
function drawLeaves(size: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, size, size)
  ctx.fillStyle = ctx.strokeStyle = '#fff'
  ctx.lineCap = 'round'
  let seed = 7
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647

  const leaf = (x: number, y: number, angle: number, length: number) => {
    const w = length * (0.2 + random() * 0.1)
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(length * 0.25, -w, length * 0.7, -w * 0.9, length, 0)
    ctx.bezierCurveTo(length * 0.7, w * 0.8, length * 0.25, w, 0, 0)
    ctx.fill()
    ctx.restore()
  }
  const branch = (x: number, y: number, angle: number, length: number, width: number, depth: number) => {
    const steps = Math.round(length / (size * 0.02))
    let px = x
    let py = y
    let dir = angle
    const bend = (random() - 0.35) * 0.09
    for (let i = 0; i < steps; i++) {
      const nx = px + Math.cos(dir) * (length / steps)
      const ny = py + Math.sin(dir) * (length / steps)
      ctx.lineWidth = Math.max(1, width * (1 - i / steps))
      ctx.beginPath()
      ctx.moveTo(px, py)
      ctx.lineTo(nx, ny)
      ctx.stroke()
      px = nx
      py = ny
      dir += bend + (random() - 0.5) * 0.12
      if (i > 1) {
        const side = i % 2 ? 1 : -1
        leaf(px, py, dir + side * (0.6 + random() * 0.5), size * (0.05 + random() * 0.035))
        if (depth > 0 && random() < 0.3) branch(px, py, dir + side * (0.5 + random() * 0.4), length * 0.45, width * 0.6, depth - 1)
      }
    }
    leaf(px, py, dir, size * 0.07)
  }
  // Reaching in from the upper corners, leaving the middle mostly open.
  branch(size * 1.02, size * 0.03, 2.72, size * 0.56, size * 0.01, 1)
  branch(size * 1.02, size * 0.4, 2.9, size * 0.34, size * 0.008, 0)
  branch(size * 0.7, -size * 0.03, 1.95, size * 0.3, size * 0.007, 0)
  branch(-size * 0.02, size * 0.1, 0.55, size * 0.34, size * 0.008, 1)
  branch(-size * 0.02, size * 0.74, -0.25, size * 0.3, size * 0.007, 1)
  return canvas
}

export type LightState = { time: number; alt: number; az: number; intro: number }

/** Returns null when WebGL is not available; the CSS background covers for it. */
export function createDaylight(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' })
  if (!gl) return null
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader))
    return shader
  }
  const program = gl.createProgram()!
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const attribute = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(attribute)
  gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0)

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawLeaves(1024))
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

  const at = (name: string) => gl.getUniformLocation(program, name)
  const u = { res: at('uRes'), time: at('uTime'), alt: at('uAlt'), az: at('uAz'), intro: at('uIntro') }

  return {
    // Everything here is soft, so it is drawn small and stretched.
    resize() {
      const scale = Math.min(1, 840 / Math.max(window.innerWidth, window.innerHeight))
      canvas.width = Math.round(window.innerWidth * scale)
      canvas.height = Math.round(window.innerHeight * scale)
      gl.viewport(0, 0, canvas.width, canvas.height)
    },
    draw(s: LightState) {
      gl.uniform2f(u.res, canvas.width, canvas.height)
      gl.uniform1f(u.time, s.time)
      gl.uniform1f(u.alt, s.alt)
      gl.uniform1f(u.az, s.az)
      gl.uniform1f(u.intro, s.intro)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
