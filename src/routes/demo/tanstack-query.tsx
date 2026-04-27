import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

export const Route = createFileRoute('/demo/tanstack-query')({
  component: TanStackQueryDemo,
})

type PokemonListItem = { name: string; url: string }
type PokemonList = { count: number; results: Array<PokemonListItem> }
type Pokemon = {
  id: number
  name: string
  height: number
  weight: number
  base_experience: number
  sprites: { front_default: string; front_shiny: string }
  types: Array<{ type: { name: string } }>
  stats: Array<{ base_stat: number; stat: { name: string } }>
  abilities: Array<{ ability: { name: string }; is_hidden: boolean }>
}

const TYPE_COLORS: Record<string, string> = {
  fire: '#f97316', water: '#3b82f6', grass: '#22c55e', electric: '#eab308',
  psychic: '#ec4899', ice: '#67e8f9', dragon: '#7c3aed', dark: '#6b7280',
  fighting: '#b45309', poison: '#9333ea', ground: '#a16207', flying: '#7dd3fc',
  bug: '#65a30d', rock: '#78716c', ghost: '#6d28d9', steel: '#94a3b8',
  normal: '#9ca3af', fairy: '#f472b6',
}

const PAGE_SIZE = 12

async function fetchPokemonList(offset: number): Promise<PokemonList> {
  const res = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${PAGE_SIZE}&offset=${offset}`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json() as Promise<PokemonList>
}

async function fetchPokemon(name: string): Promise<Pokemon> {
  const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json() as Promise<Pokemon>
}

function StatBar({ label, value }: { label: string; value: number }) {
  const pct = Math.min(100, (value / 255) * 100)
  const color = pct > 60 ? '#22c55e' : pct > 30 ? '#eab308' : '#ef4444'
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-24 shrink-0 text-right capitalize text-white/40">
        {label.replace('-', ' ')}
      </span>
      <div className="flex-1 h-1.5 rounded-full bg-white/10">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span className="w-7 text-right text-white/60">{value}</span>
    </div>
  )
}

function PokemonCard({ name, onSelect }: { name: string; onSelect: (n: string) => void }) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['pokemon', name],
    queryFn: () => fetchPokemon(name),
    staleTime: 5 * 60 * 1000,
  })

  const primaryType = data?.types[0]?.type.name ?? 'normal'
  const color = TYPE_COLORS[primaryType] ?? '#6b7280'

  if (isError) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-center text-xs text-red-400">
        Error loading {name}
      </div>
    )
  }

  return (
    <button
      onClick={() => onSelect(name)}
      className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/5 p-3 text-center transition hover:border-white/20 hover:bg-white/10 focus:outline-none"
      style={{ boxShadow: `inset 0 0 40px ${color}11` }}
    >
      {isLoading ? (
        <div className="flex h-28 items-center justify-center">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white/60" />
        </div>
      ) : data ? (
        <>
          <span
            className="absolute left-2 top-2 rounded-full px-1.5 py-0.5 text-xs font-semibold capitalize"
            style={{ background: `${color}33`, color }}
          >
            #{data.id}
          </span>
          <img
            src={data.sprites.front_default}
            alt={data.name}
            className="mx-auto h-20 w-20 object-contain"
            style={{ imageRendering: 'pixelated' }}
          />
          <p className="mt-1 text-xs font-medium capitalize text-white">{data.name}</p>
          <div className="mt-1 flex flex-wrap justify-center gap-1">
            {data.types.map((t) => (
              <span
                key={t.type.name}
                className="rounded-full px-1.5 py-0.5 text-xs capitalize"
                style={{
                  background: `${TYPE_COLORS[t.type.name] ?? '#6b7280'}33`,
                  color: TYPE_COLORS[t.type.name] ?? '#6b7280',
                }}
              >
                {t.type.name}
              </span>
            ))}
          </div>
        </>
      ) : null}
    </button>
  )
}

function PokemonDetail({ name, onClose }: { name: string; onClose: () => void }) {
  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['pokemon', name],
    queryFn: () => fetchPokemon(name),
    staleTime: 5 * 60 * 1000,
  })

  const primaryType = data?.types[0]?.type.name ?? 'normal'
  const color = TYPE_COLORS[primaryType] ?? '#6b7280'

  return (
    <div
      className="mb-4 rounded-2xl border bg-black/70 p-5 backdrop-blur-md shadow-xl"
      style={{ borderColor: `${color}55` }}
    >
      <div className="mb-4 flex items-start justify-between">
        <div>
          {isLoading ? (
            <div className="h-6 w-32 animate-pulse rounded bg-white/10" />
          ) : (
            <h2 className="text-xl font-bold capitalize text-white">{data?.name}</h2>
          )}
          {isFetching && !isLoading && (
            <p className="text-xs text-white/40">Refreshing from cache…</p>
          )}
        </div>
        <button onClick={onClose} className="text-lg text-white/40 transition hover:text-white">
          ×
        </button>
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white/60" />
        </div>
      ) : data ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col items-center">
            <img
              src={data.sprites.front_shiny ?? data.sprites.front_default}
              alt={`${data.name} shiny`}
              className="h-32 w-32 object-contain"
              style={{ imageRendering: 'pixelated' }}
            />
            <p className="mt-1 text-xs text-white/30">✨ Shiny sprite</p>
            <div className="mt-3 grid w-full grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-white/5 p-2 text-center">
                <p className="text-white/40">Height</p>
                <p className="font-semibold text-white">{(data.height / 10).toFixed(1)} m</p>
              </div>
              <div className="rounded-lg bg-white/5 p-2 text-center">
                <p className="text-white/40">Weight</p>
                <p className="font-semibold text-white">{(data.weight / 10).toFixed(1)} kg</p>
              </div>
              <div className="col-span-2 rounded-lg bg-white/5 p-2 text-center">
                <p className="text-white/40">Base XP</p>
                <p className="font-semibold text-white">{data.base_experience}</p>
              </div>
            </div>
            <div className="mt-3 w-full">
              <p className="mb-1.5 text-xs uppercase tracking-wider text-white/40">Abilities</p>
              <div className="flex flex-wrap gap-1">
                {data.abilities.map((a) => (
                  <span
                    key={a.ability.name}
                    className="rounded-full border border-white/20 px-2 py-0.5 text-xs capitalize text-white/60"
                  >
                    {a.ability.name}
                    {a.is_hidden ? ' (hidden)' : ''}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs uppercase tracking-wider text-white/40">Base Stats</p>
            <div className="space-y-2">
              {data.stats.map((s) => (
                <StatBar key={s.stat.name} label={s.stat.name} value={s.base_stat} />
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function TanStackQueryDemo() {
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)

  const listQuery = useQuery({
    queryKey: ['pokemon-list', page],
    queryFn: () => fetchPokemonList(page * PAGE_SIZE),
    staleTime: 60 * 1000,
    placeholderData: (prev) => prev,
  })

  return (
    <div
      className="flex min-h-screen items-start justify-center p-6 pt-12"
      style={{
        backgroundImage:
          'radial-gradient(50% 50% at 95% 5%, #f4a460 0%, #8b4513 70%, #1a0f0a 100%)',
      }}
    >
      <div className="w-full max-w-3xl">
        <div className="mb-6">
          <span className="rounded-full border border-orange-400/40 bg-orange-400/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-orange-300 shadow-[0_0_12px_#f4a46044]">
            QUERY
          </span>
          <h1 className="mt-3 text-3xl font-bold text-white">TanStack Query</h1>
          <p className="mt-1 text-white/60">
            Real data from PokéAPI — automatic caching, dependent queries, pagination.
          </p>
        </div>

        {selected && (
          <PokemonDetail name={selected} onClose={() => setSelected(null)} />
        )}

        <div className="rounded-2xl border border-white/10 bg-black/50 p-5 shadow-xl backdrop-blur-md">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-white/70">Pokédex</h2>
              {listQuery.isFetching && (
                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/20 border-t-orange-400" />
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => { setPage((p) => Math.max(0, p - 1)); setSelected(null) }}
                disabled={page === 0 || listQuery.isFetching}
                className="rounded-lg border border-white/20 px-3 py-1.5 text-sm text-white/60 transition hover:bg-white/10 disabled:opacity-30"
              >
                ‹
              </button>
              <span className="text-xs text-white/40">Page {page + 1}</span>
              <button
                onClick={() => { setPage((p) => p + 1); setSelected(null) }}
                disabled={listQuery.isFetching}
                className="rounded-lg border border-white/20 px-3 py-1.5 text-sm text-white/60 transition hover:bg-white/10 disabled:opacity-30"
              >
                ›
              </button>
            </div>
          </div>

          {listQuery.isError ? (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
              {(listQuery.error as Error).message}
              <button onClick={() => listQuery.refetch()} className="ml-3 underline">
                Retry
              </button>
            </div>
          ) : (
            <div
              className="grid grid-cols-3 gap-3 transition-opacity sm:grid-cols-4"
              style={{ opacity: listQuery.isFetching && !listQuery.isPlaceholderData ? 0.6 : 1 }}
            >
              {listQuery.isLoading
                ? Array.from({ length: PAGE_SIZE }).map((_, i) => (
                    <div key={i} className="h-36 animate-pulse rounded-xl bg-white/5" />
                  ))
                : listQuery.data?.results.map((p) => (
                    <PokemonCard key={p.name} name={p.name} onSelect={setSelected} />
                  ))}
            </div>
          )}

          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3">
            <p className="text-xs text-white/40">
              List uses <span className="font-mono text-orange-300/80">queryKey: ['pokemon-list', page]</span> with{' '}
              <span className="font-mono text-orange-300/80">placeholderData</span> for instant page transitions.
              Each card is an independent{' '}
              <span className="font-mono text-orange-300/80">useQuery(['pokemon', name])</span> —{' '}
              clicking a card reuses the cached entry in the detail panel.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
