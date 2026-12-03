// Spike: code rendered as images. Four 288x144 image tiles fill the 576x288 screen.
// Swipe up/down changes the font size; the code shown is real code from this repo (src/demo.ts).
import { waitForEvenAppBridge, CreateStartUpPageContainer, RebuildPageContainer, TextContainerProperty, ImageContainerProperty, ImageRawDataUpdate, TextContainerUpgrade } from '@evenrealities/even_hub_sdk'
import { encodeTilesBatch } from 'even-toolkit/png-utils'
import src from './demo.ts?raw'

const q = new URLSearchParams(location.search)
const SIZES = [8, 9, 10, 11, 12, 13, 14, 16, 18]
let si = Math.max(0, SIZES.indexOf(+(q.get('size') || 11)))
const GAP = +(q.get('gap') ?? 1)
let FONT = q.get('font') || 'DejaVu Sans Mono, monospace'
const lines = src.split('\n').slice(+(q.get('from') || 150))
const W = 576, H = 288
const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H
const ctx = canvas.getContext('2d')!

function paint() {
  const size = SIZES[si], lh = size + GAP
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H)
  ctx.font = `${size}px ${FONT}`; ctx.textBaseline = 'top'; ctx.fillStyle = '#fff'
  const cw = ctx.measureText('M').width, cols = Math.floor(W / cw), rows = Math.floor(H / lh)
  for (let i = 0; i < rows; i++) ctx.fillText((lines[i] || '').replace(/\t/g, '  ').slice(0, cols), 0, i * lh)
  if (q.get('grid')) { ctx.strokeStyle='#fff'; for (let x=0;x<=W;x+=48){ctx.strokeRect(x+.5,0,0,H)} for(let y=0;y<=H;y+=48){ctx.strokeRect(0,y+.5,W,0)} ctx.lineWidth=3; ctx.strokeRect(1.5,1.5,W-3,H-3); ctx.strokeRect(288,0,0,H); ctx.strokeRect(0,144,W,0); ctx.lineWidth=1 }
  if (q.get('crisp')) { const d = ctx.getImageData(0, 0, W, H); for (let i = 0; i < d.data.length; i += 4) { const v = d.data[i] >= +(q.get('cut') || 110) ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v } ctx.putImageData(d, 0, 0) }
  const tag = q.get('notag') ? '' : ` ${size}px ${rows}x${cols} `
  ctx.font = `bold 12px ${FONT}`; const tw = ctx.measureText(tag).width
  if (tag) ctx.fillStyle = '#000', ctx.fillRect(W - tw - 2, 0, tw + 2, 15); ctx.fillStyle = '#fff'; ctx.fillText(tag, W - tw, 1)
  ;(window as any).__img = { size, rows, cols }
}
const tiles = [0, 1, 2, 3].map((i) => ({ name: 't' + i, crop: { sx: (i % 2) * 288, sy: Math.floor(i / 2) * 144, sw: 288, sh: 144 } }))

async function main() {
  if (q.get('ff')) { const f = new FontFace('G2F', `url(/fonts/${q.get('ff')}.woff2)`); await f.load(); (document as any).fonts.add(f); FONT = 'G2F' }
  const bridge = await waitForEvenAppBridge()
  const layout = () => ({
    containerTotalNum: 5,
    textObject: [new TextContainerProperty({ containerID: 1, containerName: 'cap', xPosition: 0, yPosition: 0, width: 576, height: 288, borderWidth: 0, borderColor: 0, paddingLength: 0, content: ' ', isEventCapture: 1 })],
    imageObject: tiles.map((t, i) => new ImageContainerProperty({ containerID: 2 + i, containerName: t.name, xPosition: t.crop.sx, yPosition: t.crop.sy, width: 288, height: 144 })),
  })
  if (q.get('native')) {
    const nat = { containerTotalNum: 1, textObject: [new TextContainerProperty({ containerID: 1, containerName: 'txt', xPosition: 0, yPosition: 0, width: 576, height: 288, borderWidth: 0, borderColor: 0, paddingLength: 0, content: ' ', isEventCapture: 1 })], imageObject: [] }
    const r0 = await bridge.createStartUpPageContainer(new CreateStartUpPageContainer(nat as any))
    if (r0 !== 0) await bridge.rebuildPageContainer(new RebuildPageContainer(nat as any))
    const body = lines.slice(0, +(q.get('n') || 12)).join('\n').replace(/\t/g, '  ').slice(0, 990)
    const u = await bridge.textContainerUpgrade(new TextContainerUpgrade({ containerID: 1, containerName: 'txt', contentOffset: 0, contentLength: body.length, content: body }))
    console.log('[img] native', r0, u, body.length); return
  }
  const res = await bridge.createStartUpPageContainer(new CreateStartUpPageContainer(layout() as any))
  if (res !== 0) await bridge.rebuildPageContainer(new RebuildPageContainer(layout() as any))
  let busy = false
  const draw = async () => {
    if (busy) return; busy = true
    const t0 = performance.now(); paint()
    const enc = encodeTilesBatch(canvas, tiles, 288, 144)
    const r: any[] = []
    for (let i = 0; i < 4; i++) r.push(await bridge.updateImageRawData(new ImageRawDataUpdate({ containerID: 2 + i, containerName: tiles[i].name, imageData: Array.from(enc[i].bytes) })))
    Object.assign((window as any).__img, { ms: Math.round(performance.now() - t0), r }); busy = false
    console.log('[img]', JSON.stringify((window as any).__img))
  }
  await draw()
  bridge.onEvenHubEvent((e: any) => {
    const ev = e.textEvent ?? e.sysEvent; if (!ev) return
    if (ev.eventType === 1) si = Math.max(0, si - 1)
    else if (ev.eventType === 2) si = Math.min(SIZES.length - 1, si + 1)
    else return
    void draw()
  })
}
main().catch((err) => console.error('[img]', err))
