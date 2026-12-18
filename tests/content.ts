import { messagesFor } from '../lib/flow'
import assert from 'node:assert/strict'
import { library, quizzes, cases, concepts, sources, byTitle, find, levels } from '../lib/catalog'
import { script, oral } from '../lib/interview'
import { roadmap } from '../components/Tools'
import { routesFor } from '../components/Diagram'
import { dailyRound, grade, promptFor, schedule, validReviews } from '../lib/review'
import { blank, validRecord } from '../lib/state'
assert.equal(library.length, 155)
assert.equal(new Set(library.map((l) => l.id)).size, library.length)
assert.equal(concepts.length, 109)
assert.equal(cases.length, 30)
assert.equal(library.filter((l) => 'file' in l).length, 16)
for (const l of library) {
  assert(find(l.id))
  assert(levels.includes(l.level))
  assert(
    l.refs.split(' ').every((key) => sources.find((s) => s.key === key && s.url.startsWith('https://'))),
    l.title
  )
  assert(oral(l).long.length > 200, l.title)
  for (const mode of ['Initial', 'Scaled', 'Read path']) {
    const paths = routesFor(l, mode)
    assert(
      paths.every((row) => row.length >= 2 && row.every((x) => !!x.trim())),
      l.title
    )
  }
  if ('scope' in l) {
    const stages = script(l)
    assert.equal(stages.length, 15)
    assert.equal(
      stages.reduce((a, b) => a + b.end - b.start, 0),
      45
    )
    assert(stages.every((x) => x.say && x.ask && x.hint))
  }
  if ('file' in l) assert(l.code.includes('class ' + l.file) && l.code.includes('assert '))
}
for (const n of [7, 14, 30]) {
  assert.equal(roadmap(n).length, n)
  assert(roadmap(n).every((p) => p.items.every(Boolean)))
}
assert.equal(new Set(quizzes.map((q) => q.topic)).size, quizzes.length)
for (const q of quizzes) {
  assert(byTitle(q.topic), q.topic)
  assert.equal(new Set([q.correct, q.wrong1, q.wrong2, q.wrong3]).size, 4)
}
console.log(
  'PASS · 155 study items, 450 timed prompts, 3 roadmaps, 32 unique quizzes, reference IDs and diagram paths'
)
for (const l of library) {
  for (const m of ['Initial', 'Read path', 'Scaled']) {
    const paths = routesFor(l, m),
      messages = messagesFor(l, m, paths)
    assert.deepEqual(
      paths.map((p) => p.length - 1),
      messages.map((p) => p.length),
      l.title + ' ' + m
    )
  }
}
const used = new Set(library.flatMap((x) => x.refs.split(' ')))
assert.equal(used.size, sources.length)
assert.equal(new Set(cases.map((l) => l.askDeep)).size, 30)
console.log('PASS · diagram message counts and all ' + sources.length + ' references in use')

for (const item of library) {
  const { question, answer } = promptFor(item)
  assert(question.length > 5 && answer.length > 10, item.title)
}
const day = '2028-02-28'
const id = library[0].id
const first = schedule(undefined, day, true)
assert.deepEqual(first, { due: '2028-02-29', level: 1 })
assert.deepEqual(schedule(first, day, true), first)
let due = first
for (const interval of [3, 7, 14, 30, 30]) {
  const next = schedule(due, due.due, true)
  assert.equal(Date.parse(next.due) - Date.parse(due.due), interval * 86400000)
  due = next
}
assert.deepEqual(schedule(due, '2028-12-31', false), { due: '2029-01-01', level: 0 })
assert(validRecord(blank))
const initial = { ...blank, weak: [id], done: [library[2].id] }
const round = dailyRound(initial, day)
assert.equal(round.ids[0], id)
assert.equal(round.ids.length, 5)
const after = { ...initial, ...grade(initial, id, day, false, true) }
assert(validRecord(JSON.parse(JSON.stringify(after))))
assert.deepEqual(dailyRound(after, day).ids, round.ids)
assert.equal(dailyRound(after, '2028-02-29').ids[0], id)
assert.deepEqual(grade(after, id, day, false, true), {})
assert(!validReviews({ cards: { [id]: { due: '2028-02-30', level: 3 } } }))
assert(!validReviews({ cards: {}, round: { ...round, ids: [id, id] } }))
assert(!validReviews({ cards: {}, round: { ...round, ratings: [true, true, true, true, true, true] } }))
console.log('PASS · 155 flashcards, daily review, calendar intervals, backup validation')
