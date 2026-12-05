/**
 * ─────────────────────────────────────────────────────────────────────────
 *  THE PRIVATE LETTER. SERVER ONLY.
 *  This file is never sent to the browser. The letter is returned by a
 *  server function only after the right passphrase is typed on /for-you.
 *
 *  1. Write your own letter below.
 *  2. Set the passphrase: the answer to `letterHint` in src/content/site.ts.
 *     (Or set LETTER_PASSPHRASE in your host's environment variables.)
 *  3. Send her the link: https://your-site/for-you
 * ─────────────────────────────────────────────────────────────────────────
 */

/** Case, spaces and accents are ignored when comparing. */
export const passphrase = 'lunacafe'

export const letter = {
  greeting: 'Dear Amna,',
  paragraphs: [
    'Happy birthday. I wanted to give you something that would last longer than a cake, so I made you a corner of the internet. Everything on this site is yours: your books, your songs, your films and all your questions. I only hung them up to dry.',
    'The site counts your birthdays. Today it became a new edition, and every year it will quietly turn into the next one. I hope I get to see all of them.',
    'Thank you for always asking why, for the songs you send me and for making everything around you a little brighter, including me.',
  ],
  signoff: 'Love, always,',
  signature: 'Your name',
}

export type Letter = typeof letter
