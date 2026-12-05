/**
 * The things she loves. Each entry becomes a print on the home page
 * clothesline, a row on /collection and its own page at /collection/<slug>.
 *
 * PLACEHOLDERS: these are well-loved picks to show how the site works. Swap
 * them for her real favourites (and rewrite the notes in her words). Keep at
 * least one per kind, or remove a kind entirely; the filters follow.
 *
 * Images: the covers are generated abstract prints, not real book or album
 * covers. Drop your own files into /public/images/collection/<slug>/ if you
 * like. Keep width/height roughly right so the layout never jumps.
 */

export type Img = {
  src: string
  alt: string
  width: number
  height: number
  caption?: string
  /** Gallery layout on the item page. */
  size?: 'full' | 'half'
}

export const kinds = ['Book', 'Music', 'Film', 'Science'] as const
export type Kind = (typeof kinds)[number]

export type Item = {
  slug: string
  title: string
  /** Author, artist, director or discoverer. */
  by: string
  year: number
  kind: Kind
  /** One line, shown on the clothesline and in the list. */
  summary: string
  /** A small, cosy detail for the item page. */
  bestWith: string
  cover: Img
  note: string[]
  gallery: Img[]
}

const photos: Record<string, { src: string; alt: string }> = {
  'the-little-prince': { src: '/images/photos/book.jpg', alt: 'A book resting in the grass with flowers on its pages.' },
  'clair-de-lune': { src: '/images/photos/piano.jpg', alt: 'Piano keys lit by warm light.' },
  'pale-blue-dot': { src: '/images/photos/stars.jpg', alt: 'The Milky Way above the hills at night.' },
  'titanic': { src: '/images/photos/cinema.jpg', alt: 'Red seats facing a cinema screen.' },
  'spirited-away': { src: '/images/photos/cinema.jpg', alt: 'A cinema with red seats and a large screen.' },
}
const cover = (slug: string, alt: string): Img => ({ src: photos[slug]?.src ?? `/images/collection/${slug}/cover.svg`, alt: photos[slug]?.alt ?? alt, width: 1200, height: 1500 })
const plate = (slug: string, alt: string, caption: string): Img => ({
  src: `/images/collection/${slug}/plate.svg`,
  alt,
  width: 1500,
  height: 1000,
  caption,
  size: 'full',
})

