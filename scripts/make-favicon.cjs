// One-off script to build a favicon: the orange_rav emblem centered on a
// rounded-square badge filled with the app's terminal background color.
// Uses only Node's built-in zlib — no image libraries available/installable
// in this environment, so PNG decode/encode is done by hand.
const fs = require('fs')
const zlib = require('zlib')
const path = require('path')

const SRC = path.join(__dirname, '..', 'public', 'branding', 'orange_rav.png')
const OUT = path.join(__dirname, '..', 'public', 'branding', 'favicon.png')

const BG_COLOR = [0x19, 0x17, 0x14] // #191714
const CANVAS_SIZE = 512
const EMBLEM_SCALE = 0.72 // emblem occupies this fraction of the canvas, for breathing room
const CORNER_RADIUS = Math.round(CANVAS_SIZE * 0.22)

// ---- CRC32 (needed to write PNG chunks) ----
const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c >>> 0
  }
  return table
})()

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function readChunks(buf) {
  const chunks = []
  let offset = 8
  while (offset < buf.length) {
    const length = buf.readUInt32BE(offset)
    const type = buf.toString('ascii', offset + 4, offset + 8)
    const data = buf.subarray(offset + 8, offset + 8 + length)
    chunks.push({ type, data })
    offset += 8 + length + 4
  }
  return chunks
}

function paeth(a, b, c) {
  const p = a + b - c
  const pa = Math.abs(p - a)
  const pb = Math.abs(p - b)
  const pc = Math.abs(p - c)
  if (pa <= pb && pa <= pc) return a
  if (pb <= pc) return b
  return c
}

function decodePng(buf) {
  const width = buf.readUInt32BE(16)
  const height = buf.readUInt32BE(20)
  const bitDepth = buf.readUInt8(24)
  const colorType = buf.readUInt8(25)
  if (bitDepth !== 8 || colorType !== 6) {
    throw new Error(`Unsupported PNG format (bitDepth=${bitDepth}, colorType=${colorType}), expected 8-bit RGBA`)
  }

  const idat = Buffer.concat(readChunks(buf).filter((c) => c.type === 'IDAT').map((c) => c.data))
  const raw = zlib.inflateSync(idat)

  const bpp = 4
  const stride = width * bpp
  const out = Buffer.alloc(width * height * bpp)
  let pos = 0
  for (let y = 0; y < height; y++) {
    const filterType = raw[pos]
    pos += 1
    const rowStart = y * stride
    const priorRowStart = (y - 1) * stride
    for (let i = 0; i < stride; i++) {
      const x = raw[pos + i]
      const a = i >= bpp ? out[rowStart + i - bpp] : 0
      const b = y > 0 ? out[priorRowStart + i] : 0
      const c = y > 0 && i >= bpp ? out[priorRowStart + i - bpp] : 0
      let value
      switch (filterType) {
        case 0:
          value = x
          break
        case 1:
          value = x + a
          break
        case 2:
          value = x + b
          break
        case 3:
          value = x + Math.floor((a + b) / 2)
          break
        case 4:
          value = x + paeth(a, b, c)
          break
        default:
          throw new Error(`Unsupported filter type ${filterType}`)
      }
      out[rowStart + i] = value & 0xff
    }
    pos += stride
  }
  return { width, height, pixels: out }
}

function encodePng(width, height, pixels) {
  const bpp = 4
  const stride = width * bpp
  const raw = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0 // filter type: None
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride)
  }
  const idatData = zlib.deflateSync(raw, { level: 9 })

  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr.writeUInt8(8, 8) // bit depth
  ihdr.writeUInt8(6, 9) // color type: RGBA
  ihdr.writeUInt8(0, 10)
  ihdr.writeUInt8(0, 11)
  ihdr.writeUInt8(0, 12)

  function chunk(type, data) {
    const typeBuf = Buffer.from(type, 'ascii')
    const lenBuf = Buffer.alloc(4)
    lenBuf.writeUInt32BE(data.length, 0)
    const crcBuf = Buffer.alloc(4)
    crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0)
    return Buffer.concat([lenBuf, typeBuf, data, crcBuf])
  }

  return Buffer.concat([signature, chunk('IHDR', ihdr), chunk('IDAT', idatData), chunk('IEND', Buffer.alloc(0))])
}

