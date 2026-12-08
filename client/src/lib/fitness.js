// Fitness formulas. All weights are in kilograms and lengths in centimetres.
// These are general estimates for adults, not medical advice.

// Asian cut-offs are lower and are the ones usually quoted for Indians.
export const BMI_SCALES = {
  asian: [[18.5, 'Underweight'], [23, 'Normal'], [25, 'Overweight'], [Infinity, 'Obese']],
  world: [[18.5, 'Underweight'], [25, 'Normal'], [30, 'Overweight'], [Infinity, 'Obese']],
}

const bandOf = (value, bands) => bands.find(([limit]) => value < limit)[1]

export function bmi(weight, height, scale = 'asian') {
  const square = (height / 100) ** 2
  const value = weight / square
  const normalTo = BMI_SCALES[scale][1][0]
  return {
    value,
    // Judge the number the visitor sees, which has one decimal.
    band: bandOf(Math.round(value * 10) / 10, BMI_SCALES[scale]),
    low: 18.5 * square,
    high: (normalTo - 0.1) * square,
  }
}

// [base kg for men, per inch over 5 ft, base kg for women, per inch]
const IDEAL = { Devine: [50, 2.3, 45.5, 2.3], Robinson: [52, 1.9, 49, 1.7], Miller: [56.2, 1.41, 53.1, 1.36] }

// These formulas start at 5 feet, so shorter heights get no answer.
export function idealWeight(height, sex) {
  const inches = height / 2.54 - 60
  if (inches < 0) return null
  return Object.entries(IDEAL).map(([name, [men, menStep, women, womenStep]]) => [name, sex === 'male' ? men + menStep * inches : women + womenStep * inches])
}

const FAT_BANDS = {
  male: [[6, 'Very low'], [14, 'Athlete'], [18, 'Fit'], [25, 'Average'], [Infinity, 'High']],
  female: [[14, 'Very low'], [21, 'Athlete'], [25, 'Fit'], [32, 'Average'], [Infinity, 'High']],
}

// US Navy tape method. Returns null when the measurements cannot be right.
export function bodyFat({ sex, height, neck, waist, hip = 0 }) {
  const girth = sex === 'male' ? waist - neck : waist + hip - neck
  if (girth <= 0 || height <= 0) return null
  const density = sex === 'male'
    ? 1.0324 - 0.19077 * Math.log10(girth) + 0.15456 * Math.log10(height)
    : 1.29579 - 0.35004 * Math.log10(girth) + 0.221 * Math.log10(height)
  const percent = 495 / density - 450
  if (!(percent >= 2 && percent <= 70)) return null
  return { percent, band: bandOf(percent, FAT_BANDS[sex]) }
}

export function waistToHeight(waist, height) {
  const ratio = waist / height
  const band = bandOf(Math.round(ratio * 100) / 100, [[0.4, 'Below the usual range'], [0.5, 'Healthy'], [0.6, 'Increased risk'], [Infinity, 'High risk']])
  return { ratio, band, limit: height / 2 }
}

// Mifflin-St Jeor equation.
export const bmr = ({ sex, weight, height, age }) => 10 * weight + 6.25 * height - 5 * age + (sex === 'male' ? 5 : -161)

export const ACTIVITY = [
  ['1.2', 'Little or no exercise', 1.2],
  ['1.375', 'Light: 1–3 days a week', 1.375],
  ['1.55', 'Moderate: 3–5 days a week', 1.55],
  ['1.725', 'Active: 6–7 days a week', 1.725],
  ['1.9', 'Very active or physical job', 1.9],
]

// Daily calories. The weight-loss figure never drops below a common safe floor.
export function dailyCalories(base, factor, sex) {
  const keep = base * factor
  const floor = Math.min(keep, sex === 'male' ? 1500 : 1200)
  return { keep, mildLoss: Math.max(keep - 250, floor), loss: Math.max(keep - 500, floor), gain: keep + 300 }
}

// Share of calories from protein, carbs and fat.
export const DIETS = { balanced: [20, 50, 30], protein: [30, 40, 30], lowcarb: [25, 25, 50] }

export function macros(calories, diet) {
  const [protein, carbs, fat] = DIETS[diet]
  return { protein: (calories * protein) / 400, carbs: (calories * carbs) / 400, fat: (calories * fat) / 900 }
}

// A rough daily guide: 35 ml per kg, more for exercise and hot weather.
export const water = (weight, exerciseMinutes = 0, hot = false) => (weight * 35 + (exerciseMinutes / 30) * 350 + (hot ? 500 : 0)) / 1000

// MET values: how hard an activity is compared with sitting still.
export const ACTIVITIES = {
  'Walking (slow)': 2.8,
  'Walking (brisk)': 4.3,
  'Jogging': 7,
  'Running, 8 km/h': 8.3,
  'Running, 10 km/h': 9.8,
  'Cycling (easy)': 4,
  'Cycling (fast)': 8,
  'Swimming': 5.8,
  'Skipping rope': 11,
  'Climbing stairs': 8,
  'Gym weight training': 5,
  'Yoga': 2.5,
  'Dancing': 5,
  'Badminton': 5.5,
  'Cricket': 4.8,
  'Football': 7,
  'Household cleaning': 3.3,
}

export const caloriesBurned = (activity, weight, minutes) => (ACTIVITIES[activity] * 3.5 * weight * minutes) / 200

export const ZONES = [['Very light', 50, 60], ['Light (fat burn)', 60, 70], ['Moderate (cardio)', 70, 80], ['Hard', 80, 90], ['Maximum', 90, 100]]

// With a resting rate this uses the Karvonen method, otherwise a share of maximum.
export function heartZones(age, resting = 0) {
  const max = 220 - age
  const at = (percent) => Math.round(resting + (max - resting) * (percent / 100))
  return { max, zones: ZONES.map(([name, from, to]) => ({ name, from, to, low: at(from), high: at(to) })) }
}

// Average of the Epley and Brzycki estimates, good for 1 to 12 reps.
export function oneRepMax(weight, reps) {
  if (reps === 1) return weight
  return (weight * (1 + reps / 30) + (weight * 36) / (37 - reps)) / 2
}

export const RACES = [['5 km', 5], ['10 km', 10], ['Half marathon', 21.0975], ['Marathon', 42.195]]

export function pace(km, seconds) {
  return {
    perKm: seconds / km,
    speed: km / (seconds / 3600),
    // Riegel's formula for how time grows with distance.
    races: RACES.map(([name, distance]) => [name, seconds * (distance / km) ** 1.06]),
  }
}

export function clock(totalSeconds) {
  const total = Math.round(totalSeconds)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = String(total % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`
}
