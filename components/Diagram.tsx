import { useState, useMemo, useSyncExternalStore } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  Position,
  MarkerType,
  type Node,
  type Edge,
} from '@xyflow/react'
import {
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Database,
  Server,
  Activity,
  UserRound,
  Box,
  Network,
  AlertTriangle,
  Maximize2,
  BookOpen,
} from 'lucide-react'
import { messagesFor } from '@/lib/flow'
import { Link, useLab } from '@/lib/state'
import { library, find, byTitle, names, type Item, type ObjectLesson } from '@/lib/catalog'
function member(d: ObjectLesson, name: string) {
  const pattern = new RegExp(
    '(?:class|interface|record|enum) ' + name + '(?:<[^>]+>)?\\s*(?:\\(([^)]*)\\))?\\s*\\{([^}]*)'
  )
  const match = d.code.match(pattern)
  const kind =
    ['Runnable', 'LongSupplier', 'Consumer'].includes(name) || d.code.includes('interface ' + name)
      ? 'interface'
      : d.code.includes('record ' + name)
        ? 'record'
        : d.code.includes('enum ' + name)
          ? 'enum'
          : 'class'
  const methods = [
    ...d.code.matchAll(
      /(?:synchronized |public |private |static |final )*(?:[a-zA-Z]+(?:<[^()]+>)?) (\w+)\([^()]*\) \{/g
    ),
  ]
    .map((m) => m[1])
    .filter((m) => m !== name && m !== 'main' && !['if', 'for', 'switch', 'catch'].includes(m))
  const builtins: Record<string, string> = {
    Runnable: 'run()',
    LongSupplier: 'getAsLong()',
    Consumer: 'accept()',
    LinkedHashMap: 'get() · put()',
  }
  const fields = match?.[1]
    ?.replace(/<[^>]+>/g, '')
    ?.split(',')
    .map((x) => x.trim().split(' ').at(-1))
    .join(' · ')
  const declared: Record<string, string> = {
    Bank: 'authorize() · debit() · reverse()',
    Car: 'stops · floor · tick()',
    Phase: 'EMPTY · PIN · READY',
    Status: 'PLAYING · X_WINS · O_WINS · DRAW',
    Move: 'from · to · promotion',
    LogPipeline: 'routes · clock · log()',
    Chess: 'board · move() · check() · hasLegalMove()',
    ATM: 'insert() · verify() · withdraw() · eject()',
    Library: 'add() · reserve() · borrow() · giveBack()',
    TaskScheduler: 'schedule() · cancel() · runDue()',
    Expenses: 'recordExpense() · balances()',
    Vending: 'stock() · insert() · buy() · cancel()',
  }
  return [
    kind,
    declared[name] ||
      fields ||
      builtins[name] ||
      (name === d.file
        ? [...new Set(methods)]
            .slice(-3)
            .map((m) => m + '()')
            .join(' · ')
        : match?.[2]?.trim().split(/[;{]/)[0]?.trim().slice(0, 44)) ||
      name,
  ]
}
export function routesFor(l: Item, mode: string) {
  if ('initial' in l)
    return (mode === 'Initial' ? l.initial : mode === 'Read path' ? l.read : l.scaled)
      .split('~')
      .map((s) => s.split('>'))
  if ('file' in l) {
    const [root, children] = l.path.split('>')
    return children.split(',').map((c) => [root, c])
  }
  return [l.path.split('>')]
}
function diagramData(l: Item, paths: string[][], selected: number, fail: boolean, narrow: boolean) {
  const cls = 'file' in l
  const flat = paths.flat()
  const edges: Edge[] = [],
    nodes: Node[] = []
  let idx = 0
  paths.forEach((path, r) => {
    path.forEach((name, j) => {
      const pos = idx++,
        id = String(pos),
        active = selected === pos
      const Icon = /db|store|sql|cache|data|shard|index|log|table|ledger|replica/i.test(name)
        ? Database
        : /user|caller|app$|client|phone|browser|editor|viewer/i.test(name)
          ? UserRound
          : /router|balancer|proxy|gateway/i.test(name)
            ? Network
            : cls
              ? Box
              : Server
      const info = 'file' in l ? member(l, name) : []
      if (!(cls && r > 0 && j === 0)) {
        nodes.push({
          id,
          type: cls && j ? 'output' : j === 0 ? 'input' : j === path.length - 1 ? 'output' : 'default',
          sourcePosition: narrow && !cls ? Position.Bottom : Position.Right,
          targetPosition: narrow && !cls ? Position.Top : Position.Left,
          position:
            narrow && !cls
              ? { x: r * 158, y: j * 117 }
              : cls
                ? { x: j * 275, y: (j ? r : (paths.length - 1) / 2) * 126 }
                : { x: j * 184, y: r * 132 },
          data: {
            label: (
              <span className="nodeBody">
                {cls ? <small>«{info[0]}»</small> : <Icon size={21} />}
                <b>{name}</b>
                {cls && <small>{info[1]}</small>}
              </span>
            ),
          },
          className: (cls ? 'classBox ' : '') + (active ? (fail ? 'fault' : 'lit') : ''),
        })
      }
      if (j > 0) {
        edges.push({
          id: 'e' + id,
          source: cls ? '0' : String(pos - 1),
          target: id,
          type: cls ? 'bezier' : 'smoothstep',
          animated: active && !fail,
          markerEnd: { type: MarkerType.ArrowClosed, width: 17, height: 17, color: '#668cfa' },
          style: { stroke: active && fail ? '#de5162' : '#7397ef', strokeWidth: active ? 2.6 : 1.7 },
        })
      }
    })
  })
  return { nodes, edges, flat }
}
function Sequence({
  paths,
  messages,
  index,
  select,
}: {
  paths: string[][]
  messages: string[][]
  index: number
  select: (v: number) => void
}) {
  return (
    <div className="seq">
      {paths.map((steps, r) => {
        const w = steps.length * 155,
          h = steps.length * 42 + 90,
          base = paths.slice(0, r).flat().length
        return (
          <svg
            role="img"
            aria-label={'Sequence ' + steps.join(' to ')}
            key={r}
            width={w}
            height={h}
            viewBox={'0 0 ' + w + ' ' + h}
          >
            <defs>
              <marker
                id={'arrow' + r}
                markerWidth="7"
                markerHeight="7"
                refX="6"
                refY="3.5"
                orient="auto"
              >
                <path fill="#5585fa" d="M0 0 7 3.5 0 7Z" />
              </marker>
            </defs>
            {steps.map((s, i) => {
              const x = i * 155 + 77,
                y = 46 + i * 42
              return (
                <g key={i} onClick={() => select(base + i)} style={{ cursor: 'pointer' }}>
                  <rect
                    x={x - 72}
                    y="6"
                    width="144"
                    height="38"
                    rx="7"
                    fill={index === base + i ? '#285bee' : 'var(--paper)'}
                    stroke="#789afa"
                  />
                  <text
                    x={x}
                    y="30"
                    fontSize={s.length > 19 ? 10 : 12}
                    fontWeight="600"
                    textAnchor="middle"
                    fill={index === base + i ? 'white' : 'var(--ink)'}
                  >
                    {s}
                  </text>
                  <path d={'M' + x + ' 44V' + (h - 15)} stroke="var(--dim)" strokeDasharray="4 4" />
                  {i > 0 && (
                    <>
                      <path
                        d={'M' + (x - 155) + ' ' + y + 'h152'}
                        stroke="#5585fa"
                        strokeWidth={index === base + i ? 3 : 1.5}
                        markerEnd={'url(#arrow' + r + ')'}
                      />
                      <text
                        x={x - 77}
                        y={y - 7}
                        fontSize={messages[r][i - 1].length > 18 ? 10 : 12}
                        textAnchor="middle"
                        fill="var(--muted)"
                      >
                        {i}. {messages[r][i - 1]}
                      </text>
                    </>
                  )}
                </g>
              )
            })}
          </svg>
        )
      })}
    </div>
  )
}
function observeWidth(update: () => void) {
  const media = window.matchMedia('(max-width:620px)')
  media.addEventListener('change', update)
  return () => media.removeEventListener('change', update)
}
function Graph({ lesson: l, mode }: { lesson: Item; mode: string }) {
  const { data } = useLab()
  const [index, select] = useState(0),
    [seq, setSeq] = useState(false),
    [fail, setFail] = useState(false),
    [reset, setReset] = useState(0)
  const paths = useMemo(() => routesFor(l, mode), [l, mode])
  const narrow = useSyncExternalStore(
    observeWidth,
    () => window.matchMedia('(max-width:620px)').matches,
    () => false
  )
  const messages = messagesFor(l, mode, paths)
  const { nodes, edges, flat } = useMemo(
    () => diagramData(l, paths, index, fail, narrow),
    [l, paths, index, fail, narrow]
  )
  const ids = nodes.map((n) => Number(n.id)),
    pos = ids.indexOf(index)
  const row = paths.find((_, i) => paths.slice(0, i + 1).flat().length > index)!,
    current = flat[index]
  const lane = paths.indexOf(row),
    column = index - paths.slice(0, lane).flat().length
  const action = messages[lane][Math.max(0, column - 1)]
  const height =
    narrow && !('file' in l)
      ? Math.min(535, Math.max(...paths.map((p) => p.length)) * 110 + 45)
      : Math.min(480, Math.max(270, paths.length * 125 + 95))
  const context =
    'scope' in l ? (mode === 'Initial' ? l.flow : mode === 'Read path' ? l.flow : l.dive) : l.how
  const detail =
    context.split(/(?<=\.) /).find((s) =>
      current
        .toLowerCase()
        .split(/[^a-z]+/)
        .filter((w) => w.length > 3)
        .some((w) => s.toLowerCase().includes(w))
    ) || context
  const next = (delta: number) => select(ids[(pos + delta + ids.length) % ids.length])
  return (
    <>
      <div className="between flex-wrap mb-3">
        <div className="flex gap-2 flex-wrap">
          {!('file' in l) && (
            <button className={'btn ' + (seq ? 'selected' : '')} onClick={() => setSeq(!seq)}>
              <Activity />
              {seq ? 'Architecture' : 'Sequence diagram'}
            </button>
          )}
          <button className={'btn ' + (fail ? 'danger' : '')} onClick={() => setFail(!fail)}>
            <AlertTriangle />
            {fail ? 'Show normal flow' : 'Failure scenario'}
          </button>
        </div>
        {!seq && (
          <button
            className="icon"
            aria-label="Reset diagram"
            onClick={() => {
              setReset(reset + 1)
              select(0)
            }}
          >
            <RotateCcw />
          </button>
        )}
      </div>
      {seq ? (
        <Sequence paths={paths} messages={messages} index={index} select={select} />
      ) : (
        <div className="graph" style={{ height }}>
          <ReactFlow
            key={reset + String(narrow)}
            nodes={nodes}
            edges={edges}
            nodesDraggable={false}
            nodesConnectable={false}
            onNodeClick={(_, n) => select(Number(n.id))}
            fitView
            fitViewOptions={{ padding: 0.14, maxZoom: 1.18 }}
            minZoom={0.15}
            maxZoom={2.5}
            className={data.dark ? 'dark' : 'light'}
            zoomOnScroll={false}
            preventScrolling={false}
            deleteKeyCode={null}
          >
            <Background gap={17} color="var(--line)" />
            <Controls showInteractive={false} />
          </ReactFlow>
        </div>
      )}
      <div className="inset mt-3">
        <div className="between">
          <b>
            {pos + 1} / {nodes.length} · {current}
          </b>
          <div className="flex">
            <button className="icon" onClick={() => next(-1)} aria-label="Previous step">
              <ArrowLeft />
            </button>
            <button className="icon" onClick={() => next(1)} aria-label="Next step">
              <ArrowRight />
            </button>
          </div>
        </div>
        {!('file' in l) && action !== row[Math.max(1, column)] && (
          <div className="mb-2 highlight font-medium">
            {column === 0 ? 'First action' : row[column - 1] + ' → ' + current} · {action}
          </div>
        )}
        {fail ? (
          <p className="bad">
            {'failure' in l
              ? l.askFault + ' ' + l.failure
              : 'mistake' in l
                ? l.mistake + ' ' + l.answer
                : l.cost + ' ' + l.answer}
          </p>
        ) : (
          <>
            <small>
              {'file' in l
                ? pos
                  ? l.file + ' uses ' + current
                  : 'Main class · collaborators shown on the right'
                : row.join(' → ')}
            </small>
            <p className="mt-2">{detail}</p>
          </>
        )}
      </div>
    </>
  )
}
export function Diagram({ lesson: l, initialMode = 'Initial' }: { lesson: Item; initialMode?: string }) {
  const [mode, setMode] = useState(initialMode)
  return (
    <div className="diagram">
      {'scope' in l && (
        <div className="tabs mb-4">
          {['Initial', 'Scaled', 'Read path', 'Schema'].map((t) => (
            <button key={t} className={mode === t ? 'chosen' : ''} onClick={() => setMode(t)}>
              {t === 'Scaled' ? 'Scaled / write' : t}
            </button>
          ))}
        </div>
      )}
      {mode === 'Schema' && 'schema' in l ? (
        <div className="stack">
          {l.schema.split(' / ').map((s) => (
            <div className="inset" key={s}>
              <b className="flex gap-2 items-center">
                <Database size={17} />
                {s.split('(')[0]}
              </b>
              <code>{s.slice(s.indexOf('(') + 1, -1)}</code>
            </div>
          ))}
          <p>{l.flow}</p>
        </div>
      ) : (
        <Graph lesson={l} mode={mode} key={l.id + mode} />
      )}
      {[
        'Consistent Hashing',
        'Sharding',
        'Kafka',
        'Consumer Groups',
        'Replication',
        'Read Replicas',
        'Load Balancing',
      ].includes(l.title) && <Lab title={l.title} />}
    </div>
  )
}
function Lab({ title }: { title: string }) {
  const [value, set] = useState(title === 'Consistent Hashing' ? 35 : 1),
    [n, count] = useState(
      title === 'Load Balancing' ? 0 : title === 'Replication' || title === 'Read Replicas' ? 1 : 2
    ),
    [add, toggle] = useState(false),
    [reads, send] = useState([0, 0, 0])
  const tokens = add ? [10, 40, 70, 90] : [10, 70, 90],
    owner = tokens.find((x) => x >= value) ?? 10
  const k = title === 'Kafka' || title === 'Consumer Groups'
  return (
    <div className="stack mt-5 inset">
      <h3>{title} lab</h3>
      {title === 'Consistent Hashing' ? (
        <div className="labGrid">
          <svg viewBox="0 0 240 240" width="230">
            <circle cx="120" cy="120" r="84" stroke="#97b0f0" fill="none" strokeWidth="3" />
            {tokens.map((t) => (
              <g
                key={t}
                transform={
                  'translate(' +
                  (120 + 84 * Math.sin((t * Math.PI) / 50)) +
                  ' ' +
                  (120 - 84 * Math.cos((t * Math.PI) / 50)) +
                  ')'
                }
              >
                <circle r="18" fill={t === owner ? '#2559ed' : '#a9bde8'} />
                <text textAnchor="middle" y="5" fill={t === owner ? 'white' : '#132444'}>
                  {t}
                </text>
              </g>
            ))}
            <circle
              cx={120 + 84 * Math.sin((value * Math.PI) / 50)}
              cy={120 - 84 * Math.cos((value * Math.PI) / 50)}
              r="6"
              fill="#f59e0b"
              stroke="white"
            />
            <text x="120" y="125" textAnchor="middle" fill="var(--ink)">
              Owner {owner}
            </text>
          </svg>
          <div>
            <label>
              Key hash · {value}
              <input
                type="range"
                min={0}
                max={99}
                value={value}
                onChange={(e) => set(+e.target.value)}
              />
            </label>
            <button className="btn my-3" onClick={() => toggle(!add)}>
              {add ? 'Remove' : 'Add'} token 40
            </button>
            <p>
              Follow the orange key clockwise. Only keys in (10, 40] change owner when token 40 joins.
            </p>
          </div>
        </div>
      ) : title === 'Sharding' || k ? (
        <>
          <label>
            {k ? 'Consumer count' : 'Shard count'} · {n}
            <input type="range" min={1} max={6} value={n} onChange={(e) => count(+e.target.value)} />
          </label>
          <div className="grid gap-2">
            {Array.from({ length: k ? 4 : n }, (_, i) => (
              <div className="card p-3 flex items-center gap-3 flex-wrap" key={i}>
                <b>
                  {k ? 'Partition ' : 'Shard '}
                  {i}
                </b>
                {Array.from({ length: 12 }, (_, x) => x)
                  .filter((x) => x % (k ? 4 : n) === i)
                  .map((x) => (
                    <span key={x} className="pill">
                      {k ? 'Event ' : 'Key '}
                      {x}
                    </span>
                  ))}
                {k && <span>→ Consumer {(i % n) + 1}</span>}
              </div>
            ))}
          </div>
          <p>
            {k
              ? 'Four fixed partitions assigned round-robin in one example group. Order is local to a partition. ' +
                Math.max(0, n - 4) +
                ' idle consumers.'
              : 'Integer key modulo shard count. Watch how many keys move when the divisor changes.'}
          </p>
        </>
      ) : title === 'Load Balancing' ? (
        <>
          <div className="flex gap-2 flex-wrap">
            {reads.map((r, i) => (
              <span className={'btn ' + (add && i === 1 ? 'danger' : '')} key={i}>
                API {i + 1} · {add && i === 1 ? 'offline' : r + (r === 1 ? ' request' : ' requests')}
              </span>
            ))}
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              className="btn primary"
              onClick={() => {
                const active = add ? [0, 2] : [0, 1, 2]
                const target = active[n % active.length]
                send(reads.map((r, i) => r + Number(i === target)))
                count(n + 1)
              }}
            >
              Send request
            </button>
            <button
              className="btn"
              onClick={() => {
                toggle(!add)
                count(0)
              }}
            >
              {add ? 'Restore' : 'Disable'} API 2
            </button>
          </div>
          <p>
            Round robin skips unhealthy instances. The counts show assignments. Long requests can keep a
            pod busy after the next turn.
          </p>
        </>
      ) : (
        <>
          <div className="flex gap-3 flex-wrap">
            <span className="pill">Primary · v{value}</span>
            <span>→</span>
            <span className="pill">Replica · v{n}</span>
          </div>
          <div className="flex gap-3">
            <button className="btn" onClick={() => set(value + 1)}>
              Commit write
            </button>
            <button className="btn primary" onClick={() => count(value)}>
              Replay log
            </button>
          </div>
          <p>
            The replica is {value - n} {value - n === 1 ? 'version' : 'versions'} behind. An asynchronous
            commit can finish before replay.
          </p>
        </>
      )}
    </div>
  )
}
export function Playground() {
  const { route, go } = useLab(),
    l =
      find(new URLSearchParams(route.split('?')[1]).get('topic') || '') || byTitle('Consistent Hashing')
  return (
    <div className="stack">
      <div className="pageTitle">
        <h1>Architecture Playground</h1>
        <p>
          Select a component, pan the canvas, or step through each path. Use the zoom buttons to inspect
          a detail.
        </p>
      </div>
      <select
        aria-label="Diagram topic"
        value={l.id}
        onChange={(e) => go('playground?topic=' + e.target.value)}
      >
        {Object.entries(names).map(([key, label]) => (
          <optgroup key={key} label={label}>
            {library
              .filter((x) => x.course === key)
              .map((item) => (
                <option value={item.id} key={item.id}>
                  {item.title}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
      <div className="flex flex-wrap gap-2">
        {[
          'Load Balancing',
          'Replication',
          'Sharding',
          'Consistent Hashing',
          'Kafka',
          'URL Shortener',
        ].map((t) => (
          <Link key={t} className="btn" to={'playground?topic=' + byTitle(t).id}>
            {t}
          </Link>
        ))}
      </div>
      <section className="card pad">
        <div className="between mb-5">
          <h2>{l.title}</h2>
          <Link className="link" to={l.id}>
            <BookOpen />
            Open lesson
          </Link>
        </div>
        <Diagram key={l.id} lesson={l} />
      </section>
    </div>
  )
}
export function ExpandDiagram({ item }: { item: Item }) {
  return (
    <Link className="link" to={'playground?topic=' + item.id}>
      <Maximize2 />
      Playground
    </Link>
  )
}
