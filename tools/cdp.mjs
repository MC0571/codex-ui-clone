// Minimal CDP client for the local Codex app: node tools/cdp.mjs '<expression>'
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
await new Promise((resolve, reject) => {
  ws.onopen = resolve
  ws.onerror = reject
})
function send(method, params = {}) {
  const id = nextId++
  ws.send(JSON.stringify({ id, method, params }))
  return new Promise((resolve) => pending.set(id, resolve))
}
const expression = process.argv.slice(2).join(' ')
const result = await send('Runtime.evaluate', {
  expression,
  returnByValue: true,
  awaitPromise: true,
  userGesture: true,
})
if (result.result && result.result.exceptionDetails) {
  console.error(JSON.stringify(result.result.exceptionDetails, null, 2))
  process.exit(1)
}
console.log(JSON.stringify(result.result?.result?.value, null, 2))
ws.close()
