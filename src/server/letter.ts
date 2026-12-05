import { createServerFn, createServerOnlyFn } from '@tanstack/react-start'
import { z } from 'zod'
import { letter, passphrase } from './letter-content'

const readSecret = createServerOnlyFn(() => ({
  letter,
  passphrase: process.env.LETTER_PASSPHRASE || passphrase,
}))

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '')

/** Returns the letter only for the right passphrase. Wrong guesses are slowed down. */
export const openLetter = createServerFn({ method: 'POST' })
  .validator(z.object({ passphrase: z.string().trim().max(200) }))
  .handler(async ({ data }) => {
    const secret = readSecret()
    const guess = normalize(data.passphrase)
    if (!guess || guess !== normalize(secret.passphrase)) {
      await new Promise((resolve) => setTimeout(resolve, 700))
      return { ok: false as const }
    }
    return { ok: true as const, letter: secret.letter }
  })
