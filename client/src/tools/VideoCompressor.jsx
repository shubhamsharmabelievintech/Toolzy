import { useEffect, useRef, useState } from 'react'
import { FFmpeg } from '@ffmpeg/ffmpeg'
import { fetchFile } from '@ffmpeg/util'
import coreURL from '@ffmpeg/core?url'
import wasmURL from '@ffmpeg/core/wasm?url'
import { Chips, DropZone, ErrorNote, FileList, Results } from '../components/ui.jsx'
import { baseName } from '../lib/format.js'
import { track } from '../lib/files.js'
import { kindOf } from './registry.js'

const LEVELS = [['24', 'Best quality'], ['28', 'Balanced'], ['33', 'Smallest']]
const HEIGHTS = [['0', 'Original'], ['1080', '1080p'], ['720', '720p'], ['480', '480p']]
const MAX_BYTES = 500 * 1024 ** 2

export default function VideoCompressor({ inbox }) {
  const [file, setFile] = useState(null)
  const [crf, setCrf] = useState('28')
  const [height, setHeight] = useState('720')
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [results, setResults] = useState([])
  const [error, setError] = useState('')
  const engine = useRef(null)
  const cancelled = useRef(false)

  const pick = ([next]) => {
    if (status) return
    if (kindOf(next) !== 'video') return setError('Please choose a video file.')
    if (next.size > MAX_BYTES) return setError('Videos up to 500 MB are supported in the browser.')
    setFile(next)
    setResults([])
    setError('')
  }

  useEffect(() => {
    if (inbox) pick(inbox.files)
  }, [inbox])

  const stop = () => {
    engine.current?.terminate()
    engine.current = null
  }

  const run = async () => {
    cancelled.current = false
    setError('')
    setResults([])
    setProgress(0)
    const input = `input${file.name.match(/\.[a-z0-9]+$/i)?.[0] ?? '.mp4'}`
    try {
      if (!engine.current) {
        setStatus('Loading video engine (about 32 MB, first time only)…')
        const ffmpeg = new FFmpeg()
        ffmpeg.on('progress', ({ progress: p }) => setProgress(Math.min(100, Math.max(0, Math.round(p * 100)))))
        engine.current = ffmpeg
        await ffmpeg.load({ coreURL: new URL(coreURL, location.href).href, wasmURL: new URL(wasmURL, location.href).href })
      }
      const ffmpeg = engine.current
      setStatus('Compressing… keep this tab open')
      await ffmpeg.writeFile(input, await fetchFile(file))
      // H.264 needs even width and height.
      const scale = height === '0' ? 'scale=trunc(iw/2)*2:trunc(ih/2)*2' : `scale=-2:'trunc(min(${height},ih)/2)*2'`
      const code = await ffmpeg.exec(['-i', input, '-vf', scale, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', crf, '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', 'output.mp4'])
      if (code !== 0) throw new Error('This video could not be processed. Try another file or a lower resolution.')
      const data = await ffmpeg.readFile('output.mp4')
      setResults([{ file: new File([data], `${baseName(file.name)}-compressed.mp4`, { type: 'video/mp4' }), before: file.size }])
      await ffmpeg.deleteFile(input)
      await ffmpeg.deleteFile('output.mp4')
      track('video')
    } catch (err) {
      // Start with a fresh engine next time.
      stop()
      if (!cancelled.current) setError(err?.message || String(err))
    }
    setStatus('')
  }

  const cancel = () => {
    cancelled.current = true
    stop()
    setStatus('')
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 space-y-4">
        <DropZone accept="video/*,.mkv" multiple={false} onFiles={pick} title="Drop a video here" hint="Up to 500 MB. Short clips are fastest." />
        {file && <FileList files={[file]} onRemove={() => { if (!status) { setFile(null); setResults([]) } }} />}
        {status && (
          <div className="card" aria-live="polite">
            <p className="text-sm font-bold">{status} {progress > 0 && `${progress}%`}</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-line"><div className="h-full bg-brand dark:bg-accent transition-all" style={{ width: `${progress}%` }} /></div>
            <button type="button" className="btn-ghost mt-4" onClick={cancel}>Cancel</button>
          </div>
        )}
        <ErrorNote>{error}</ErrorNote>
        <Results results={results} />
      </div>
      <aside className="card space-y-5">
        <div><span className="label">Quality</span><Chips label="Quality" options={LEVELS} value={crf} onChange={setCrf} /></div>
        <div><span className="label">Maximum resolution</span><Chips label="Resolution" options={HEIGHTS} value={height} onChange={setHeight} /></div>
        <button type="button" className="btn-primary w-full" disabled={!file || !!status} onClick={run}>{status ? 'Working…' : 'Compress video'}</button>
        <p className="text-xs text-mute">Video work happens on your device, so speed depends on your computer.</p>
      </aside>
    </div>
  )
}
