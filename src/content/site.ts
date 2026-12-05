/**
 * ─────────────────────────────────────────────────────────────────────────
 *  EVERYTHING PERSONAL LIVES HERE.
 *  Change these values and the whole site follows: the name in the hero,
 *  the edition number (her age, worked out from `birthDate`), birthday mode,
 *  the about page and search-engine text.
 *
 *  The things she loves (books, music, films, science) live in
 *  ./collection.ts. The private letter lives on the server in
 *  src/server/letter-content.ts.
 * ─────────────────────────────────────────────────────────────────────────
 */

export const site = {
  firstName: 'Amna',
  lastName: 'Afridi',

  /**
   * YYYY-MM-DD. Drives the edition number (her age) and birthday mode.
   * PLACEHOLDER: set her real birthday so the site turns a new edition on the right day.
   */
  birthDate: '2008-03-14',
  /** Her time zone, so the age flips and the local clock is right where she lives. */
  timeZone: 'Asia/Karachi',
  city: 'Islamabad',
  /** Used for sunrise and sunset in the "sky over her city" print at the end of the home page. */
  coords: { lat: 33.6844, lon: 73.0479 },

  /** A soft description, used in the browser tab and for search engines. */
  role: 'collector of small wonders',
  /** Shown under her name and used as the search description. */
  tagline: 'Collecting small, lovely things: the last page of a good book, a song that feels like spring, the sky just before it rains.',

  /**
   * The big statement on the home page. {an-age} becomes "an eighteen" /
   * "a nineteen", so it stays true every birthday.
   */
  statement:
    'Hi, I’m Amna, {an-age}-year-old daydreamer from the foot of the Margalla Hills. I underline sentences, keep songs like pressed flowers and believe every ordinary day hides one small miracle, if you remember to look up.',

  portrait: {
    src: '/images/portrait.svg',
    alt: 'A sun print of wildflowers and fern, printed in the colour of the current palette.',
    width: 1000,
    height: 1250,
    caption: 'pressed petals, not a selfie',
  },

  about: {
    intro: [
      'Hello, I’m Amna. I live in Islamabad, where the hills turn blue in the evening and the first rain smells like a story starting.',
      'I study science, so I know why the sky is blue. I still stop to look at it every single time. Knowing how something works only makes it more beautiful.',
      'Most days you’ll find me between chapters, with a song on repeat and a cup of chai going cold beside me. This little corner is where I keep the things that made my heart feel full.',
    ],
    /** PLACEHOLDER values: swap in what she is really reading, listening to and watching. */
    now: [
      { label: 'Learning', value: 'how the universe works, one chapter at a time' },
      { label: 'Reading', value: 'The Little Prince, for the fourth time' },
      { label: 'Listening', value: 'Clair de Lune, whenever it rains' },
      { label: 'Watching', value: 'Spirited Away, again and again' },
    ],
    /** Small wonders. Each one is a question and a short, true answer. */
    questions: [
      {
        q: 'Why is the sky blue, but sunsets gold?',
        a: 'Air scatters blue light far more than red. At sunset the light travels through so much air that the blue is scattered away, and only the warm colours reach you.',
      },
      {
        q: 'Can you really print a picture with flowers?',
        a: 'Yes. Crush petals into a little alcohol, paint the juice on paper, lay a leaf on top and leave it in the sun for days. The light fades the colour everywhere except under the leaf. It’s called an anthotype, and it’s how this site gets its colours.',
      },
      {
        q: 'How old is the starlight I can see tonight?',
        a: 'Years, sometimes thousands of years. You are always looking at the sky as it was, never quite as it is.',
      },
      {
        q: 'Why does the first rain smell so lovely?',
        a: 'Petrichor: oils from plants and a compound called geosmin, made by tiny soil bacteria, lifted into the air by the very first drops.',
      },
    ],
    /** Short chips at the bottom of the about page. */
    loves: ['First pages', 'Old songs', 'Film nights', 'Rain on the window', 'Stargazing', 'Kulhad chai', 'Pressed flowers', 'Golden hour'],
  },

  /** A gentle clue on the private letter page. Keep the answer itself in src/server/letter-content.ts. */
  letterHint: 'The café where we first met (lowercase, no spaces).',

  /**
   * Background music. null plays the original music-box lullaby made in code
   * (src/lib/music.ts). To use a song file instead, put it in /public and set
   * e.g. '/music/song.mp3'. Only use music you have the right to share.
   */
  music: null as string | null,

  /** Your production address, used for search engines and link previews. */
  url: 'https://example.com',
}

export const fullName = `${site.firstName} ${site.lastName}`
