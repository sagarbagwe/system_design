import { readFileSync, writeFileSync, existsSync } from 'node:fs'
const read = (f) => readFileSync(f, 'utf8').trim()
function rows(file, fields) {
  let group = '',
    level = 'Beginner'
  if (!existsSync('content/' + file + '.txt')) return []
  return read('content/' + file + '.txt')
    .split('\n')
    .flatMap((line, i) => {
      if (!line.trim() || line.startsWith('//')) return []
      if (line.startsWith('#')) {
        ;[group, level] = line.slice(1).split('|')
        return []
      }
      const entries = line.split('|').map((e) => e.trim().replaceAll('⫽', '|')),
        keys = fields.split(' ')
      if (entries.length !== keys.length || entries.some((e) => !e))
        throw Error(
          file + ':' + (i + 1) + ' ' + entries.length + ' expected ' + keys.length + ' ' + line
        )
      return [{ group, level, ...Object.fromEntries(keys.map((k, j) => [k, entries[j]])) }]
    })
}
const concepts = rows(
  'concepts',
  'title simple why how analogy example use cost mistake question answer path code refs'
)
const oop = rows(
  'oop',
  'title simple why how analogy example use cost mistake question answer path code refs'
)
const patterns = rows(
  'patterns',
  'title simple why how analogy example use cost mistake question answer path code refs'
)
const cases = rows(
  'cases',
  'title clarify scope need volume entities api schema initial flow issue scaled read dive failure trade refs'
)
const followups = rows('followups', 'title askDeep askFault askChoice close')
const messages = rows('messages', 'title startActions scaledActions readActions')
for (const c of cases) {
  const { startActions, scaledActions, readActions } = messages.find((m) => m.title === c.title)
  for (const [nodes, actions] of [
    [c.initial, startActions],
    [c.scaled, scaledActions],
    [c.read, readActions],
  ]) {
    if (
      nodes
        .split('~')
        .map((p) => p.split('>').length - 1)
        .join() !==
      actions
        .split('~')
        .map((p) => p.split('>').length)
        .join()
    )
      throw Error(c.title + ' ' + nodes + ' ' + actions)
  }
  Object.assign(c, { startActions, scaledActions, readActions })
  const extra = followups.find((x) => x.title === c.title)
  if (!extra) throw Error('Missing follow-up ' + c.title)
  const { askDeep, askFault, askChoice, close } = extra
  Object.assign(c, { askDeep, askFault, askChoice, close })
}
const designs = rows('designs', 'title file simple why how use cost question answer path refs')
for (const d of designs) {
  d.code = read('examples/' + d.file + '.java')
  if (existsSync('examples/' + d.file + '.go')) d.go = read('examples/' + d.file + '.go')
}
const sources = rows('sources', 'key label url')
const quizzes = rows('quizzes', 'topic prompt correct wrong1 wrong2 wrong3 reason')
writeFileSync(
  'content/library.json',
  JSON.stringify({ concepts, patterns, cases, designs: [...oop, ...designs], sources, quizzes }, null, 2)
)
console.log({
  oop: oop.length,
  concepts: concepts.length,
  patterns: patterns.length,
  cases: cases.length,
  designs: designs.length,
  sources: sources.length,
  quizzes: quizzes.length,
})
