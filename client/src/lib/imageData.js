// Pictures such as logos and signatures, kept as data URLs.
import { loadBitmap, toCanvas } from './image.js'

// Shrunk before saving, so they fit in browser storage.
export async function toDataUrl(file) {
  const bitmap = await loadBitmap(file)
  const scale = Math.min(1, 600 / Math.max(bitmap.width, bitmap.height))
  const url = toCanvas(bitmap, bitmap.width * scale, bitmap.height * scale).toDataURL('image/png')
  bitmap.close()
  return url
}

export const loadImage = (src) =>
  new Promise((resolve) => {
    if (!src) return resolve(null)
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = src
  })
