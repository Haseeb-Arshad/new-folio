import { useRef, useState } from 'react'
import { site } from '#/content/site'
import { getPlayer, type Player } from '#/lib/music'

/** A flat line that turns into a wave while the piano plays. */
export function SoundButton() {
  const [playing, setPlaying] = useState(false)
  const player = useRef<Player | null>(null)

  const toggle = async () => {
    player.current ??= getPlayer(site.music)
    if (playing) {
      player.current.pause()
      setPlaying(false)
      return
    }
    setPlaying(true)
    try {
      await player.current.play()
    } catch {
      setPlaying(false)
    }
  }

  return (
    <button type="button" className="tool sound" aria-pressed={playing} aria-label="Piano" title={playing ? 'Pause the piano' : 'Play the piano'} onClick={toggle}>
      <span className="sound__line" aria-hidden="true">
        <svg viewBox="0 0 40 10">
          <path className="sound__flat" d="M1 5h18" />
          <path className="sound__wave" d="M0 5q2.5-5 5 0t5 0 5 0 5 0 5 0 5 0 5 0 5 0" />
        </svg>
      </span>
    </button>
  )
}
