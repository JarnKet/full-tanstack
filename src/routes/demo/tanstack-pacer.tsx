import { createFileRoute } from '@tanstack/react-router'
import {
  useDebouncedValue,
  useThrottledValue,
  useRateLimitedCallback,
} from '@tanstack/react-pacer'
import { useState, useCallback } from 'react'

export const Route = createFileRoute('/demo/tanstack-pacer')({
  component: TanStackPacerDemo,
})

type LogEntry = { ts: number; label: string; value: string; type: 'live' | 'debounce' | 'throttle' }

const MAX_LOG = 12

function Timeline({ log }: { log: Array<LogEntry> }) {
  if (log.length === 0) return <p className="text-xs text-white/30 italic">Start typing or clicking…</p>
  return (
    <ul className="space-y-1">
      {log.map((entry, i) => (
        <li key={i} className="flex items-center gap-2 text-xs">
          <span className="w-16 text-right text-white/30">
            +{((Date.now() - entry.ts) / 1000).toFixed(1)}s ago
          </span>
          <span
            className="rounded px-1.5 py-0.5 font-bold uppercase"
            style={{
              color: entry.type === 'live' ? '#94a3b8' : entry.type === 'debounce' ? '#eab308' : '#84cc16',
              background: entry.type === 'live' ? '#ffffff11' : entry.type === 'debounce' ? '#eab30822' : '#84cc1622',
            }}
          >
            {entry.label}
          </span>
          <span className="text-white/60">{entry.value}</span>
        </li>
      ))}
    </ul>
  )
}

function TanStackPacerDemo() {
  const [input, setInput] = useState('')
  const [log, setLog] = useState<Array<LogEntry>>([])
  const [clickCount, setClickCount] = useState(0)
  const [throttledClickCount, setThrottledClickCount] = useState(0)
  const [rateLimitBlocked, setRateLimitBlocked] = useState(0)

  const addLog = useCallback((entry: Omit<LogEntry, 'ts'>) => {
    setLog((prev) => [{ ...entry, ts: Date.now() }, ...prev].slice(0, MAX_LOG))
  }, [])

  const [debouncedInput] = useDebouncedValue(input, { wait: 600 })
  const [throttledInput] = useThrottledValue(input, { wait: 400 })

  const rateLimitedClick = useRateLimitedCallback(
    () => {
      setThrottledClickCount((n) => n + 1)
    },
    { limit: 3, window: 2000 },
  )

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value
    setInput(val)
    addLog({ label: 'LIVE', value: val || '(empty)', type: 'live' })
  }

  function handleClick() {
    setClickCount((n) => n + 1)
    const accepted = rateLimitedClick()
    if (!accepted) {
      setRateLimitBlocked((n) => n + 1)
    }
  }

  return (
    <div
      className="flex min-h-screen items-start justify-center p-6 pt-12"
      style={{
        backgroundImage:
          'radial-gradient(50% 50% at 95% 5%, #84cc16 0%, #365314 70%, #060f02 100%)',
      }}
    >
      <div className="w-full max-w-2xl">
        <div className="mb-6">
          <span className="rounded-full border border-lime-500/40 bg-lime-500/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-lime-400 shadow-[0_0_12px_#84cc1644]">
            PACER
          </span>
          <h1 className="mt-3 text-3xl font-bold text-white">TanStack Pacer</h1>
          <p className="mt-1 text-white/60">
            Debounce, throttle, and rate-limit — visualized in real time.
          </p>
        </div>

        <div className="space-y-4">
          {/* Debounce + Throttle */}
          <div className="rounded-2xl border border-white/10 bg-black/50 p-5 shadow-xl backdrop-blur-md">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/50">
              Debounce vs Throttle
            </h2>
            <input
              value={input}
              onChange={handleInputChange}
              placeholder="Type here rapidly…"
              className="w-full rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-white placeholder-white/30 outline-none transition focus:border-lime-400/60 focus:ring-1 focus:ring-lime-400/40"
            />

            <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Live</p>
                <p className="font-mono text-white/80 truncate">{input || '—'}</p>
                <p className="mt-1 text-xs text-white/30">every keystroke</p>
              </div>
              <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-3">
                <p className="text-xs text-yellow-400/70 uppercase tracking-wider mb-1">Debounced</p>
                <p className="font-mono text-white/80 truncate">{debouncedInput || '—'}</p>
                <p className="mt-1 text-xs text-white/30">after 600ms idle</p>
              </div>
              <div className="rounded-xl border border-lime-500/20 bg-lime-500/5 p-3">
                <p className="text-xs text-lime-400/70 uppercase tracking-wider mb-1">Throttled</p>
                <p className="font-mono text-white/80 truncate">{throttledInput || '—'}</p>
                <p className="mt-1 text-xs text-white/30">at most every 400ms</p>
              </div>
            </div>
          </div>

          {/* Rate Limiter */}
          <div className="rounded-2xl border border-white/10 bg-black/50 p-5 shadow-xl backdrop-blur-md">
            <h2 className="mb-1 text-sm font-semibold uppercase tracking-wider text-white/50">
              Rate Limiter
            </h2>
            <p className="mb-4 text-xs text-white/40">Max 3 calls per 2 seconds</p>

            <button
              onClick={handleClick}
              className="rounded-xl border border-lime-500/40 bg-lime-500/20 px-6 py-3 font-semibold text-lime-300 transition hover:bg-lime-500/30 active:scale-95"
            >
              Click me fast!
            </button>

            <div className="mt-4 grid grid-cols-3 gap-3 text-center text-sm">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <p className="text-2xl font-bold text-white">{clickCount}</p>
                <p className="text-xs text-white/40">Total clicks</p>
              </div>
              <div className="rounded-xl border border-lime-500/20 bg-lime-500/5 p-3">
                <p className="text-2xl font-bold text-lime-400">{throttledClickCount}</p>
                <p className="text-xs text-white/40">Accepted</p>
              </div>
              <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3">
                <p className="text-2xl font-bold text-red-400">{rateLimitBlocked}</p>
                <p className="text-xs text-white/40">Blocked</p>
              </div>
            </div>
          </div>

          {/* Log */}
          <div className="rounded-2xl border border-white/10 bg-black/50 p-5 shadow-xl backdrop-blur-md">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white/50">
              Event Log
            </h2>
            <Timeline log={log} />
          </div>
        </div>
      </div>
    </div>
  )
}
