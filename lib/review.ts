import { find, library, type Item } from './catalog'
import type { RecordBook } from './state'

const intervals = [1, 3, 7, 14, 30]
const size = 5
type Schedule = { due: string; level: number }
type Round = { day: string; ids: string[]; ratings: boolean[] }
export type Reviews = { cards: Record<string, Schedule>; round?: Round }

function validDay(day: unknown) {
  if (typeof day !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(day)) return false
  const time = Date.parse(day)
  return Number.isFinite(time) && new Date(time).toISOString().startsWith(day)
}

export function validReviews(value: Reviews) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const { cards, round } = value
  if (
    !cards ||
    typeof cards !== 'object' ||
    Array.isArray(cards) ||
    !Object.entries(cards).every(
      ([id, s]) =>
        find(id) &&
        s &&
        validDay(s.due) &&
        Number.isInteger(s.level) &&
        s.level >= 0 &&
        s.level <= intervals.length
    )
  )
    return false
  return (
    round === undefined ||
    !!(
      round &&
      validDay(round.day) &&
      Array.isArray(round.ids) &&
      round.ids.length > 0 &&
      round.ids.length <= size &&
      new Set(round.ids).size === round.ids.length &&
      round.ids.every((id) => find(id)) &&
      Array.isArray(round.ratings) &&
      round.ratings.length <= round.ids.length &&
      round.ratings.every((r) => typeof r === 'boolean')
    )
  )
}

export function promptFor(l: Item) {
  return 'scope' in l ? { question: l.askDeep, answer: l.dive } : l
}

// Only calendar dates cross the storage boundary. UTC arithmetic avoids 23/25 hour days.
export function schedule(previous: Schedule | undefined, day: string, good: boolean): Schedule {
  if (good && previous && previous.due > day) return previous
  const level = good ? Math.min((previous?.level ?? 0) + 1, intervals.length) : 0
  const due = new Date(day)
  due.setUTCDate(due.getUTCDate() + (intervals[level - 1] ?? 1))
  return { level, due: due.toISOString().slice(0, 10) }
}

export function dueCards(data: RecordBook, day: string) {
  const cards = data.reviews?.cards ?? {}
  // Start with the oldest due date so repeated misses can't starve the rest of the queue.
  return Object.keys(cards)
    .filter((id) => cards[id].due <= day)
    .sort(
      (a, b) =>
        cards[a].due.localeCompare(cards[b].due) ||
        Number(data.weak.includes(b)) - Number(data.weak.includes(a))
    )
}

export function dailyRound(data: RecordBook, day: string): Round {
  const { cards = {}, round } = data.reviews ?? {}
  if (round?.day === day) return round
  // Rotate through the library when there is no study history.
  const offset = day ? (Math.floor(Date.parse(day) / 86400000) * size) % library.length : 0
  const rotated = [...library.slice(offset), ...library.slice(0, offset)].map((l) => l.id)
  const order = new Set([
    ...data.weak.filter((id) => !cards[id]),
    ...dueCards(data, day),
    ...data.done,
    ...data.saved,
    ...data.recent,
    ...rotated.filter((id) => !data.known.includes(id)),
    ...rotated,
  ])
  const ids = [...order].filter((id) => !cards[id] || cards[id].due <= day).slice(0, size)
  return { day, ids, ratings: [] }
}

function rated(items: string[], id: string, add: boolean) {
  return add ? [id, ...items.filter((k) => k !== id)] : items.filter((k) => k !== id)
}

export function grade(data: RecordBook, id: string, day: string, good: boolean, daily = false) {
  const cards = data.reviews?.cards ?? {}
  let round = data.reviews?.round
  if (daily) {
    const current = dailyRound(data, day)
    if (current.ids[current.ratings.length] !== id) return {}
    round = { ...current, ratings: [...current.ratings, good] }
  }
  return {
    known: rated(data.known, id, good),
    weak: rated(data.weak, id, !good),
    reviews: { cards: { ...cards, [id]: schedule(cards[id], day, good) }, round },
  }
}
