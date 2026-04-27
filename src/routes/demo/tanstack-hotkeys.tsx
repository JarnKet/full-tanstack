import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState, useCallback } from 'react'

export const Route = createFileRoute('/demo/tanstack-hotkeys')({
  component: TanStackHotkeysDemo,
})

type HotkeyAction = {
  keys: string
  description: string
  category: string
  color: string
  action: () => void
}

type KeyLog = { keys: string; ts: number }

function KeyBadge({ k }: { k: string }) {
  return (
    <kbd className="inline-flex h-7 min-w-[28px] items-center justify-center rounded border border-white/30 bg-white/10 px-2 text-xs font-semibold text-white shadow-[0_2px_0_rgba(255,255,255,0.1)] font-mono">
      {k}
    </kbd>
  )
}

function TanStackHotkeysDemo() {
  const [log, setLog] = useState<Array<KeyLog>>([])
  const [activeKeys, setActiveKeys] = useState<Set<string>>(new Set())
  const [notification, setNotification] = useState('')
  const [count, setCount] = useState(0)
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const notifTimer = useRef<ReturnType<typeof setTimeout>>(null)

  function notify(msg: string) {
    setNotification(msg)
    if (notifTimer.current) clearTimeout(notifTimer.current)
    notifTimer.current = setTimeout(() => setNotification(''), 2000)
  }

  const hotkeys: Array<HotkeyAction> = [
    {
      keys: 'ctrl+k', description: 'Open command palette', category: 'Navigation',
      color: '#3b82f6',
      action: () => notify('Command palette opened!'),
    },
    {
      keys: 'ctrl+/', description: 'Toggle sidebar', category: 'Navigation',
      color: '#3b82f6',
      action: () => { setSidebarOpen((v) => !v); notify('Sidebar toggled!') },
    },
    {
      keys: 'ctrl+shift+t', description: 'Toggle theme', category: 'Appearance',
      color: '#a855f7',
      action: () => { setTheme((t) => t === 'dark' ? 'light' : 'dark'); notify('Theme toggled!') },
    },
    {
      keys: 'ctrl+plus', description: 'Increment counter', category: 'Actions',
      color: '#22c55e',
      action: () => setCount((n) => n + 1),
    },
    {
      keys: 'ctrl+minus', description: 'Decrement counter', category: 'Actions',
      color: '#ef4444',
      action: () => setCount((n) => n - 1),
    },
    {
      keys: 'ctrl+0', description: 'Reset counter', category: 'Actions',
      color: '#f97316',
      action: () => { setCount(0); notify('Counter reset!') },
    },
    {
      keys: 'escape', description: 'Clear / dismiss', category: 'General',
      color: '#6b7280',
      action: () => { setNotification(''); setLog([]) },
    },
    {
      keys: '?', description: 'Show this guide', category: 'General',
      color: '#eab308',
      action: () => notify('Keyboard shortcuts are shown below!'),
    },
  ]

  const parseKeys = useCallback((combo: string) => {
    return combo.toLowerCase().split('+').map((k) => {
      if (k === 'ctrl') return 'control'
      if (k === 'plus') return '='
      if (k === 'minus') return '-'
      return k
    })
  }, [])

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const pressed: Array<string> = []
      if (e.ctrlKey || e.metaKey) pressed.push('control')
      if (e.shiftKey) pressed.push('shift')
      if (e.altKey) pressed.push('alt')
      const key = e.key.toLowerCase()
      if (!['control', 'shift', 'alt', 'meta'].includes(key)) pressed.push(key)

      setActiveKeys(new Set(pressed))

      const comboStr = pressed.join('+')
      setLog((prev) => [{ keys: comboStr, ts: Date.now() }, ...prev].slice(0, 10))

      for (const hk of hotkeys) {
        const required = parseKeys(hk.keys)
        const match =
          required.length === pressed.length && required.every((k) => pressed.includes(k))
        if (match) {
          e.preventDefault()
          hk.action()
          break
        }
      }
    }

    const up = () => setActiveKeys(new Set())
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [hotkeys, parseKeys])

  const categories = [...new Set(hotkeys.map((h) => h.category))]

  return (
    <div
      className="flex min-h-screen items-start justify-center p-6 pt-12"
      style={{
        backgroundImage:
          'radial-gradient(50% 50% at 95% 5%, #ef4444 0%, #7f1d1d 70%, #0f0202 100%)',
      }}
    >
      <div className="w-full max-w-2xl">
        <div className="mb-6">
          <span className="rounded-full border border-red-500/40 bg-red-500/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-red-400 shadow-[0_0_12px_#ef444444]">
            HOTKEYS
          </span>
          <h1 className="mt-3 text-3xl font-bold text-white">Hotkeys</h1>
          <p className="mt-1 text-white/60">
            Global keyboard shortcuts with context awareness. Click here then try the combos below.
          </p>
        </div>

        {notification && (
          <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/20 px-4 py-3 text-sm font-medium text-red-200 animate-pulse">
            {notification}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-black/50 p-5 shadow-xl backdrop-blur-md">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/50">
              Shortcuts
            </h2>
            {categories.map((cat) => (
              <div key={cat} className="mb-4">
                <p className="mb-2 text-xs text-white/30 uppercase tracking-widest">{cat}</p>
                <ul className="space-y-2">
                  {hotkeys.filter((h) => h.category === cat).map((hk) => (
                    <li key={hk.keys} className="flex items-center gap-2 text-sm">
                      <div className="flex items-center gap-1">
                        {hk.keys.split('+').map((k, i) => (
                          <span key={i} className="flex items-center gap-0.5">
                            <KeyBadge k={k === 'ctrl' ? '⌃' : k === 'shift' ? '⇧' : k === 'escape' ? 'Esc' : k} />
                            {i < hk.keys.split('+').length - 1 && (
                              <span className="text-white/20 text-xs">+</span>
                            )}
                          </span>
                        ))}
                      </div>
                      <span className="text-white/60 text-xs">{hk.description}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-black/50 p-5 shadow-xl backdrop-blur-md">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white/50">
                State
              </h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center rounded-lg bg-white/5 px-3 py-2">
                  <span className="text-white/50">Counter</span>
                  <span className="font-bold text-white font-mono">{count}</span>
                </div>
                <div className="flex justify-between items-center rounded-lg bg-white/5 px-3 py-2">
                  <span className="text-white/50">Theme</span>
                  <span className="font-mono text-white/80">{theme}</span>
                </div>
                <div className="flex justify-between items-center rounded-lg bg-white/5 px-3 py-2">
                  <span className="text-white/50">Sidebar</span>
                  <span className="font-mono text-white/80">{sidebarOpen ? 'open' : 'closed'}</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/50 p-5 shadow-xl backdrop-blur-md">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white/50">
                Key Log
              </h2>
              {activeKeys.size > 0 && (
                <div className="mb-3 flex flex-wrap gap-1">
                  {[...activeKeys].map((k) => (
                    <span
                      key={k}
                      className="rounded bg-red-500/30 border border-red-500/40 px-2 py-0.5 text-xs font-mono text-red-300"
                    >
                      {k}
                    </span>
                  ))}
                </div>
              )}
              {log.length === 0 ? (
                <p className="text-xs text-white/30 italic">Press any key combo…</p>
              ) : (
                <ul className="space-y-1">
                  {log.map((entry, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs">
                      <span className="font-mono text-red-400/80">{entry.keys || '(single)'}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
