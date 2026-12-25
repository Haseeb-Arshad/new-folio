import { site } from '#/content/site'

function dateInZone(date: Date, timeZone: string) {
  // en-CA formats as YYYY-MM-DD
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(date)
    .split('-')
    .map(Number)
  return { y: parts[0], m: parts[1], d: parts[2] }
}

function birth() {
  const [y, m, d] = site.birthDate.split('-').map(Number)
  return { y, m, d }
}

/** Her age today, in her own time zone. This is the site's edition number. */
export function getAge(now = new Date()) {
  const b = birth()
  const t = dateInZone(now, site.timeZone)
  let age = t.y - b.y
  if (t.m < b.m || (t.m === b.m && t.d < b.d)) age--
  return age
}

export function isBirthday(now = new Date()) {
  const b = birth()
  const t = dateInZone(now, site.timeZone)
  return t.m === b.m && t.d === b.d
}

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']

export function numberToWords(n: number): string {
  if (n < 20) return ONES[n] ?? String(n)
  if (n < 100) {
    const t = TENS[Math.floor(n / 10)]
    const o = n % 10
    return o ? `${t}-${ONES[o]}` : t
  }
  return String(n)
}

/** Fills {age}, {an-age} and {name} in a sentence. */
export function fillTemplate(text: string, age: number) {
  const words = numberToWords(age)
  const article = /^(eight|eleven|eighteen|eighty)/.test(words) ? 'an' : 'a'
  return text
    .replaceAll('{an-age}', `${article} ${words}`)
    .replaceAll('{age}', words)
    .replaceAll('{name}', site.firstName)
}
