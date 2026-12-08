import { useState } from 'react'
import ShareResult from '../components/ShareResult.jsx'
import { Chips } from '../components/ui.jsx'
import { ACTIVITIES, ACTIVITY, DIETS, bmi, bmr, bodyFat, caloriesBurned, clock, dailyCalories, heartZones, idealWeight, macros, oneRepMax, pace, waistToHeight, water } from '../lib/fitness.js'
import { Answer, AnswerExtra, Input, Layout, filled, num } from './calcUi.jsx'
import { TOOLS } from './registry.js'

const one = (v) => v.toLocaleString('en-IN', { maximumFractionDigits: 1 })
const whole = (v) => Math.round(v).toLocaleString('en-IN')
const kg = (v) => `${one(v)} kg`
const kcal = (v) => `${whole(v)} kcal`

const SEXES = [['male', 'Male'], ['female', 'Female']]
const readWeight = (text) => num(text, { min: 20, max: 400 })
const readAge = (text) => num(text, { min: 18, max: 80 })

function Sex({ value, onChange }) {
  return <Chips label="Sex" options={SEXES} value={value} onChange={onChange} />
}

function Weight({ value, onChange }) {
  return <Input label="Weight (kg)" min="20" max="400" value={value} onChange={onChange} />
}

function AgeBox({ value, onChange }) {
  return <Input label="Age (18 to 80)" min="18" max="80" value={value} onChange={onChange} />
}

function Select({ label, value, onChange, options }) {
  return (
    <label className="block text-sm font-bold">
      {label}
      <select className="input mt-1.5 font-medium" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
      </select>
    </label>
  )
}

// Height can be typed in centimetres or in feet and inches.
function useHeight() {
  const [unit, setUnit] = useState('ft')
  const [cm, setCm] = useState('')
  const [feet, setFeet] = useState('')
  const [inches, setInches] = useState('')

  const f = num(feet, { min: 3, max: 8 })
  const i = inches === '' ? 0 : num(inches, { max: 11.99 })
  const value = unit === 'cm' ? num(cm, { min: 100, max: 250 }) : filled(f, i) ? (f * 12 + i) * 2.54 : null

  const field = (
    <div className="space-y-3">
      <Chips label="Height unit" options={[['ft', 'Feet + inches'], ['cm', 'Centimetres']]} value={unit} onChange={setUnit} />
      {unit === 'cm' ? (
        <Input label="Height (cm)" min="100" max="250" value={cm} onChange={setCm} />
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <Input label="Height (feet)" min="3" max="8" value={feet} onChange={setFeet} />
          <Input label="Inches" min="0" max="11" value={inches} onChange={setInches} />
        </div>
      )}
    </div>
  )
  return [value, field]
}

function Bmi() {
  const [height, heightField] = useHeight()
  const [weight, setWeight] = useState('')
  const [scale, setScale] = useState('asian')
  const w = readWeight(weight)
  const out = filled(height, w) && bmi(w, height, scale)

  return (
    <Layout
      result={out && (
        <Answer label="Your BMI" value={one(out.value)} rows={[['Category', out.band], ['Healthy weight for your height', `${one(out.low)} – ${kg(out.high)}`]]} />
      )}
    >
      {heightField}
      <Weight value={weight} onChange={setWeight} />
      <Chips label="BMI scale" options={[['asian', 'Indian / Asian'], ['world', 'International']]} value={scale} onChange={setScale} />
      <p className="text-xs text-mute">For adults. BMI cannot tell muscle from fat.</p>
    </Layout>
  )
}

function IdealWeight() {
  const [height, heightField] = useHeight()
  const [sex, setSex] = useState('male')
  const range = height && bmi(70, height)
  const formulas = height ? idealWeight(height, sex) : null

  return (
    <Layout
      result={range && (
        <Answer
          label="Healthy weight range"
          value={`${one(range.low)} – ${kg(range.high)}`}
          rows={formulas ? formulas.map(([name, value]) => [`${name} formula`, kg(value)]) : [['Formulas', 'Only for 5 feet and taller']]}
        />
      )}
      empty="Enter your height."
    >
      <Sex value={sex} onChange={setSex} />
      {heightField}
      <p className="text-xs text-mute">The range uses Indian / Asian BMI limits. Build and muscle can change what suits you.</p>
    </Layout>
  )
}

