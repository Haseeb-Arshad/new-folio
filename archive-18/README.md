# Sun Print: a site for Amna Afridi

A birthday present for Amna, a science student in Islamabad. The whole site is
treated as a **cyanotype** (a sun print): paper coated with iron salts that
turns Prussian blue in sunlight. It is chemistry and art at once, which suits
a science student. Only two inks are used, Prussian blue and cotton paper,
and colour is kept for the things she loves.

- **The pointer is the sun.** Letters of her name swell under it, and prints
  reveal their true colour where it shines.
- **The edition number is her age.** It is worked out from her birth date, so
  the site quietly becomes a new edition every birthday.
- **A collection, not a portfolio.** The books, music, films and bits of
  science she loves hang on a clothesline on the home page, and each one has
  its own page.
- **Questions she likes** on the about page: small science questions with
  short, true answers that open like a notebook.
- **A sun-print maker** on the home page lets visitors lay leaves and flowers
  on light-sensitive paper, expose it, and save the print as a PNG.
- **The sky over Islamabad** ends the home page: her local time and where the
  sun is right now, worked out with the sunrise equation.
- **A private letter** at `/for-you`, unlocked with a passphrase. The letter
  only lives on the server and is never sent to a browser without the answer.
- **Birthday mode** on her birthday: a banner, falling sun-print confetti and a
  link to the letter.

Built with TanStack Start (React 19, server functions, file routes), GSAP,
Lenis and the View Transitions API. No CSS framework.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Add `?birthday` to any URL to preview birthday
mode (for example http://localhost:3000/?birthday).

## Make it hers

Everything personal is in three places.

| What | Where |
| --- | --- |
| Name, birth date, city, tagline, statement, about page, questions, things she loves, site address | `src/content/site.ts` |
| The collection (books, music, films, science) | `src/content/collection.ts` |
| The private letter and its passphrase | `src/server/letter-content.ts` |

### 1. Her details

Edit `src/content/site.ts`.

- **`birthDate` is a placeholder.** Set her real birthday (YYYY-MM-DD). It
  drives her age, the edition number and birthday mode.
- `timeZone` (`Asia/Karachi`) makes the age flip at midnight in Islamabad, and
  `coords` places the sun for the closing "sky" print.
- The "Right now" values (what she is reading, listening to, watching) are
  placeholders too. Ask her, or guess well.
- Set `url` to the real address once the site is live (it is used for search
  engines and link previews).

There is no email, Instagram or contact form on purpose.

### 2. Her collection

Each entry in `src/content/collection.ts` becomes a print on the home page
clothesline, a row on `/collection` and its own page at `/collection/<slug>`.
The eight entries there are **well-loved placeholders**: swap them for her
real favourites and rewrite the notes in her words. The filters (Books, Music,
Films, Science) only show kinds that have something in them.

The collection mixes abstract prints with photographs. The photographs are
illustrative rather than official covers. They are by Dmytro Bukhantsov
(book and flowers), Dima Zimakov (piano), Sophie Gerrie (night sky), and
Denise Jans (cinema), sourced from Unsplash. To use your own, put images in
`public/images/collection/<slug>/` (JPEG or WebP, about 2000 px on the long
edge) and keep `width` and `height` close to the real proportions.

The picture on the about page is a botanical sun print rather than a photo.

### 3. The letter

Write your letter in `src/server/letter-content.ts` and set `passphrase` to the
answer of `letterHint` in `site.ts`. Case, spaces and accents are ignored, so
"Luna Café" matches `lunacafe`. You can also set the passphrase with the
`LETTER_PASSPHRASE` environment variable on your host instead of in the file.

Send her the link: `https://your-site/for-you`. It is hidden from search
engines.

### 4. The link preview

When the link is shared (WhatsApp, Instagram, iMessage), apps show
`public/og.png`. It is rendered from the hero, so regenerate it after changing
her name or tagline (needs Chrome or Edge installed):

```bash
npm run build
npm run og
npm run build
```

## Deploy

```bash
npm run build
npm start
```

`npm start` runs the built server (`.output/server/index.mjs`) on any Node
host; set `PORT` to change the port. Vercel and Netlify are detected
automatically when they run the build, so connecting the repository is
enough. If you use `LETTER_PASSPHRASE`, add it on the host.

## Where things are

```
src/
  content/       site.ts and collection.ts: all the words and images
  routes/        pages: home, /collection, /collection/$slug, /about, /for-you, sitemap, robots
  components/    nav, footer, prints, cursor, theme toggle, birthday
  components/home/  intro, hero, statement, clothesline, sun-print maker, sky
  server/        the private letter (never sent to the browser)
  styles/        tokens (colours, type, motion), then one file per area
  lib/           age maths, sunrise maths, GSAP setup, photogram shapes
scripts/og-image.mjs   renders the link preview
public/brush/          the brushed-emulsion masks used for every print edge
```

## Accessibility and motion

Everything works with a keyboard, including the sun-print maker (arrow keys
move the selected object, R turns it, + and - resize it, Delete removes it).
With "reduce motion" turned on, the intro, smooth scrolling, page brush and
develop animations are skipped and content appears straight away. The
"Negative" button in the navigation swaps the two inks for a dark theme.
# new-folio

The background recording is “Relaxing Piano” by Clavier-Music, sourced from
https://pixabay.com/music/modern-classical-relaxing-piano-201831/ under the
Pixabay Content License. Set `site.music` to another local recording or `null`
for the generated lullaby.