export const collection: Item[] = [
  {
    slug: 'the-little-prince',
    title: 'The Little Prince',
    by: 'Antoine de Saint-Exupéry',
    year: 1943,
    kind: 'Book',
    summary: "A tiny planet, one proud rose and everything grown-ups forget.",
    bestWith: "a quiet evening and a cup of chai",
    cover: cover('the-little-prince', 'A small yellow planet with a single red rose, floating among stars on deep blue.'),
    note: [
      "It pretends to be a children’s book for about ten pages. Then, very gently, it asks who you are going to be when you grow up.",
      "Every time I read it, a different chapter becomes my favourite. The fox usually wins, with his secret about seeing with the heart.",
      "It is short enough to finish in one sitting, which is exactly why I keep coming back.",
    ],
    gallery: [plate('the-little-prince', 'A row of small planets, each with one thing on it: a lamp, a rose, a volcano.', 'every planet has one thing on it')],
  },
  {
    slug: 'a-brief-history-of-time',
    title: 'A Brief History of Time',
    by: 'Stephen Hawking',
    year: 1988,
    kind: 'Book',
    summary: "Black holes, the beginning of everything and the shape of time, told like a bedtime story for the curious.",
    bestWith: "a notebook for the questions it leaves behind",
    cover: cover('a-brief-history-of-time', 'A spiral of light curling into a dark centre, drawn in thin gold lines on navy.'),
    note: [
      "Hawking wrote it for people who are curious rather than physicists, and kept just one equation in the whole book: E = mc².",
      "Some chapters I read twice. Some I am still reading. It hands you the biggest questions there are and trusts you to hold them.",
    ],
    gallery: [plate('a-brief-history-of-time', 'Two cones of light meeting at a point, like a diagram from a physics notebook.', 'past and future, as light cones')],
  },
  {
    slug: 'clair-de-lune',
    title: 'Clair de Lune',
    by: 'Claude Debussy',
    year: 1905,
    kind: 'Music',
    summary: "Five minutes of piano that sound exactly like moonlight on still water.",
    bestWith: "rain on the window and the lights turned low",
    cover: cover('clair-de-lune', 'A pale moon and its broken reflection on dark water.'),
    note: [
      "The name means moonlight. It is the third piece of Debussy’s Suite bergamasque, and maybe the softest five minutes ever written.",
      "It is my study song and my can’t-sleep song. No words to sing along to, just a feeling that everything will be alright if you breathe slowly.",
    ],
    gallery: [plate('clair-de-lune', 'Ripples spreading across a dark lake under a full moon.', 'ripples, slowed down')],
  },
  {
    slug: 'pasoori',
    title: 'Pasoori',
    by: 'Ali Sethi and Shae Gill',
    year: 2022,
    kind: 'Music',
    summary: "A song from home that the whole world ended up singing.",
    bestWith: "a long drive with the windows down",
    cover: cover('pasoori', 'Bright rings of pink, orange and teal pulsing out from a centre, like sound.'),
    note: [
      "It came out of Coke Studio Pakistan and then travelled everywhere, one of the most-streamed Pakistani songs ever.",
      "Punjabi folk wrapped in a beat you can’t sit still to. Proof that something made here, with love, can reach anyone.",
    ],
    gallery: [plate('pasoori', 'Sound waves drawn as colourful overlapping curves.', 'what it looks like turned up loud')],
  },
  {
    slug: 'spirited-away',
    title: 'Spirited Away',
    by: 'Hayao Miyazaki',
    year: 2001,
    kind: 'Film',
    summary: "A lost girl, a bathhouse for spirits and a train that runs across the sea.",
    bestWith: "a rainy afternoon and a soft blanket",
    cover: cover('spirited-away', 'A small train crossing a flat sea that reflects the sky, under pink clouds.'),
    note: [
      "Studio Ghibli’s most loved film, and the first hand-drawn film ever to win the Oscar for Best Animated Feature.",
      "Every frame is painted with so much care. My favourite moment is the quiet one: the train gliding over the water, and nobody saying anything at all.",
    ],
    gallery: [plate('spirited-away', 'A low horizon over still water with a row of lanterns.', 'the quiet scene')],
  },
  {
    slug: 'titanic',
    title: 'Titanic',
    by: 'James Cameron',
    year: 1997,
    kind: 'Film',
    summary: 'A sweeping story of love aboard an unforgettable voyage.',
    bestWith: 'a cosy evening and something warm to drink',
    cover: cover('titanic', 'Red seats facing a cinema screen.'),
    note: [
      'A chance meeting on a voyage becomes a story about love, courage and the moments that stay with us.',
      'The grand ship and the ocean set the scene, but it is the people and the music that linger after the credits.',
    ],
    gallery: [],
  },
  {
    slug: 'interstellar',
    title: 'Interstellar',
    by: 'Christopher Nolan',
    year: 2014,
    kind: 'Film',
    summary: "A love letter to the stars, so careful with its science that it became real research.",
    bestWith: "the loudest speakers you can find",
    cover: cover('interstellar', 'A black hole ringed by a glowing orange disc of light against black space.'),
    note: [
      "The physicist Kip Thorne helped make it, and the team’s picture of the black hole was accurate enough to be published in a science journal.",
      "It is a film about time, gravity and a father and daughter. The science makes it beautiful. The love makes it ache.",
    ],
    gallery: [plate('interstellar', 'Light bending around a black hole into a thin bright ring.', 'gravity bends light')],
  },
  {
    slug: 'pale-blue-dot',
    title: 'Pale Blue Dot',
    by: 'Voyager 1 and Carl Sagan',
    year: 1990,
    kind: 'Science',
    summary: "A photo of Earth from six billion kilometres away. Everyone we have ever loved, smaller than a single pixel.",
    bestWith: "looking up on a clear night",
    cover: cover('pale-blue-dot', 'Faint bands of sunlight across black space, with one tiny pale blue dot.'),
    note: [
      "On 14 February 1990, just before its cameras were switched off forever, Voyager 1 turned around and photographed home from about six billion kilometres away.",
      "Everything that has ever happened to anyone fits inside that one tiny dot, floating in a ray of sunlight. Carl Sagan asked for the picture, then wrote a whole book about what it means.",
    ],
    gallery: [plate('pale-blue-dot', 'The planets of the solar system drawn as small circles along a line.', 'where Voyager 1 was looking back from')],
  },
  {
    slug: 'prussian-blue',
    title: 'Prussian Blue',
    by: 'John Herschel and Anna Atkins',
    year: 1843,
    kind: 'Science',
    summary: "How the first sun prints were made, and why this site is printed with light.",
    bestWith: "a sunny windowsill and a few leaves",
    cover: cover('prussian-blue', 'A lattice of iron and cyanide atoms drawn as a deep blue cubic grid.'),
    note: [
      "In 1842 the scientist John Herschel found that paper painted with iron salts turns deep blue wherever sunlight touches it. He called it the cyanotype. The same year he also printed with the juice of flower petals.",
      "A year later Anna Atkins used cyanotypes to make the first book ever illustrated with photographs: page after page of seaweed, printed by laying each one on the paper in the sun. A woman scientist, making art out of chemistry.",
      "The petal-print maker on the home page works the same way. Choose the Cyanotype colours to see it in the original blue.",
    ],
    gallery: [plate('prussian-blue', 'Fern leaves laid on paper, left white where they blocked the sun.', 'how a sun print is made')],
  },
]

export function getItem(slug: string) {
  return collection.find((item) => item.slug === slug)
}

export function getNextItem(slug: string) {
  const i = collection.findIndex((item) => item.slug === slug)
  return collection[(i + 1) % collection.length]
}

/** Kinds that actually have something in them, in display order. */
export const usedKinds = kinds.filter((k) => collection.some((item) => item.kind === k))

export const kindPlural: Record<Kind, string> = { Book: 'Books', Music: 'Music', Film: 'Films', Science: 'Science' }
