import { ReviewLink } from './Review'
import { useState, useEffect } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  RotateCcw,
  Lightbulb,
  Shuffle,
  Mic,
  Pause,
  Play,
  Timer,
  Eye,
  ChevronRight,
  X,
} from 'lucide-react'
import { Link, useLab, type Interview } from '@/lib/state'
import {
  quizzes,
  byTitle,
  library,
  levels,
  cases,
  names,
  dateKey,
  find,
  type Scenario,
  type Item,
} from '@/lib/catalog'
import { dueCards, grade, promptFor } from '@/lib/review'
import { script, rubrics } from '@/lib/interview'
const optionsFor = (i: number) => {
  const q = quizzes[i],
    a = [q.wrong1, q.wrong2, q.wrong3]
  a.splice((i * 7 + Math.floor(i / 3) + 1) % 4, 0, q.correct)
  return a
}
function rated(items: string[], id: string, add: boolean) {
  return add ? [id, ...items.filter((k) => k !== id)] : items.filter((k) => k !== id)
}
export function QuizCard({
  index,
  compact = false,
  onAttempt,
}: {
  index: number
  compact?: boolean
  onAttempt?: () => void
}) {
  const { data, save } = useLab(),
    q = quizzes[index],
    l = byTitle(q.topic),
    attempt = data.attempts[q.topic],
    [again, set] = useState(false)
  const answered = again ? undefined : attempt
  function select(choice: string) {
    onAttempt?.()
    const right = q.correct === choice
    save(
      (d) => ({
        attempts: { ...d.attempts, [q.topic]: { choice, right } },
        ...grade(d, l.id, dateKey(), right),
      }),
      true
    )
    set(false)
  }
  return (
    <div className="quiz">
      <h3>{q.prompt}</h3>
      <div className="choices">
        {optionsFor(index).map((a, i) => {
          const correct = answered && a === q.correct,
            wrong = answered && !correct && a === answered.choice
          return (
            <button
              className={'option ' + (correct ? 'right' : wrong ? 'wrong' : '')}
              disabled={!!answered}
              key={a}
              onClick={() => select(a)}
            >
              <span>
                {correct ? <Check size={15} /> : wrong ? <X size={15} /> : String.fromCharCode(i + 65)}
              </span>
              {a}
            </button>
          )
        })}
      </div>
      {answered && (
        <div className="inset mt-4" role="status">
          <b>{answered.right ? 'Correct!' : 'Review the reasoning'}</b>
          <p>{q.reason}</p>
          <div className="flex gap-5 mt-2">
            <Link className="link" to={l.id}>
              Review lesson <ArrowRight />
            </Link>
            <button className="link" onClick={() => set(true)}>
              Try again
            </button>
          </div>
        </div>
      )}
      {compact && (
        <Link to="questions?tab=quiz" className="link mt-4">
          More questions <ArrowRight />
        </Link>
      )}
    </div>
  )
}
export function Practice({ bank }: { bank: boolean }) {
  const { route, data, save, today } = useLab(),
    params = new URLSearchParams(route.split('?')[1])
  const [mode, setMode] = useState(
      bank ? (params.get('tab') === 'quiz' ? 'Quizzes' : 'Interview questions') : 'Flashcards'
    ),
    [query, setQuery] = useState(''),
    [filter, setFilter] = useState('All topics'),
    [reviewed, remember] = useState<string[]>([]),
    [index, setIndex] = useState(0),
    [flip, setFlip] = useState(false)
  const due = dueCards(data, today)
  const available = library.filter(
    (l) =>
      (filter === 'All topics' ||
        filter === l.group ||
        (filter === 'Bookmarks' && data.saved.includes(l.id)) ||
        (filter === 'Due now' && due.includes(l.id)) ||
        (filter === 'Weak topics' && data.weak.includes(l.id)) ||
        (filter === 'To review' && !data.known.includes(l.id))) &&
      (l.title + ' ' + ('question' in l ? l.question : l.scope + ' ' + l.askDeep))
        .toLowerCase()
        .includes(query.toLowerCase())
  )
  const pos = index % Math.max(1, available.length),
    item = available[pos]
  function move(to: number) {
    setIndex((to + available.length) % Math.max(1, available.length))
    setFlip(false)
  }
  function mark(l: Item, good: boolean) {
    save((d) => grade(d, l.id, dateKey(), good), true)
    move(pos + (filter === 'Due now' || (good && ['Weak topics', 'To review'].includes(filter)) ? 0 : 1))
  }
  const selected = quizzes
    .map((q, i) => ({ i, q }))
    .filter(({ q }) => {
      const l = byTitle(q.topic)
      return (
        (filter === 'All topics' ||
          filter === l.group ||
          (filter === 'Weak topics' && data.weak.includes(l.id)) ||
          (filter === 'To review' && !data.attempts[q.topic]) ||
          reviewed.includes(q.topic)) &&
        (q.topic + ' ' + q.prompt).toLowerCase().includes(query.toLowerCase())
      )
    })
  const groups =
    mode === 'Quizzes' ? quizzes.map((q) => byTitle(q.topic).group) : library.map((l) => l.group)
  return (
    <div className="stack">
      <div className="pageTitle">
        <h1>{bank ? 'Question Bank' : 'Flashcards'}</h1>
        <p>
          {bank
            ? 'Rehearse aloud, reveal a sample response, or test your understanding.'
            : data.known.length + ' of ' + library.length + ' cards marked as known'}
        </p>
      </div>
      {!bank && <ReviewLink />}
      {bank && (
        <div className="tabs">
          {['Interview questions', 'Quizzes'].map((m) => (
            <button
              key={m}
              onClick={() => {
                setMode(m)
                remember([])
                setFilter('All topics')
                setQuery('')
              }}
              className={m === mode ? 'chosen' : ''}
            >
              {m}
            </button>
          ))}
        </div>
      )}
      <div className="toolbar">
        <input
          aria-label="Filter questions"
          placeholder="Filter by topic or question…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setIndex(0)
            setFlip(false)
          }}
        />
        <select
          aria-label="Topic"
          value={filter}
          onChange={(e) => {
            remember([])
            setFilter(e.target.value)
            setIndex(0)
            setFlip(false)
          }}
        >
          {[
            'All topics',
            'Weak topics',
            ...(!bank ? ['Bookmarks', 'Due now'] : []),
            ...(mode !== 'Interview questions' ? ['To review'] : []),
            ...new Set(groups),
          ].map((g) => (
            <option key={g} value={g}>
              {g === 'Due now' ? g + ' (' + due.length + ')' : g}
            </option>
          ))}
        </select>
      </div>
      {mode === 'Quizzes' ? (
        <>
          <small>
            {selected.length} questions · {Object.values(data.attempts).filter((a) => a.right).length} of{' '}
            {quizzes.length} correct overall
          </small>
          {selected.map(({ q, i }) => (
            <section className="card pad" key={q.topic}>
              <span className="pill">{byTitle(q.topic).group}</span>
              <QuizCard index={i} onAttempt={() => remember((a) => rated(a, q.topic, true))} />
            </section>
          ))}
        </>
      ) : bank ? (
        <>
          <small>{available.length} prompts</small>
          {available.map((l) => (
            <details className="card pad" key={l.id}>
              <summary>
                <small>
                  {names[l.course]} · {l.level}
                </small>
                {'scope' in l ? l.title + ' · ' + l.askDeep : l.question}
              </summary>
              <div className="stack mt-4">
                <p>{'scope' in l ? l.dive : l.answer}</p>
                <div className="flex gap-3 flex-wrap">
                  <Link className="link" to={l.id}>
                    Study {l.title}
                    <ChevronRight />
                  </Link>
                  {'scope' in l && (
                    <Link className="link" to={'mock?case=' + l.id}>
                      Start mock interview <Mic />
                    </Link>
                  )}
                </div>
              </div>
            </details>
          ))}
        </>
      ) : (
        item && (
          <section className="card pad studyCard stack" key={item.id}>
            <div className="between">
              <span className="pill">{item.group}</span>
              <small>
                {pos + 1} / {available.length}
              </small>
              <button
                className="icon"
                title="Random card"
                aria-label="Random card"
                onClick={() =>
                  move(pos + 1 + Math.floor(Math.random() * Math.max(1, available.length - 1)))
                }
              >
                <Shuffle />
              </button>
            </div>
            <button className="flip" aria-pressed={flip} onClick={() => setFlip(!flip)}>
              <small>{flip ? 'Suggested answer' : item.title}</small>
              <h2>{flip ? promptFor(item).answer : promptFor(item).question}</h2>
              <span className="link">
                <RotateCcw />
                {flip ? 'Show question' : 'Reveal answer'}
              </span>
            </button>
            <div className="between flex-wrap cardNav">
              <button className="icon" aria-label="Previous card" onClick={() => move(pos - 1)}>
                <ArrowLeft />
              </button>
              {flip ? (
                <>
                  <button className="btn" onClick={() => mark(item, false)}>
                    Review again
                  </button>
                  <button className="btn primary" onClick={() => mark(item, true)}>
                    <Check />
                    Got it
                  </button>
                </>
              ) : (
                <Link className="link" to={item.id}>
                  View lesson
                </Link>
              )}
              <button className="icon" aria-label="Next card" onClick={() => move(pos + 1)}>
                <ArrowRight />
              </button>
            </div>
          </section>
        )
      )}
      {(mode === 'Quizzes' ? !selected.length : !available.length) && (
        <div className="card pad">
          {filter === 'Due now' && !due.length
            ? 'No cards are due. Choose all topics for more practice.'
            : 'No matching items. Choose all topics or clear your search.'}
        </div>
      )}
    </div>
  )
}
export function Mock() {
  const { data, route, save, go } = useLab(),
    [filter, setFilter] = useState('All levels'),
    [selected, choose] = useState(new URLSearchParams(route.split('?')[1]).get('case') || ''),
    [confirm, setConfirm] = useState(false)
  const list = cases.filter((c) => filter === 'All levels' || c.level === filter),
    s = data.session
  function begin(now: number, random: number) {
    const id = list.find((l) => l.id === selected)?.id ?? list[Math.floor(random * list.length)].id
    save(
      {
        session: {
          id,
          stage: 0,
          answers: Array(15).fill(''),
          hints: Array(15).fill(0),
          deadline: now + 2700000,
          left: 2700,
          finished: false,
          ratings: Array(6).fill(0),
        },
      },
      true
    )
  }
  if (!s)
    return (
      <div className="stack">
        <div className="pageTitle">
          <h1>Mock Interviews</h1>
          <p>Practice a complete system design interview using a structured question bank.</p>
        </div>
        <section className="pad card stack reading">
          <div className="tone1">
            <span className="tile">
              <Mic />
            </span>
          </div>
          <h2>Set up your 45-minute interview</h2>
          <p>
            Work through 15 prompts with optional hints. Say your answer out loud or type it. Your timer
            continues across pages until you pause. Score your work against the rubric at the end.
          </p>
          <label>
            Difficulty
            <select
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value)
                choose('')
              }}
            >
              {['All levels', ...levels].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
          <label>
            Design question
            <select value={selected} onChange={(e) => choose(e.target.value)}>
              <option value="">Random question · {list.length} available</option>
              {list.map((l) => (
                <option value={l.id} key={l.id}>
                  {l.title}
                </option>
              ))}
            </select>
          </label>
          <p>
            Target role · {data.goal}.{' '}
            {data.goal === 'SDE II'
              ? 'Prioritize a coherent request path and sound data model.'
              : 'Defend failure boundaries, operational cost and how the design evolves.'}
          </p>
          <button className="btn primary" onClick={() => begin(Date.now(), Math.random())}>
            <Play />
            Start interview
          </button>
        </section>
      </div>
    )
  const l = find(s.id) as Scenario
  function patch(change: Partial<Interview>) {
    save((d) => ({ session: d.session ? { ...d.session, ...change } : null }), true)
  }
  if (s.finished)
    return (
      <div className="stack reading">
        <h1>Interview debrief</h1>
        <p>{l.title} · Self-assessment · 1 needs work, 3 is solid, 5 is interview-ready.</p>
        <details className="card pad">
          <summary>Review answers and strong responses</summary>
          {script(l).map((st, i) => (
            <div key={i} className="mt-5 stack">
              <h3>{st.title}</h3>
              <p>{s.answers[i] || 'No written answer'}</p>
              <div className="inset preserve">{st.say}</div>
            </div>
          ))}
        </details>
        {rubrics.map(([title, ok, bad], i) => (
          <section className="card pad stack" key={title}>
            <h3>{title}</h3>
            <p>{ok}</p>
            <small>Common rejection reason · {bad}</small>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  className={'btn ' + (s.ratings[i] === n ? 'primary' : '')}
                  key={n}
                  onClick={() => patch({ ratings: s.ratings.map((v, j) => (j === i ? n : v)) })}
                >
                  {n}
                </button>
              ))}
            </div>
          </section>
        ))}
        <p>
          Saving retains your score and written responses in My Notes. Review the samples above before
          saving.
        </p>
        <button
          className="btn primary"
          disabled={s.ratings.includes(0)}
          onClick={() => {
            const score = s.ratings.reduce((a, b) => a + b, 0)
            save(
              (d) => ({
                session: null,
                history: [{ id: l.id, date: dateKey(), score }, ...d.history],
                ...grade(d, l.id, dateKey(), score >= 18),
                notes: [
                  {
                    id: String(Date.now()),
                    title: 'Mock interview · ' + l.title,
                    link: l.id,
                    updated: dateKey(),
                    body:
                      rubrics.map(([t], i) => t + ' ' + s.ratings[i] + '/5').join('\n') +
                      '\n\n' +
                      script(l)
                        .map((st, i) => st.ask + '\n' + (s.answers[i] || 'No written answer'))
                        .join('\n\n'),
                  },
                  ...d.notes,
                ],
              }),
              true
            )
            go('progress')
          }}
        >
          Save assessment · {s.ratings.reduce((a, b) => a + b, 0)}/30
        </button>
        <button className="btn" onClick={() => setConfirm(!confirm)}>
          Discard session
        </button>
        {confirm && (
          <button
            className="btn"
            onClick={() => {
              save({ session: null })
              setConfirm(false)
            }}
          >
            Confirm discard
          </button>
        )}
      </div>
    )
  return <Live s={s} l={l} patch={patch} />
}
function formatTime(left: number) {
  return [Math.floor(left / 60), left % 60].map((n) => String(n).padStart(2, '0')).join(':')
}

