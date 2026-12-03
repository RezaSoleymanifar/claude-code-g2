// G2 HUD demo: one full-width screen, three levels (session -> status line -> tool call).
import { waitForEvenAppBridge, CreateStartUpPageContainer, RebuildPageContainer, TextContainerProperty, TextContainerUpgrade } from '@evenrealities/even_hub_sdk'

type Ev = { type: 'thinking'; text: string } | { type: 'tool'; name: string; label?: string; input: string; output: string; error: boolean; diff?: string[] }
type Item = { type: 'user' | 'text'; text: string } | { type: 'status'; events: Ev[] }
type Session = { title: string; updated: string; items: Item[] }
type Level = { kind: 'session' } | { kind: 'status'; events: Ev[]; label: string } | { kind: 'tool'; ev: Extract<Ev, { type: 'tool' }> }
type Row = { text: string; dig?: Level }
type Nav = { stack: { level: Level; page: number; cursor: number }[] }

const q = new URLSearchParams(location.search)
const COLS = +(q.get('cols') || 54)
const ROWS = +(q.get('rows') || 9) // content rows under the title row

function wrap(s: string, width = COLS, first = '', rest = ''): string[] {
  const out: string[] = []
  for (const para of s.replace(/\t/g, '  ').split('\n')) {
    if (!para.trim()) continue
    let cur = ''
    const pfx = () => (out.length === 0 || cur === '' && false ? first : rest)
    const words = para.split(/(\s+)/)
    let lineStart = out.length === 0 ? first : rest
    cur = lineStart
    for (const w of words) {
      if (!w) continue
      if (cur.length + w.length <= width) { cur += w; continue }
      if (cur.trim().length > lineStart.trim().length) out.push(cur.trimEnd())
      lineStart = rest
      let word = w.trimStart()
      while (lineStart.length + word.length > width) { out.push(lineStart + word.slice(0, width - lineStart.length)); word = word.slice(width - lineStart.length) }
      cur = lineStart + word
    }
    if (cur.trim()) out.push(cur.trimEnd())
    void pfx
  }
  return out.length ? out : [first.trimEnd() || ' ']
}
const one = (s: string) => s.replace(/\s+/g, ' ').trim()
// single-line rows are cut short of the edge: the font is proportional and wide glyphs (▶, ■, capitals) run long
function cut(s: string, n: number) { n -= 8; return s.length <= n ? s : s.slice(0, n - 1) + '…' }

function statusSummary(events: Ev[]): string {
  const tools = events.filter((e) => e.type === 'tool') as Extract<Ev, { type: 'tool' }>[]
  const thinks = events.length - tools.length
  const counts = new Map<string, number>()
  for (const t of tools) counts.set(t.name, (counts.get(t.name) || 0) + 1)
  const parts = [...counts].map(([n, c]) => (c > 1 ? `${n}×${c}` : n))
  const err = tools.some((t) => t.error) ? ' ✗' : ''
  const last = [...tools].reverse().find((t) => t.label)
  void parts; void thinks
  return `${events.length} step${events.length > 1 ? 's' : ''}${err} · ${last?.label || tools[tools.length - 1]?.name || 'thinking'}`
}

