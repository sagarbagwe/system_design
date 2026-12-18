import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronRight, Eye, Layers3, RotateCcw } from 'lucide-react'
import { dateKey, find, names, type Item } from '@/lib/catalog'
import { dailyRound, grade, promptFor, schedule } from '@/lib/review'
import { Link, useLab } from '@/lib/state'

const duration = (due: string, today: string) => {
  const days = (Date.parse(due) - Date.parse(today)) / 86400000
  return days === 1 ? 'Tomorrow' : 'In ' + days + ' days'
}

export function ReviewLink() {
  const { data, today } = useLab()
  const { ids, ratings } = dailyRound(data, today)
  const complete = ratings.length === ids.length
  return (
    <Link className="card hovercard reviewLink tone2" to="flashcards?mode=daily">
      <span className="tile">{complete ? <Check /> : <Layers3 />}</span>
      <div className="flex-1">
        <h3>{complete ? 'Daily review complete' : 'Daily review'}</h3>
        <small>
          {complete
            ? 'See your results'
            : ratings.length
              ? 'Continue with ' + find(ids[ratings.length])?.title
              : 'Practice recall in ' + ids.length + (ids.length === 1 ? ' card' : ' cards')}
        </small>
      </div>
      <div className="reviewCount">
        <small>
          {ratings.length} / {ids.length}
        </small>
        <div className="meter">
          <div style={{ width: (complete ? 100 : (ratings.length / ids.length) * 100) + '%' }} />
        </div>
      </div>
      <ChevronRight size={18} />
    </Link>
  )
}

function Recall({ item, today }: { item: Item; today: string }) {
  const { data, save } = useLab()
  const [revealed, reveal] = useState(false)
  const { question, answer } = promptFor(item)
  const previous = data.reviews?.cards[item.id]
  function rate(good: boolean) {
    save((d) => grade(d, item.id, dateKey(), good, true), true)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  return (
    <>
      <div className="between flex-wrap">
        <span className="pill">{names[item.course]}</span>
        <small>
          {data.weak.includes(item.id) ? 'Weak topic' : previous ? 'Scheduled review' : item.level}
        </small>
      </div>
      <div className="recallPrompt">
        <h3>{item.title}</h3>
        <h2>{question}</h2>
      </div>
      {revealed ? (
        <>
          <div className="stack" role="status">
            <h3>Sample answer</h3>
            <p className="recallAnswer">{answer}</p>
            <Link to={item.id} className="link">
              Study {item.title}
              <ArrowRight />
            </Link>
          </div>
          <div className="gradeButtons">
            <button className="btn" onClick={() => rate(false)}>
              <span>
                <RotateCcw />
                Review again
              </span>
              <small>Tomorrow</small>
            </button>
            <button className="btn primary" onClick={() => rate(true)}>
              <span>
                <Check />
                Got it
              </span>
              <small>{duration(schedule(previous, today, true).due, today)}</small>
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="text-center">Try answering aloud before you check.</p>
          <button className="btn primary" onClick={() => reveal(true)}>
            <Eye />
            Reveal answer
          </button>
        </>
      )}
    </>
  )
}

export function DailyReview() {
  const { data, today, save } = useLab()
  const { ids, ratings } = dailyRound(data, today)
  useEffect(() => {
    if (!today || data.reviews?.round?.day === today) return
    save((d) => {
      const round = dailyRound(d, today)
      return round.ids.length ? { reviews: { cards: d.reviews?.cards ?? {}, round } } : {}
    })
  }, [today, data.reviews?.round?.day, save])
  const current = find(ids[ratings.length])
  const misses = ratings.filter((r) => !r).length
  return (
    <div className="studyCard stack">
      <Link to="flashcards" className="link">
        <ArrowLeft />
        All flashcards
      </Link>
      <div className="between">
        <h1>Daily review</h1>
        <small aria-live="polite">
          {current ? 'Card ' + (ratings.length + 1) + ' of ' + ids.length : 'Complete'}
        </small>
      </div>
      <div className="reviewSteps" aria-hidden="true">
        {ids.map((id, i) => (
          <span
            key={id}
            className={i === ratings.length ? 'current' : i < ratings.length ? 'filled' : ''}
          />
        ))}
      </div>
      <section className="card pad stack" aria-live="polite">
        {!today ? (
          <p>Preparing cards…</p>
        ) : current ? (
          <Recall item={current} today={today} key={today + current.id} />
        ) : (
          <>
            <div className="recallPrompt tone2">
              <span className="tile">
                <Check />
              </span>
              <h2>
                {ids.length
                  ? ratings.length - misses + ' of ' + ids.length + ' recalled'
                  : 'All caught up'}
              </h2>
              <p>
                {misses
                  ? (misses === 1 ? 'One card is' : misses + ' cards are') + ' due again tomorrow.'
                  : 'Come back tomorrow for your next review.'}
              </p>
            </div>
            {ids.length > 0 && (
              <div>
                {ids.map((id, i) => (
                  <Link to={id} className="row" key={id}>
                    {ratings[i] ? <Check size={18} /> : <RotateCcw size={18} />}
                    <div className="flex-1">
                      {find(id)?.title}
                      <small>{ratings[i] ? 'Recalled' : 'Review again'}</small>
                    </div>
                    <ChevronRight size={17} />
                  </Link>
                ))}
              </div>
            )}
            <Link className="btn primary" to="progress">
              View progress
              <ArrowRight />
            </Link>
          </>
        )}
      </section>
      <small>
        Weak topics and due cards come first. Each successful scheduled review increases the interval, up
        to 30 days. A missed card returns to a one-day interval.
      </small>
    </div>
  )
}
