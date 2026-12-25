/**
 * Background music. By default it is an original music-box lullaby composed
 * here, in code, with the Web Audio API: soft pad chords, a round bass, a
 * bell-like melody and a little arpeggio, all through a generated reverb.
 * Nothing is downloaded.
 *
 * To play a song file instead, set `music` in src/content/site.ts to a file in
 * /public (for example '/music/song.mp3'). Only use music you have the right
 * to share.
 */

type Note = [step: number, midi: number, length: number]

const BPM = 62
const STEP = 60 / BPM / 2 // one eighth note, in seconds
const BAR = 8 // eighth notes per bar

// I – iii – vi – IV – I – iii – ii – V in F major.
const CHORDS: number[][] = [
  [53, 57, 60, 64], // Fmaj7
  [52, 55, 57, 60], // Am7
  [50, 53, 57, 60], // Dm7
  [50, 53, 57, 58], // Bbmaj7
  [53, 57, 60, 64], // Fmaj7
  [52, 55, 57, 60], // Am7
  [50, 53, 55, 58], // Gm7
  [48, 52, 55, 58], // C7
]
const BASS = [41, 45, 38, 46, 41, 45, 43, 48]

const MELODY: Note[][] = [
  [[0, 81, 2], [2, 77, 2], [4, 72, 2], [6, 76, 2]],
  [[0, 76, 3], [3, 74, 1], [4, 72, 4]],
  [[0, 74, 2], [2, 77, 2], [4, 81, 3], [7, 79, 1]],
  [[0, 77, 6], [6, 74, 2]],
  [[0, 72, 2], [2, 76, 2], [4, 79, 2], [6, 81, 2]],
  [[0, 84, 3], [3, 81, 1], [4, 79, 2], [6, 76, 2]],
  [[0, 77, 2], [2, 74, 2], [4, 70, 2], [6, 74, 2]],
  [[0, 76, 3], [3, 74, 1], [4, 72, 4]],
]
// A quieter answer for every second time round.
const ANSWER: Note[][] = [
  [[2, 72, 2], [4, 77, 4]],
  [[0, 76, 4], [4, 79, 4]],
  [[2, 77, 2], [4, 74, 4]],
  [[0, 70, 4], [4, 74, 4]],
  [[2, 76, 2], [4, 72, 4]],
  [[0, 79, 4], [4, 76, 4]],
  [[0, 74, 4], [4, 77, 2], [6, 76, 2]],
  [[0, 72, 8]],
]

const freq = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12)

class Lullaby {
  ctx: AudioContext
  out: GainNode
  wet: GainNode
  analyser: AnalyserNode
  private timer = 0
  private step = 0
  private nextTime = 0

  constructor() {
    this.ctx = new AudioContext()
    this.analyser = this.ctx.createAnalyser()
    this.analyser.fftSize = 64
    this.analyser.smoothingTimeConstant = 0.8
    this.out = this.ctx.createGain()
    this.out.gain.value = 0
    const reverb = this.ctx.createConvolver()
    reverb.buffer = this.impulse(3.2)
    this.wet = this.ctx.createGain()
    this.wet.gain.value = 0.42
    const warm = this.ctx.createBiquadFilter()
    warm.type = 'lowpass'
    warm.frequency.value = 5200
    this.out.connect(warm)
    warm.connect(this.analyser)
    this.out.connect(reverb)
    reverb.connect(this.wet)
    this.wet.connect(this.analyser)
    this.analyser.connect(this.ctx.destination)
  }