function blocks(level: Level, s: Session): Row[][] {
  if (level.kind === 'session') {
    return s.items.map((it) => {
      if (it.type === 'user') return wrap(it.text, COLS, '> ', '  ').map((t) => ({ text: t }))
      if (it.type === 'text') return wrap(it.text.replace(/\*\*|__|`/g, '')).map((t) => ({ text: t }))
      return [{ text: cut('■ ' + statusSummary(it.events), COLS), dig: { kind: 'status', events: it.events, label: statusSummary(it.events) } as Level }]
    })
  }
  if (level.kind === 'status') {
    return level.events.map((e) => {
      if (e.type === 'thinking') return [{ text: cut('◇ thinking' + (e.text ? ': ' + one(e.text) : ' (summary off)'), COLS) }]
      return [{ text: cut(`${e.error ? '✗' : '›'} ${e.label || e.name}: ${one(e.input)}`, COLS), dig: { kind: 'tool', ev: e } as Level }]
    })
  }
  const ev = level.ev
  const b: Row[][] = [[{ text: 'IN' }, ...wrap(ev.input || '(none)', COLS, '  ', '  ').map((t) => ({ text: t }))]]
  if (ev.diff && ev.diff.length) b.push([{ text: 'DIFF' }, ...ev.diff.flatMap((l) => wrap(l || ' ', COLS, '', '  ')).map((t) => ({ text: t }))])
  b.push([{ text: ev.error ? 'OUT (error)' : 'OUT' }, ...(ev.output ? ev.output.split('\n').filter((l) => l.trim()).flatMap((l) => wrap(l, COLS, '  ', '  ')) : ['  (empty)']).map((t) => ({ text: t }))])
  return b
}

// Pack whole blocks onto pages, anchored at the newest end (the last page is always full);
// only blocks taller than a page split, keeping their tail on the later page.
function paginate(bs: Row[][], fromEnd = false, spaced = fromEnd): Row[][] {
  const rev = fromEnd ? bs.slice().reverse().map((b) => b.slice().reverse()) : bs
  const pages: Row[][] = [[]]
  for (const b of rev) {
    let cur = pages[pages.length - 1]
    const gap = spaced && cur.length ? 1 : 0
    if (cur.length + gap + b.length <= ROWS) { if (gap) cur.push({ text: ' ' }); cur.push(...b); continue }
    if (b.length <= ROWS) { pages.push([...b]); continue }
    let rest = b
    if (ROWS - cur.length < 3 && cur.length) { pages.push([]); cur = pages[pages.length - 1] }
    while (rest.length) {
      const room = ROWS - cur.length
      cur.push(...rest.slice(0, room)); rest = rest.slice(room)
      if (rest.length) { pages.push([]); cur = pages[pages.length - 1] }
    }
  }
  const out = pages.filter((p, i) => p.length || i === 0)
  return fromEnd ? out.map((p) => p.reverse()).reverse() : out
}
const stops = (p: Row[]) => p.map((r, i) => (r.dig ? i : -1)).filter((i) => i >= 0)

let sessions: Session[] = []
let si = 0
const navs = new Map<number, Nav>()
function nav(): Nav {
  if (!navs.has(si)) {
    const pages = paginate(blocks({ kind: 'session' }, sessions[si]), true)
    const st = stops(pages[pages.length - 1])
    navs.set(si, { stack: [{ level: { kind: 'session' }, page: pages.length - 1, cursor: st.length - 1 }] })
  }
  return navs.get(si)!
}
function top() { const s = nav().stack; return s[s.length - 1] }
function pagesOf() { return paginate(blocks(top().level, sessions[si]), top().level.kind === 'session') }

function render(): { bar: string; body: string } {
  const t = top(); const pages = pagesOf(); const page = pages[t.page] || []; const st = stops(page)
  const sel = t.cursor >= 0 ? st[t.cursor] : -1
  const lv = t.level
  const crumb = lv.kind === 'session' ? sessions[si].title : lv.kind === 'status' ? '› ' + lv.label : '› … › ' + (lv.ev.label || lv.ev.name)
  const head = cut(`${si + 1} · ${crumb}`, COLS - 6) + `  ${t.page + 1}/${pages.length}`
  const lines = page.map((r, i) => (i === sel ? '▶' + r.text.slice(1) : r.text))
  while (lines.length < ROWS) lines.push(' ')
  // vertical bar: one glyph per row, thumb shows page position
  const n = ROWS + 1, thumb = Math.max(1, Math.round(n / pages.length))
  const start = pages.length > 1 ? Math.round((t.page / (pages.length - 1)) * (n - thumb)) : 0
  const bar = pages.length < 2 ? ' ' : Array.from({ length: n }, (_, i) => (i >= start && i < start + thumb ? '█' : '│')).join('\n')
  return { bar: bar, body: [head, ...lines].join('\n') }
}

function move(dir: 1 | -1) {
  const t = top(); const pages = pagesOf(); const st = stops(pages[t.page] || [])
  if (dir === 1) {
    if (t.cursor + 1 < st.length) t.cursor++
    else if (t.page + 1 < pages.length) { t.page++; t.cursor = stops(pages[t.page]).length ? 0 : -1 }
  } else {
    if (t.cursor > 0) t.cursor--
    else if (t.page > 0) { t.page--; t.cursor = stops(pages[t.page]).length - 1 }
  }
}
function tap() {
  const t = top(); const page = pagesOf()[t.page] || []; const st = stops(page)
  if (t.cursor < 0) return
  const lv = page[st[t.cursor]].dig!
  nav().stack.push({ level: lv, page: 0, cursor: -1 })
  const first = stops(pagesOf()[0] || []); top().cursor = first.length ? 0 : -1
}
function back() {
  if (nav().stack.length > 1) nav().stack.pop()
  else si = (si + 1) % sessions.length // root: next chat (stand-in for the R1 ring)
}

async function main() {
  sessions = await (await fetch('/demo-sessions.json')).json()
  sessions.forEach((s) => { if (/\.jsonl$/.test(s.title)) { const t = s.items.find((i) => i.type === 'text') as any; s.title = t ? one(t.text).slice(0, 60) : 'untitled session' } })
  // ?open=session,item,event jumps straight to a tool call (used to check views)
  const o = (q.get('open') || '').split(',').map(Number)
  if (o.length === 3 && !o.some(isNaN)) {
    si = o[0]; const st = (sessions[si].items[o[1]] as any).events
    nav().stack.push({ level: { kind: 'status', events: st, label: statusSummary(st) }, page: 0, cursor: -1 })
    nav().stack.push({ level: { kind: 'tool', ev: st[o[2]] }, page: 0, cursor: -1 })
  }
  const bridge = await waitForEvenAppBridge()
  const tc = (id: number, name: string, x: number, w: number, content: string, cap: 0 | 1) =>
    new TextContainerProperty({ containerID: id, containerName: name, xPosition: x, yPosition: 0, width: w, height: 288, borderWidth: 0, borderColor: 0, paddingLength: 0, content, isEventCapture: cap })
  const r = render()
  const layout = () => ({ containerTotalNum: 3, textObject: [tc(1, 'cap', 0, 576, '', 1), tc(2, 'bar', 0, 24, r.bar, 0), tc(3, 'body', 26, 550, r.body, 0)], imageObject: [] })
  // First load creates the page; after a hot reload the page already exists, so rebuild it instead.
  const res = await bridge.createStartUpPageContainer(new CreateStartUpPageContainer(layout() as any))
  if (res !== 0) await bridge.rebuildPageContainer(new RebuildPageContainer(layout() as any))
  console.log('[demo] page', res, 'sessions', sessions.length)
  const draw = async () => {
    const v = render()
    await bridge.textContainerUpgrade(new TextContainerUpgrade({ containerID: 2, containerName: 'bar', contentOffset: 0, contentLength: 2000, content: v.bar }))
    await bridge.textContainerUpgrade(new TextContainerUpgrade({ containerID: 3, containerName: 'body', contentOffset: 0, contentLength: 2000, content: v.body }))
    ;(window as any).__hud = v.body
  }
  ;(window as any).__hud = r.body
  bridge.onEvenHubEvent((e: any) => {
    // Swipes arrive as text events; taps and double taps arrive as system events tagged with their source.
    const ev = e.textEvent ?? e.listEvent ?? e.sysEvent
    if (!ev) return
    const et = ev.eventType
    if (et === 1) move(-1)
    else if (et === 2) move(1)
    else if (et === 3) back()
    else if (et == null || et === 0) tap()
    else return
    void draw()
  })
}
main().catch((err) => console.error('[demo]', err))
