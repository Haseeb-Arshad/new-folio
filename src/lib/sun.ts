/**
 * Sunrise and sunset for a place and day, using the standard sunrise
 * equation (accurate to a minute or two, which is plenty for a sun print).
 */
const rad = Math.PI / 180
const J1970 = 2440587.5
const J2000 = 2451545

export function sunTimes(date: Date, lat: number, lon: number) {
  const jd = date.getTime() / 86_400_000 + J1970
  const n = Math.round(jd - J2000 - 0.0009 - lon / 360)
  const jStar = n + 0.0009 - lon / 360
  const M = (357.5291 + 0.98560028 * jStar) % 360
  const C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 0.0003 * Math.sin(3 * M * rad)
  const L = (M + C + 180 + 102.9372) % 360
  const transit = J2000 + jStar + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * L * rad)
  const decl = Math.asin(Math.sin(L * rad) * Math.sin(23.4397 * rad))
  const cosH =
    (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(decl)) / (Math.cos(lat * rad) * Math.cos(decl))
  const H = Math.acos(Math.max(-1, Math.min(1, cosH))) / rad
  const toDate = (j: number) => new Date((j - J1970) * 86_400_000)
  return { sunrise: toDate(transit - H / 360), sunset: toDate(transit + H / 360) }
}
