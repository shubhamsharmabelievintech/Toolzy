// GST state codes (the first two digits of a GSTIN).
export const STATES = [
  ['01', 'Jammu and Kashmir'], ['02', 'Himachal Pradesh'], ['03', 'Punjab'], ['04', 'Chandigarh'], ['05', 'Uttarakhand'],
  ['06', 'Haryana'], ['07', 'Delhi'], ['08', 'Rajasthan'], ['09', 'Uttar Pradesh'], ['10', 'Bihar'], ['11', 'Sikkim'],
  ['12', 'Arunachal Pradesh'], ['13', 'Nagaland'], ['14', 'Manipur'], ['15', 'Mizoram'], ['16', 'Tripura'], ['17', 'Meghalaya'],
  ['18', 'Assam'], ['19', 'West Bengal'], ['20', 'Jharkhand'], ['21', 'Odisha'], ['22', 'Chhattisgarh'], ['23', 'Madhya Pradesh'],
  ['24', 'Gujarat'], ['26', 'Dadra and Nagar Haveli and Daman and Diu'], ['27', 'Maharashtra'], ['29', 'Karnataka'], ['30', 'Goa'],
  ['31', 'Lakshadweep'], ['32', 'Kerala'], ['33', 'Tamil Nadu'], ['34', 'Puducherry'], ['35', 'Andaman and Nicobar Islands'],
  ['36', 'Telangana'], ['37', 'Andhra Pradesh'], ['38', 'Ladakh'],
]

export const stateName = (code) => STATES.find(([c]) => c === code)?.[1] ?? ''

export const isGstin = (text) => /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(text)

const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100
const positive = (value) => Math.max(0, Number(value) || 0)

// Same state: tax is split into CGST + SGST. Different state: IGST.
export function totals(items, { interState, roundOff }) {
  const lines = items.map((item) => {
    const gross = positive(item.qty) * positive(item.rate)
    const taxable = round2(gross * (1 - Math.min(100, positive(item.discount)) / 100))
    const gst = positive(item.gst)
    const half = round2((taxable * gst) / 200)
    const igst = interState ? round2((taxable * gst) / 100) : 0
    const cgst = interState ? 0 : half
    const sgst = interState ? 0 : half
    return { ...item, taxable, gst, igst, cgst, sgst, total: round2(taxable + igst + cgst + sgst) }
  })
  const sum = (key) => round2(lines.reduce((total, line) => total + line[key], 0))
  const exact = sum('total')
  const total = roundOff ? Math.round(exact) : exact
  return { lines, taxable: sum('taxable'), igst: sum('igst'), cgst: sum('cgst'), sgst: sum('sgst'), roundOff: round2(total - exact), total }
}

export const money = (value) => value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen']
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']

function words(n) {
  if (n < 20) return ONES[n]
  if (n < 100) return `${TENS[Math.floor(n / 10)]} ${ONES[n % 10]}`.trim()
  for (const [size, name] of [[10000000, 'Crore'], [100000, 'Lakh'], [1000, 'Thousand'], [100, 'Hundred']]) {
    if (n >= size) return `${words(Math.floor(n / size))} ${name} ${words(n % size)}`.trim()
  }
  return ''
}

// Indian numbering: thousand, lakh, crore.
export function amountInWords(value) {
  const paise = Math.round(value * 100)
  const rupees = Math.floor(paise / 100)
  const rest = paise % 100
  return `Rupees ${rupees ? words(rupees) : 'Zero'}${rest ? ` and ${words(rest)} Paise` : ''} Only`
}

// "INV-009" -> "INV-010"
export function nextNumber(number) {
  const match = number.match(/^(.*?)(\d+)(\D*)$/)
  if (!match) return `${number}-2`
  const [, head, digits, tail] = match
  return `${head}${String(Number(digits) + 1).padStart(digits.length, '0')}${tail}`
}