function BodyFat() {
  const [height, heightField] = useHeight()
  const [sex, setSex] = useState('male')
  const [unit, setUnit] = useState('in')
  const [neck, setNeck] = useState('')
  const [waist, setWaist] = useState('')
  const [hip, setHip] = useState('')
  const tape = (text) => {
    const v = num(text, { min: 1, max: 300 })
    return v === null ? null : unit === 'in' ? v * 2.54 : v
  }
  const n = tape(neck)
  const w = tape(waist)
  const h = sex === 'female' ? tape(hip) : 0
  const ready = filled(height, n, w, h)
  const out = ready ? bodyFat({ sex, height, neck: n, waist: w, hip: h }) : null

  return (
    <Layout
      result={out && <Answer label="Estimated body fat" value={`${one(out.percent)}%`} rows={[['Category', out.band]]} />}
      empty={ready ? 'Please check the measurements.' : 'Fill in your height and tape measurements.'}
    >
      <Sex value={sex} onChange={setSex} />
      {heightField}
      <Chips label="Tape unit" options={[['in', 'Inches'], ['cm', 'Centimetres']]} value={unit} onChange={setUnit} />
      <Input label={`Neck (${unit})`} min="1" value={neck} onChange={setNeck} />
      <Input label={`Waist at the navel (${unit})`} min="1" value={waist} onChange={setWaist} />
      {sex === 'female' && <Input label={`Hip at the widest (${unit})`} min="1" value={hip} onChange={setHip} />}
      <p className="text-xs text-mute">US Navy tape method. It can be off by a few percent.</p>
    </Layout>
  )
}

function Waist() {
  const [height, heightField] = useHeight()
  const [unit, setUnit] = useState('in')
  const [waist, setWaist] = useState('')
  const v = num(waist, { min: unit === 'in' ? 15 : 38, max: unit === 'in' ? 100 : 254 })
  const out = filled(height, v) && waistToHeight(unit === 'in' ? v * 2.54 : v, height)

  return (
    <Layout
      result={out && (
        <Answer label="Waist to height ratio" value={out.ratio.toFixed(2)} rows={[['Category', out.band], ['Keep your waist under', unit === 'in' ? `${one(out.limit / 2.54)} inches` : `${one(out.limit)} cm`]]} />
      )}
    >
      {heightField}
      <Chips label="Waist unit" options={[['in', 'Inches'], ['cm', 'Centimetres']]} value={unit} onChange={setUnit} />
      <Input label={`Waist (${unit})`} min="1" value={waist} onChange={setWaist} />
      <p className="text-xs text-mute">A simple rule: keep your waist under half of your height.</p>
    </Layout>
  )
}

// The inputs that BMR and daily calories share.
function useBody() {
  const [height, heightField] = useHeight()
  const [sex, setSex] = useState('male')
  const [weight, setWeight] = useState('')
  const [age, setAge] = useState('')
  const w = readWeight(weight)
  const a = readAge(age)
  const base = filled(height, w, a) ? bmr({ sex, weight: w, height, age: a }) : null
  const fields = (
    <>
      <Sex value={sex} onChange={setSex} />
      <AgeBox value={age} onChange={setAge} />
      {heightField}
      <Weight value={weight} onChange={setWeight} />
    </>
  )
  return { base, sex, fields }
}

function Bmr() {
  const { base, fields } = useBody()
  return (
    <Layout result={base && <Answer label="Calories burned at rest, per day" value={kcal(base)} rows={[['Per hour', kcal(base / 24)], ['Per week', kcal(base * 7)]]} />}>
      {fields}
      <p className="text-xs text-mute">Mifflin-St Jeor equation, for adults.</p>
    </Layout>
  )
}

