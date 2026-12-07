// Some forms reject files that are too small. This adds JPEG comment blocks,
// which every image viewer ignores, until the file reaches minBytes.
export function padJpeg(bytes, minBytes) {
  if (bytes.length >= minBytes) return bytes
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error('Not a JPEG file')
  const blocks = []
  let missing = minBytes - bytes.length
  while (missing > 0) {
    // A block is a 4 byte header plus at most 65533 bytes of data.
    const data = Math.min(65533, Math.max(0, missing - 4))
    const block = new Uint8Array(data + 4).fill(0x20)
    block.set([0xff, 0xfe, (data + 2) >> 8, (data + 2) & 0xff])
    blocks.push(block)
    missing -= block.length
  }
  const total = bytes.length + blocks.reduce((sum, b) => sum + b.length, 0)
  const out = new Uint8Array(total)
  // Keep the JFIF header (APP0) directly after the start marker.
  const split = bytes[2] === 0xff && bytes[3] === 0xe0 ? 4 + ((bytes[4] << 8) | bytes[5]) : 2
  out.set(bytes.subarray(0, split))
  let offset = split
  for (const block of blocks) {
    out.set(block, offset)
    offset += block.length
  }
  out.set(bytes.subarray(split), offset)
  return out
}

// Best quality that fits under maxBytes without changing the pixel size.
export async function encodeWithin(encode, maxBytes) {
  const top = await encode(0.95)
  if (!maxBytes || top.size <= maxBytes) return top
  let low = 0.1
  let high = 0.95
  let best = null
  for (let i = 0; i < 7; i++) {
    const quality = (low + high) / 2
    const blob = await encode(quality)
    if (blob.size <= maxBytes) {
      best = blob
      low = quality
    } else high = quality
  }
  if (!best) throw new Error('Cannot fit under that size. Raise the maximum KB or reduce width and height.')
  return best
}
