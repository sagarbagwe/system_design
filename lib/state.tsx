'use client'
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { validReviews, type Reviews } from './review'
import { dateKey, find, quizzes } from './catalog'
export type Note = { id: string; title: string; body: string; link: string; updated: string }
export type Interview = {
  id: string
  left: number
  deadline: number
  stage: number
  answers: string[]
  hints: number[]
  finished: boolean
  ratings: number[]
}
export type RecordBook = {
  dark: boolean
  compact: boolean
  name: string
  goal: string
  done: string[]
  saved: string[]
  notes: Note[]
  days: string[]
  recent: string[]
  weak: string[]
  known: string[]
  reviews?: Reviews
  steps?: Record<string, number>
  plan: number
  attempts: Record<string, { choice: string; right: boolean }>
  session: Interview | null
  history: { id: string; score: number; date: string }[]
}
export const blank: RecordBook = {
  dark: false,
  compact: false,
  name: '',
  goal: 'SDE II',
  done: [],
  saved: [],
  notes: [],
  days: [],
  recent: [],
  weak: [],
  known: [],
  plan: 14,
  attempts: {},
  session: null,
  history: [],
}
const KEY = 'designlab.study.v1'
type Change = Partial<RecordBook> | ((prev: RecordBook) => Partial<RecordBook>)
type Actions = {
  data: RecordBook
  save: (edit: Change, study?: boolean) => void
  go: (url: string) => void
  route: string
  open: (view: string) => void
  modal: string
  today: string
}
const Context = createContext<Actions | null>(null)
export const useLab = () => useContext(Context)!
export function validRecord(book: RecordBook): boolean {
  const strings = (v: unknown) => Array.isArray(v) && v.every((id) => typeof id === 'string')
  const num = (v: unknown) => Number.isInteger(v) && Number(v) >= 0
  if (
    !book ||
    !Object.keys(blank).every(
      (k) =>
        Object.hasOwn(book, k) &&
        typeof book[k as keyof RecordBook] === typeof blank[k as keyof RecordBook]
    )
  )
    return false
  if (
    ![book.done, book.saved, book.known, book.recent, book.weak].every(
      (arr) => strings(arr) && arr.every((id) => find(id))
    )
  )
    return false
  if (
    !strings(book.days) ||
    ![7, 14, 30].includes(book.plan) ||
    !Array.isArray(book.notes) ||
    !book.notes.every(
      (n) =>
        n &&
        [n.id, n.updated, n.link, n.title, n.body].every((v) => typeof v === 'string') &&
        (!n.link || find(n.link))
    )
  )
    return false
  if (
    !book.attempts ||
    Array.isArray(book.attempts) ||
    !Object.entries(book.attempts).every(
      ([key, a]) =>
        a &&
        typeof a.choice === 'string' &&
        typeof a.right === 'boolean' &&
        quizzes.some((q) => q.topic === key)
    )
  )
    return false
  if (
    !Array.isArray(book.history) ||
    !book.history.every((h) => h && find(h.id) && num(h.score) && typeof h.date === 'string')
  )
    return false
  if (
    book.steps !== undefined &&
    (!book.steps ||
      typeof book.steps !== 'object' ||
      Array.isArray(book.steps) ||
      !Object.entries(book.steps).every(
        ([id, n]) => find(id)?.course === 'high-level-design' && num(n) && n < 15
      ))
  )
    return false
  if (book.reviews !== undefined && !validReviews(book.reviews)) return false
  const m = book.session
  return (
    m === null ||
    !!(
      m &&
      find(m.id)?.course === 'high-level-design' &&
      num(m.deadline) &&
      num(m.left) &&
      num(m.stage) &&
      m.stage < 15 &&
      strings(m.answers) &&
      m.answers.length === 15 &&
      typeof m.finished === 'boolean' &&
      Array.isArray(m.hints) &&
      m.hints.length === 15 &&
      m.hints.every(num) &&
      Array.isArray(m.ratings) &&
      m.ratings.length === 6 &&
      m.ratings.every(num)
    )
  )
}
const server = { data: blank, error: false }
let snapshot = server,
  initialized = false
const listeners = new Set<() => void>()
function notify() {
  listeners.forEach((f) => f())
}
function read() {
  if (initialized) return snapshot
  initialized = true
  try {
    const raw = localStorage.getItem(KEY)
    const data = raw ? JSON.parse(raw) : blank
    if (!validRecord(data)) throw Error('Invalid backup')
    snapshot = { data, error: false }
  } catch {
    snapshot = { ...snapshot, error: true }
  }
  return snapshot
}
function subscribe(fn: () => void) {
  const refresh = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) {
      initialized = false
      read()
      notify()
    }
  }
  window.addEventListener('storage', refresh)
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
    window.removeEventListener('storage', refresh)
  }
}
function save(edit: Change, study = false) {
  const prev = read().data,
    day = dateKey()
  const data = {
    ...prev,
    ...(typeof edit === 'function' ? edit(prev) : edit),
    ...(study && !prev.days.includes(day) ? { days: [day, ...prev.days] } : {}),
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
    snapshot = { data, error: false }
  } catch {
    snapshot = { data, error: true }
  }
  notify()
}
function getRoute() {
  return location.pathname.slice(1).replace(/\/$/, '') + location.search
}
function subscribeRoute(fn: () => void) {
  window.addEventListener('popstate', fn)
  window.addEventListener('lab-route', fn)
  return () => {
    window.removeEventListener('popstate', fn)
    window.removeEventListener('lab-route', fn)
  }
}
function subscribeClock(fn: () => void) {
  const timer = setInterval(fn, 30000)
  return () => clearInterval(timer)
}
export function LabProvider({ children, initial }: { children: ReactNode; initial: string }) {
  const { data, error } = useSyncExternalStore(subscribe, read, () => server),
    route = useSyncExternalStore(subscribeRoute, getRoute, () => initial),
    today = useSyncExternalStore(subscribeClock, dateKey, () => ''),
    [modal, open] = useState('')
  useEffect(() => {
    document.documentElement.classList.toggle('dark', data.dark)
  }, [data.dark])
  const go = useCallback((url: string) => {
    const path = url.replace(/^\//, '')
    if (path !== getRoute()) history.pushState(null, '', '/' + path)
    open('')
    window.dispatchEvent(new Event('lab-route'))
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])
  return (
    <Context.Provider value={{ data, route, modal, open, save, go, today }}>
      {error && <div role="alert">Browser storage unavailable. Export your record before leaving.</div>}
      {children}
    </Context.Provider>
  )
}
export function Link({
  to,
  children,
  className = '',
  label,
}: {
  to: string
  children: ReactNode
  className?: string
  label?: string
}) {
  const { go } = useLab()
  return (
    <a
      href={'/' + to}
      className={className}
      aria-label={label}
      onClick={(e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        go(to)
      }}
    >
      {children}
    </a>
  )
}
