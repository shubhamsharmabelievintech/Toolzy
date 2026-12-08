import { useState } from 'react'
import { Chips } from '../components/ui.jsx'
import { Answer, Input, Layout, Split, filled, num } from './calcUi.jsx'
import { UNITS, age, convert, discount, emi, gst, percentChange, percentOf, sip, whatPercent } from '../lib/calc.js'

const rupees = (v) => `₹ ${v.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const plain = (v) => v.toLocaleString('en-IN', { maximumFractionDigits: 4 })

function Gst() {
  const [amount, setAmount] = useState('')
  const [rate, setRate] = useState('18')
  const [mode, setMode] = useState('add')
  const [state, setState] = useState('same')
  const a = num(amount)
  const r = num(rate, { max: 100 })
  const out = filled(a, r) && gst(a, r, mode)

  return (
    <Layout
      result={out && (
        <Answer
          label={mode === 'add' ? 'Price with GST' : 'Price without GST'}
          value={rupees(mode === 'add' ? out.total : out.base)}
          rows={[
            ['Amount before tax', rupees(out.base)],
            ...(state === 'same' ? [[`CGST (${r / 2}%)`, rupees(out.half)], [`SGST (${r / 2}%)`, rupees(out.half)]] : [[`IGST (${r}%)`, rupees(out.tax)]]),
            ['Total GST', rupees(out.tax)],
            ['Total with GST', rupees(out.total)],
          ]}
        />
      )}
    >
      <Chips label="GST mode" options={[['add', 'Add GST'], ['remove', 'Remove GST']]} value={mode} onChange={setMode} />
      <Input label={mode === 'add' ? 'Amount without GST (₹)' : 'Amount with GST (₹)'} min="0" value={amount} onChange={setAmount} />
      <Input label="GST rate (%)" min="0" max="100" value={rate} onChange={setRate} />
      <Chips label="Common rates" options={['0', '5', '12', '18', '28', '40'].map((v) => [v, `${v}%`])} value={rate} onChange={setRate} />
      <Chips label="Supply type" options={[['same', 'Same state'], ['other', 'Other state']]} value={state} onChange={setState} />
    </Layout>
  )
}

function Emi() {
  const [amount, setAmount] = useState('500000')
  const [rate, setRate] = useState('10')
  const [term, setTerm] = useState('5')
  const [unit, setUnit] = useState('years')
  const p = num(amount, { min: 1 })
  const r = num(rate, { max: 100 })
  const t = num(term, { min: 0.01, max: 600 })
  const months = t && Math.round(unit === 'years' ? t * 12 : t)
  const out = filled(p, r, t) && months >= 1 && months <= 600 && emi(p, r, months)

  return (
    <>
      <Layout
        result={out && (
          <>
            <Answer label="Monthly EMI" value={rupees(out.monthly)} rows={[['Loan amount', rupees(p)], ['Total interest', rupees(out.interest)], ['Total payment', rupees(out.total)], ['Number of EMIs', months]]} />
            <Split first={['Principal', p]} second={['Interest', out.interest]} />
          </>
        )}
        empty="Enter a loan amount, rate and period of up to 50 years."
      >
        <Input label="Loan amount (₹)" min="1" value={amount} onChange={setAmount} />
        <Input label="Interest rate (% per year)" min="0" value={rate} onChange={setRate} />
        <Input label={`Loan period (${unit})`} min="1" value={term} onChange={setTerm} />
        <Chips label="Period unit" options={[['years', 'Years'], ['months', 'Months']]} value={unit} onChange={setUnit} />
        <p className="text-xs text-mute">Reducing balance method. Bank charges and insurance are not included.</p>
      </Layout>
      {out && (
        <details className="card mt-6">
          <summary className="cursor-pointer font-extrabold">Year by year breakup</summary>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-105 text-right text-sm">
              <thead>
                <tr className="border-b border-line text-mute">
                  <th className="py-2 text-left">Year</th><th>Principal</th><th>Interest</th><th>Balance</th>
                </tr>
              </thead>
              <tbody>
                {out.years.map((y) => (
                  <tr key={y.year} className="border-b border-line">
                    <td className="py-2 text-left font-bold">{y.year}</td><td>{rupees(y.principal)}</td><td>{rupees(y.interest)}</td><td>{rupees(y.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </>
  )
}

function Sip() {
  const [monthly, setMonthly] = useState('5000')
  const [rate, setRate] = useState('12')
  const [years, setYears] = useState('10')
  const m = num(monthly, { min: 1 })
  const r = num(rate, { max: 50 })
  const y = num(years, { min: 0.1, max: 60 })
  const out = filled(m, r, y) && sip(m, r, y)

  return (
    <Layout
      result={out && (
        <>
          <Answer label="Estimated value" value={rupees(out.value)} rows={[['You invest', rupees(out.invested)], ['Estimated gain', rupees(out.gain)]]} />
          <Split first={['Invested', out.invested]} second={['Gain', out.gain]} />
        </>
      )}
      empty="Enter an amount, a return up to 50% and up to 60 years."
    >
      <Input label="Monthly investment (₹)" min="1" value={monthly} onChange={setMonthly} />
      <Input label="Expected return (% per year)" min="0" max="50" value={rate} onChange={setRate} />
      <Input label="Time (years)" min="1" max="60" value={years} onChange={setYears} />
      <p className="text-xs text-mute">This is only an estimate based on the return you type. Market returns are not guaranteed. It is not investment advice.</p>
    </Layout>
  )
}

function Age() {
  const today = new Date().toLocaleDateString('en-CA')
  const [birth, setBirth] = useState('')
  const [on, setOn] = useState(today)
  const out = birth && on ? age(birth, on) : null

  return (
    <Layout
      result={out && (
        <Answer
          label="Age"
          value={`${out.years} years`}
          rows={[
            ['Exact age', `${out.years} years, ${out.months} months, ${out.days} days`],
            ['Total months', plain(out.totalMonths)],
            ['Total weeks', plain(Math.floor(out.totalDays / 7))],
            ['Total days', plain(out.totalDays)],
            ['Next birthday', out.daysToBirthday ? `in ${out.daysToBirthday} days` : 'Today. Happy birthday!'],
          ]}
        />
      )}
      empty={birth && on ? 'The date of birth must be before the other date.' : 'Choose your date of birth.'}
    >
      <Input label="Date of birth" type="date" max={on} value={birth} onChange={setBirth} />
      <Input label="Age as on date" type="date" value={on} onChange={setOn} />
      <p className="text-xs text-mute">For exam forms, set "as on date" to the cut-off date in the notification.</p>
    </Layout>
  )
}

const PERCENT_MODES = {
  of: { name: 'X% of Y', a: 'Percentage (X)', b: 'Value (Y)', run: percentOf, show: plain },
  is: { name: 'X is what % of Y', a: 'Part (X)', b: 'Total (Y)', run: whatPercent, show: (v) => `${plain(v)}%` },
  change: { name: '% change', a: 'Old value', b: 'New value', run: percentChange, show: (v) => `${v > 0 ? '+' : ''}${plain(v)}%` },
}

function Percentage() {
  const [mode, setMode] = useState('of')
  const [x, setX] = useState('')
  const [y, setY] = useState('')
  const config = PERCENT_MODES[mode]
  const a = num(x, { min: -1e12 })
  const b = num(y, { min: -1e12 })
  const out = filled(a, b) ? config.run(a, b) : null

  return (
    <Layout
      result={out !== null && <Answer label={mode === 'change' ? (out >= 0 ? 'Increase' : 'Decrease') : 'Result'} value={config.show(out)} />}
      empty={filled(a, b) ? 'Cannot divide by zero.' : 'Fill in both values.'}
    >
      <Chips label="Percentage type" options={Object.entries(PERCENT_MODES).map(([id, m]) => [id, m.name])} value={mode} onChange={setMode} />
      <Input label={config.a} value={x} onChange={setX} />
      <Input label={config.b} value={y} onChange={setY} />
    </Layout>
  )
}

function Discount() {
  const [price, setPrice] = useState('')
  const [first, setFirst] = useState('')
  const [second, setSecond] = useState('')
  const [tax, setTax] = useState('')
  const p = num(price)
  const a = num(first, { max: 100 })
  const b = second === '' ? 0 : num(second, { max: 100 })
  const t = tax === '' ? 0 : num(tax, { max: 100 })
  const out = filled(p, a, b, t) && discount(p, a, b, t)

  return (
    <Layout
      result={out && (
        <Answer
          label="You pay"
          value={rupees(out.final)}
          rows={[['Original price', rupees(p)], ['You save', rupees(out.saved)], ['Total discount', `${plain(out.effective)}%`], ...(t ? [['Tax added', rupees(out.tax)]] : [])]}
        />
      )}
      empty="Enter a price and a discount from 0 to 100%."
    >
      <Input label="Original price (₹)" min="0" value={price} onChange={setPrice} />
      <Input label="Discount (%)" min="0" max="100" value={first} onChange={setFirst} />
      <Input label="Extra discount (%) (optional)" min="0" max="100" value={second} onChange={setSecond} />
      <Input label="Tax on top (%) (optional)" min="0" max="100" value={tax} onChange={setTax} />
    </Layout>
  )
}

function Units() {
  const [group, setGroup] = useState('Length')
  const [from, setFrom] = useState('Metre')
  const [to, setTo] = useState('Foot')
  const [value, setValue] = useState('1')
  const names = Object.keys(UNITS[group])
  const v = num(value, { min: -1e15, max: 1e15 })
  const out = v === null ? null : convert(v, group, from, to)

  const pickGroup = (next) => {
    const list = Object.keys(UNITS[next])
    setGroup(next)
    setFrom(list[0])
    setTo(list[1])
  }

  const select = (label, current, set) => (
    <label className="block text-sm font-bold">
      {label}
      <select className="input mt-1.5 font-medium" value={current} onChange={(e) => set(e.target.value)}>
        {names.map((name) => <option key={name}>{name}</option>)}
      </select>
    </label>
  )
  // Very large or tiny answers are clearer in scientific form.
  const show = (n) => (n !== 0 && (Math.abs(n) < 1e-6 || Math.abs(n) >= 1e15) ? n.toExponential(6) : n.toLocaleString('en-IN', { maximumFractionDigits: 8 }))

  return (
    <Layout result={out !== null && <Answer label={`${show(v)} ${from} =`} value={`${show(out)} ${to}`} />} empty="Enter a value to convert.">
      <Chips label="Unit type" options={Object.keys(UNITS).map((name) => [name, name])} value={group} onChange={pickGroup} />
      <Input label="Value" value={value} onChange={setValue} />
      <div className="grid gap-4 sm:grid-cols-2">
        {select('From', from, setFrom)}
        {select('To', to, setTo)}
      </div>
      <button type="button" className="btn-ghost" onClick={() => { setFrom(to); setTo(from) }}>⇄ Swap</button>
    </Layout>
  )
}

const CALCULATORS = { gst: Gst, emi: Emi, sip: Sip, age: Age, percentage: Percentage, discount: Discount, units: Units }

export default function Calculator({ kind }) {
  const View = CALCULATORS[kind]
  return <View />
}
