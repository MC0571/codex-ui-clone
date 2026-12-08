// Interaction inventory for the running Codex app.
// Usage:
//   node tools/ui-audit.mjs list
//   node tools/ui-audit.mjs text
//   node tools/ui-audit.mjs click "<aria-label|text>"
//   node tools/ui-audit.mjs eval "<expression>"
const version = await (await fetch('http://127.0.0.1:9222/json/list')).json()
const page = version.find((t) => t.type === 'page' && t.url.includes('index.html'))
if (!page) throw new Error('No page target')
const ws = new WebSocket(page.webSocketDebuggerUrl)
let nextId = 1
const pending = new Map()
ws.onmessage = (event) => {
  const msg = JSON.parse(event.data)
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg)
    pending.delete(msg.id)
  }
}
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject })
function send(method, params = {}) {
  const id = nextId++
  ws.send(JSON.stringify({ id, method, params }))
  return new Promise((resolve) => pending.set(id, resolve))
}
async function evaluate(expression) {
  const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true })
  if (res.result?.exceptionDetails) throw new Error(res.result.exceptionDetails.text)
  return res.result?.result?.value
}
const cmd = process.argv[2] || 'list'
if (cmd === 'list') {
  const value = await evaluate(`(() => {
    const visible = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
    return [...document.querySelectorAll('button,[role=button],[role=tab],[role=menuitem],a[href],input,textarea,select,[contenteditable=true]')]
      .filter(visible)
      .map((el, index) => {
        const r = el.getBoundingClientRect();
        const label = el.getAttribute('aria-label') || el.getAttribute('title') || el.getAttribute('placeholder') || (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' ? '' : el.innerText.trim().replace(/\\s+/g, ' ').slice(0, 80));
        return { index, tag: el.tagName.toLowerCase(), role: el.getAttribute('role'), label, type: el.getAttribute('type'), disabled: el.disabled || el.getAttribute('aria-disabled') === 'true', rect: [r.x, r.y, r.width, r.height].map((v) => Math.round(v * 10) / 10) };
      });
  })()`)
  console.log(JSON.stringify(value, null, 2))
} else if (cmd === 'text') {
  console.log(await evaluate(`document.body.innerText`))
} else if (cmd === 'click') {
  const target = process.argv[3]
  const value = await evaluate(`(() => {
    const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const all = [...document.querySelectorAll('button,[role=button],[role=tab],[role=menuitem],a[href]')].filter(visible);
    const el = all.find((e) => e.getAttribute('aria-label') === ${JSON.stringify(target)}) || all.find((e) => e.innerText.trim() === ${JSON.stringify(target)}) || all.find((e) => e.innerText.includes(${JSON.stringify(target)}));
    if (!el) return { ok: false, count: all.length };
    el.click();
    return { ok: true, label: el.getAttribute('aria-label'), text: el.innerText.trim().slice(0, 80) };
  })()`)
  console.log(JSON.stringify(value, null, 2))
} else if (cmd === 'eval') {
  console.log(JSON.stringify(await evaluate(process.argv[3]), null, 2))
}
ws.close()
