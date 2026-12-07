export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 ** 2).toFixed(2)} MB`
}

export const baseName = (name) => name.replace(/\.[^.]+$/, '')

export const extensionFor = (type) => ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' })[type]

export function savedPercent(before, after) {
  return before ? Math.round((1 - after / before) * 100) : 0
}

// Names inside a ZIP must be unique, otherwise files overwrite each other.
export function uniqueNames(names) {
  const used = new Set()
  return names.map((name) => {
    const dot = name.lastIndexOf('.')
    const stem = dot > 0 ? name.slice(0, dot) : name
    const ext = dot > 0 ? name.slice(dot) : ''
    let candidate = name
    for (let n = 2; used.has(candidate); n++) candidate = `${stem} (${n})${ext}`
    used.add(candidate)
    return candidate
  })
}

// "1-3, 5" -> [0, 1, 2, 4] (zero-based page indexes)
export function parsePageRanges(text, pageCount) {
  const pages = []
  for (const part of text.split(',').map((p) => p.trim()).filter(Boolean)) {
    const match = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/)
    if (!match) throw new Error(`"${part}" is not a valid page or range`)
    const start = Number(match[1])
    const end = Number(match[2] ?? match[1])
    if (start < 1 || end > pageCount || start > end) throw new Error(`"${part}" is outside pages 1-${pageCount}`)
    for (let page = start; page <= end; page++) pages.push(page - 1)
  }
  if (!pages.length) throw new Error('Enter at least one page number')
  return pages
}

// Finds the best output that fits under maxBytes: first by lowering quality,
// then by shrinking the dimensions. `encode(scale, quality)` returns a blob.
export async function fitToSize(encode, maxBytes) {
  let scale = 1
  for (let round = 0; round < 12; round++) {
    let low = 0.3
    let high = 0.95
    let best = null
    for (let i = 0; i < 6; i++) {
      const quality = (low + high) / 2
      const blob = await encode(scale, quality)
      if (blob.size <= maxBytes) {
        best = blob
        low = quality
      } else high = quality
    }
    if (best) return best
    const smallest = await encode(scale, 0.3)
    if (smallest.size <= maxBytes) return smallest
    scale *= 0.75
  }
  throw new Error('Could not reach that size. Try a bigger target.')
}
