import { test, expect, type Page } from '@playwright/test'
import { library, quizzes, cases } from '../lib/catalog'
const h = (p: Page) => p.locator('main h1').first()
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const nav = (p: Page, name: string) => p.locator('aside').getByRole('link', { name, exact: true })
const errors = new Map<Page, string[]>()
test.beforeEach(async ({ page }) => {
  const list: string[] = []
  errors.set(page, list)
  page.on('pageerror', (e) => list.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') list.push(m.text().slice(0, 220))
  })
  await page.goto('/')
  await expect(page.locator('header')).toContainText('day streak')
  await expect(page.locator('.date')).not.toHaveText('')
})
test.afterEach(async ({ page }) => {
  expect(errors.get(page)).toEqual([])
})
test('all fourteen sidebar destinations and browser history', async ({ page }) => {
  const urls = await page
    .locator('nav a')
    .evaluateAll((links) => links.map((el) => el.getAttribute('href')))
  expect(urls.length).toBe(14)
  for (const url of urls.slice(1)) {
    await page.locator('nav [href="' + url + '"]').click()
    await expect(page).toHaveURL(url!)
    await expect(h(page)).toBeVisible()
    await expect(h(page)).not.toHaveText(/unavailable|error/i)
    await expect(page.locator('main')).not.toBeEmpty()
  }
  await page.goBack()
  await expect(h(page)).toHaveText('My Notes')
  await nav(page, 'Dashboard').click()
  await expect(h(page)).toHaveText('Dashboard')
})
test('search ranks a title, opens first result and survives deep linking', async ({ page }) => {
  await page.keyboard.press('Control+k')
  const input = page.getByPlaceholder('Search topics, problems, notes…')
  await input.fill('quorum')
  await input.press('Enter')
  await expect(h(page)).toHaveText('Quorum')
  await page.reload()
  await expect(h(page)).toHaveText('Quorum')
  await button(page, 'Search').click()
  await input.fill('distributed key-value')
  await page.getByRole('dialog').getByText('Distributed Key-Value Store').click()
  await expect(h(page)).toHaveText('Distributed Key-Value Store')
})
test('roadmaps, topic filters and side by side sheets', async ({ page }) => {
  await nav(page, 'Learning Roadmap').click()
  for (const n of [7, 14, 30]) {
    await button(page, n + '-day plan').click()
    await expect(page.locator('main details')).toHaveCount(n)
  }
  await nav(page, 'Fundamentals').click()
  await page.getByLabel('Category').selectOption('Networking')
  await expect(page.locator('.lessonrow')).toHaveCount(13)
  await page.getByLabel('Filter lessons').fill('Load Balancing')
  await expect(page.locator('.lessonrow')).toHaveCount(1)
  await nav(page, 'Cheat Sheets').click()
  for (const choice of await page.locator('.card button').all()) {
    await choice.click()
    await expect(page.locator('.compare a')).toHaveCount(2)
  }
})
test('progress, saved lessons, notes and theme survive refresh', async ({ page }) => {
  await page.getByRole('link', { name: 'Start lesson' }).click()
  await expect(h(page)).toHaveText('Load Balancing')
  await button(page, 'Bookmark').click()
  await button(page, 'Mark complete').click()
  await button(page, 'Notes').click()
  await page.getByRole('textbox', { name: 'Lesson notes' }).fill('Compare L4 and L7 balancing')
  await button(page, 'Toggle theme').click()
  await page.reload()
  await expect(button(page, 'Completed · undo')).toBeVisible()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await nav(page, 'Bookmarks').click()
  await expect(page.locator('.lessonrow')).toHaveCount(1)
  await nav(page, 'My Notes').click()
  await page.getByText('Compare L4 and L7 balancing').click()
  await page.getByLabel('Note text').fill('A new observation')
  await page.reload()
  await expect(page.getByLabel('Note text')).toHaveValue('A new observation')
  await nav(page, 'Progress Tracker').click()
  await expect(page.locator('.summaryGrid')).toContainText('1/155')
  await expect(page.locator('.streak')).toHaveText('1 day streak')
  await nav(page, 'Dashboard').click()
  await expect(page.locator('.path').first()).toContainText('1%')
  await button(page, 'Settings').click()
  const json = await page.getByText('Export', { exact: true }).getAttribute('href')
  const backup = JSON.parse(decodeURIComponent(json!.split(',')[1]))
  expect(backup.notes[0].body).toBe('A new observation')
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{}') })
  await expect(page.getByRole('dialog')).toContainText('valid DesignLab backup')
  await page.locator('input[type=file]').setInputFiles({
    name: 'good.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ ...backup, name: 'Sam' })),
  })
  await button(page, 'Replace study record').click()
  await expect(h(page)).toHaveText('Welcome back, Sam')
})
test('mobile navigation, create and delete a note', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await button(page, 'Open menu').click()
  await nav(page, 'My Notes').click()
  await button(page, 'New note').click()
  await page.getByLabel('Note title').fill('Short lesson')
  await page.getByLabel('Note text').fill('Read replicas can lag')
  await page.getByRole('link', { name: 'All notes' }).click()
  await page.getByText('Short lesson').click()
  await button(page, 'Delete').click()
  await button(page, 'Confirm deletion').click()
  await expect(page.getByText('Start your interview notebook')).toBeVisible()
})
test('quiz attempts show explanations, save and clear weak topics', async ({ page }) => {
  await page.getByRole('link', { name: 'More questions' }).click()
  await expect(page.locator('.quiz')).toHaveCount(quizzes.length)
  const q = quizzes[0]
  await page.locator('.quiz').first().locator('button').filter({ hasText: q.wrong1 }).click()
  await expect(page.locator('.quiz').first()).toContainText(q.reason)
  await nav(page, 'Progress Tracker').click()
  await expect(page.locator('.lessonrow').first()).toContainText(q.topic)
  await page.goto('/questions?tab=quiz')
  await button(page, 'Try again').click()
  await page.locator('.quiz').first().locator('button').filter({ hasText: q.correct }).click()
  await expect(page.locator('.quiz').first()).toContainText('Correct!')
  await nav(page, 'Progress Tracker').click()
  await expect(page.locator('main')).toContainText('No topics flagged')
  await nav(page, 'Flashcards').click()
  await page.locator('.flip').click()
  await button(page, 'Review again').click()
  await page.getByLabel('Topic', { exact: true }).selectOption('Weak topics')
  await expect(page.locator('.studyCard')).toContainText(q.topic)
  await page.locator('.flip').click()
  await button(page, 'Got it').click()
  await expect(page.locator('main')).toContainText('No matching items')
})
test('mock interview timer, hints, answer persistence and scoring', async ({ page }) => {
  await nav(page, 'Mock Interviews').click()
  await page.getByLabel('Difficulty').selectOption('Advanced')
  await button(page, 'Start interview').click()
  expect(cases.filter((c) => c.level === 'Advanced').map((c) => c.title)).toContain(
    await h(page).textContent()
  )
  await page.getByLabel('Your answer').fill('My proposed scope')
  await button(page, 'Hint 1 of 2').click()
  await button(page, 'Hint 2 of 2').click()
  await button(page, 'Show strong answer').click()
  await button(page, 'Next prompt').click()
  await button(page, 'Pause').click()
  const t = await page.locator('.tabular-nums').textContent()
  await page.reload()
  await expect(page.locator('.tabular-nums')).toHaveText(t!)
  await button(page, 'Resume').click()
  await button(page, 'Back').click()
  await expect(page.getByLabel('Your answer')).toHaveValue('My proposed scope')
  await expect(page.locator('.tabular-nums')).not.toHaveText(t!)
  await button(page, 'End interview early').click()
  await button(page, 'Go to assessment').click()
  await page.getByText('Review answers and strong responses').click()
  await expect(page.getByText('My proposed scope')).toBeVisible()
  for (const b of await button(page, '4').all()) await b.click()
  await button(page, 'Save assessment · 24/30').click()
  await expect(h(page)).toHaveText('Progress Tracker')
  await expect(page.locator('main')).toContainText('24/30')
  await nav(page, 'My Notes').click()
  await expect(page.locator('main')).toContainText('My proposed scope')
})
test('timer expiry transitions to debrief', async ({ page }) => {
  await nav(page, 'Mock Interviews').click()
  await page.clock.install()
  await button(page, 'Start interview').click()
  await expect(page.getByLabel('Your answer')).toBeVisible()
  await page.clock.fastForward(2701000)
  await expect(h(page)).toHaveText('Interview debrief')
})
test('diagram step selection, zoom, pan, failure simulation, sequence and data model', async ({
  page,
}) => {
  await nav(page, 'Architecture Playground').click()
  const nodes = page.locator('.react-flow__node')
  await expect(nodes).toHaveCount(4)
  await nodes.nth(2).click()
  await expect(page.locator('main')).toContainText('3 / 4 · Clockwise token')
  await button(page, 'Next step').click()
  await expect(page.locator('main')).toContainText('4 / 4 · Owner')
  const view = page.locator('.react-flow__viewport').first()
  const transform = () => view.evaluate((e) => getComputedStyle(e).transform)
  const first = await transform()
  await page.locator('.react-flow__controls button').first().click()
  await expect.poll(transform).not.toBe(first)
  const box = await page.locator('.graph').boundingBox()
  const before = await transform()
  await page.mouse.move(box!.x + 70, box!.y + 50)
  await page.mouse.down()
  await page.mouse.move(box!.x + 140, box!.y + 80, { steps: 8 })
  await page.mouse.up()
  await expect.poll(transform).not.toBe(before)
  await button(page, 'Failure scenario').click()
  await expect(page.locator('.fault')).toHaveCount(1)
  await button(page, 'Sequence diagram').click()
  await expect(page.locator('.seq svg')).toHaveCount(1)
  await button(page, 'Add token 40').click()
  await expect(page.getByText('Owner 40')).toBeVisible()
  await page.getByLabel('Diagram topic').selectOption('high-level-design/url-shortener')
  await button(page, 'Scaled / write').click()
  await expect(page.locator('.graph')).toContainText('Visit queue')
  await button(page, 'Read path').click()
  await expect(page.locator('.graph')).toContainText('Redis miss')
  await button(page, 'Schema').click()
  await expect(page.locator('main')).toContainText('expires_at')
})
test('lesson variations, interactive labs and Java source', async ({ page }) => {
  await page.goto('/fundamentals/load-balancing')
  await button(page, 'Disable API 2').click()
  await button(page, 'Send request').click()
  await expect(page.locator('main')).toContainText('API 1 · 1 request')
  await button(page, 'Interview').click()
  await button(page, 'Reveal answer').click()
  await expect(page.locator('main')).toContainText('Stop new traffic')
  await page.goto('/playground?topic=fundamentals/replication')
  await button(page, 'Commit write').click()
  await expect(page.locator('main')).toContainText('1 version behind')
  await button(page, 'Replay log').click()
  await expect(page.locator('main')).toContainText('0 versions behind')
  await page.goto('/playground?topic=fundamentals/kafka')
  await page.locator('input[type=range]').fill('6')
  await expect(page.locator('main')).toContainText('2 idle consumers')
  await page.goto('/low-level-design/lru-cache')
  await button(page, 'Class diagram').click()
  await expect(page.locator('.react-flow__node')).toHaveCount(3)
  await button(page, 'Implementation').click()
  await expect(page.locator('pre').nth(1)).toContainText('public class LruCache')
  await expect(page.locator('pre').last()).toContainText('package main')
  await page.goto('/high-level-design/digital-wallet')
  const selector = page.getByLabel('Interview step')
  for (let i = 0; i < 15; i++) {
    await selector.selectOption(String(i))
    await expect(page.locator('article')).toContainText('Step ' + (i + 1) + ' of 15')
  }
})
for (const width of [360, 768, 1366]) {
  test('responsive sweep at ' + width, async ({ page }) => {
    test.setTimeout(120000)
    await page.setViewportSize({ width, height: 820 })
    const pages = [
      '',
      'roadmap',
      'fundamentals',
      'high-level-design',
      'low-level-design',
      'design-patterns',
      'mock',
      'questions',
      'flashcards',
      'flashcards?mode=daily',
      'cheat-sheets',
      'playground',
      'notes',
      'bookmarks',
      'progress',
      'playground?topic=high-level-design/ai-agent-execution-platform',
      'fundamentals/isolation-levels',
      'low-level-design/chess',
      'high-level-design/real-time-collaborative-editor',
    ]
    for (const path of pages) {
      await page.goto('/' + path, { waitUntil: 'domcontentloaded' })
      await expect(h(page)).toBeVisible()
      await expect(h(page)).not.toHaveText('Page unavailable')
      await expect(page.locator('main')).not.toContainText('Application error')
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(100)
      expect
        .soft(await page.evaluate(() => document.documentElement.scrollWidth), path)
        .toBeLessThanOrEqual(width)
    }
  })
}
test('every lesson deep link serves a valid page with its title', async ({ request }) => {
  test.setTimeout(150000)
  for (let i = 0; i < library.length; i += 4)
    await Promise.all(
      library.slice(i, i + 4).map(async (l) => {
        const res = await request.get('/' + l.id)
        expect(res.status(), l.title).toBe(200)
        const html = await res.text()
        expect(html.includes('<h1>' + l.title.replaceAll('&', '&amp;') + '</h1>'), l.title).toBe(true)
        expect(html.includes('Page unavailable</h1>'), l.title).toBe(false)
      })
    )
})
test('all 155 playground selections render their nodes and all design cases expose labeled sequences', async ({
  page,
}) => {
  test.setTimeout(200000)
  await nav(page, 'Architecture Playground').click()
  for (const l of library) {
    await page.getByLabel('Diagram topic').selectOption(l.id)
    await expect(page.locator('section.card h2').first()).toHaveText(l.title)
    await expect(page.locator('.react-flow__node').first(), l.title).toBeVisible()
    if ('scope' in l) {
      await button(page, 'Scaled / write').click()
      await button(page, 'Sequence diagram').click()
      await expect(page.locator('.seq')).toContainText(l.scaledActions.split(/[>~]/)[0])
      await button(page, 'Read path').click()
      await button(page, 'Sequence diagram').click()
      await expect(page.locator('.seq')).toContainText(l.readActions.split(/[>~]/)[0])
    }
  }
})
test('timed speaking practice and session history', async ({ page }) => {
  await page.getByRole('link', { name: 'Start lesson' }).click()
  await button(page, 'Interview').click()
  await page.clock.install()
  await button(page, 'Practice 30 seconds').click()
  await expect(page.getByRole('timer')).toHaveText('0:30')
  await page.clock.fastForward(31000)
  await expect(button(page, 'Practice 2 minutes')).toBeVisible()
  await button(page, 'Practice 2 minutes').click()
  await expect(page.getByRole('timer')).toHaveText('2:00')
  await button(page, 'Finish rehearsal').click()
  await expect(page.getByText('30-second answer')).toBeVisible()
})
test('walkthrough keeps its place after a tab change or reload', async ({ page }) => {
  await page.goto('/high-level-design/payment-processing-system')
  const step = page.getByLabel('Interview step')
  await step.selectOption('12')
  await expect(page.locator('article')).toContainText('The provider approved a charge')
  await button(page, 'Notes').click()
  await button(page, 'Walkthrough').click()
  await expect(step).toHaveValue('12')
  await page.reload()
  await expect(step).toHaveValue('12')
  await page.goto('/high-level-design/url-shortener')
  await expect(step).toHaveValue('0')
})
test('filtered quiz shows reasoning before removing reviewed topics', async ({ page }) => {
  await page.goto('/questions?tab=quiz')
  await page.getByLabel('Topic', { exact: true }).selectOption('To review')
  await page.locator('.quiz').first().locator('.option').first().click()
  await expect(page.locator('.quiz').first()).toContainText(quizzes[0].reason)
})
test('daily review prioritizes studied topics, resumes, and records tomorrow’s retry', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 820 })
  await page.goto('/high-level-design/url-shortener')
  await button(page, 'Mark complete').click()
  await page.goto('/')
  await page.locator('.reviewLink').click()
  await expect(h(page)).toHaveText('Daily review')
  await expect(page.locator('.recallPrompt')).toContainText('URL Shortener')
  await button(page, 'Reveal answer').click()
  await expect(page.locator('.recallAnswer')).toContainText('17.4 million')
  await page.getByRole('button', { name: /Review again/ }).click()
  await expect(page.getByText('Card 2 of 5')).toBeVisible()
  const next = await page.locator('.recallPrompt').textContent()
  await page.reload()
  await expect(page.locator('.recallPrompt')).toHaveText(next!)
  for (let i = 2; i <= 5; i++) {
    await button(page, 'Reveal answer').click()
    await page.getByRole('button', { name: /Got it/ }).click()
  }
  await expect(page.locator('.recallPrompt')).toContainText('4 of 5 recalled')
  await page.getByRole('link', { name: 'View progress' }).click()
  await expect(page.locator('.reviewLink')).toContainText('Daily review complete')
  await expect(page.locator('.lessonrow').first()).toContainText('URL Shortener')
  await page.clock.install()
  await page.clock.fastForward(86400000)
  await page.locator('.reviewLink').click()
  await expect(page.locator('.recallPrompt')).toContainText('URL Shortener')
  await expect(page.getByText('Card 1 of 5')).toBeVisible()
})
test('search supports keyboard selection, punctuation and HLD queries', async ({ page }) => {
  await page.keyboard.press('Control+k')
  const input = page.getByRole('combobox')
  await expect(input).toBeFocused()
  await input.fill('cache')
  await input.press('ArrowDown')
  await expect(input).toHaveAttribute('aria-activedescendant', 'match-1')
  const name = await page.locator('#match-1 span').evaluate((el) => el.firstChild?.textContent)
  await input.press('Enter')
  await expect(h(page)).toHaveText(name!)
  await page.keyboard.press('Control+k')
  await input.fill('HLD URL-shortener')
  await input.press('Enter')
  await expect(h(page)).toHaveText('URL Shortener')
})
test('bookmarked flashcards include object design and cases', async ({ page }) => {
  await page.goto('/low-level-design/lru-cache')
  await button(page, 'Bookmark').click()
  await nav(page, 'Flashcards').click()
  await page.getByLabel('Topic', { exact: true }).selectOption('Bookmarks')
  await expect(page.locator('.flip')).toContainText('LRU Cache')
  await page.locator('.flip').click()
  await expect(page.locator('.flip')).toContainText('Suggested answer')
  await button(page, 'Got it').click()
  await expect(page.locator('main')).toContainText('1 of 155')
  await page.getByLabel('Topic', { exact: true }).selectOption('All topics')
  await page.getByLabel('Filter questions').fill('url shortener')
  await expect(page.locator('.flip')).toContainText('two writers')
})
test('interview indicator stays visible off page and opens the debrief after expiry', async ({
  page,
}) => {
  await page.clock.install()
  await nav(page, 'Mock Interviews').click()
  await button(page, 'Start interview').click()
  await button(page, 'Pause').click()
  await nav(page, 'Dashboard').click()
  await expect(page.locator('.interviewStatus')).toContainText('Paused')
  await page.locator('.interviewStatus').click()
  await button(page, 'Resume').click()
  await nav(page, 'Flashcards').click()
  await page.setViewportSize({ width: 320, height: 700 })
  await expect(page.locator('.interviewStatus')).toContainText('Live')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.clock.fastForward(2701000)
  await page.getByRole('link', { name: 'View interview debrief' }).click()
  await expect(h(page)).toHaveText('Interview debrief')
})