function Calories() {
  const { base, sex, fields } = useBody()
  const [activity, setActivity] = useState('1.375')
  const out = base && dailyCalories(base, Number(activity), sex)

  return (
    <Layout
      result={out && (
        <Answer
          label="To keep your weight, per day"
          value={kcal(out.keep)}
          rows={[['Slow weight loss', kcal(out.mildLoss)], ['Weight loss', kcal(out.loss)], ['Slow weight gain', kcal(out.gain)], ['At rest (BMR)', kcal(base)]]}
        />
      )}
    >
      {fields}
      <Select label="Activity" value={activity} onChange={setActivity} options={ACTIVITY.map(([id, text]) => [id, text])} />
      <p className="text-xs text-mute">Eating very little is not safe. Talk to a doctor or dietitian before a strict diet.</p>
    </Layout>
  )
}

const DIET_NAMES = { balanced: 'Balanced', protein: 'High protein', lowcarb: 'Low carb' }

function Macros() {
  const [calories, setCalories] = useState('2000')
  const [diet, setDiet] = useState('balanced')
  const c = num(calories, { min: 1000, max: 6000 })
  const out = c !== null && macros(c, diet)
  const [protein, carbs, fat] = DIETS[diet]

  return (
    <Layout
      result={out && (
        <Answer label="Protein per day" value={`${whole(out.protein)} g`} rows={[[`Protein (${protein}%)`, `${whole(out.protein)} g`], [`Carbs (${carbs}%)`, `${whole(out.carbs)} g`], [`Fat (${fat}%)`, `${whole(out.fat)} g`]]} />
      )}
      empty="Enter daily calories from 1000 to 6000."
    >
      <Input label="Calories per day" min="1000" max="6000" value={calories} onChange={setCalories} />
      <Chips label="Diet type" options={Object.entries(DIET_NAMES)} value={diet} onChange={setDiet} />
      <p className="text-xs text-mute">Not sure of your calories? Use the <a className="font-bold underline" href="#/tools/calories">Daily Calorie Calculator</a> first.</p>
    </Layout>
  )
}

function Water() {
  const [weight, setWeight] = useState('')
  const [minutes, setMinutes] = useState('30')
  const [weather, setWeather] = useState('normal')
  const w = readWeight(weight)
  const m = minutes === '' ? 0 : num(minutes, { max: 480 })
  const litres = filled(w, m) && water(w, m, weather === 'hot')

  return (
    <Layout result={litres && <Answer label="Water per day, about" value={`${one(litres)} litres`} rows={[['Glasses of 250 ml', whole(litres * 4)]]} />} empty="Enter your weight.">
      <Weight value={weight} onChange={setWeight} />
      <Input label="Exercise per day (minutes)" min="0" max="480" value={minutes} onChange={setMinutes} />
      <Chips label="Weather" options={[['normal', 'Normal'], ['hot', 'Hot or humid']]} value={weather} onChange={setWeather} />
      <p className="text-xs text-mute">A general guide. If you have a kidney or heart condition, follow your doctor's limit.</p>
    </Layout>
  )
}

function Burned() {
  const [activity, setActivity] = useState('Walking (brisk)')
  const [weight, setWeight] = useState('')
  const [minutes, setMinutes] = useState('30')
  const w = readWeight(weight)
  const m = num(minutes, { min: 1, max: 1440 })
  const burnt = filled(w, m) && caloriesBurned(activity, w, m)

  return (
    <Layout result={burnt && <Answer label="Calories burned, about" value={kcal(burnt)} rows={[['Per hour', kcal((burnt / m) * 60)], ['Same, 5 days a week', kcal(burnt * 5)]]} />} empty="Enter your weight and time.">
      <Select label="Activity" value={activity} onChange={setActivity} options={Object.keys(ACTIVITIES).map((name) => [name, name])} />
      <Weight value={weight} onChange={setWeight} />
      <Input label="Time (minutes)" min="1" value={minutes} onChange={setMinutes} />
      <p className="text-xs text-mute">Real numbers change with effort, fitness and terrain.</p>
    </Layout>
  )
}

