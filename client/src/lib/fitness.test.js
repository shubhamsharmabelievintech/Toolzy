import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ACTIVITIES, bmi, bmr, bodyFat, caloriesBurned, clock, dailyCalories, heartZones, idealWeight, macros, oneRepMax, pace, waistToHeight, water } from './fitness.js'

const near = (actual, expected, gap = 0.1) => assert.ok(Math.abs(actual - expected) <= gap, `${actual} is not close to ${expected}`)

test('BMI uses the chosen cut-offs', () => {
  near(bmi(70, 175).value, 22.86)
  assert.equal(bmi(73, 175, 'asian').band, 'Overweight')
  assert.equal(bmi(73, 175, 'world').band, 'Normal')
  assert.equal(bmi(40, 175).band, 'Underweight')
  assert.equal(bmi(90, 175).band, 'Obese')
  near(bmi(70, 175).low, 56.66)
})

test('ideal weight starts at five feet', () => {
  const [devine] = idealWeight(177.8, 'male') // 5 ft 10 in
  near(devine[1], 73)
  near(idealWeight(177.8, 'female')[0][1], 68.5)
  assert.equal(idealWeight(150, 'male'), null)
})

test('body fat and waist to height', () => {
  near(bodyFat({ sex: 'male', height: 178, neck: 38, waist: 85 }).percent, 16.4, 0.2)
  near(bodyFat({ sex: 'female', height: 165, neck: 33, waist: 75, hip: 98 }).percent, 28, 1)
  assert.equal(bodyFat({ sex: 'male', height: 178, neck: 50, waist: 40 }), null)
  assert.equal(waistToHeight(80, 175).band, 'Healthy')
  assert.equal(waistToHeight(95, 175).band, 'Increased risk')
})

test('BMR, daily calories and macros', () => {
  near(bmr({ sex: 'male', weight: 70, height: 175, age: 30 }), 1648.75)
  near(bmr({ sex: 'female', weight: 60, height: 165, age: 30 }), 1320.25)
  near(dailyCalories(1600, 1.5, 'male').loss, 1900)
  assert.equal(dailyCalories(1200, 1.2, 'female').loss, 1200) // held at the floor
  assert.equal(dailyCalories(900, 1.2, 'female').loss, 1080) // never above maintenance
  const split = macros(2000, 'balanced')
  near(split.protein, 100)
  near(split.carbs, 250)
  near(split.fat, 66.7)
})

test('water and calories burned', () => {
  near(water(60), 2.1)
  near(water(60, 60, true), 3.3)
  near(caloriesBurned('Jogging', 70, 30), 257.25)
  assert.ok(Object.values(ACTIVITIES).every((met) => met > 1))
})

test('heart rate zones', () => {
  const plain = heartZones(30)
  assert.equal(plain.max, 190)
  assert.deepEqual([plain.zones[0].low, plain.zones[4].high], [95, 190])
  assert.equal(heartZones(30, 60).zones[0].low, 125)
})

test('one rep max and running pace', () => {
  assert.equal(oneRepMax(100, 1), 100)
  near(oneRepMax(100, 5), 114.6)
  const run = pace(5, 1500)
  assert.equal(clock(run.perKm), '5:00')
  near(run.speed, 12)
  near(run.races[0][1], 1500)
  assert.equal(clock(3725), '1:02:05')
})
