import { useEffect, useRef } from 'react'
import { TEMPLATES, drawCertificate } from '../lib/certificate.js'

const SAMPLE = {
  org: 'Your Company',
  title: 'Certificate',
  lead: 'presented to',
  name: 'Your Name',
  body: '',
  date: '',
  serial: '',
  logo: null,
  stamp: null,
  nameStyle: 'script',
  signers: [{ name: 'Signature' }, { name: 'Signature' }],
}

// A small picture of one design.
function Thumbnail({ id, orientation }) {
  const canvas = useRef(null)

  useEffect(() => {
    let stale = false
    document.fonts.load('800 40px "Plus Jakarta Sans Variable"').catch(() => {}).then(() => {
      if (stale) return
      const full = document.createElement('canvas')
      drawCertificate(full, { ...SAMPLE, template: id, orientation, accent: TEMPLATES[id].accent })
      const small = canvas.current
      small.width = 300
      small.height = Math.round((300 * full.height) / full.width)
      small.getContext('2d').drawImage(full, 0, 0, small.width, small.height)
    })
    return () => {
      stale = true
    }
  }, [id, orientation])

  return <canvas ref={canvas} aria-hidden className="mx-auto max-h-28 max-w-full rounded shadow-sm" />
}

export default function TemplatePicker({ value, orientation, onChange }) {
  return (
    <div role="group" aria-label="Design" className="grid max-h-80 grid-cols-2 gap-2 overflow-y-auto rounded-2xl border border-line p-2 sm:grid-cols-3">
      {Object.entries(TEMPLATES).map(([id, template]) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={`flex cursor-pointer flex-col justify-between gap-1.5 rounded-xl border-2 p-1.5 text-xs font-bold ${value === id ? 'border-brand bg-accent/20 dark:border-accent' : 'border-transparent hover:border-line'}`}
        >
          <Thumbnail id={id} orientation={orientation} />
          {template.name}
        </button>
      ))}
    </div>
  )
}
