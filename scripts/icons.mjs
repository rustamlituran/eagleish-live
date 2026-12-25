// Draws the PNG app icons (same shapes as public/icon.svg) without extra packages.
import { writeFileSync } from 'node:fs'
import { crc32, deflateSync } from 'node:zlib'

const colour = (x, y) => {
  if (y < 142 || y >= 382 || x < 116 || x >= 396) return [0xb3, 0x12, 0x3f]
  if (x < 256) return [255, 255, 255]
  return x >= 316 && y - 142 < x - 316 ? [0x12, 0x30, 0x2f] : [0xf6, 0xbb, 0x37]
}
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data])
  const out = Buffer.alloc(body.length + 8)
  out.writeUInt32BE(data.length, 0)
  body.copy(out, 4)
  out.writeUInt32BE(crc32(body), body.length + 4)
  return out
}
for (const size of [180, 192, 512]) {
  const rows = Buffer.alloc((size * 3 + 1) * size)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const sum = [0, 0, 0]
      for (let i = 0; i < 16; i++) {
        const c = colour(((x + ((i % 4) + 0.5) / 4) * 512) / size, ((y + ((i >> 2) + 0.5) / 4) * 512) / size)
        c.forEach((v, k) => (sum[k] += v))
      }
      sum.forEach((v, k) => (rows[y * (size * 3 + 1) + 1 + x * 3 + k] = v / 16))
    }
  const head = Buffer.alloc(13)
  head.writeUInt32BE(size, 0); head.writeUInt32BE(size, 4); head[8] = 8; head[9] = 2
  writeFileSync(new URL(`../public/icon-${size}.png`, import.meta.url),
    Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', head), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]))
}
