import { createFileRoute } from '@tanstack/react-router'
import { StreamProcessor } from '@tanstack/ai'
import type { UIMessage } from '@tanstack/ai'
import { useEffect, useRef, useState } from 'react'

export const Route = createFileRoute('/demo/tanstack-ai')({
  component: TanStackAIDemo,
})

async function* parseSSE(response: Response): AsyncGenerator<unknown> {
  const reader = response.body!.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const parts = buffer.split('\n\n')
      buffer = parts.pop() ?? ''
      for (const part of parts) {
        for (const line of part.split('\n')) {
          if (line.startsWith('data: ')) {
            const raw = line.slice(6).trim()
            if (raw) {
              try {
                yield JSON.parse(raw)
              } catch {}
            }
          }
        }
      }
    }
  } finally {
    reader.releaseLock()
  }
}

const QUICK_PROMPTS = [
  'What is TanStack?',
  'Explain TanStack Query',
  'How does TanStack Router work?',
  'When should I use TanStack Form?',
]

function MessageBubble({ msg, isStreaming }: { msg: UIMessage; isStreaming: boolean }) {
  const isUser = msg.role === 'user'
  const text = msg.parts
    .filter((p) => p.type === 'text')
    .map((p) => (p as { type: 'text'; content: string }).content)
    .join('')

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div
        className="h-8 w-8 flex-shrink-0 rounded-full flex items-center justify-center text-sm"
        style={{
          background: isUser ? '#3b82f633' : '#a855f733',
          border: `1px solid ${isUser ? '#3b82f666' : '#a855f766'}`,
        }}
      >
        {isUser ? '👤' : '✦'}
      </div>
      <div
        className="max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed"
        style={{
          background: isUser ? '#a855f722' : '#ffffff0d',
          border: `1px solid ${isUser ? '#a855f744' : '#ffffff1a'}`,
          color: isUser ? '#e9d5ff' : '#ffffffcc',
        }}
      >
        {text || (
          <span className="text-white/30 italic">Thinking…</span>
        )}
        {!isUser && isStreaming && !text && (
          <span className="ml-1 inline-block h-4 w-0.5 animate-pulse bg-purple-400" />
        )}
        {!isUser && isStreaming && text && (
          <span className="ml-1 inline-block h-3.5 w-0.5 animate-pulse bg-purple-400 align-middle" />
        )}
      </div>
    </div>
  )
}

function TanStackAIDemo() {
  const [messages, setMessages] = useState<Array<UIMessage>>([])
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  const processorRef = useRef(
    new StreamProcessor({
      events: {
        onMessagesChange: (msgs) => setMessages([...msgs]),
        onStreamStart: () => {
          setStreaming(true)
          setError(null)
        },
        onStreamEnd: () => setStreaming(false),
        onError: (err) => {
          setError(err.message)
          setStreaming(false)
        },
      },
    }),
  )

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send(text?: string) {
    const content = (text ?? input).trim()
    if (!content || streaming) return
    setInput('')
    setError(null)

    const processor = processorRef.current
    processor.addUserMessage(content)

    abortRef.current = new AbortController()

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: processor.getMessages() }),
        signal: abortRef.current.signal,
      })

      if (!response.ok) {
        const text = await response.text()
        throw new Error(`${response.status}: ${text || response.statusText}`)
      }

      await processor.process(parseSSE(response))
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setError((err as Error).message)
        setStreaming(false)
      }
    }
  }

  function stop() {
    abortRef.current?.abort()
    setStreaming(false)
  }

  function clear() {
    stop()
    processorRef.current.setMessages([])
    setMessages([])
    setError(null)
  }

  function handleKey(e: React.KeyboardEvent) {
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
          <h1 className="mt-3 text-3xl font-bold text-white">TanStack AI</h1>
          <p className="mt-1 text-white/60">
            Real streaming chat via{' '}
            <span className="font-mono text-purple-400/80">@tanstack/ai</span> +{' '}
            <span className="font-mono text-purple-400/80">openaiText</span> adapter +{' '}
            <span className="font-mono text-purple-400/80">StreamProcessor</span>.
          </p>
        </div>

        <div className="flex flex-col rounded-2xl border border-white/10 bg-black/50 shadow-xl backdrop-blur-md overflow-hidden">
          <div className="flex items-center gap-2 border-b border-white/10 px-5 py-3">
            <div
              className="h-2.5 w-2.5 rounded-full shadow-[0_0_8px_#a855f7]"
              style={{ background: streaming ? '#a855f7' : '#ffffff33' }}
            />
            <span className="text-sm font-medium text-white/70">
              {streaming ? 'Streaming…' : 'gpt-4o-mini'}
            </span>
            {messages.length > 0 && (
              <button
                onClick={clear}
                className="ml-auto text-xs text-white/30 hover:text-white/60 transition"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex flex-col gap-4 overflow-y-auto p-5" style={{ minHeight: 320, maxHeight: 480 }}>
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 gap-2">
                <span className="text-3xl">✦</span>
                <p className="text-sm text-white/30">Ask me anything about TanStack</p>
              </div>
            ) : (
              messages.map((msg, i) => (
                <MessageBubble
                  key={msg.id}
                  msg={msg}
                  isStreaming={streaming && i === messages.length - 1 && msg.role === 'assistant'}
                />
              ))
            )}

            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          <div className="border-t border-white/10 p-4">
            <div className="flex gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Ask about TanStack… (Enter to send)"
                rows={1}
                disabled={streaming}
                className="flex-1 resize-none rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-purple-400/60 focus:ring-1 focus:ring-purple-400/40 disabled:opacity-50"
              />
              {streaming ? (
                <button
                  onClick={stop}
                  className="rounded-xl border border-red-500/40 bg-red-500/20 px-4 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/30"
                >
                  ■
                </button>
              ) : (
                <button
                  onClick={() => send()}
                  disabled={!input.trim()}
                  className="rounded-xl bg-purple-500/70 px-4 py-2.5 font-semibold text-white transition hover:bg-purple-500 disabled:opacity-40"
                >
                  ↑
                </button>
              )}
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((p) => (
                <button
                  key={p}
                  onClick={() => send(p)}
                  disabled={streaming}
                  className="rounded-full border border-purple-500/30 bg-purple-500/10 px-2.5 py-1 text-xs text-purple-300 hover:bg-purple-500/20 transition disabled:opacity-40"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-white/10 bg-black/30 p-4 text-xs text-white/30 backdrop-blur-md font-mono space-y-1">
          <p>Server: <span className="text-purple-400/70">createAPIFileRoute('/api/chat')</span> → <span className="text-purple-400/70">chat() + toServerSentEventsResponse()</span></p>
          <p>Client: <span className="text-purple-400/70">StreamProcessor</span> + <span className="text-purple-400/70">parseSSE()</span> → <span className="text-purple-400/70">processor.process(stream)</span></p>
        </div>
      </div>
    </div>
  )
}