// Box-filter resize (fine for downscaling, which is all we need here).
function resize(src, sw, sh, dw, dh) {
  const dst = Buffer.alloc(dw * dh * 4)
  for (let y = 0; y < dh; y++) {
    const sy0 = Math.floor((y * sh) / dh)
    const sy1 = Math.max(sy0 + 1, Math.floor(((y + 1) * sh) / dh))
    for (let x = 0; x < dw; x++) {
      const sx0 = Math.floor((x * sw) / dw)
      const sx1 = Math.max(sx0 + 1, Math.floor(((x + 1) * sw) / dw))
      let r = 0
      let g = 0
      let b = 0
      let a = 0
      let count = 0
      for (let sy = sy0; sy < sy1; sy++) {
        for (let sx = sx0; sx < sx1; sx++) {
          const idx = (sy * sw + sx) * 4
          r += src[idx]
          g += src[idx + 1]
          b += src[idx + 2]
          a += src[idx + 3]
          count++
        }
      }
      const idx = (y * dw + x) * 4
      dst[idx] = Math.round(r / count)
      dst[idx + 1] = Math.round(g / count)
      dst[idx + 2] = Math.round(b / count)
      dst[idx + 3] = Math.round(a / count)
    }
  }
  return dst
}

function roundedRectAlpha(x, y, w, h, radius) {
  // Distance from (x,y) to the nearest edge of a rounded rect, antialiased
  // over ~1px so the corner doesn't look jagged.
  const cx = Math.min(Math.max(x, radius), w - radius)
  const cy = Math.min(Math.max(y, radius), h - radius)
  const dx = x - cx
  const dy = y - cy
  const dist = Math.sqrt(dx * dx + dy * dy)
  const edge = dist - radius
  if (edge <= -0.5) return 1
  if (edge >= 0.5) return 0
  return 0.5 - edge
}

const srcBuf = fs.readFileSync(SRC)
const emblem = decodePng(srcBuf)

const emblemSize = Math.round(CANVAS_SIZE * EMBLEM_SCALE)
const resizedEmblem = resize(emblem.pixels, emblem.width, emblem.height, emblemSize, emblemSize)

const canvas = Buffer.alloc(CANVAS_SIZE * CANVAS_SIZE * 4)
const emblemOffset = Math.round((CANVAS_SIZE - emblemSize) / 2)

for (let y = 0; y < CANVAS_SIZE; y++) {
  for (let x = 0; x < CANVAS_SIZE; x++) {
    const idx = (y * CANVAS_SIZE + x) * 4
    const bgAlpha = roundedRectAlpha(x + 0.5, y + 0.5, CANVAS_SIZE, CANVAS_SIZE, CORNER_RADIUS)
    // Background badge (opaque fill, antialiased alpha at the rounded edge).
    canvas[idx] = BG_COLOR[0]
    canvas[idx + 1] = BG_COLOR[1]
    canvas[idx + 2] = BG_COLOR[2]
    canvas[idx + 3] = Math.round(bgAlpha * 255)
  }
}

for (let y = 0; y < emblemSize; y++) {
  for (let x = 0; x < emblemSize; x++) {
    const srcIdx = (y * emblemSize + x) * 4
    const sa = resizedEmblem[srcIdx + 3] / 255
    if (sa === 0) continue
    const dx = x + emblemOffset
    const dy = y + emblemOffset
    const dstIdx = (dy * CANVAS_SIZE + dx) * 4
    // Standard source-over alpha compositing onto the opaque badge background.
    canvas[dstIdx] = Math.round(resizedEmblem[srcIdx] * sa + canvas[dstIdx] * (1 - sa))
    canvas[dstIdx + 1] = Math.round(resizedEmblem[srcIdx + 1] * sa + canvas[dstIdx + 1] * (1 - sa))
    canvas[dstIdx + 2] = Math.round(resizedEmblem[srcIdx + 2] * sa + canvas[dstIdx + 2] * (1 - sa))
    // Alpha stays at the badge's own alpha (already opaque wherever the badge is drawn).
  }
}

fs.writeFileSync(OUT, encodePng(CANVAS_SIZE, CANVAS_SIZE, canvas))
console.log(`Wrote ${OUT} (${CANVAS_SIZE}x${CANVAS_SIZE})`)