test('a legacy backup replaces new progress and a new backup restores the daily review', async ({
  page,
}) => {
  async function downloadRecord() {
    await button(page, 'Settings').click()
    const url = await page.getByText('Export', { exact: true }).getAttribute('href')
    await button(page, 'Done').click()
    return JSON.parse(decodeURIComponent(url!.split(',')[1]))
  }
  async function replaceRecord(book: unknown) {
    await button(page, 'Settings').click()
    await page
      .locator('input[type=file]')
      .setInputFiles({
        name: 'record.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(book)),
      })
    await button(page, 'Replace study record').click()
  }
  const legacy = await downloadRecord()
  expect(legacy.reviews).toBeUndefined()
  await page.goto('/high-level-design/url-shortener')
  await page.getByLabel('Interview step').selectOption('5')
  await nav(page, 'Dashboard').click()
  await page.locator('.reviewLink').click()
  await button(page, 'Reveal answer').click()
  await page.getByRole('button', { name: /Got it/ }).click()
  await nav(page, 'Dashboard').click()
  const updated = await downloadRecord()
  expect(updated.reviews.round.ratings).toEqual([true])
  await replaceRecord(legacy)
  const restored = await downloadRecord()
  expect(restored.reviews).toBeUndefined()
  expect(restored.steps).toBeUndefined()
  await replaceRecord(updated)
  await page.locator('.reviewLink').click()
  await expect(page.getByText('Card 2 of 5')).toBeVisible()
})
