// Calculator maths. Plain functions so they can be tested.

export function gst(amount, rate, mode) {
  // "add": amount is without tax. "remove": amount already includes tax.
  const base = mode === 'remove' ? amount / (1 + rate / 100) : amount
  const tax = (base * rate) / 100
  return { base, tax, half: tax / 2, total: base + tax }
}

export function emi(principal, annualRate, months) {
  const r = annualRate / 1200
  const monthly = r === 0 ? principal / months : (principal * r * (1 + r) ** months) / ((1 + r) ** months - 1)
  const total = monthly * months
  // Year by year: how much of the loan and how much interest was paid.
  const years = []
  let balance = principal
  for (let m = 0; m < months; m++) {
    if (m % 12 === 0) years.push({ year: years.length + 1, principal: 0, interest: 0, balance: 0 })
    const interest = balance * r
    const paid = Math.min(balance, monthly - interest)
    balance -= paid
    const row = years.at(-1)
    row.principal += paid
    row.interest += interest
    row.balance = Math.max(0, balance)
  }
  return { monthly, total, interest: total - principal, years }
}

// Money is invested at the start of each month, compounded monthly.
export function sip(monthly, annualRate, years) {
  const months = Math.round(years * 12)
  const i = annualRate / 1200
  const value = i === 0 ? monthly * months : monthly * (((1 + i) ** months - 1) / i) * (1 + i)
  const invested = monthly * months
  return { invested, value, gain: value - invested }
}

const DAY = 86_400_000
const parseDate = (text) => {
  const [y, m, d] = text.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

// Adding months to 31 January gives the last day of February, not March.
function addMonths(time, months) {
  const date = new Date(time)
  const y = date.getUTCFullYear()
  const m = date.getUTCMonth() + months
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
  return Date.UTC(y, m, Math.min(date.getUTCDate(), lastDay))
}

export function age(birth, on) {
  const from = parseDate(birth)
  const to = parseDate(on)
  if (Number.isNaN(from) || Number.isNaN(to) || from > to) return null
  const a = new Date(from)
  const b = new Date(to)
  let months = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth())
  if (addMonths(from, months) > to) months--
  const years = Math.floor(months / 12)
  let next = addMonths(from, (years + 1) * 12)
  if (addMonths(from, years * 12) === to) next = to
  return {
    years,
    months: months % 12,
    days: Math.round((to - addMonths(from, months)) / DAY),
    totalDays: Math.round((to - from) / DAY),
    totalMonths: months,
    daysToBirthday: Math.round((next - to) / DAY),
  }
}

export const percentOf = (percent, value) => (value * percent) / 100
export const whatPercent = (part, whole) => (whole === 0 ? null : (part / whole) * 100)
export const percentChange = (from, to) => (from === 0 ? null : ((to - from) / Math.abs(from)) * 100)

// The second discount applies to the already reduced price.
export function discount(price, first, second = 0, tax = 0) {
  const reduced = price * (1 - first / 100) * (1 - second / 100)
  const final = reduced * (1 + tax / 100)
  return { reduced, saved: price - reduced, effective: price ? ((price - reduced) / price) * 100 : 0, tax: final - reduced, final }
}

// Each unit's size in the base unit of its group.
export const UNITS = {
  Length: { Millimetre: 0.001, Centimetre: 0.01, Metre: 1, Kilometre: 1000, Inch: 0.0254, Foot: 0.3048, Yard: 0.9144, Mile: 1609.344 },
  Weight: { Milligram: 0.000001, Gram: 0.001, Kilogram: 1, Quintal: 100, Tonne: 1000, Tola: 0.0116638, Ounce: 0.028349523125, Pound: 0.45359237 },
  Area: { 'Square metre': 1, 'Square foot': 0.09290304, 'Square yard (Gaj)': 0.83612736, 'Square kilometre': 1_000_000, Acre: 4046.8564224, Hectare: 10_000 },
  Volume: { Millilitre: 0.001, Litre: 1, 'Cubic metre': 1000, 'US gallon': 3.785411784, 'Cubic foot': 28.316846592 },
  Data: { Byte: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4 },
  Temperature: { Celsius: 1, Fahrenheit: 1, Kelvin: 1 },
}

export function convert(value, group, from, to) {
  if (group === 'Temperature') {
    const celsius = from === 'Fahrenheit' ? ((value - 32) * 5) / 9 : from === 'Kelvin' ? value - 273.15 : value
    return to === 'Fahrenheit' ? (celsius * 9) / 5 + 32 : to === 'Kelvin' ? celsius + 273.15 : celsius
  }
  return (value * UNITS[group][from]) / UNITS[group][to]
}
