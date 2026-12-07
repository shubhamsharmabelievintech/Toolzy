const escapeWifi = (text) => text.replace(/[\\;,:"]/g, '\\$&')

// Builds the text stored in the QR code. Throws a readable message if input is missing.
export const QR_PAYLOADS = {
  link({ text }) {
    if (!text?.trim()) throw new Error('Enter a link or some text')
    return text.trim()
  },
  whatsapp({ phone, message }) {
    let digits = (phone ?? '').replace(/\D/g, '')
    if (digits.length === 10) digits = `91${digits}` // Indian number without country code
    if (digits.length < 11 || digits.length > 15) throw new Error('Enter a WhatsApp number with country code')
    return `https://wa.me/${digits}${message?.trim() ? `?text=${encodeURIComponent(message.trim())}` : ''}`
  },
  upi({ upiId, payee, amount }) {
    const id = (upiId ?? '').trim()
    if (!/^[\w.-]{2,}@[a-z][a-z0-9.-]+$/i.test(id)) throw new Error('Enter a valid UPI ID, like name@bank')
    if (!payee?.trim()) throw new Error('Enter the payee name')
    const parts = [`pa=${encodeURIComponent(id).replace('%40', '@')}`, `pn=${encodeURIComponent(payee.trim())}`, 'cu=INR']
    if (amount) {
      if (!(Number(amount) > 0)) throw new Error('Amount must be more than 0')
      parts.push(`am=${Number(amount).toFixed(2)}`)
    }
    return `upi://pay?${parts.join('&')}`
  },
  wifi({ ssid, password, security = 'WPA' }) {
    if (!ssid) throw new Error('Enter the Wi-Fi name')
    if (security !== 'nopass' && !password) throw new Error('Enter the Wi-Fi password')
    const pass = security === 'nopass' ? '' : `P:${escapeWifi(password)};`
    return `WIFI:T:${security};S:${escapeWifi(ssid)};${pass};`
  },
}

// Scanners need a dark code on a clearly lighter background.
export function readableColors(dark, light) {
  const luminance = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  return (luminance(light) + 0.05) / (luminance(dark) + 0.05) >= 4
}
