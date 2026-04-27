import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'

type SearchParams = {
  tab: 'params' | 'search' | 'navigation'
  query: string
  page: number
}

export const Route = createFileRoute('/demo/tanstack-router')({
  validateSearch: (raw): SearchParams => ({
    tab: (['params', 'search', 'navigation'] as const).includes(raw.tab as 'params')
      ? (raw.tab as SearchParams['tab'])
      : 'params',
    query: typeof raw.query === 'string' ? raw.query : '',
    page: typeof raw.page === 'number' && raw.page >= 1 ? Math.floor(raw.page) : 1,
  }),
  component: TanStackRouterDemo,
})

function TanStackRouterDemo() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const { tab, query, page } = search

  function go(patch: Partial<SearchParams>) {
    navigate({ to: '/demo/tanstack-router', search: { ...search, ...patch } })
  }

  return (
    <div
      className="flex min-h-screen items-start justify-center p-6 pt-12"
      style={{
        backgroundImage:
          'radial-gradient(50% 50% at 95% 5%, #3b82f6 0%, #1e3a8a 70%, #020510 100%)',
      }}
    >
      <div className="w-full max-w-2xl">
        <div className="mb-6">
          <span className="rounded-full border border-blue-500/40 bg-blue-500/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-blue-400 shadow-[0_0_12px_#3b82f644]">
            ROUTER
          </span>
          <h1 className="mt-3 text-3xl font-bold text-white">TanStack Router</h1>
          <p className="mt-1 text-white/60">
            Type-safe routing with search params, loaders & intent preloading.
          </p>
        </div>

        <div className="mb-4 flex gap-1 rounded-xl border border-white/10 bg-black/30 p-1">
          {(['params', 'search', 'navigation'] as const).map((t) => (
            <button
              key={t}
              onClick={() => go({ tab: t })}
              className="flex-1 rounded-lg py-2 text-sm font-medium capitalize transition"
              style={
                tab === t
                  ? { background: '#3b82f633', color: '#93c5fd', border: '1px solid #3b82f666' }
                  : { color: '#ffffff44' }
              }
            >
              {t === 'params' ? 'Search Params' : t === 'search' ? 'Type-Safe Links' : 'Navigation'}
            </button>
          ))}
        </div>

        {tab === 'params' && (
          <SearchParamsTab query={query} page={page} go={go} />
        )}
        {tab === 'search' && <TypeSafeLinksTab />}
        {tab === 'navigation' && <NavigationTab go={go} />}

        <div className="mt-4 rounded-xl border border-white/10 bg-black/30 p-4 backdrop-blur-md">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-white/40">
            Current URL search state
          </p>
          <pre className="font-mono text-xs text-blue-300/70">
            {JSON.stringify(search, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  )
}

function SearchParamsTab({
  query,
  page,
  go,
}: {
  query: string
  page: number
  go: (patch: Partial<SearchParams>) => void
}) {
  const [localQuery, setLocalQuery] = useState(query)

  return (
    <div className="rounded-2xl border border-white/10 bg-black/50 p-5 shadow-xl backdrop-blur-md">
      <h2 className="mb-1 font-semibold text-white">URL Search Params as State</h2>
      <p className="mb-4 text-sm text-white/50">
        Search state lives in the URL — shareable, bookmarkable, back-button safe.
      </p>

      <div className="mb-4 flex gap-2">
        <input
          value={localQuery}
          onChange={(e) => setLocalQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && go({ query: localQuery, page: 1 })}
          placeholder="Search query…"
          className="flex-1 rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-sm text-white placeholder-white/30 outline-none focus:border-blue-400/60"
        />
        <button
          onClick={() => go({ query: localQuery, page: 1 })}
          className="rounded-lg bg-blue-500/70 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500"
        >
          Search
        </button>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm">
        <p className="mb-3 text-white/50">
          Results for:{' '}
          <span className="font-mono text-blue-300">"{query || ''}"</span>
        </p>
        <ul className="space-y-1.5">
          {Array.from({ length: 5 }, (_, i) => {
            const n = (page - 1) * 5 + i + 1
            return (
              <li key={n} className="text-white/60">
                {query ? `Result #${n} matching "${query}"` : `Result #${n} (no filter)`}
              </li>
            )
          })}
        </ul>
        <div className="mt-4 flex items-center gap-2">
          <button
            onClick={() => go({ page: Math.max(1, page - 1) })}
            disabled={page <= 1}
            className="rounded border border-white/20 px-3 py-1 text-xs text-white/60 transition hover:bg-white/10 disabled:opacity-30"
          >
            ← Prev
          </button>
          <span className="text-xs text-white/40">Page {page}</span>
          <button
            onClick={() => go({ page: page + 1 })}
            className="rounded border border-white/20 px-3 py-1 text-xs text-white/60 transition hover:bg-white/10"
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  )
}

function TypeSafeLinksTab() {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/50 p-5 shadow-xl backdrop-blur-md">
      <h2 className="mb-1 font-semibold text-white">Type-Safe Links</h2>
      <p className="mb-4 text-sm text-white/50">
        Every <code className="text-blue-300">to</code> prop is validated at compile-time. Invalid
        routes are TypeScript errors.
      </p>

      <div className="space-y-3 text-sm">
        {[
          { to: '/', label: 'Home', desc: 'Index route' },
          { to: '/about', label: 'About', desc: 'About page' },
          { to: '/demo/', label: 'Demo Hub', desc: 'All demos' },
          { to: '/demo/tanstack-query', label: 'Query Demo', desc: 'TanStack Query' },
        ].map(({ to, label, desc }) => (
          <div
            key={to}
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3"
          >
            <Link
              to={to}
              className="rounded-lg border border-blue-500/30 bg-blue-500/20 px-3 py-1.5 text-xs font-medium text-blue-300 no-underline transition hover:bg-blue-500/30"
            >
              {label}
            </Link>
            <span className="text-white/40">→</span>
            <code className="flex-1 font-mono text-xs text-white/60">{to}</code>
            <span className="text-xs text-white/30">{desc}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-blue-500/20 bg-blue-500/5 p-3">
        <p className="text-xs text-blue-300/70">
          Hover over a link — TanStack Router preloads the route on intent (hover/focus) so
          navigation feels instant.
        </p>
      </div>
    </div>
  )
}

function NavigationTab({ go }: { go: (patch: Partial<SearchParams>) => void }) {
  const [log, setLog] = useState<Array<string>>([])

  function nav(tab: SearchParams['tab']) {
    setLog((p) => [`Navigated to tab: ${tab}`, ...p].slice(0, 6))
    go({ tab })
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-black/50 p-5 shadow-xl backdrop-blur-md">
      <h2 className="mb-1 font-semibold text-white">Programmatic Navigation</h2>
      <p className="mb-4 text-sm text-white/50">
        <code className="text-blue-300">useNavigate</code> lets you navigate from event handlers
        with full type safety.
      </p>

      <div className="mb-4 grid grid-cols-3 gap-2">
        {(['params', 'search', 'navigation'] as const).map((t) => (
          <button
            key={t}
            onClick={() => nav(t)}
            className="rounded-xl border border-blue-500/30 bg-blue-500/10 px-3 py-2.5 text-sm capitalize text-blue-300 transition hover:bg-blue-500/20"
          >
            → {t}
          </button>
        ))}
      </div>

      {log.length > 0 && (
        <ul className="space-y-1">
          {log.map((entry, i) => (
            <li key={i} className="flex items-center gap-2 text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
              <span className="text-white/60">{entry}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
