import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { FiDownload } from 'react-icons/fi'
import { Chips, ErrorNote } from '../components/ui.jsx'
import { QR_PAYLOADS, readableColors } from '../lib/qr.js'
import { download, track } from '../lib/files.js'

const TYPES = [['link', 'Link / Text'], ['whatsapp', 'WhatsApp'], ['upi', 'UPI payment'], ['wifi', 'Wi-Fi']]
const FIELDS = {
  link: [['text', 'Link or text', 'https://example.com']],
  whatsapp: [['phone', 'WhatsApp number', '98765 43210'], ['message', 'Message (optional)', 'Hello!']],
  upi: [['upiId', 'UPI ID', 'name@bank'], ['payee', 'Payee name', 'Shop name'], ['amount', 'Amount in ₹ (optional)', '100']],
  wifi: [['ssid', 'Wi-Fi name', 'Office Wi-Fi'], ['password', 'Password', '']],
}

export default function QrGenerator() {
  const [type, setType] = useState('link')
  const [values, setValues] = useState({ security: 'WPA' })
  const [dark, setDark] = useState('#00428a')
  const [light, setLight] = useState('#ffffff')
  const [payload, setPayload] = useState('')
  const [error, setError] = useState('')
  const canvas = useRef(null)

  const options = { errorCorrectionLevel: 'M', margin: 4, color: { dark, light } }
  const touched = FIELDS[type].some(([key]) => values[key])

  useEffect(() => {
    setPayload('')
    setError('')
    if (!touched) return
    try {
      const next = QR_PAYLOADS[type](values)
      QRCode.toCanvas(canvas.current, next, { ...options, width: 288 }, (err) => {
        if (err) setError('That is too much text for one QR code.')
        else setPayload(next)
      })
    } catch (err) {
      setError(err.message)
    }
  }, [type, values, dark, light])

  const savePng = async () => {
    const url = await QRCode.toDataURL(payload, { ...options, width: 1024 })
    download(await (await fetch(url)).blob(), `qr-${type}.png`)
    track('qr')
  }
  const saveSvg = async () => {
    const svg = await QRCode.toString(payload, { ...options, type: 'svg' })
    download(new Blob([svg], { type: 'image/svg+xml' }), `qr-${type}.svg`)
    track('qr')
  }

  return (
    <div className="space-y-5">
      <Chips label="QR type" options={TYPES} value={type} onChange={setType} />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <div className="card space-y-4">
          {FIELDS[type].map(([key, label, placeholder]) => (
            <div key={`${type}-${key}`}>
              <label className="label" htmlFor={`qr-${key}`}>{label}</label>
              <input id={`qr-${key}`} className="input" autoComplete="off" placeholder={placeholder} disabled={key === 'password' && values.security === 'nopass'} value={values[key] ?? ''} onChange={(e) => setValues({ ...values, [key]: e.target.value })} />
            </div>
          ))}
          {type === 'wifi' && <Chips label="Wi-Fi security" options={[['WPA', 'WPA / WPA2'], ['WEP', 'WEP'], ['nopass', 'No password']]} value={values.security} onChange={(security) => setValues({ ...values, security })} />}
          {type === 'upi' && <p className="text-xs text-mute">Check the UPI ID carefully and test the code with your own payment app before printing it.</p>}
          <div className="flex flex-wrap gap-6 border-t border-line pt-4 text-sm font-bold">
            <label className="flex items-center gap-2">Code colour <input type="color" value={dark} onChange={(e) => setDark(e.target.value)} /></label>
            <label className="flex items-center gap-2">Background <input type="color" value={light} onChange={(e) => setLight(e.target.value)} /></label>
          </div>
          {!readableColors(dark, light) && <p className="text-sm font-semibold text-amber-700">These colours may not scan. Use a dark code on a light background.</p>}
        </div>

        <div className="card flex flex-col items-center gap-4">
          <canvas ref={canvas} hidden={!payload} aria-label="QR code preview" className="max-w-full rounded-xl border border-line" />
          {!payload && <p className="grid aspect-square w-full max-w-72 place-items-center rounded-xl border-2 border-dashed border-line p-6 text-center text-sm text-mute">Fill the form to see your QR code</p>}
          <ErrorNote>{error}</ErrorNote>
          <div className="flex gap-2">
            <button type="button" className="btn-primary" disabled={!payload} onClick={savePng}><FiDownload aria-hidden /> PNG</button>
            <button type="button" className="btn-ghost" disabled={!payload} onClick={saveSvg}><FiDownload aria-hidden /> SVG</button>
          </div>
        </div>
      </div>
    </div>
  )
}
