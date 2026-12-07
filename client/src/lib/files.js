import JSZip from 'jszip'
import { uniqueNames } from './format.js'

export function download(blob, name = blob.name) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export async function downloadZip(files, zipName) {
  const zip = new JSZip()
  const names = uniqueNames(files.map((f) => f.name))
  files.forEach((file, i) => zip.file(names[i], file))
  download(await zip.generateAsync({ type: 'blob' }), zipName)
}

// Anonymous usage counter. Only the tool name is sent, never file data.
export function track(tool) {
  fetch(`/api/stats/${tool}`, { method: 'POST' }).catch(() => {})
}
