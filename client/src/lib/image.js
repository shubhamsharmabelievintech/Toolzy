import { baseName, extensionFor, fitToSize } from './format.js'

export async function loadBitmap(file) {
  try {
    return await createImageBitmap(file)
  } catch {
    throw new Error(`Cannot read "${file.name}". Use a JPG, PNG, WebP, GIF or BMP image.`)
  }
}

export function toCanvas(source, width, height, background) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width))
  canvas.height = Math.max(1, Math.round(height))
  const ctx = canvas.getContext('2d')
  if (background) {
    ctx.fillStyle = background
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height)
  return canvas
}

export function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        // Browsers silently fall back to PNG for formats they cannot write.
        if (!blob || blob.type !== type) reject(new Error('Your browser cannot save this format. Pick another one.'))
        else resolve(blob)
      },
      type,
      quality,
    )
  })
}

export async function processImage(file, { type, quality = 0.9, maxWidth, maxBytes }) {
  const bitmap = await loadBitmap(file)
  try {
    const base = maxWidth && bitmap.width > maxWidth ? maxWidth / bitmap.width : 1
    // JPG has no transparency, so transparent areas are painted white.
    const background = type === 'image/jpeg' ? '#fff' : null
    const encode = (scale, q) => canvasToBlob(toCanvas(bitmap, bitmap.width * base * scale, bitmap.height * base * scale, background), type, q)
    const blob = maxBytes ? await fitToSize(encode, maxBytes) : await encode(1, quality)
    return new File([blob], `${baseName(file.name)}.${extensionFor(type)}`, { type })
  } finally {
    bitmap.close()
  }
}
