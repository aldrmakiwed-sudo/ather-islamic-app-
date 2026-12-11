import sharp from 'sharp'
import { writeFileSync } from 'node:fs'

// Eight-point star (Rub el Hizb) made of two rotated squares, with a crescent inside.
const star = (cx, cy, r) => {
  const sq = a => [0, 1, 2, 3].map(i => {
    const t = a + i * Math.PI / 2
    return `${(cx + r * Math.cos(t)).toFixed(2)},${(cy + r * Math.sin(t)).toFixed(2)}`
  }).join(' ')
  return [sq(Math.PI / 4), sq(0)]
}
function icon(size, pad, rounded) {
  const c = 256, r = 150 * pad
  const [a, b] = star(c, c, r)
  const [a2, b2] = star(c, c, r - 16 * pad)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="bg" cx="50%" cy="38%" r="75%">
      <stop offset="0" stop-color="#1c4d3d"/><stop offset=".6" stop-color="#0f3328"/><stop offset="1" stop-color="#081d17"/>
    </radialGradient>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f3dc98"/><stop offset=".5" stop-color="#d4af5a"/><stop offset="1" stop-color="#a47b2c"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="${rounded ? 112 : 0}" fill="url(#bg)"/>
  <polygon points="${a}" fill="none" stroke="url(#g)" stroke-width="${10 * pad}" stroke-linejoin="round"/>
  <polygon points="${b}" fill="none" stroke="url(#g)" stroke-width="${10 * pad}" stroke-linejoin="round"/>
  <polygon points="${a2}" fill="#0c2a21" opacity=".55"/><polygon points="${b2}" fill="#0c2a21" opacity=".55"/>
  <circle cx="${c}" cy="${c}" r="${74 * pad}" fill="url(#g)"/>
  <circle cx="${c + 30 * pad}" cy="${c - 18 * pad}" r="${64 * pad}" fill="#123a2e"/>
  <path d="M${c + 34 * pad} ${c + 4 * pad} l${7 * pad} ${15 * pad} ${16 * pad} ${2 * pad} -${12 * pad} ${11 * pad} ${4 * pad} ${16 * pad} -${15 * pad} -${8 * pad} -${15 * pad} ${8 * pad} ${4 * pad} -${16 * pad} -${12 * pad} -${11 * pad} ${16 * pad} -${2 * pad}z" fill="url(#g)"/>
</svg>`
}
const out = 'public/icons/'
await sharp(Buffer.from(icon(512, 1, false))).png().toFile(out + 'icon-512.png')
await sharp(Buffer.from(icon(192, 1, false))).resize(192, 192).png().toFile(out + 'icon-192.png')
await sharp(Buffer.from(icon(512, 0.78, false))).png().toFile(out + 'icon-maskable-512.png')
await sharp(Buffer.from(icon(180, 1, false))).resize(180, 180).png().toFile(out + 'apple-touch-icon.png')
writeFileSync('public/favicon.svg', icon(64, 1, true))
console.log('icons done')
