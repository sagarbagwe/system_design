import { ReviewLink } from './Review'
import { useState } from 'react'
import {
  ArrowRight,
  Plus,
  Trash2,
  Flame,
  Check,
  Bookmark,
  ChevronRight,
  BookOpen,
  FileText,
} from 'lucide-react'
import {
  library,
  names,
  courses,
  progress,
  concepts,
  streak,
  byTitle,
  find,
  quizzes,
  dateKey,
  type Item,
} from '@/lib/catalog'
import { useLab, Link, type Note } from '@/lib/state'
import { LessonRow } from './Learn'

const plans = [
  ['Foundations', 'HTTP', 'DNS', 'TCP vs UDP', 'URL Shortener'],
  ['Route traffic', 'Load Balancing', 'CDN', 'Forward and Reverse Proxies', 'API Gateway'],
  ['Shape data', 'SQL vs NoSQL', 'Database Indexes', 'B-Tree vs LSM Tree', 'Search Autocomplete'],
  ['Write safely', 'ACID Properties', 'Transactions', 'Isolation Levels', 'Ticket Booking System'],
  ['Make reads fast', 'Cache-Aside', 'Cache Invalidation', 'Cache Stampede', 'Distributed Cache'],
  ['Overload and limits', 'Rate Limiting', 'Backpressure', 'Retry Mechanisms', 'Rate Limiter'],
  [
    'Object modeling',
    'Object-Oriented Programming',
    'SOLID Principles',
    'UML and Class Diagrams',
    'Parking Lot',
  ],
  ['Replicas', 'Replication', 'Read Replicas', 'Consistency Models', 'Quorum'],
  ['Partitioning', 'Sharding', 'Partitioning', 'Consistent Hashing', 'Hot Keys'],
  ['Reliable leadership', 'CAP Theorem', 'Raft', 'Distributed Locks', 'Distributed Key-Value Store'],
  ['Durable messaging', 'Kafka', 'Consumer Groups', 'Message Ordering', 'Distributed Message Queue'],
  ['Work queues', 'RabbitMQ', 'Dead-Letter Queues', 'Amazon SQS and SNS', 'Notification System'],
  [
    'Effects and retries',
    'Idempotency',
    'Transactional Outbox',
    'Delivery Guarantees',
    'Webhook Delivery System',
  ],
  [
    'Money movement',
    'Saga Pattern',
    'Two-Phase Commit (2PC)',
    'Payment Processing System',
    'Digital Wallet',
  ],
  [
    'Realtime communication',
    'WebSockets',
    'Long Polling',
    'Server-Sent Events (SSE)',
    'Chat Messaging System',
  ],
  ['Feeds', 'CQRS', 'Event Sourcing', 'News Feed', 'Photo Sharing System'],
  [
    'Video delivery',
    'Object Storage',
    'HTTP/2',
    'Video Streaming System',
    'Subscription Streaming Platform',
  ],
  [
    'Files and versions',
    'Optimistic vs Pessimistic Locking',
    'Cloud File Storage',
    'File Synchronization',
    'Real-Time Collaborative Editor',
  ],
  ['Identity', 'Authentication vs Authorization', 'OAuth 2.0', 'JWT', 'API Gateway Design'],
  ['Deployment', 'Docker', 'Kubernetes', 'Serverless Architecture', 'AWS Lambda'],
  ['Observe the system', 'Logging', 'Metrics', 'Distributed Tracing', 'Metrics Monitoring System'],
  ['Recovery', 'High Availability', 'Fault Tolerance', 'Disaster Recovery', 'SLI, SLO and SLA'],
  [
    'Design for change',
    'Composition vs Inheritance',
    'Dependency Injection',
    'Strategy',
    'Expense Sharing',
  ],
  ['Creational patterns', 'Factory Method', 'Abstract Factory', 'Builder', 'Singleton'],
  ['Behavioral design', 'Observer', 'State', 'Command', 'Vending Machine'],
  ['Service boundaries', 'Adapter', 'Decorator', 'Facade', 'Repository'],
  [
    'Time and eviction',
    'Cache Eviction Policies',
    'LRU Cache',
    'Task Scheduler',
    'Distributed Job Scheduler',
  ],
  [
    'Commerce',
    'Inventory Management System',
    'E-commerce Platform',
    'Hotel Reservation',
    'Movie Ticket Booking',
  ],
  [
    'Modern workloads',
    'Feature Flag Service',
    'Ride Booking System',
    'RAG-Based AI Application',
    'AI Agent Execution Platform',
  ],
  [
    'Final rehearsal',
    'Circuit Breaker Pattern',
    'Bulkhead Pattern',
    'Distributed Logging System',
    'Web Crawler',
  ],
]
const shortPlans: Record<number, number[]> = {
  7: [0, 3, 4, 8, 10, 13, 6],
  14: [0, 1, 2, 3, 4, 6, 7, 8, 10, 13, 14, 18, 22, 29],
}
export function roadmap(n: number) {
  return (shortPlans[n] ?? plans.map((_, i) => i)).map((i) => ({
    label: plans[i][0],
    items: plans[i].slice(1).map(byTitle),
  }))
}
function Roadmap() {
  const { data, save } = useLab(),
    days = roadmap(data.plan)
  const first = days.findIndex((d) => d.items.some((l) => !data.done.includes(l.id)))
  return (
    <div className="stack reading">
      <div className="pageTitle">
        <h1>Learning Roadmap</h1>
        <p>
          Select a study window. Each day combines four focused activities. Complete lessons to update
          every plan.
        </p>
      </div>
      <div className="tabs">
        {[7, 14, 30].map((n) => (
          <button key={n} className={n === data.plan ? 'chosen' : ''} onClick={() => save({ plan: n })}>
            {n}-day plan
          </button>
        ))}
      </div>
      {days.map(({ label, items }, i) => {
        const pct = progress(items, data.done)
        return (
          <details className="card pad" key={data.plan + '-' + i} open={first === i}>
            <summary>
              <div className="day">
                <span className="pill">{pct === 100 ? <Check size={16} /> : 'Day ' + (i + 1)}</span>
                <h3>{label}</h3>
                <small>
                  {items.reduce((n, x) => n + x.mins, 0)} min · {pct}%
                </small>
              </div>
            </summary>
            <div className="mt-3">
              {items.map((l) => (
                <LessonRow key={l.id} lesson={l} />
              ))}
            </div>
          </details>
        )
      })}
      <Link className="btn primary" to="mock">
        Finish with a mock interview
        <ArrowRight />
      </Link>
    </div>
  )
}
function Notes() {
  const { data, route, save, go } = useLab()
  const [query, filter] = useState(''),
    [del, setDel] = useState(false)
  const id = new URLSearchParams(route.split('?')[1]).get('note')
  const current = data.notes.find((n) => n.id === id)
  function update(note: Note) {
    save(
      (d) => ({ notes: [{ ...note, updated: dateKey() }, ...d.notes.filter((n) => n.id !== note.id)] }),
      true
    )
  }
  return (
    <div className="stack">
      <div className="between">
        <h1>My Notes</h1>
        <button
          className="btn primary"
          onClick={() => {
            const newId = String(Date.now())
            update({ id: newId, body: '', title: 'Untitled note', updated: dateKey(), link: '' })
            go('notes?note=' + newId)
          }}
        >
          <Plus />
          New note
        </button>
      </div>
      {current ? (
        <article className="card pad stack">
          <Link className="link" to="notes">
            All notes
          </Link>
          <input
            aria-label="Note title"
            value={current.title}
            onChange={(e) => update({ ...current, title: e.target.value })}
          />
          <textarea
            aria-label="Note text"
            rows={13}
            placeholder="Capture an insight or practice answer…"
            value={current.body}
            onChange={(e) => update({ ...current, body: e.target.value })}
          />
          <small>Autosaved · {current.updated}</small>
          <div className="between flex-wrap">
            {current.link && (
              <Link className="link" to={current.link}>
                Go to lesson
                <ArrowRight />
              </Link>
            )}
            <button
              className="btn"
              onClick={() => {
                if (del) {
                  save({ notes: data.notes.filter((n) => n.id !== current.id) })
                  go('notes')
                } else setDel(true)
              }}
            >
              <Trash2 />
              {del ? 'Confirm deletion' : 'Delete'}
            </button>
            {del && (
              <button className="link" onClick={() => setDel(false)}>
                Cancel
              </button>
            )}
          </div>
        </article>
      ) : (
        <>
          <input
            aria-label="Find notes"
            value={query}
            placeholder="Find notes…"
            onChange={(e) => filter(e.target.value)}
          />
          {!data.notes.length && (
            <Empty
              title="Start your interview notebook"
              text="Create a note here or use the Notes tab in a lesson. Your notes are stored in this browser."
              to="fundamentals"
            />
          )}
          {data.notes
            .filter((n) => (n.title + n.body).toLowerCase().includes(query.toLowerCase()))
            .map((n) => (
              <Link key={n.id} to={'notes?note=' + n.id} className="card pad hovercard break-words">
                <small>{n.updated}</small>
                <h3 className="my-2">{n.title || 'Untitled note'}</h3>
                <p className="line-clamp-2">{n.body}</p>
              </Link>
            ))}
        </>
      )}
    </div>
  )
}
function Empty({ title, text, to }: { title: string; text: string; to: string }) {
  return (
    <div className="card pad stack">
      <h2>{title}</h2>
      <p>{text}</p>
      <Link className="link" to={to}>
        Explore fundamentals <ArrowRight />
      </Link>
    </div>
  )
}
function List({ items }: { items: Item[] }) {
  return (
    <section className="card pad">
      {items.map((l) => (
        <LessonRow key={l.id} lesson={l} />
      ))}
    </section>
  )
}
function Progress() {
  const { data, today } = useLab()
  const weak = library.filter((l) => data.weak.includes(l.id))
  return (
    <div className="stack reading">
      <h1>Progress Tracker</h1>
      <div className="summaryGrid">
        {[
          [data.done.length + '/' + library.length, 'Completed'],
          [today ? streak(data.days) : 0, 'Day streak'],
          [
            Object.values(data.attempts).filter((a) => a.right).length + '/' + quizzes.length,
            'Quiz correct',
          ],
          [data.history.length, 'Interviews'],
        ].map(([num, name], i) => (
          <div key={name} className="card pad">
            <h2 className="inlineTitle">
              {i === 1 && <Flame size={18} className="text-orange-500" />}
              {num}
            </h2>
            <small>{name}</small>
          </div>
        ))}
      </div>
      <section className="card pad stack">
        <h2>Learning paths</h2>
        {courses.map((c) => {
          const pct = progress(
            library.filter((l) => l.course === c),
            data.done
          )
          return (
            <Link key={c} to={c}>
              <div className="between mb-2">
                <b>{names[c]}</b>
                <small>{pct}%</small>
              </div>
              <div className="meter">
                <div style={{ width: pct + '%' }} />
              </div>
            </Link>
          )
        })}
      </section>
      <ReviewLink />
      <h2>Weak topics</h2>
      <p>
        Incorrect quizzes, flashcards marked for review, and interviews scored below 18/30 appear here. A
        successful retry clears the topic. Completing a lesson or practicing adds to your daily streak.
      </p>
      {weak.length > 0 ? (
        <List items={weak} />
      ) : (
        <Link className="card pad link" to="questions?tab=quiz">
          No topics flagged. Try a quiz
          <ArrowRight />
        </Link>
      )}
      {!!data.history.length && (
        <div className="card pad">
          <h2>Mock interviews</h2>
          {data.history.map((h, i) => (
            <Link to={h.id} className="row" key={i}>
              <div className="flex-1">
                {find(h.id)?.title}
                <small>{h.date}</small>
              </div>
              {h.score}/30
              <ChevronRight size={16} />
            </Link>
          ))}
        </div>
      )}
      {!!data.done.length && (
        <>
          <h2>Completed lessons</h2>
          <List items={library.filter((l) => data.done.includes(l.id))} />
        </>
      )}
      {!!data.recent.length && (
        <>
          <h2>Recently viewed</h2>
          <List items={data.recent.map(find).filter((l): l is Item => !!l)} />
        </>
      )}
    </div>
  )
}
const pairs = [
  ['Cache-Aside', 'Write-Through'],
  ['Sharding', 'Replication'],
  ['Kafka', 'RabbitMQ'],
  ['WebSockets', 'Server-Sent Events (SSE)'],
  ['Saga Pattern', 'Two-Phase Commit (2PC)'],
  ['Strategy', 'State'],
]
function Sheets() {
  const [left, setL] = useState('Sharding'),
    [right, setR] = useState('Replication'),
    [q, search] = useState('')
  return (
    <div className="stack">
      <div className="pageTitle">
        <h1>Cheat Sheets</h1>
        <p>Compare approaches, then review the decision and its cost.</p>
      </div>
      <div className="card pad stack">
        <h2>Compare concepts</h2>
        <div className="flex flex-wrap gap-2">
          {pairs.map(([a, b]) => (
            <button
              key={a}
              className="btn"
              onClick={() => {
                setL(a)
                setR(b)
              }}
            >
              {a} vs {b}
            </button>
          ))}
        </div>
        <div className="compare">
          {[left, right].map((title, i) => {
            const l = concepts.find((l) => l.title === title)!
            return (
              <div key={i} className="inset stack">
                <select
                  aria-label={i ? 'Second concept' : 'First concept'}
                  value={title}
                  onChange={(e) => (i ? setR : setL)(e.target.value)}
                >
                  {concepts.map((l) => (
                    <option key={l.id}>{l.title}</option>
                  ))}
                </select>
                <p>{l.simple}</p>
                <b>Choose when</b>
                <p>{l.use}</p>
                <b>Watch for</b>
                <p>{l.cost}</p>
                <Link className="link" to={l.id}>
                  Study lesson
                  <ArrowRight />
                </Link>
              </div>
            )
          })}
        </div>
      </div>
      <div className="card pad stack">
        <h2>Interview estimates</h2>
        {[
          ['Average requests/s', 'Daily operations ÷ 86,400. State a separate peak factor.'],
          ['In-flight requests', 'Throughput × mean response time in seconds in a stable system.'],
          [
            'Storage',
            'Writes/s × bytes × retention seconds × copies. Include indexes and headroom separately.',
          ],
          ['Transfer', 'Delivered bytes/s × 8 gives bits/s. Origin bytes depend on the byte hit rate.'],
          [
            'Availability',
            'Good eligible requests ÷ all eligible requests. Track the error budget over the agreed window.',
          ],
        ].map(([a, b]) => (
          <div key={a}>
            <b>{a}</b>
            <p>{b}</p>
          </div>
        ))}
      </div>
      <h2>Quick revision</h2>
      <input
        aria-label="Search revision notes"
        placeholder="Find a decision or a pitfall…"
        value={q}
        onChange={(e) => search(e.target.value)}
      />
      {concepts
        .filter((l) => (l.title + l.use + l.mistake).toLowerCase().includes(q.toLowerCase()))
        .map((l) => (
          <details className="card pad" key={l.id}>
            <summary>
              <FileText size={17} />
              {l.title}
            </summary>
            <p className="my-3">
              {l.simple} {l.use}
            </p>
            <p>{l.mistake}</p>
            <Link className="link mt-3" to={l.id}>
              <BookOpen />
              Review lesson
            </Link>
          </details>
        ))}
    </div>
  )
}
export function Tools({ page }: { page: string }) {
  const { data } = useLab()
  if (page === 'progress') return <Progress />
  if (page === 'roadmap') return <Roadmap />
  if (page === 'notes') return <Notes />
  if (page === 'cheat-sheets') return <Sheets />
  return (
    <div className="stack reading">
      <h1 className="flex items-center gap-3">
        <Bookmark />
        Bookmarks
      </h1>
      {data.saved.length ? (
        <List items={data.saved.map(find).filter((l): l is Item => !!l)} />
      ) : (
        <Empty
          title="Save lessons for later"
          text="Select the bookmark icon in a lesson or learning path to collect topics here."
          to="fundamentals"
        />
      )}
    </div>
  )
}