function HeartRate() {
  const [age, setAge] = useState('')
  const [resting, setResting] = useState('')
  const a = readAge(age)
  const r = resting === '' ? 0 : num(resting, { min: 30, max: 120 })
  const out = filled(a, r) && heartZones(a, r)

  return (
    <Layout
      result={out && (
        <Answer
          label="Estimated maximum heart rate"
          value={`${out.max} bpm`}
          rows={out.zones.map((z) => [`${z.name} · ${z.from}–${z.to}%`, `${z.low} – ${z.high} bpm`])}
        />
      )}
      empty="Enter your age. Resting heart rate is optional, from 30 to 120."
    >
      <AgeBox value={age} onChange={setAge} />
      <Input label="Resting heart rate (optional)" min="30" max="120" value={resting} onChange={setResting} />
      <p className="text-xs text-mute">If you have a heart condition or take heart medicine, ask your doctor for your limit. Stop if you feel pain or dizziness.</p>
    </Layout>
  )
}

function OneRepMax() {
  const [weight, setWeight] = useState('')
  const [reps, setReps] = useState('5')
  const w = num(weight, { min: 1, max: 600 })
  const r = num(reps, { min: 1, max: 12 })
  const max = filled(w, r) && Number.isInteger(r) && oneRepMax(w, r)

  return (
    <Layout
      result={max && <Answer label="Estimated one rep max" value={kg(max)} rows={[95, 90, 85, 80, 70, 60].map((p) => [`${p}% of max`, kg((max * p) / 100)])} />}
      empty="Enter a weight and 1 to 12 reps."
    >
      <Input label="Weight lifted (kg)" min="1" value={weight} onChange={setWeight} />
      <Input label="Reps done (1 to 12)" min="1" max="12" step="1" value={reps} onChange={setReps} />
      <p className="text-xs text-mute">Do not try a true maximum lift alone. Use a spotter.</p>
    </Layout>
  )
}

function Pace() {
  const [distance, setDistance] = useState('5')
  const [hours, setHours] = useState('')
  const [minutes, setMinutes] = useState('30')
  const [seconds, setSeconds] = useState('')
  const d = num(distance, { min: 0.1, max: 500 })
  const optional = (text, max) => (text === '' ? 0 : num(text, { max }))
  const h = optional(hours, 200)
  const m = optional(minutes, 59)
  const s = optional(seconds, 59)
  const total = filled(h, m, s) ? h * 3600 + m * 60 + s : 0
  const out = d !== null && total > 0 && pace(d, total)

  return (
    <Layout
      result={out && (
        <Answer
          label="Pace per kilometre"
          value={`${clock(out.perKm)} min`}
          rows={[['Speed', `${one(out.speed)} km/h`], ...out.races.map(([name, time]) => [`Likely ${name} time`, clock(time)])]}
        />
      )}
      empty="Enter a distance and your time."
    >
      <Input label="Distance (km)" min="0.1" value={distance} onChange={setDistance} />
      <div className="grid grid-cols-3 gap-3">
        <Input label="Hours" min="0" value={hours} onChange={setHours} />
        <Input label="Minutes" min="0" max="59" value={minutes} onChange={setMinutes} />
        <Input label="Seconds" min="0" max="59" value={seconds} onChange={setSeconds} />
      </div>
      <p className="text-xs text-mute">Race times are predictions that assume you have trained for the distance.</p>
    </Layout>
  )
}

const VIEWS = { bmi: Bmi, idealweight: IdealWeight, bodyfat: BodyFat, waist: Waist, bmr: Bmr, calories: Calories, macros: Macros, water: Water, burned: Burned, heartrate: HeartRate, onerm: OneRepMax, pace: Pace }

export default function FitnessCalculator({ kind }) {
  const View = VIEWS[kind]
  const title = TOOLS.find((t) => t.id === kind).name
  return (
    <>
      <AnswerExtra.Provider value={(result) => <ShareResult title={title} {...result} />}>
        <View />
      </AnswerExtra.Provider>
      <p className="mt-6 rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-mute">
        <strong className="text-ink">Only an estimate.</strong> This is general information, not medical advice. It may not suit children, pregnancy, athletes or people with a health condition.
      </p>
    </>
  )
}