function useTimeLeft(s: Interview) {
  const { save } = useLab()
  const [left, setLeft] = useState(s.left)
  useEffect(() => {
    if (!s.deadline) return
    function tick() {
      const t = Math.max(0, Math.ceil((s.deadline - Date.now()) / 1000))
      setLeft(t)
      if (t === 0)
        save((d) =>
          d.session?.deadline === s.deadline
            ? { session: { ...d.session, finished: true, deadline: 0, left: 0 } }
            : {}
        )
    }
    tick()
    const timer = setInterval(tick, 500)
    return () => clearInterval(timer)
  }, [s.deadline, save])
  return s.deadline ? left : s.left
}

export function InterviewStatus({ session: s }: { session: Interview }) {
  const left = useTimeLeft(s)
  return (
    <Link
      className="interviewStatus"
      to="mock"
      label={s.finished ? 'View interview debrief' : 'Return to mock interview'}
    >
      <Timer size={16} />
      {s.finished ? (
        'Debrief'
      ) : (
        <>
          {s.deadline ? 'Live' : 'Paused'} · {formatTime(left)}
        </>
      )}
    </Link>
  )
}

function Live({ s, l, patch }: { s: Interview; l: Scenario; patch: (v: Partial<Interview>) => void }) {
  const left = useTimeLeft(s)
  const [finish, end] = useState(false)
  const i = s.stage,
    steps = script(l),
    st = steps[i],
    shown = s.hints[i]
  return (
    <div className="stack reading">
      <div className="between flex-wrap">
        <h1>{l.title}</h1>
        <div className="flex items-center gap-2">
          <Timer size={20} />
          <b className="tabular-nums text-lg">{formatTime(left)}</b>
          <button
            className="btn"
            onClick={() => patch({ left, deadline: s.deadline ? 0 : Date.now() + left * 1000 })}
          >
            {s.deadline ? (
              <>
                <Pause />
                Pause
              </>
            ) : (
              <>
                <Play />
                Resume
              </>
            )}
          </button>
        </div>
      </div>
      <div className="meter">
        <div style={{ width: ((i + 1) / 15) * 100 + '%' }} />
      </div>
      <div className="card pad stack">
        <small>
          Step {i + 1} of 15 · Minutes {st.start}–{st.end} · {st.title}
        </small>
        <h2>{st.ask}</h2>
        {!s.deadline ? (
          <p>Timer paused. Resume to continue the interview.</p>
        ) : (
          <>
            <textarea
              aria-label="Your answer"
              rows={7}
              value={s.answers[i]}
              placeholder="Speak aloud or capture your answer here…"
              onChange={(e) =>
                patch({ answers: s.answers.map((a, j) => (i === j ? e.target.value : a)) })
              }
            />
            {shown > 0 && <div className="inset">{st.hint}</div>}
            {shown > 1 && (
              <p>
                {i === 0
                  ? 'Ask whether these actions are required. ' + l.scope
                  : 'Focus on ' + l.entities + '. ' + l.need}
              </p>
            )}
            {shown > 2 && <div className="inset preserve">{st.say}</div>}
            {shown < 3 && (
              <button
                className="link"
                onClick={() => patch({ hints: s.hints.map((v, j) => (i === j ? v + 1 : v)) })}
              >
                {shown === 2 ? (
                  <>
                    <Eye />
                    Show strong answer
                  </>
                ) : (
                  <>
                    <Lightbulb />
                    Hint {shown + 1} of 2
                  </>
                )}
              </button>
            )}
            <div className="between">
              <button className="btn" disabled={!i} onClick={() => patch({ stage: i - 1 })}>
                <ArrowLeft />
                Back
              </button>
              <button
                className="btn primary"
                onClick={() => (i < 14 ? patch({ stage: i + 1 }) : end(true))}
              >
                {i === 14 ? 'Review' : 'Next prompt'}
                <ArrowRight />
              </button>
            </div>
          </>
        )}
      </div>
      {finish ? (
        <div className="card pad between">
          <button className="btn" onClick={() => end(false)}>
            Keep practicing
          </button>
          <button
            className="btn primary"
            onClick={() => {
              patch({ finished: true, deadline: 0, left })
              window.scrollTo(0, 0)
            }}
          >
            Go to assessment
          </button>
        </div>
      ) : (
        <button className="link" onClick={() => end(true)}>
          End interview early
        </button>
      )}
    </div>
  )
}
