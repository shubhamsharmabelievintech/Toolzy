import { test } from 'node:test'
import assert from 'node:assert/strict'
import QRCode from 'qrcode'
import jsQR from 'jsqr'
import { encodeWithin, padJpeg } from './jpeg.js'
import { QR_PAYLOADS, readableColors } from './qr.js'

test('pads a JPEG up to the minimum size', () => {
  const jpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 1, 2, 0xff, 0xd9])
  for (const min of [11, 5000, 200_000]) {
    const out = padJpeg(jpeg, min)
    assert.ok(out.length >= min && out.length < min + 8)
    assert.deepEqual([...out.slice(0, 10)], [0xff, 0xd8, 0xff, 0xe0, 0, 4, 1, 2, 0xff, 0xfe])
    assert.deepEqual([...out.slice(-2)], [0xff, 0xd9])
  }
  assert.equal(padJpeg(jpeg, 5), jpeg)
})

test('picks a quality that fits', async () => {
  const encode = async (q) => ({ size: Math.round(q * 100_000) })
  assert.ok((await encodeWithin(encode, 40_000)).size <= 40_000)
  await assert.rejects(encodeWithin(encode, 1000))
})

test('builds QR payloads', () => {
  assert.equal(QR_PAYLOADS.whatsapp({ phone: '98765 43210', message: 'Hi there' }), 'https://wa.me/919876543210?text=Hi%20there')
  assert.equal(QR_PAYLOADS.upi({ upiId: 'shop@okbank', payee: 'My Shop', amount: '50' }), 'upi://pay?pa=shop@okbank&pn=My%20Shop&cu=INR&am=50.00')
  assert.equal(QR_PAYLOADS.wifi({ ssid: 'Office;1', password: 'a:b\\c' }), 'WIFI:T:WPA;S:Office\\;1;P:a\\:b\\\\c;;')
  assert.throws(() => QR_PAYLOADS.upi({ upiId: 'wrong', payee: 'x' }))
  assert.throws(() => QR_PAYLOADS.whatsapp({ phone: '123' }))
  assert.ok(readableColors('#00428a', '#ffffff'))
  assert.ok(!readableColors('#90caf9', '#ffffff'))
  assert.ok(!readableColors('#ffffff', '#000000'))
})

test('generated QR code scans back to the same text', () => {
  const text = QR_PAYLOADS.upi({ upiId: 'shop@okbank', payee: 'My Shop' })
  const { modules } = QRCode.create(text, { errorCorrectionLevel: 'M' })
  const scale = 4
  const size = (modules.size + 8) * scale
  const pixels = new Uint8ClampedArray(size * size * 4).fill(255)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const row = Math.floor(y / scale) - 4
      const col = Math.floor(x / scale) - 4
      if (row >= 0 && col >= 0 && row < modules.size && col < modules.size && modules.get(row, col)) pixels.fill(0, (y * size + x) * 4, (y * size + x) * 4 + 3)
    }
  }
  assert.equal(jsQR(pixels, size, size)?.data, text)
})
