import json from '@/content/library.json'
export const courses = [
  'fundamentals',
  'high-level-design',
  'low-level-design',
  'design-patterns',
] as const
export type Course = (typeof courses)[number]
export const names: Record<Course, string> = {
  fundamentals: 'Fundamentals',
  'high-level-design': 'High Level Design',
  'low-level-design': 'Low Level Design',
  'design-patterns': 'Design Patterns',
}
export const levels = ['Beginner', 'Intermediate', 'Advanced']
export type Concept = {
  simple: string
  why: string
  how: string
  analogy: string
  example: string
  use: string
  cost: string
  mistake: string
  question: string
  answer: string
  path: string
  code: string
}
export type Case = {
  startActions: string
  scaledActions: string
  readActions: string
  askDeep: string
  askFault: string
  askChoice: string
  close: string
  clarify: string
  scope: string
  need: string
  volume: string
  entities: string
  api: string
  schema: string
  initial: string
  flow: string
  issue: string
  scaled: string
  read: string
  dive: string
  failure: string
  trade: string
}
export type Design = Pick<
  Concept,
  'simple' | 'why' | 'how' | 'use' | 'cost' | 'question' | 'answer' | 'path' | 'code'
> & { file: string; go?: string }
export type Item = {
  title: string
  group: string
  level: string
  refs: string
  course: Course
  id: string
  mins: number
} & (Concept | Case | Design)
export type Scenario = Item & Case
export type Topic = Item & Concept
export type ObjectLesson = Item & Design
export const slug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
export const library: Item[] = [json.concepts, json.cases, json.designs, json.patterns].flatMap(
  (rows, i) =>
    rows.map((r) => ({
      ...r,
      course: courses[i],
      id: courses[i] + '/' + slug(r.title),
      mins: [10, 45, 25, 8][i],
    }))
) as Item[]
export const cases = library.filter((l): l is Scenario => 'scope' in l)
export const concepts = library.filter((l): l is Topic => 'analogy' in l)
export const sources = json.sources
export type Quiz = {
  topic: string
  prompt: string
  correct: string
  wrong1: string
  wrong2: string
  wrong3: string
  reason: string
}
export const quizzes = json.quizzes as Quiz[]
export const find = (id: string) => library.find((l) => l.id === id)
export const byTitle = (title: string) => library.find((l) => l.title === title)!
export const summary = (l: Item) => ('scope' in l ? l.scope : l.simple)
export const progress = (items: Item[], done: string[]) =>
  items.length ? Math.round((100 * items.filter((l) => done.includes(l.id)).length) / items.length) : 0
export const dateKey = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
export function streak(days: string[]) {
  const d = new Date()
  let n = 0
  if (!days.includes(dateKey(d))) d.setDate(d.getDate() - 1)
  while (days.includes(dateKey(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}
export function toggle(arr: string[], id: string) {
  return arr.includes(id) ? arr.filter((x) => x !== id) : [id, ...arr]
}
export const chooseDaily = (date: string) =>
  (Math.floor(Date.parse(date) / 86400000) + 16) % quizzes.length
