'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  LayoutDashboard,
  Map,
  BookOpen,
  Network,
  CodeXml,
  Blocks,
  Layers,
  Mic,
  LibraryBig,
  Layers3,
  FileText,
  NotebookPen,
  ChartNoAxesColumn,
  Bookmark,
  Settings,
  Search,
  Moon,
  Sun,
  PanelLeft,
  Flame,
  ChevronDown,
  X,
  Menu,
  ArrowRight,
  Download,
  Upload,
  Check,
  Compass,
  type LucideIcon,
} from 'lucide-react'
import { Link, useLab, validRecord, type RecordBook } from '@/lib/state'
import { library, find, streak, names, type Course } from '@/lib/catalog'
import Dashboard from './Dashboard'
import { Catalog, Lesson } from './Learn'
import { Practice, Mock } from './Practice'
import { Tools } from './Tools'
import { Playground } from './Diagram'
export const nav: [string, [string, string, LucideIcon][]][] = [
  [
    '',
    [
      ['', 'Dashboard', LayoutDashboard],
      ['roadmap', 'Learning Roadmap', Map],
    ],
  ],
  [
    'Learn',
    [
      ['fundamentals', 'Fundamentals', BookOpen],
      ['high-level-design', 'High Level Design', Network],
      ['low-level-design', 'Low Level Design', CodeXml],
      ['design-patterns', 'Design Patterns', Blocks],
    ],
  ],
  [
    'Practice',
    [
      ['playground', 'Architecture Playground', Layers],
      ['mock', 'Mock Interviews', Mic],
      ['questions', 'Question Bank', LibraryBig],
      ['flashcards', 'Flashcards', Layers3],
    ],
  ],
  [
    'My library',
    [
      ['cheat-sheets', 'Cheat Sheets', FileText],
      ['bookmarks', 'Bookmarks', Bookmark],
      ['notes', 'My Notes', NotebookPen],
      ['progress', 'Progress Tracker', ChartNoAxesColumn],
    ],
  ],
]
const pages = nav.flatMap((g) => g[1])
function Content({ path }: { path: string }) {
  const { route } = useLab()
  if (!path) return <Dashboard />
  if (Object.hasOwn(names, path)) return <Catalog course={path as Course} />
  const item = find(path)
  if (item) return <Lesson lesson={item} />
  if (path === 'playground') return <Playground />
  if (path === 'mock') return <Mock />
  if (['questions', 'flashcards'].includes(path)) return <Practice bank={path === 'questions'} />
  if (pages.some((p) => p[0] === path)) return <Tools page={path} />
  return (
    <div className="card pad">
      <h1>Page unavailable</h1>
      <p>{route}</p>
      <Link className="link" to="">
        Back to dashboard
      </Link>
    </div>
  )
}
export function Modal({ title, children }: { title: string; children: ReactNode }) {
  const { open } = useLab(),
    ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={() => open('')}
      onClick={(e) => {
        if (e.target === ref.current) open('')
      }}
      aria-label={title}
    >
      <div className="pad">
        <div className="between mb-4">
          <h2>{title}</h2>
          <button className="icon" onClick={() => open('')} aria-label="Close">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
function SearchPanel() {
  const { data, go } = useLab(),
    [q, set] = useState('')
  const all = [
    ...pages.map(([url, title]) => ({ url, title, tag: 'Page', body: '' })),
    ...data.notes.map((n) => ({ url: 'notes?note=' + n.id, title: n.title, tag: 'Note', body: n.body })),
    ...library.map((l) => ({
      url: l.id,
      title: l.title,
      tag: names[l.course],
      body: Object.values(l).join(' '),
    })),
  ]
  const term = q.trim().toLowerCase()
  const results = all
    .filter((r) =>
      term.split(/\s+/).every((t) => (r.title + ' ' + r.tag + ' ' + r.body).toLowerCase().includes(t))
    )
    .sort(
      (a, b) =>
        Number(b.title.toLowerCase().includes(term)) - Number(a.title.toLowerCase().includes(term))
    )
  return (
    <Modal title="Search DesignLab">
      <input
        ref={(el) => {
          if (el) el.focus()
        }}
        placeholder="Search topics, problems, notes…"
        value={q}
        onChange={(e) => set(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && results.length) go(results[0].url)
        }}
      />
      <div className="scrollList mt-3">
        {!results.length && <p>No matches. Try a shorter phrase.</p>}
        {results.map((r) => (
          <Link key={r.url} className="row" to={r.url}>
            <Search size={17} />
            <div className="flex-1">
              {r.title}
              <small>{r.tag}</small>
            </div>
            <ArrowRight size={16} />
          </Link>
        ))}
      </div>
    </Modal>
  )
}
function SettingsPanel() {
  const { data, save, open } = useLab(),
    [status, set] = useState(''),
    [incoming, load] = useState<RecordBook | null>(null)
  return (
    <Modal title="Study settings">
      <div className="stack">
        <label>
          Display name
          <input
            value={data.name}
            maxLength={30}
            placeholder="Your name"
            onChange={(e) => save({ name: e.target.value })}
          />
        </label>
        <label>
          Interview goal
          <select value={data.goal} onChange={(e) => save({ goal: e.target.value })}>
            {['SDE II', 'Senior Software Engineer', 'Staff Software Engineer'].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <button className="btn" onClick={() => save({ dark: !data.dark })}>
          {data.dark ? <Sun /> : <Moon />}Switch to {data.dark ? 'light' : 'dark'} mode
        </button>
        <h3>Study record</h3>
        <p>
          Lessons, practice results, and notes save automatically in this browser. Export a backup to
          move your record between devices.
        </p>
        <div className="flex flex-wrap gap-2">
          <a
            className="btn"
            download="designlab-backup.json"
            href={'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data))}
          >
            <Download />
            Export
          </a>
          <label className="btn cursor-pointer">
            <Upload />
            Import
            <input
              type="file"
              className="sr-only"
              accept=".json"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                if (!f) return
                try {
                  const book = JSON.parse(await f.text())
                  if (!validRecord(book)) throw Error()
                  load(book)
                  set('Replace your current study record with this backup?')
                } catch {
                  load(null)
                  set('Choose a valid DesignLab backup.')
                }
              }}
            />
          </label>
        </div>
        {status && <p>{status}</p>}
        {incoming ? (
          <button
            className="btn primary"
            onClick={() => {
              save(incoming)
              open('')
            }}
          >
            Replace study record
          </button>
        ) : (
          <button className="btn primary" onClick={() => open('')}>
            <Check />
            Done
          </button>
        )}
      </div>
    </Modal>
  )
}
export default function Shell() {
  const { route, data, save, modal, open, today } = useLab(),
    [mobile, show] = useState(false)
  const path = route.split('?')[0],
    title = find(path)?.title || pages.find((p) => p[0] === path)?.[1] || 'DesignLab'
  useEffect(() => {
    document.title = title + ' · DesignLab'
  }, [route, title])
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        open('search')
      }
      if (e.key === 'Escape') show(false)
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [open])
  const count = today ? streak(data.days) : 0
  return (
    <div className={'shell ' + (data.compact ? 'compact ' : '') + (mobile ? 'mobileOpen' : '')}>
      {mobile && <button className="scrim" onClick={() => show(false)} aria-label="Close menu" />}
      <aside
        onClick={(e) => {
          if ((e.target as Element).closest('a, button')) show(false)
        }}
      >
        <Link className="brand" to="">
          <span className="logo" />
          DesignLab
        </Link>
        <nav>
          {nav.map(([label, links]) => (
            <div key={label}>
              {label && <div className="sectionLabel">{label}</div>}
              {links.map(([url, name, Icon]) => (
                <Link
                  to={url}
                  key={url}
                  className={'navitem ' + (path.split('/')[0] === url ? 'active' : '')}
                  label={name}
                >
                  <Icon />
                  <span>{name}</span>
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <button className="navitem settings" onClick={() => open('settings')} aria-label="Settings">
          <Settings />
          <span>Settings</span>
        </button>
      </aside>
      <div className="frame">
        <header>
          <button
            className="icon collapseBtn"
            aria-label="Toggle sidebar"
            onClick={() => save({ compact: !data.compact })}
          >
            <PanelLeft />
          </button>
          <button className="icon menuBtn" aria-label="Open menu" onClick={() => show(true)}>
            <Menu />
          </button>
          <span className="divider hideSmall" />
          <button className="search" onClick={() => open('search')} aria-label="Search">
            <Search />
            <span>Search lessons, problems, and more...</span>
            <kbd>⌘ K</kbd>
          </button>
          <div className="flex-1" />
          <Link className="streak" to="progress">
            <Flame size={19} strokeWidth={2.2} />
            {count} day streak
          </Link>
          <span className="divider" />
          <button
            className="icon"
            aria-label="Toggle theme"
            title="Toggle theme"
            onClick={() => save({ dark: !data.dark })}
          >
            {data.dark ? <Sun /> : <Moon />}
          </button>
          <button className="profile" aria-label="Profile settings" onClick={() => open('settings')}>
            <span className="avatar">
              {data.name ? (
                data.name
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()
              ) : (
                <Compass size={22} />
              )}
            </span>
            <ChevronDown size={16} />
          </button>
        </header>
        <main>
          <Content key={route} path={path} />
        </main>
      </div>
      {modal === 'search' && <SearchPanel />}
      {modal === 'settings' && <SettingsPanel />}
    </div>
  )
}
