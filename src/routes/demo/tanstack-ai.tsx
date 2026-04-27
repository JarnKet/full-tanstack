import { createFileRoute } from '@tanstack/react-router'
import { useRef, useState } from 'react'

export const Route = createFileRoute('/demo/tanstack-ai')({
  component: TanStackAIDemo,
})

type Message = { id: number; role: 'user' | 'assistant'; content: string; done: boolean }

const RESPONSES: Record<string, string> = {
  default:
    "I'm a simulated AI assistant running entirely in the browser — no real API call is made. This demo shows how you'd wire up streaming AI responses with TanStack Query for state management.",
  tanstack:
    'TanStack is a collection of open-source libraries for web applications. The core ones are: **Query** (async state), **Router** (type-safe routing), **Table** (headless tables), **Form** (form state), **Virtual** (virtualization), **Store** (reactive state), **Pacer** (rate limiting), and **DB** (optimistic client-side database).',
  query:
    'TanStack Query manages server state: it fetches, caches, and synchronizes data. Key concepts: `useQuery` for reads, `useMutation` for writes, automatic background refetching, stale-while-revalidate caching, and query invalidation.',
  router:
    'TanStack Router is a fully type-safe router for React. Features: file-based routing, type-safe `Link` and `useNavigate`, search param validation, route loaders for data fetching, intent-based preloading, and SSR support via TanStack Start.',
  pacer:
    'TanStack Pacer provides rate-limiting utilities: `debounce` (delay until idle), `throttle` (limit frequency), `rateLimit` (cap calls per window), and async variants with queuing and retry logic.',
  help: 'Try asking about: tanstack, query, router, form, table, virtual, store, pacer, or db.',
}

function pickResponse(input: string): string {
  const lower = input.toLowerCase()
  for (const key of Object.keys(RESPONSES)) {
    if (key !== 'default' && lower.includes(key)) return RESPONSES[key]
  }
  return RESPONSES.default
}

async function* streamText(text: string): AsyncGenerator<string> {
  const words = text.split(' ')
  for (const word of words) {
    await new Promise((r) => setTimeout(r, 40 + Math.random() * 40))
    yield word + ' '
  }
}

let nextId = 4

function TanStackAIDemo() {
  const [messages, setMessages] = useState<Array<Message>>([
    { id: 1, role: 'assistant', content: 'Hello! I\'m a demo AI. Ask me anything about TanStack libraries.', done: true },
  ])
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  async function send() {
    const text = input.trim()
    if (!text || streaming) return
    setInput('')
    setStreaming(true)

    const userMsg: Message = { id: nextId++, role: 'user', content: text, done: true }
    const botId = nextId++
    const botMsg: Message = { id: botId, role: 'assistant', content: '', done: false }

    setMessages((prev) => [...prev, userMsg, botMsg])
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })

    const response = pickResponse(text)
    let accumulated = ''

    for await (const chunk of streamText(response)) {
      accumulated += chunk
      setMessages((prev) =>
        prev.map((m) => (m.id === botId ? { ...m, content: accumulated } : m)),
      )
    }

    setMessages((prev) =>
      prev.map((m) => (m.id === botId ? { ...m, done: true } : m)),
    )
    setStreaming(false)
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <div
      className="flex min-h-screen items-start justify-center p-6 pt-12"
      style={{
        backgroundImage:
          'radial-gradient(50% 50% at 95% 5%, #a855f7 0%, #581c87 70%, #08020f 100%)',
      }}
    >
      <div className="w-full max-w-2xl">
        <div className="mb-6">
          <span className="rounded-full border border-purple-500/40 bg-purple-500/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-purple-400 shadow-[0_0_12px_#a855f744]">
            AI
          </span>
          <h1 className="mt-3 text-3xl font-bold text-white">AI Streaming</h1>
          <p className="mt-1 text-white/60">
            Simulated streaming AI responses — pair with TanStack Query for real AI state management.
          </p>
        </div>

        <div className="flex flex-col rounded-2xl border border-white/10 bg-black/50 shadow-xl backdrop-blur-md overflow-hidden">
          <div className="flex items-center gap-2 border-b border-white/10 px-5 py-3">
            <div className="h-2.5 w-2.5 rounded-full bg-purple-400 shadow-[0_0_8px_#a855f7]" />
            <span className="text-sm font-medium text-white/70">TanStack AI Demo</span>
            <span className="ml-auto text-xs text-white/30">Simulated — no real API</span>
          </div>

          <div className="flex flex-col gap-4 overflow-y-auto p-5" style={{ height: 400 }}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className="h-8 w-8 flex-shrink-0 rounded-full flex items-center justify-center text-sm"
                  style={{
                    background: msg.role === 'assistant' ? '#a855f733' : '#3b82f633',
                    border: `1px solid ${msg.role === 'assistant' ? '#a855f766' : '#3b82f666'}`,
                  }}
                >
                  {msg.role === 'assistant' ? '🤖' : '👤'}
                </div>
                <div
                  className="max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed"
                  style={{
                    background: msg.role === 'assistant' ? '#ffffff0d' : '#a855f722',
                    border: `1px solid ${msg.role === 'assistant' ? '#ffffff1a' : '#a855f744'}`,
                    color: msg.role === 'assistant' ? '#ffffffcc' : '#e9d5ff',
                  }}
                >
                  {msg.content}
                  {!msg.done && (
                    <span className="ml-1 inline-block h-4 w-0.5 animate-pulse bg-purple-400" />
                  )}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <div className="border-t border-white/10 p-4">
            <div className="flex gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about TanStack… (Enter to send)"
                rows={1}
                disabled={streaming}
                className="flex-1 resize-none rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-purple-400/60 focus:ring-1 focus:ring-purple-400/40 disabled:opacity-50"
              />
              <button
                onClick={send}
                disabled={!input.trim() || streaming}
                className="rounded-xl bg-purple-500/70 px-4 py-2.5 font-semibold text-white transition hover:bg-purple-500 disabled:opacity-40"
              >
                {streaming ? '…' : '↑'}
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {['What is TanStack?', 'Explain TanStack Query', 'How does Pacer work?', 'Tell me about Router'].map((s) => (
                <button
                  key={s}
                  onClick={() => { setInput(s); }}
                  disabled={streaming}
                  className="rounded-full border border-purple-500/30 bg-purple-500/10 px-2.5 py-1 text-xs text-purple-300 hover:bg-purple-500/20 transition disabled:opacity-40"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
