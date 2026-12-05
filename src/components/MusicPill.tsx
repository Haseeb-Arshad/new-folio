import { useRef, useState } from 'react'
import { site } from '#/content/site'
import { getPlayer, type Player } from '#/lib/music'

export function MusicPill() {
  const [playing, setPlaying] = useState(false)
  const player = useRef<Player | null>(null)

  const toggle = async () => {
    player.current ??= getPlayer(site.music)
    if (playing) {
      player.current.pause()
      setPlaying(false)
      return
    }
    try {
      await player.current.play()
      setPlaying(true)
    } catch {
      setPlaying(false)
    }
  }

  return (
    <button type="button" className="music-orb" aria-pressed={playing}
      aria-label={playing ? 'Pause music' : 'Play music'}
      title={playing ? 'Pause music' : 'Play music'} onClick={toggle}>
      <span className="music-orb__shape" aria-hidden="true"><span /><span /><span /></span>
    </button>
  )
}
