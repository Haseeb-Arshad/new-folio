import { useEffect, useRef, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { site } from '#/content/site'
import { gsap, hasFinePointer, prefersReducedMotion } from '#/lib/gsap'

/**
 * A scrapbook of small joys at the end of the home page: stickers, notes,
 * tickets and cards, piled up the way you'd stick them inside a diary.
 * They pop on one by one the first time the page reaches them, lean when
 * hovered, and (with a mouse) can be picked up and moved around.
 *
 * Positions are percentages of the board: [x, y, width, rotation] for wide
 * screens and phones. Everything inside a piece scales with its width.
 */
type Place = [x: number, y: number, w: number, r: number]
type Piece = { id: string; label: string; wide: Place; phone: Place; ratio?: number; render: () => ReactNode }

const first = site.firstName

const PIECES: Piece[] = [
  {
    id: 'moon',
    label: 'A crescent moon sticker',
    wide: [1.5, 3, 6, -10],
    phone: [84, 0.5, 13, -10],
    render: () => (
      <svg viewBox="0 0 100 100" className="sticker">
        <path d="M62 8a44 44 0 1 0 30 70A38 38 0 0 1 62 8Z" fill="#f8de8c" />
        <circle cx="38" cy="52" r="3" fill="#e7bd55" />
        <circle cx="52" cy="70" r="4" fill="#e7bd55" />
      </svg>
    ),
  },
  {
    id: 'note',
    label: 'A handwritten note: be soft, stay curious, read slowly',
    wide: [3.5, 17, 15, -6],
    phone: [2, 6, 36, -6],
    ratio: 0.95,
    render: () => (
      <div className="piece-note">
        <span className="piece-tape" />
        <p>
          be soft.
          <br />
          stay curious.
          <br />
          read slowly,
          <br />
          and always look up ♡
        </p>
      </div>
    ),
  },
  {
    id: 'cassette',
    label: 'A cassette tape labelled songs for rainy days',
    wide: [17, 6, 17, 5],
    phone: [36, 1.5, 42, 5],
    ratio: 1.58,
    render: () => (
      <div className="piece-cassette">
        <div className="piece-cassette__label">songs for rainy days ♡</div>
        <div className="piece-cassette__window">
          <span className="piece-cassette__reel" />
          <span className="piece-cassette__reel" />
        </div>
        <div className="piece-cassette__foot" />
      </div>
    ),
  },
  {
    id: 'bow',
    label: 'A pink ribbon bow',
    wide: [29, 28, 7, -12],
    phone: [24, 19, 15, -12],
    render: () => (
      <svg viewBox="0 0 120 90" className="sticker">
        <path d="M60 40C40 10 8 8 8 30s30 26 52 14" fill="#f4a7bb" />
        <path d="M60 40C80 10 112 8 112 30S82 56 60 44" fill="#f4a7bb" />
        <path d="M55 44 38 86l12-4 10 6 2-40" fill="#e98aa6" />
        <path d="M65 44l17 42-12-4-10 6-2-40" fill="#e98aa6" />
        <ellipse cx="60" cy="42" rx="10" ry="12" fill="#e0718f" />
      </svg>
    ),
  },
  {
    id: 'polaroid',
    label: 'A polaroid of a golden-hour sky over the hills',
    wide: [33, 3, 14, -4],
    phone: [69, 8, 29, 6],
    ratio: 0.84,
    render: () => (
      <div className="piece-polaroid">
        <svg viewBox="0 0 100 90" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="gh-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f6b3c4" />
              <stop offset="0.6" stopColor="#fbd3a4" />
              <stop offset="1" stopColor="#fde9c4" />
            </linearGradient>
          </defs>
          <rect width="100" height="90" fill="url(#gh-sky)" />
          <circle cx="66" cy="50" r="13" fill="#fff2cf" />
          <path d="M0 62 18 48l14 8 18-16 16 12 14-8 20 14v32H0Z" fill="#b97f9c" />
          <path d="M0 72 22 60l18 8 20-10 22 12 18-6v26H0Z" fill="#8d5f7e" />
        </svg>
        <p>golden hour</p>
      </div>
    ),
  },
  {
    id: 'library',
    label: `A library card for ${first}, due back never`,
    wide: [46, 9, 16, 7],
    phone: [30, 20, 40, -5],
    ratio: 1.55,
    render: () => (
      <div className="piece-library">
        <div className="piece-library__grid" />
        <p className="piece-library__title">Library card</p>
        <p className="piece-library__name">{first} A.</p>
        <p className="piece-library__due">due back: never</p>
        <span className="piece-library__stamp">read ♡</span>
      </div>
    ),
  },
  {
    id: 'vinyl',
    label: 'A vinyl record with a pink label',
    wide: [62, 2, 15, 0],
    phone: [2, 25, 32, 0],
    ratio: 1,
    render: () => (
      <div className="piece-vinyl">
        <span className="piece-vinyl__label" />
      </div>
    ),
  },
  {
    id: 'phone',
    label: 'A phone playing Clair de Lune',
    wide: [77.5, 7, 11, 8],
    phone: [73, 26, 24, 8],
    ratio: 0.5,
    render: () => (
      <div className="piece-phone">
        <div className="piece-phone__screen">
          <span className="piece-phone__art" />
          <p className="piece-phone__now">now playing</p>
          <p className="piece-phone__song">Clair de Lune</p>
          <p className="piece-phone__artist">Debussy</p>
          <span className="piece-phone__bar" />
          <span className="piece-phone__controls">◁◁ ❚❚ ▷▷</span>
        </div>
      </div>
    ),
  },
  {
    id: 'strawberry',
    label: 'A strawberry sticker',
    wide: [91, 5, 5, 15],
    phone: [5, 89, 12, 15],
    render: () => (
      <svg viewBox="0 0 100 110" className="sticker">
        <path d="M50 30c30 0 44 14 38 38-5 20-24 38-38 38S17 88 12 68C6 44 20 30 50 30Z" fill="#ef5f78" />
        <path d="M50 34 34 18l10 2 6-14 6 14 10-2Z" fill="#6fb37a" />
        {[
          [32, 52],
          [50, 48],
          [68, 52],
          [40, 68],
          [60, 68],
          [50, 86],
        ].map(([x, y]) => (
          <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="2" ry="3" fill="#ffe3a3" />
        ))}
      </svg>
    ),
  },
  {
    id: 'sparkles',
    label: 'Sparkles',
    wide: [58, 28, 5, 0],
    phone: [88, 41, 10, 0],
    render: () => (
      <svg viewBox="0 0 100 100" className="sticker sticker--twinkle">
        <path d="M40 8c3 20 9 26 28 30-19 4-25 10-28 30-3-20-9-26-28-30 19-4 25-10 28-30Z" fill="#c9b6f2" />
        <path d="M76 56c2 11 5 14 16 16-11 2-14 5-16 16-2-11-5-14-16-16 11-2 14-5 16-16Z" fill="#f4a7bb" />
      </svg>
    ),
  },
  {
    id: 'saturn',
    label: 'A little Saturn sticker',
    wide: [69.5, 27, 8, -15],
    phone: [7, 59, 18, -15],
    render: () => (
      <svg viewBox="0 0 120 90" className="sticker">
        <circle cx="60" cy="45" r="26" fill="#c9b6f2" />
        <path d="M34 40a26 26 0 0 1 52 0" fill="#d9c9f7" />
        <ellipse cx="60" cy="48" rx="56" ry="13" fill="none" stroke="#f8de8c" strokeWidth="6" />
        <path d="M86 48a26 26 0 0 1-52 0" fill="#c9b6f2" />
      </svg>
    ),
  },
  {
    id: 'cat',
    label: 'A sleepy cat sticker',
    wide: [34.5, 33, 10, 0],
    phone: [48, 37, 23, 0],
    render: () => (
      <svg viewBox="0 0 120 90" className="sticker">
        <path d="M18 70c-4-24 14-40 40-40 10 0 16 2 22 6l8-12 4 16c10 6 16 16 16 28 0 6-4 10-10 10H28c-6 0-10-3-10-8Z" fill="#fff8ef" stroke="#3a2430" strokeWidth="3" strokeLinejoin="round" />
        <path d="M26 74c-14 2-18-8-10-12" fill="none" stroke="#3a2430" strokeWidth="3" strokeLinecap="round" />
        <path d="M84 58q4 3 8 0M70 58q4 3 8 0" fill="none" stroke="#3a2430" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="72" cy="66" r="3" fill="#f4a7bb" />
        <circle cx="94" cy="66" r="3" fill="#f4a7bb" />
        <text x="96" y="30" fontSize="12" fill="#3a2430" fontFamily="var(--font-hand)">z z</text>
      </svg>
    ),
  },
  {
    id: 'butterfly',
    label: 'A lilac butterfly',
    wide: [47, 35, 6, 10],
    phone: [61, 56, 13, 10],
    render: () => (
      <svg viewBox="0 0 100 90" className="sticker sticker--flutter">
        <path d="M50 44C38 10 6 8 8 30c2 16 22 20 42 14Z" fill="#c9b6f2" />
        <path d="M50 44C62 10 94 8 92 30c-2 16-22 20-42 14Z" fill="#c9b6f2" />
        <path d="M50 46C36 52 18 66 30 78c10 8 18-14 20-32Z" fill="#f4a7bb" />
        <path d="M50 46c14 6 32 20 20 32-10 8-18-14-20-32Z" fill="#f4a7bb" />
        <rect x="47" y="26" width="6" height="46" rx="3" fill="#3a2430" />
      </svg>
    ),
  },
  {
    id: 'book',
    label: 'A pink hardcover book called the last page',
    wide: [6, 45, 12, -10],
    phone: [4, 46, 27, -8],
    ratio: 0.72,
    render: () => (
      <div className="piece-book">
        <span className="piece-book__spine" />
        <p className="piece-book__title">the last page</p>
        <span className="piece-book__star">✦</span>
        <span className="piece-book__ribbon" />
      </div>
    ),
  },
  {
    id: 'chai',
    label: 'A clay cup of steaming chai',
    wide: [19, 43, 9, 4],
    phone: [31, 42, 20, 4],
    render: () => (
      <svg viewBox="0 0 100 120" className="sticker">
        <path className="steam" d="M40 34c-8-10 8-14 0-26M58 34c-8-10 8-14 0-26" fill="none" stroke="#c9a9b6" strokeWidth="4" strokeLinecap="round" />
        <path d="M18 44h64l-10 66H28Z" fill="#c8754a" />
        <path d="M16 40h68v10H16Z" fill="#a85c38" />
        <ellipse cx="50" cy="44" rx="32" ry="5" fill="#e9c49a" />
        <path d="M30 70h40" stroke="#e39a6e" strokeWidth="3" />
      </svg>
    ),
  },
  {
    id: 'ticket',
    label: 'A ticket for film night, row F, seat 7',
    wide: [27, 56, 17, -5],
    phone: [28, 58, 42, -5],
    ratio: 2.2,
    render: () => (
      <div className="piece-ticket">
        <p className="piece-ticket__admit">
          <span>admit one</span>
        </p>
        <div>
          <p className="piece-ticket__title">Film night</p>
          <p className="piece-ticket__seat">row F, seat 7, popcorn shared</p>
        </div>
      </div>
    ),
  },
  {
    id: 'chat',
    label: 'A message from a best friend: finished the book, not okay',
    wide: [42, 49, 19, 3],
    phone: [3, 70, 48, 3],
    render: () => (
      <div className="piece-chat">
        <span className="piece-chat__avatar">♡</span>
        <div>
          <p className="piece-chat__who">
            best friend <span>2 min ago</span>
          </p>
          <p className="piece-chat__text">finished the book you lent me. i am not okay 😭</p>
          <span className="piece-chat__react">♡ 1</span>
        </div>
      </div>
    ),
  },
  {
    id: 'todo',
    label: 'A to-do list: finish chapter twelve, rewatch Ghibli, sunset walk, chai',
    wide: [60, 41, 13, -4],
    phone: [56, 64, 36, -4],
    ratio: 0.9,
    render: () => (
      <div className="piece-todo">
        <p className="piece-todo__head">today</p>
        <p>☐ finish chapter 12</p>
        <p>☑ rewatch Ghibli</p>
        <p>☐ sunset walk</p>
        <p>☑ chai, extra cardamom</p>
      </div>
    ),
  },
  {
    id: 'pressed',
    label: 'A pressed daisy in a paper sleeve',
    wide: [73.5, 47, 10, 9],
    phone: [63, 84, 25, 8],
    ratio: 0.8,
    render: () => (
      <div className="piece-pressed">
        <span className="piece-tape" />
        <svg viewBox="0 0 100 120">
          <path d="M50 64c-2 20 2 36 6 50" stroke="#8fae7a" strokeWidth="3" fill="none" />
          <path d="M53 92c8-8 18-8 22-4-6 6-14 8-22 4Z" fill="#a8c48f" />
          {Array.from({ length: 10 }, (_, i) => (
            <ellipse key={i} cx="50" cy="38" rx="6" ry="20" fill="#fffaf4" stroke="#ead9d2" transform={`rotate(${i * 36} 50 56)`} />
          ))}
          <circle cx="50" cy="56" r="9" fill="#f6c453" />
        </svg>
      </div>
    ),
  },
  {
    id: 'envelope',
    label: 'An envelope sealed with a heart',
    wide: [86, 29, 12, -8],
    phone: [59, 44, 35, -8],
    ratio: 1.5,
    render: () => (
      <div className="piece-envelope">
        <span className="piece-envelope__flap" />
        <span className="piece-envelope__seal">♥</span>
      </div>
    ),
  },
  {
    id: 'stamp',
    label: `A postage stamp from ${site.city}`,
    wide: [84, 57, 9, -6],
    phone: [39, 86, 21, -6],
    ratio: 0.8,
    render: () => (
      <div className="piece-stamp">
        <div className="piece-stamp__inner">
          <svg viewBox="0 0 80 50" preserveAspectRatio="none">
            <rect width="80" height="50" fill="#bfe3cf" />
            <circle cx="56" cy="16" r="7" fill="#f8de8c" />
            <path d="M0 50V32l14-12 12 10 16-16 14 12 10-6 14 10v20Z" fill="#7fb59a" />
          </svg>
          <p>{site.city}</p>
        </div>
      </div>
    ),
  },
  {
    id: 'hearts',
    label: 'Three little hearts',
    wide: [1, 44, 5, -8],
    phone: [88, 60, 10, -8],
    render: () => (
      <svg viewBox="0 0 100 100" className="sticker sticker--twinkle">
        <path d="M30 40C30 26 12 24 12 38c0 12 18 22 18 22s18-10 18-22c0-14-18-12-18 2Z" fill="#f4a7bb" />
        <path d="M70 26c0-10-13-11-13 0 0 8 13 16 13 16s13-8 13-16c0-11-13-10-13 0Z" fill="#e0718f" />
        <path d="M62 74c0-12-15-13-15 0 0 10 15 18 15 18s15-8 15-18c0-13-15-12-15 0Z" fill="#c9b6f2" />
      </svg>
    ),
  },
  {
    id: 'headphones',
    label: 'A pair of headphones',
    wide: [90, 46, 7, 12],
    phone: [3, 40, 16, 12],
    render: () => (
      <svg viewBox="0 0 100 100" className="sticker">
        <path d="M18 62V50a32 32 0 0 1 64 0v12" fill="none" stroke="#c9b6f2" strokeWidth="9" strokeLinecap="round" />
        <rect x="8" y="54" width="22" height="34" rx="10" fill="#f4a7bb" />
        <rect x="70" y="54" width="22" height="34" rx="10" fill="#f4a7bb" />
      </svg>
    ),
  },
  {
    id: 'blossom',
    label: 'A cherry blossom branch',
    wide: [44, 74, 17, -4],
    phone: [8, 93, 36, -4],
    render: () => (
      <svg viewBox="0 0 200 80" className="sticker">
        <path d="M4 60C50 50 90 52 130 34s50-20 66-26" stroke="#7a4b55" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M80 50c6-10 16-16 26-18" stroke="#7a4b55" strokeWidth="3" fill="none" strokeLinecap="round" />
        {[
          [40, 50],
          [92, 40],
          [110, 28],
          [150, 26],
          [180, 12],
        ].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            {Array.from({ length: 5 }, (_, k) => (
              <ellipse key={k} cx="0" cy="-9" rx="6" ry="9" fill={i % 2 ? '#f9c6d4' : '#f4a7bb'} transform={`rotate(${k * 72})`} />
            ))}
            <circle r="3.5" fill="#e0718f" />
          </g>
        ))}
      </svg>
    ),
  },
]

