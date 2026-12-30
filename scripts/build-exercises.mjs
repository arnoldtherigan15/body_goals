// Usage: node scripts/build-exercises.mjs <path-to-free-exercise-db/dist/exercises.json>
// Source: https://github.com/yuhonas/free-exercise-db (Unlicense / public domain)
import fs from 'node:fs'
const src = process.argv[2]
if (!src) throw new Error('pass path to exercises.json')
const raw = JSON.parse(fs.readFileSync(src, 'utf8'))
const order = { strength: 0, powerlifting: 1, 'olympic weightlifting': 2, strongman: 3, plyometrics: 4, cardio: 5, stretching: 6 }
const out = raw
  .map((x) => ({
    id: x.id,
    name: x.name,
    primary: x.primaryMuscles,
    secondary: x.secondaryMuscles,
    equipment: x.equipment ?? 'other',
    category: x.category,
    level: x.level,
    mechanic: x.mechanic ?? null,
    force: x.force ?? null,
    instructions: x.instructions,
    images: x.images,
  }))
  .sort((a, b) => (order[a.category] - order[b.category]) || a.name.localeCompare(b.name))
fs.writeFileSync(new URL('../src/data/exercises.json', import.meta.url), JSON.stringify(out))
console.log('wrote', out.length, 'exercises')
