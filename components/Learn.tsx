import { useState, useEffect } from 'react'
import {
  Check,
  ChevronRight,
  ChevronLeft,
  Clock3,
  Bookmark,
  NotebookPen,
  ArrowRight,
  ArrowLeft,
  ExternalLink,
  Mic,
  Copy,
  CheckCircle2,
  Download,
  BookOpen,
  Play,
} from 'lucide-react'
import {
  library,
  names,
  progress,
  toggle,
  sources,
  quizzes,
  dateKey,
  levels,
  summary,
  type Item,
  type Course,
  type Scenario,
} from '@/lib/catalog'
import { evidence } from '@/lib/research'
import { script, oral } from '@/lib/interview'
import { Link, useLab } from '@/lib/state'
import { Diagram, ExpandDiagram } from './Diagram'
import { QuizCard } from './Practice'
export function BookmarkButton({ lesson }: { lesson: Item }) {
  const { data, save } = useLab(),
    marked = data.saved.includes(lesson.id)
  return (
    <button
      aria-label={marked ? 'Remove bookmark' : 'Bookmark'}
      title={marked ? 'Remove bookmark' : 'Bookmark'}
      className={'icon ' + (marked ? 'highlight' : '')}
      onClick={() => save({ saved: toggle(data.saved, lesson.id) })}
    >
      <Bookmark fill={marked ? 'currentColor' : 'none'} />
    </button>
  )
}
export function LessonRow({ lesson: l }: { lesson: Item }) {
  const { data } = useLab()
  return (
    <div className="row lessonrow">
      <Link className="flex items-center flex-1 gap-4" to={l.id}>
        {data.done.includes(l.id) ? (
          <CheckCircle2 className="good" size={19} />
        ) : (
          <span className="emptyCircle" />
        )}
        <div className="flex-1">
          {l.title}
          <small>
            {l.group} · {l.mins} min
          </small>
        </div>
        <span className={'level pill tone' + [2, 3, 1][levels.indexOf(l.level)]}>{l.level}</span>
      </Link>
      <BookmarkButton lesson={l} />
    </div>
  )
}
export function Catalog({ course }: { course: Course }) {
  const { data } = useLab()
  const all = library.filter((l) => l.course === course),
    groups = Array.from(new Set(all.map((l) => l.group))),
    [group, set] = useState('All topics'),
    [filter, change] = useState(''),
    [state, status] = useState('All lessons')
  const visible = all.filter(
    (l) =>
      (group === 'All topics' || group === l.group) &&
      (state === 'All lessons' || data.done.includes(l.id) === (state === 'Completed')) &&
      (l.title + ' ' + summary(l) + ' ' + l.group).toLowerCase().includes(filter.toLowerCase())
  )
  return (
    <div className="stack">
      <div className="pageTitle">
        <h1>{names[course]}</h1>
        <p>
          {course === 'high-level-design'
            ? 'Thirty hypothetical design interviews. Start simple, then scale one decision at a time.'
            : course === 'fundamentals'
              ? 'Build a mental model, inspect the request path, then practice talking it through.'
              : course === 'design-patterns'
                ? 'Choose a pattern by the problem it solves and defend the trade-offs.'
                : 'Learn object modeling and explore runnable Java solutions to 16 design problems.'}
        </p>
      </div>
      <div className="card pad stack">
        <div className="between">
          <b>
            {all.filter((l) => data.done.includes(l.id)).length} / {all.length} completed
          </b>
          <span>{progress(all, data.done)}%</span>
        </div>
        <div className="meter">
          <div style={{ width: progress(all, data.done) + '%' }} />
        </div>
        <div className="toolbar">
          <input
            placeholder="Filter lessons…"
            aria-label="Filter lessons"
            value={filter}
            onChange={(e) => change(e.target.value)}
          />
          <select aria-label="Category" value={group} onChange={(e) => set(e.target.value)}>
            {['All topics', ...groups].map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
          <select aria-label="Progress filter" value={state} onChange={(e) => status(e.target.value)}>
            {['All lessons', 'To do', 'Completed'].map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </div>
      </div>
      {groups.map((g) => {
        const items = visible.filter((l) => l.group === g)
        return (
          !!items.length && (
            <section className="card pad" key={g}>
              <h2 className="mb-2">{g}</h2>
              {items.map((l) => (
                <LessonRow key={l.id} lesson={l} />
              ))}
            </section>
          )
        )
      })}
      {visible.length === 0 && <p>No matching lessons. Adjust the filters to see more.</p>}
    </div>
  )
}
function Snippet({ code, label = 'Example', file }: { code: string; label?: string; file?: string }) {
  const [copied, set] = useState(false),
    text = code.replaceAll('\\n', '\n')
  return (
    <div className="snippet">
      <div className="between">
        <span>{label}</span>
        <div className="flex gap-2">
          {file && (
            <a
              className="link"
              download={file}
              href={'data:text/plain;charset=utf-8,' + encodeURIComponent(text)}
            >
              <Download />
              Download
            </a>
          )}
          <button
            className="link"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(text)
                set(true)
                setTimeout(() => set(false), 2000)
              } catch {
                const selection = window.getSelection()
                if (selection) selection.removeAllRanges()
                window.alert('Select the code and copy it with your keyboard.')
              }
            }}
          >
            {copied ? <Check /> : <Copy />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
      <pre>
        <code>{text}</code>
      </pre>
    </div>
  )
}
function Walkthrough({ l }: { l: Scenario }) {
  const { data, save } = useLab()
  function set(n: number) {
    save((d) => ({ steps: { ...d.steps, [l.id]: n } }), true)
  }
  const stage = data.steps?.[l.id] ?? 0,
    steps = script(l),
    st = steps[stage]
  return (
    <div className="stack">
      <div className="toolbar">
        <select aria-label="Interview step" value={stage} onChange={(e) => set(+e.target.value)}>
          {steps.map((step, i) => (
            <option value={i} key={i}>
              {i + 1}. {step.title}
            </option>
          ))}
        </select>
        <Link className="btn" to={'mock?case=' + l.id}>
          <Mic />
          Practice interview
        </Link>
      </div>
      <div className="meter">
        <div style={{ width: ((stage + 1) / 15) * 100 + '%' }} />
      </div>
      <article className="card pad proseLab">
        <small>
          Step {stage + 1} of 15 · Minutes {st.start}–{st.end}
        </small>
        <h2>{st.title}</h2>
        <div className="prompt">
          <b>Interviewer</b>
          <p>{st.ask}</p>
        </div>
        <div className="inset">
          <b>What to say</b>
          <p className="preserve">{st.say}</p>
        </div>
        <p>{st.hint}</p>
        {[7, 8, 10, 11, 12, 14].includes(stage) && (
          <Diagram key={stage} lesson={l} initialMode={stage < 10 ? 'Initial' : 'Scaled'} />
        )}
        <div className="between mt-5">
          <button
            disabled={!stage}
            className="btn"
            onClick={() => {
              set(stage - 1)
              window.scrollTo(0, 0)
            }}
          >
            <ArrowLeft />
            Back
          </button>
          {stage < 14 && (
            <button
              className="btn primary"
              onClick={() => {
                set(stage + 1)
                window.scrollTo(0, 0)
              }}
            >
              Next step
              <ArrowRight />
            </button>
          )}
        </div>
      </article>
      <details className="card pad">
        <summary>Read the full 45-minute conversation</summary>
        {steps.map((s, i) => (
          <div key={i} className="proseLab mt-6">
            <h3>
              {s.start}–{s.end} min · {s.title}
            </h3>
            <b>Interviewer</b>
            <p>{s.ask}</p>
            <b>Candidate</b>
            <p className="preserve">{s.say}</p>
          </div>
        ))}
      </details>
    </div>
  )
}
function ReferenceList({ l }: { l: Item }) {
  return (
    <div className="card pad">
      <h3 className="mb-3">References</h3>
      {l.refs.split(' ').map((key) => {
        const ref = sources.find((s) => s.key === key)!
        return (
          <div key={key}>
            <a className="row" href={ref.url} target="_blank" rel="noopener noreferrer">
              <BookOpen size={18} />
              <span className="flex-1">{ref.label}</span>
              <ExternalLink size={16} />
            </a>
            {evidence[key] && <p className="inset mb-2">{evidence[key]}</p>}
          </div>
        )
      })}
    </div>
  )
}
function LessonNote({ l }: { l: Item }) {
  const { data, save } = useLab(),
    id = 'lesson-' + l.id,
    note = data.notes.find((n) => n.id === id)
  return (
    <div className="card pad stack">
      <div className="between">
        <h2>Lesson notes</h2>
        <Link className="link" to="notes">
          My Notes
          <ArrowRight />
        </Link>
      </div>
      <textarea
        aria-label="Lesson notes"
        placeholder="What would you say to the interviewer?"
        rows={10}
        value={note?.body ?? ''}
        onChange={(e) => {
          const body = e.target.value
          const notes = data.notes.filter((n) => n.id !== id)
          save(
            {
              notes: body
                ? [{ id, link: l.id, body, updated: dateKey(), title: l.title }, ...notes]
                : notes,
            },
            true
          )
        }}
      />
      <small>Saved automatically in this browser. Clear the text to remove this note.</small>
    </div>
  )
}
function SpeakingDrill({ lesson: l }: { lesson: Item }) {
  const { save } = useLab()
  const [end, setEnd] = useState(0),
    [remain, setRemain] = useState(0)
  useEffect(() => {
    if (!end) return
    const tick = setInterval(() => {
      const seconds = Math.ceil((end - Date.now()) / 1000)
      if (seconds <= 0) {
        setEnd(0)
        clearInterval(tick)
        save({}, true)
      }
      setRemain(Math.max(0, seconds))
    }, 200)
    return () => clearInterval(tick)
  }, [end, save])
  return (
    <div className="card pad stack">
      <div className="between">
        <h2>Say it out loud</h2>
        <Mic size={20} />
      </div>
      <p>
        {'scope' in l
          ? 'How would you approach this design? What limits the first version and how would you scale it?'
          : 'Explain ' +
            l.title +
            '. What problem does it solve and when would you choose a different approach?'}
      </p>
      {end ? (
        <div className="between">
          <b className="text-xl tabular-nums" role="timer">
            {Math.floor(remain / 60)}:{String(remain % 60).padStart(2, '0')}
          </b>
          <button className="btn" onClick={() => setEnd(0)}>
            Finish rehearsal
          </button>
        </div>
      ) : (
        <div className="flex gap-2 flex-wrap">
          {[30, 120].map((t) => (
            <button
              key={t}
              className="btn"
              onClick={() => {
                setRemain(t)
                setEnd(Date.now() + t * 1000)
              }}
            >
              <Play />
              {t === 30 ? 'Practice 30 seconds' : 'Practice 2 minutes'}
            </button>
          ))}
        </div>
      )}
      <small>Timed self-practice. No audio is recorded.</small>
      {!end && (
        <div className="proseLab">
          <h3>30-second answer</h3>
          <p>{oral(l).short}</p>
          <h3>Two-minute rehearsal</h3>
          <p className="preserve">{oral(l).long}</p>
          <small>
            Trace the path and explain one failure as you speak. The scripts are pacing guides.
          </small>
        </div>
      )}
    </div>
  )
}
function Answers({ lesson: l }: { lesson: Item }) {
  const [show, set] = useState(false)
  return (
    <div className="stack">
      <SpeakingDrill lesson={l} />
      <div className="card pad proseLab">
        <h3>Interviewer follow-up</h3>
        <p>{'scope' in l ? l.askDeep : l.question}</p>
        <button className="link" onClick={() => set(!show)}>
          <Play size={15} />
          {show ? 'Hide answer' : 'Reveal answer'}
        </button>
        {show && <div className="inset">{'scope' in l ? l.dive : l.answer}</div>}
      </div>
    </div>
  )
}
export function Lesson({ lesson: l }: { lesson: Item }) {
  const { save, data } = useLab(),
    high = 'scope' in l,
    object = 'file' in l
  const tabs = [
    high ? 'Walkthrough' : 'Lesson',
    object ? 'Class diagram' : 'Diagram',
    ...(object ? ['Implementation'] : []),
    'Interview',
    'Revision',
    'Notes',
  ]
  const [tab, set] = useState(tabs[0])
  useEffect(() => {
    save((d) => ({ recent: [l.id, ...d.recent.filter((x) => x !== l.id)].slice(0, 15) }))
  }, [save, l.id])
  const done = data.done.includes(l.id),
    related = library.filter((a) => a.course === l.course),
    next = related[(related.indexOf(l) + 1) % related.length],
    quiz = quizzes.findIndex((q) => q.topic === l.title)
  return (
    <div className="stack reading">
      <div className="between">
        <Link className="link" to={l.course}>
          <ChevronLeft />
          {names[l.course]}
        </Link>
        <div className="flex gap-2">
          <BookmarkButton lesson={l} />
          <button className="icon" onClick={() => set('Notes')} aria-label="Lesson notes">
            <NotebookPen />
          </button>
        </div>
      </div>
      <div className="pageTitle">
        <h1>{l.title}</h1>
        <div className="flex gap-3 mt-3 flex-wrap items-center">
          <span className="pill">{l.group}</span>
          <small>{l.level}</small>
          <small className="flex items-center gap-1">
            <Clock3 size={14} />
            {l.mins} min
          </small>
        </div>
        {high && (
          <p>Hypothetical interview design. Workload and targets are assumptions for this exercise.</p>
        )}
      </div>
      <div className="tabs">
        {tabs.map((v) => (
          <button key={v} onClick={() => set(v)} className={tab === v ? 'chosen' : ''}>
            {v}
          </button>
        ))}
      </div>
      {tab === 'Walkthrough' && high && <Walkthrough l={l} />}
      {tab === 'Lesson' && !high && (
        <>
          <article className="card pad proseLab">
            <h2>{object ? 'Design objective' : 'The idea'}</h2>
            <p className="lead">{l.simple}</p>
            <h3>Why it matters</h3>
            <p>{l.why}</p>
            {!object && (
              <div className="inset">
                <b>Think of it this way</b>
                <p>{l.analogy}</p>
              </div>
            )}
            <h3>How it works</h3>
            <p>{l.how}</p>
          </article>
          <section className="card pad">
            <div className="between mb-4">
              <h2>{object ? 'Class relationships' : 'Step through the flow'}</h2>
              <ExpandDiagram item={l} />
            </div>
            <Diagram lesson={l} />
          </section>
          <article className="card pad proseLab">
            {!object && (
              <>
                <h3>Engineering example</h3>
                <p>{l.example}</p>
                <Snippet code={l.code} label="Illustrative snippet · code or pseudocode" />
              </>
            )}
            <h3>{object ? 'Extending the design' : 'When it fits'}</h3>
            <p>{l.use}</p>
            <h3>{object ? 'Scope and limitations' : 'Costs and alternatives'}</h3>
            <p>{l.cost}</p>
            {!object ? (
              <div className="inset">
                <b>Common mistake</b>
                <p>{l.mistake}</p>
              </div>
            ) : (
              <button
                className="btn primary"
                onClick={() => {
                  set('Implementation')
                  window.scrollTo(0, 0)
                }}
              >
                View runnable code
                <ArrowRight />
              </button>
            )}
          </article>
          {!object && (
            <button
              className="btn"
              onClick={() => {
                set('Interview')
                window.scrollTo(0, 0)
              }}
            >
              <Mic />
              Practice speaking
            </button>
          )}
        </>
      )}
      {(tab === 'Diagram' || tab === 'Class diagram') && (
        <section className="card pad">
          <div className="between mb-5">
            <h2>{tab}</h2>
            <ExpandDiagram item={l} />
          </div>
          <Diagram lesson={l} />
        </section>
      )}
      {tab === 'Implementation' && object && (
        <section className="card pad stack">
          <h2>Run the exercise</h2>
          <p>
            Download the Java source and run its built-in checks with assertions enabled. The example
            uses a single process and needs no external services.
          </p>
          <Snippet label="JDK 21 · terminal" code={'java -ea ' + l.file + '.java'} />
          <Snippet code={l.code} file={l.file + '.java'} label="Java" />
          {l.go && (
            <>
              <Snippet code={'go run ' + l.file + '.go'} label="Terminal" />
              <Snippet label="Go" code={l.go} file={l.file + '.go'} />
            </>
          )}
        </section>
      )}
      {tab === 'Interview' && <Answers lesson={l} />}
      {tab === 'Revision' && (
        <div className="card pad proseLab">
          <h2>Quick revision</h2>
          {(high
            ? [l.need, l.flow, l.issue, l.failure, l.trade]
            : [l.simple, l.use, l.cost, l.answer]
          ).map((v, i) => (
            <p key={i}>
              <b>{i + 1}. </b>
              {v}
            </p>
          ))}
        </div>
      )}
      {tab === 'Notes' && <LessonNote l={l} />}
      {(tab === 'Revision' || tab === 'Lesson') && quiz !== -1 && (
        <section className="card pad">
          <h2>Check your understanding</h2>
          <QuizCard index={quiz} />
        </section>
      )}
      <div className="between flex-wrap">
        <button
          className={'btn ' + (done ? 'selected' : 'primary')}
          onClick={() => save({ done: toggle(data.done, l.id) }, true)}
        >
          <Check />
          {done ? 'Completed · undo' : 'Mark complete'}
        </button>
        <Link className="link" to={next.id}>
          Next · {next.title}
          <ChevronRight />
        </Link>
      </div>
      <ReferenceList l={l} />
    </div>
  )
}
