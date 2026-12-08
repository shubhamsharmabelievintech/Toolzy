import { test } from 'node:test'
import assert from 'node:assert/strict'
import { age, convert, discount, emi, gst, percentChange, percentOf, sip, whatPercent } from './calc.js'

const near = (actual, expected, gap = 0.01) => assert.ok(Math.abs(actual - expected) <= gap, `${actual} is not close to ${expected}`)

test('adds and removes GST', () => {
  assert.equal(gst(1000, 18, 'add').total, 1180)
  near(gst(1180, 18, 'remove').base, 1000)
  near(gst(1180, 18, 'remove').half, 90)
})

test('calculates EMI and a yearly breakup', () => {
  const loan = emi(1_000_000, 10, 120)
  near(loan.monthly, 13215.07)
  assert.equal(loan.years.length, 10)
  near(loan.years.reduce((sum, y) => sum + y.principal, 0), 1_000_000, 1)
  near(loan.years.at(-1).balance, 0, 1)
  assert.equal(emi(1200, 0, 12).monthly, 100)
})

test('calculates SIP returns', () => {
  near(sip(5000, 12, 10).value, 1161695.38, 1)
  assert.equal(sip(5000, 12, 10).invested, 600000)
  assert.equal(sip(100, 0, 1).value, 1200)
})

test('calculates age across month ends and leap years', () => {
  assert.deepEqual(age('2000-01-15', '2026-12-07'), { years: 26, months: 10, days: 22, totalDays: 9823, totalMonths: 322, daysToBirthday: 39 })
  const end = age('2001-01-31', '2001-03-01')
  assert.deepEqual([end.months, end.days], [1, 1])
  assert.equal(age('2000-02-29', '2001-02-28').years, 1)
  assert.equal(age('2000-12-07', '2026-12-07').daysToBirthday, 0)
  assert.equal(age('2027-01-01', '2026-01-01'), null)
})

test('handles percentage and discount', () => {
  assert.equal(percentOf(15, 200), 30)
  assert.equal(whatPercent(30, 200), 15)
  assert.equal(percentChange(80, 100), 25)
  assert.equal(whatPercent(1, 0), null)
  const d = discount(1000, 20, 10, 5)
  near(d.reduced, 720)
  near(d.effective, 28)
  near(d.final, 756)
})

test('converts units', () => {
  near(convert(1, 'Length', 'Inch', 'Centimetre'), 2.54)
  near(convert(100, 'Temperature', 'Celsius', 'Fahrenheit'), 212)
  near(convert(32, 'Temperature', 'Fahrenheit', 'Kelvin'), 273.15)
  near(convert(1, 'Area', 'Square yard (Gaj)', 'Square foot'), 9)
})
