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
  role: 'a sun print from Islamabad',
  /** Shown under her name and used as the search description. */
  tagline: 'Collecting small, lovely things: the last page of a good book, a song that feels like spring, the sky just before it rains.',

  /**
   * The big statement on the home page.
   */
  statement:
    'I’m Amna, a science student in Islamabad. I underline sentences, save songs for rainy days and look up when the Margalla Hills turn blue.',

  portrait: {
    src: '/images/portrait.svg',
    alt: 'Silhouettes of wildflowers and a fern on sun-printed paper.',
    width: 1000,
    height: 1250,
    caption: 'wildflowers and fern',
  },

  about: {
    intro: [
      'I’m Amna. From Islamabad, I watch the Margalla Hills turn blue in the evening.',
      'Studying science gives me more reasons to look up. The same scattering that makes the sky blue gives sunsets their warm colours.',
      'Between chapters, with a song on repeat and chai going cold beside me, I save things I want to come back to. Some of them are here.',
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
        q: 'How does a leaf leave its shape on a sun print?',
        a: 'A leaf shades the light-sensitive paper beneath it. After exposure and a rinse, the uncovered paper turns Prussian blue and the leaf’s silhouette stays pale. This process is called cyanotype.',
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
   * Background music. Set to null to play the original music-box lullaby made in code
   * (src/lib/music.ts). To use a song file instead, put it in /public and set
   * e.g. '/music/song.mp3'. Only use music you have the right to share.
   */
  music: '/music/relaxing-piano.mp3' as string | null,

  /** Your production address, used for search engines and link previews. */
  url: 'https://example.com',
}

export const fullName = `${site.firstName} ${site.lastName}`
