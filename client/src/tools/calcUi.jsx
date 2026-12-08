// Pieces shared by all the calculators.
import { createContext, useContext } from 'react'

// A calculator group can add something under every answer, such as a share button.
export const AnswerExtra = createContext(null)

// A filled, non-negative number, or null while the box is empty or invalid.
export const num = (text, { min = 0, max = 1e12 } = {}) => {
  const value = Number(text)
  return text !== '' && Number.isFinite(value) && value >= min && value <= max ? value : null
}
export const filled = (...values) => values.every((v) => v !== null)

export function Input({ label, value, onChange, type = 'number', ...props }) {
  return (
    <label className="block text-sm font-bold">
      {label}
      <input className="input mt-1.5 font-medium" type={type} inputMode={type === 'number' ? 'decimal' : undefined} step="any" value={value} onChange={(e) => onChange(e.target.value)} {...props} />
    </label>
  )
}

// Inputs on the left, answer on the right.
export function Layout({ children, result, empty = 'Fill in the values to see the result.' }) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="card space-y-4">{children}</div>
      <div className="card" aria-live="polite">{result || <p className="py-8 text-center text-sm text-mute">{empty}</p>}</div>
    </div>
  )
}

export function Answer({ label, value, rows = [] }) {
  const extra = useContext(AnswerExtra)
  return (
    <>
      <p className="text-sm font-bold text-mute">{label}</p>
      <p className="mt-1 text-4xl font-extrabold break-words text-brand dark:text-accent">{value}</p>
      {rows.length > 0 && (
        <dl className="mt-5 divide-y divide-line border-t border-line">
          {rows.map(([name, text]) => (
            <div key={name} className="flex justify-between gap-4 py-2.5 text-sm">
              <dt className="text-mute">{name}</dt>
              <dd className="text-right font-bold">{text}</dd>
            </div>
          ))}
        </dl>
      )}
      {extra?.({ label, value, rows })}
    </>
  )
}

// Shows how a total splits into two parts.
export function Split({ first, second }) {
  const share = first[1] + second[1] > 0 ? (first[1] / (first[1] + second[1])) * 100 : 0
  return (
    <div className="mt-4">
      <div className="flex h-3 overflow-hidden rounded-full bg-accent"><div className="bg-brand" style={{ width: `${share}%` }} /></div>
      <div className="mt-2 flex justify-between gap-3 text-xs font-bold">
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-brand" />{first[0]} {Math.round(share)}%</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-accent" />{second[0]} {Math.round(100 - share)}%</span>
      </div>
    </div>
  )
}
