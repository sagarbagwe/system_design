import { ReviewLink } from './Review'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Network,
  CodeXml,
  Blocks,
  CalendarDays,
  Clock3,
  ChartNoAxesColumn,
  Mic,
  Layers3,
  Workflow,
  ChevronRight,
  Zap,
  Target,
  GraduationCap,
} from 'lucide-react'
import { Link, useLab } from '@/lib/state'
import { courses, names, library, progress, byTitle, chooseDaily, quizzes, find } from '@/lib/catalog'
import { QuizCard } from './Practice'
export const pathIcons = [BookOpen, Network, CodeXml, Blocks]
export default function Dashboard() {
  const { data, today } = useLab()
  const current = data.recent.find((id) => !data.done.includes(id))
  const lesson =
    (current && find(current)) ||
    data.weak.map(find).find(Boolean) ||
    [byTitle('Load Balancing'), ...library].find((l) => !data.done.includes(l.id)) ||
    library[0]
  const daily = today ? chooseDaily(today) : 21
  const featured = lesson.title === 'Load Balancing'
  return (
    <>
      <div className="between dashTitle">
        <h1>{data.name ? 'Welcome back, ' + data.name : 'Dashboard'}</h1>
        <span className="date">
          <CalendarDays size={16} />
          {today &&
            new Date(today + 'T12:00').toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
        </span>
      </div>
      <section className="hero">
        <div className="heroText">
          <div className="eyebrow">
            <GraduationCap size={19} />
            {current
              ? 'Continue learning'
              : data.weak.includes(lesson.id)
                ? 'Review a weak topic'
                : 'Recommended lesson'}
          </div>
          <h2>{lesson.title}</h2>
          <p>
            {featured
              ? 'Learn how to distribute traffic across servers to improve performance, reliability, and availability.'
              : 'simple' in lesson
                ? lesson.simple
                : lesson.scope}
          </p>
          <div className="heroFoot">
            <Link to={lesson.id} className="btn primary">
              {current ? 'Resume lesson' : 'Start lesson'}
              <ArrowRight />
            </Link>
            <span>
              <Clock3 />
              {lesson.mins} min
            </span>
            <span>
              <ChartNoAxesColumn />
              {lesson.level}
            </span>
          </div>
        </div>
      </section>
      <div className="mt-5">
        <ReviewLink />
      </div>
      <div className="between learningHeading">
        <h2>Learning paths</h2>
        <Link className="link" to="roadmap">
          View roadmap <ArrowRight />
        </Link>
      </div>
      <div className="grid paths">
        {courses.map((course, i) => {
          const Icon = pathIcons[i],
            items = library.filter((l) => l.course === course),
            pct = progress(items, data.done)
          return (
            <Link key={course} to={course} className={'card path hovercard tone' + i}>
              <div className="between">
                <span className="tile">
                  <Icon />
                </span>
                <ArrowUpRight size={19} />
              </div>
              <h3>{names[course]}</h3>
              <div className="between stats">
                <span>
                  {items.length} {['lessons', 'problems', 'lessons', 'patterns'][i]}
                </span>
                <b>{pct}%</b>
              </div>
              <div className="meter">
                <div style={{ width: pct + '%' }} />
              </div>
            </Link>
          )
        })}
      </div>
      <div className="dashBottom">
        <section className="card pad challenge">
          <div className="between">
            <h2 className="inlineTitle">
              <Target className="text-blue-500" />
              Daily challenge
            </h2>
            <span className="pill tone3">{byTitle(quizzes[daily].topic).level}</span>
          </div>
          <QuizCard index={daily} key={daily} compact />
        </section>
        <section className="card pad quick">
          <h2 className="inlineTitle">
            <Zap className="text-amber-500" />
            Quick practice
          </h2>
          {[Mic, Layers3, Workflow].map((Icon, i) => (
            <Link
              key={i}
              className={'row tone' + [1, 2, 0][i]}
              to={['mock', 'flashcards', 'playground'][i]}
            >
              <span className="tile">
                <Icon />
              </span>
              <div className="flex-1">
                {['Mock interview', 'Flashcards', 'Architecture playground'][i]}
                <small>
                  {['Practice a 45-minute interview', 'Review key concepts', 'Explore request flows'][i]}
                </small>
              </div>
              <ChevronRight size={17} />
            </Link>
          ))}
        </section>
      </div>
    </>
  )
}
