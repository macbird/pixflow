import zlib from 'node:zlib'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const publicDir = join(__dirname, '..', 'public')

const CRC_TABLE = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii')
  const body = Buffer.concat([typeBuf, data])
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body), 0)
  return Buffer.concat([len, body, crc])
}

function encodePNG(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // RGBA
  const stride = width * 4
  const raw = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0 // filter none
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride)
  }
  const idat = zlib.deflateSync(raw, { level: 9 })
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

// Spade membership test in normalized [0,1] coordinates
function inSpade(x, y) {
  // two bottom lobes
  const r = 0.185
  const lx = 0.335,
    ly = 0.56
  const rx = 0.665,
    ry = 0.56
  if ((x - lx) ** 2 + (y - ly) ** 2 <= r * r) return true
  if ((x - rx) ** 2 + (y - ry) ** 2 <= r * r) return true
  // top triangle
  const ax = 0.5,
    ay = 0.16
  const bx = 0.17,
    by = 0.62
  const cx = 0.83,
    cy = 0.62
  if (inTriangle(x, y, ax, ay, bx, by, cx, cy)) return true
  // stem
  const topY = 0.58,
    botY = 0.84
  if (y >= topY && y <= botY) {
    const t = (y - topY) / (botY - topY)
    const halfW = lerp(0.02, 0.11, t)
    if (Math.abs(x - 0.5) <= halfW) return true
  }
  return false
}

function sign(x1, y1, x2, y2, x3, y3) {
  return (x1 - x3) * (y2 - y3) - (x2 - x3) * (y1 - y3)
}
function inTriangle(px, py, ax, ay, bx, by, cx, cy) {
  const d1 = sign(px, py, ax, ay, bx, by)
  const d2 = sign(px, py, bx, by, cx, cy)
  const d3 = sign(px, py, cx, cy, ax, ay)
  const neg = d1 < 0 || d2 < 0 || d3 < 0
  const pos = d1 > 0 || d2 > 0 || d3 > 0
  return !(neg && pos)
}

function makeIcon(size, maskable = false) {
  const rgba = Buffer.alloc(size * size * 4)
  const radius = maskable ? 0 : size * 0.22
  const ss = 2 // supersample for antialiasing on spade
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4
      // rounded corner clip
      if (!maskable && outsideRounded(x + 0.5, y + 0.5, size, radius)) {
        rgba[i + 3] = 0
        continue
      }
      // background gradient (teal)
      const t = (x + y) / (2 * size)
      const bg = [
        Math.round(lerp(20, 13, t)),
        Math.round(lerp(184, 118, t)),
        Math.round(lerp(166, 110, t)),
      ]
      // antialiased spade coverage
      let cov = 0
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const nx = (x + (sx + 0.5) / ss) / size
          const ny = (y + (sy + 0.5) / ss) / size
          if (inSpade(nx, ny)) cov++
        }
      }
      const a = cov / (ss * ss)
      rgba[i] = Math.round(lerp(bg[0], 255, a))
      rgba[i + 1] = Math.round(lerp(bg[1], 255, a))
      rgba[i + 2] = Math.round(lerp(bg[2], 255, a))
      rgba[i + 3] = 255
    }
  }
  return encodePNG(size, size, rgba)
}

function outsideRounded(x, y, size, r) {
  const minX = r,
    minY = r,
    maxX = size - r,
    maxY = size - r
  let cx = x,
    cy = y
  if (x < minX) cx = minX
  else if (x > maxX) cx = maxX
  if (y < minY) cy = minY
  else if (y > maxY) cy = maxY
  if (cx === x && cy === y) return false
  return (x - cx) ** 2 + (y - cy) ** 2 > r * r
}

writeFileSync(join(publicDir, 'icon-192.png'), makeIcon(192))
writeFileSync(join(publicDir, 'icon-512.png'), makeIcon(512))
writeFileSync(join(publicDir, 'apple-touch-icon.png'), makeIcon(180, true))
writeFileSync(join(publicDir, 'icon-512-maskable.png'), makeIcon(512, true))
console.log('Icons generated in', publicDir)