  /** A soft, decaying burst of noise: a room for the notes to ring in. */
  private impulse(seconds: number) {
    const rate = this.ctx.sampleRate
    const buf = this.ctx.createBuffer(2, Math.floor(rate * seconds), rate)
    for (let c = 0; c < 2; c++) {
      const data = buf.getChannelData(c)
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 3.2)
    }
    return buf
  }

  private bell(midi: number, t: number, len: number, vel: number) {
    const f = freq(midi)
    // A music-box tine: a pure tone, a quiet octave and a faint inharmonic shimmer.
    const partials: [number, number, number][] = [
      [1, 1, 1.6],
      [2, 0.12, 1.2],
      [3, 0.025, 0.5],
    ]
    for (const [mult, amp, decay] of partials) {
      const osc = this.ctx.createOscillator()
      const g = this.ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = f * mult
      const end = t + Math.max(decay, len * STEP) + 0.4
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(vel * amp, t + 0.035)
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay + len * STEP * 0.6)
      osc.connect(g)
      g.connect(this.out)
      osc.start(t)
      osc.stop(end)
    }
  }

  private pad(chord: number[], t: number, seconds: number) {
    for (const midi of chord) {
      for (const detune of [-6, 6]) {
        const osc = this.ctx.createOscillator()
        const g = this.ctx.createGain()
        const lp = this.ctx.createBiquadFilter()
        osc.type = 'triangle'
        osc.frequency.value = freq(midi)
        osc.detune.value = detune
        lp.type = 'lowpass'
        lp.frequency.value = 900
        g.gain.setValueAtTime(0, t)
        g.gain.linearRampToValueAtTime(0.022, t + 1.2)
        g.gain.setValueAtTime(0.022, t + seconds - 0.6)
        g.gain.linearRampToValueAtTime(0, t + seconds + 0.8)
        osc.connect(lp)
        lp.connect(g)
        g.connect(this.out)
        osc.start(t)
        osc.stop(t + seconds + 1)
      }
    }
  }

  private bass(midi: number, t: number, seconds: number) {
    const osc = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = freq(midi)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.12, t + 0.05)
    g.gain.exponentialRampToValueAtTime(0.02, t + seconds * 0.9)
    g.gain.linearRampToValueAtTime(0, t + seconds)
    osc.connect(g)
    g.connect(this.out)
    osc.start(t)
    osc.stop(t + seconds + 0.05)
  }

  /** Schedules everything that starts in this eighth note. */
  private schedule(step: number, t: number) {
    const loop = Math.floor(step / (BAR * 8))
    const bar = Math.floor(step / BAR) % 8
    const pos = step % BAR
    const chord = CHORDS[bar]
    if (pos === 0) {
      this.pad(chord, t, BAR * STEP)
      this.bass(BASS[bar], t, STEP * 4)
    }
    if (pos === 4) this.bass(BASS[bar] + 7, t, STEP * 4)
    // A gentle arpeggio, one octave up, on the off-beats.
    if (pos === 3 || pos === 7) this.bell(chord[(pos >> 1) % chord.length] + 12, t, 1, 0.018)
    const lines = loop % 2 === 0 ? MELODY : ANSWER
    for (const [s, midi, len] of lines[bar]) if (s === pos) this.bell(midi, t, len, loop % 2 === 0 ? 0.16 : 0.12)
  }

  private tick = () => {
    while (this.nextTime < this.ctx.currentTime + 0.2) {
      this.schedule(this.step, this.nextTime)
      this.nextTime += STEP
      this.step++
    }
  }

  async play() {
    await this.ctx.resume()
    const now = this.ctx.currentTime
    this.out.gain.cancelScheduledValues(now)
    this.out.gain.setValueAtTime(this.out.gain.value, now)
    this.out.gain.linearRampToValueAtTime(0.9, now + 1.5)
    if (!this.timer) {
      this.nextTime = now + 0.08
      this.timer = window.setInterval(this.tick, 40)
      this.tick()
    }
  }

  pause() {
    const now = this.ctx.currentTime
    this.out.gain.cancelScheduledValues(now)
    this.out.gain.setValueAtTime(this.out.gain.value, now)
    this.out.gain.linearRampToValueAtTime(0, now + 0.8)
    window.setTimeout(() => {
      if (this.out.gain.value > 0.01) return
      window.clearInterval(this.timer)
      this.timer = 0
      void this.ctx.suspend()
    }, 1000)
  }
}

class FilePlayer {
  ctx: AudioContext
  analyser: AnalyserNode
  private audio: HTMLAudioElement
  private gain: GainNode
  private pauseTimer: number | undefined

  constructor(src: string) {
    this.ctx = new AudioContext()
    this.audio = new Audio(src)
    this.audio.loop = true
    this.audio.crossOrigin = 'anonymous'
    const source = this.ctx.createMediaElementSource(this.audio)
    this.gain = this.ctx.createGain()
    this.gain.gain.value = 0
    this.analyser = this.ctx.createAnalyser()
    this.analyser.fftSize = 64
    source.connect(this.gain)
    this.gain.connect(this.analyser)
    this.analyser.connect(this.ctx.destination)
  }

  async play() {
    window.clearTimeout(this.pauseTimer)
    await this.ctx.resume()
    await this.audio.play()
    const now = this.ctx.currentTime
    this.gain.gain.cancelScheduledValues(now)
    this.gain.gain.linearRampToValueAtTime(0.8, now + 1.2)
  }

  pause() {
    const now = this.ctx.currentTime
    this.gain.gain.cancelScheduledValues(now)
    this.gain.gain.setValueAtTime(this.gain.gain.value, now)
    this.gain.gain.linearRampToValueAtTime(0, now + 0.7)
    this.pauseTimer = window.setTimeout(() => this.audio.pause(), 750)
  }
}

export type Player = { analyser: AnalyserNode; play: () => Promise<void>; pause: () => void }

let player: Player | null = null

/** One player for the whole visit, so music keeps playing between pages. */
export function getPlayer(src: string | null): Player {
  player ??= src ? new FilePlayer(src) : new Lullaby()
  return player
}