export function Scrapbook() {
  const boardRef = useRef<HTMLDivElement>(null)
  const top = useRef(PIECES.length + 1)

  // The build-up: pieces land one by one the first time the board is on screen.
  useEffect(() => {
    const board = boardRef.current
    if (!board) return
    const pieces = gsap.utils.toArray<HTMLElement>('.scrap__piece', board)
    if (prefersReducedMotion()) {
      board.dataset.built = ''
      return
    }
    let tl: gsap.core.Timeline | null = null
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        const order = gsap.utils.shuffle([...pieces])
        tl = gsap.timeline({ onComplete: () => gsap.set(pieces, { clearProps: 'transform,opacity' }) })
        tl.fromTo(
          order,
          { opacity: 0, scale: 1.45, y: -26, rotation: () => gsap.utils.random(-18, 18) },
          { opacity: 1, scale: 1, y: 0, rotation: 0, duration: 0.55, ease: 'back.out(2.2)', stagger: 0.075 },
        )
        board.dataset.built = ''
      },
      { threshold: 0.2 },
    )
    io.observe(board)
    return () => {
      io.disconnect()
      tl?.kill()
    }
  }, [])

  // Pick a piece up and move it (mouse and pen; on touch the page keeps scrolling).
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || !hasFinePointer() || e.button !== 0) return
    const piece = e.currentTarget
    const board = boardRef.current
    if (!board) return
    e.preventDefault()
    piece.setPointerCapture(e.pointerId)
    piece.style.zIndex = String(++top.current)
    piece.dataset.dragging = ''
    const box = board.getBoundingClientRect()
    const startX = e.clientX
    const startY = e.clientY
    const left = parseFloat(getComputedStyle(piece).left)
    const topPx = parseFloat(getComputedStyle(piece).top)
    const move = (ev: PointerEvent) => {
      piece.style.left = `${((left + ev.clientX - startX) / box.width) * 100}%`
      piece.style.top = `${((topPx + ev.clientY - startY) / box.height) * 100}%`
    }
    const up = () => {
      delete piece.dataset.dragging
      piece.removeEventListener('pointermove', move)
      piece.removeEventListener('pointerup', up)
      piece.removeEventListener('pointercancel', up)
    }
    piece.addEventListener('pointermove', move)
    piece.addEventListener('pointerup', up)
    piece.addEventListener('pointercancel', up)
  }

  return (
    <section className="scrap" aria-labelledby="scrap-title">
      <div className="scrap__head">
        <h2 id="scrap-title" className="section-title">
          A scrapbook of small joys
        </h2>
        <p className="pencil scrap__hint">
          <span className="for-mouse">pick them up, move them around</span>
          <span className="for-touch">the little things, all at once</span>
        </p>
      </div>
      <ul className="visually-hidden">
        {PIECES.map((p) => (
          <li key={p.id}>{p.label}</li>
        ))}
      </ul>
      <div ref={boardRef} className="scrap__board" aria-hidden="true">
        {PIECES.map((p, i) => (
          <div
            key={p.id}
            className={`scrap__piece scrap__piece--${p.id}`}
            style={
              {
                '--x': `${p.wide[0]}%`,
                '--y': `${p.wide[1]}%`,
                '--w': `${p.wide[2]}%`,
                '--r': `${p.wide[3]}deg`,
                '--mx': `${p.phone[0]}%`,
                '--my': `${p.phone[1]}%`,
                '--mw': `${p.phone[2]}%`,
                '--mr': `${p.phone[3]}deg`,
                '--ratio': p.ratio ?? 'auto',
                zIndex: i + 1,
              } as CSSProperties
            }
            onPointerDown={onPointerDown}
          >
            <div className="scrap__inner">{p.render()}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
