# Amna Afridi

One page: a short introduction, a clock and the sky behind them. At night there are stars and slow snow. By day, sunlight comes through a window. It follows the visitor's own clock.

The earlier site is in `archive-18` and still runs on its own.

## Run it

```
npm install
npm run dev
npm run build
npm start
```

Add `?sky=day` or `?sky=night` to the address to see either one at any hour.

## Change the words

Everything written on the page is in `src/content/site.ts`. Set `url` there before you publish, so link previews work.

Search engines are asked not to list the page.

## The stars

Stars close to the cursor drift gently aside and ease back when it leaves. `REACH` and `ASIDE` in `src/lib/starfield.ts` set how far the cursor reaches and how far a star moves.

## Where things are

- `src/lib/starfield.ts`: stars and snow
- `src/lib/daylight.ts`: sunlight and leaf shadows
- `src/lib/useReveal.ts`: how the words come into focus
- `src/components/Clock.tsx`: the rolling clock

## Credits

- Typeface: Inter, SIL Open Font License (`public/fonts/inter-LICENSE.txt`)
- Music: "Relaxing Piano" by Clavier-Music, [Pixabay](https://pixabay.com/music/modern-classical-relaxing-piano-201831/), Pixabay Content License
