import { createFileRoute } from '@tanstack/react-router'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useRef, useState } from 'react'

export const Route = createFileRoute('/demo/tanstack-virtual')({
  component: TanStackVirtualDemo,
})

const TOTAL = 100_000

type Item = { id: number; label: string; value: number; color: string }

const COLORS = ['#14b8a6', '#3b82f6', '#a855f7', '#f97316', '#22c55e', '#ec4899', '#eab308']

const items: Array<Item> = Array.from({ length: TOTAL }, (_, i) => ({
  id: i,
  label: `Item #${(i + 1).toLocaleString()}`,
  value: Math.floor(Math.random() * 1000),
  color: COLORS[i % COLORS.length],
}))

function TanStackVirtualDemo() {
  const parentRef = useRef<HTMLDivElement>(null)
  const [scrollTo, setScrollTo] = useState('')

  const virtualizer = useVirtualizer({
    count: TOTAL,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 52,
    overscan: 8,
  })

  const virtualItems = virtualizer.getVirtualItems()

  function jumpTo() {
    const n = parseInt(scrollTo, 10)
    if (!isNaN(n) && n >= 1 && n <= TOTAL) {
      virtualizer.scrollToIndex(n - 1, { align: 'center' })
    }
  }

  return (
    <div
      className="flex min-h-screen items-start justify-center p-6 pt-12"
      style={{
        backgroundImage:
          'radial-gradient(50% 50% at 95% 5%, #14b8a6 0%, #134e4a 70%, #020f0e 100%)',
      }}
    >
      <div className="w-full max-w-2xl">
        <div className="mb-6">
          <span className="rounded-full border border-teal-500/40 bg-teal-500/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-teal-400 shadow-[0_0_12px_#14b8a644]">
            VIRTUAL
          </span>
          <h1 className="mt-3 text-3xl font-bold text-white">TanStack Virtual</h1>
          <p className="mt-1 text-white/60">
            {TOTAL.toLocaleString()} rows — only the visible ones are in the DOM.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-black/50 p-5 shadow-xl backdrop-blur-md">
          <div className="mb-4 flex items-center gap-3">
            <input
              value={scrollTo}
              onChange={(e) => setScrollTo(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && jumpTo()}
              placeholder={`Jump to 1 – ${TOTAL.toLocaleString()}`}
              className="flex-1 rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-sm text-white placeholder-white/30 outline-none focus:border-teal-400/60 focus:ring-1 focus:ring-teal-400/40"
            />
            <button
              onClick={jumpTo}
              className="rounded-lg bg-teal-500/80 px-4 py-2 text-sm font-semibold text-black transition hover:bg-teal-400"
            >
              Jump
            </button>
          </div>

          <div className="mb-3 flex items-center justify-between text-xs text-white/40">
            <span>
              Rendering{' '}
              <strong className="text-teal-400">{virtualItems.length}</strong> of{' '}
              {TOTAL.toLocaleString()} rows
            </span>
            <span>Total height: {(virtualizer.getTotalSize() / 1000).toFixed(0)}k px</span>
          </div>

          <div
            ref={parentRef}
            className="relative overflow-auto rounded-xl border border-white/10"
            style={{ height: 480 }}
          >
            <div
              style={{
                height: virtualizer.getTotalSize(),
                width: '100%',
                position: 'relative',
              }}
            >
              {virtualItems.map((vItem) => {
                const item = items[vItem.index]
                return (
                  <div
                    key={vItem.key}
                    data-index={vItem.index}
                    ref={virtualizer.measureElement}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      transform: `translateY(${vItem.start}px)`,
                    }}
                  >
                    <div
                      className="mx-2 my-1 flex items-center gap-3 rounded-lg border border-white/5 bg-white/5 px-4 py-2.5 transition hover:bg-white/10"
                    >
                      <div
                        className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
                        style={{ background: item.color }}
                      />
                      <span className="flex-1 text-sm text-white/80">{item.label}</span>
                      <div
                        className="h-1.5 rounded-full"
                        style={{
                          width: `${(item.value / 1000) * 80}px`,
                          maxWidth: 80,
                          background: `${item.color}88`,
                        }}
                      />
                      <span className="w-12 text-right text-xs text-white/40">
                        {item.value}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <p className="mt-3 text-xs text-white/30">
            Scroll the list — DOM nodes are recycled automatically. Try jumping to item #99,999.
          </p>
        </div>
      </div>
    </div>
  )
}
