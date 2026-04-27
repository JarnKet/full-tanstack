import { createFileRoute } from '@tanstack/react-router'
import { createCollection, localStorageCollectionOptions } from '@tanstack/db'
import { useLiveQuery } from '@tanstack/react-db'
import { useState } from 'react'

export const Route = createFileRoute('/demo/tanstack-db')({
  component: TanStackDBDemo,
})

type Todo = { id: string; text: string; done: boolean; createdAt: number }

const SEED_TODOS: Array<Todo> = [
  { id: 'seed-1', text: 'Learn TanStack DB', done: true, createdAt: 1000 },
  { id: 'seed-2', text: 'Build an optimistic UI', done: false, createdAt: 2000 },
  { id: 'seed-3', text: 'Ship something great', done: false, createdAt: 3000 },
]

const todosCollection = createCollection(
  localStorageCollectionOptions({
    storageKey: 'tanstack-db-demo-todos',
    getKey: (todo: Todo) => todo.id,
  }),
)

function insertTodo(text: string) {
  const id = Math.random().toString(36).slice(2, 10)
  todosCollection.insert({ id, text, done: false, createdAt: Date.now() })
}

function toggleTodo(id: string, done: boolean) {
  todosCollection.update(id, (draft) => {
    draft.done = !done
  })
}

function deleteTodo(id: string) {
  todosCollection.delete(id)
}

function clearAllTodos() {
  todosCollection.utils.clearStorage()
}

function TanStackDBDemo() {
  const [text, setText] = useState('')
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all')

  const { data: rawTodos } = useLiveQuery((q) =>
    q
      .from({ todos: todosCollection })
      .orderBy(({ todos }) => todos.createdAt, 'desc'),
  )

  const todos = (rawTodos ?? []) as Array<Todo>

  const filtered = todos.filter((t) => {
    if (filter === 'active') return !t.done
    if (filter === 'done') return t.done
    return true
  })

  const doneCount = todos.filter((t) => t.done).length
  const total = todos.length

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return
    insertTodo(trimmed)
    setText('')
  }

  return (
    <div
      className="flex min-h-screen items-start justify-center p-6 pt-12"
      style={{
        backgroundImage:
          'radial-gradient(50% 50% at 95% 5%, #ec4899 0%, #831843 70%, #0f020b 100%)',
      }}
    >
      <div className="w-full max-w-lg">
        <div className="mb-6">
          <span className="rounded-full border border-pink-500/40 bg-pink-500/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-pink-400 shadow-[0_0_12px_#ec489944]">
            DB
          </span>
          <h1 className="mt-3 text-3xl font-bold text-white">TanStack DB</h1>
          <p className="mt-1 text-white/60">
            Optimistic client-side database with live reactive queries.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-black/50 p-5 shadow-xl backdrop-blur-md">
          <form onSubmit={handleAdd} className="mb-5 flex gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Add a new todo…"
              className="flex-1 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-white placeholder-white/30 outline-none focus:border-pink-400/60 focus:ring-1 focus:ring-pink-400/40"
            />
            <button
              type="submit"
              disabled={!text.trim()}
              className="rounded-lg bg-pink-500/80 px-4 py-2.5 font-semibold text-white transition hover:bg-pink-400 disabled:opacity-40"
            >
              Add
            </button>
          </form>

          <div className="mb-4 flex items-center justify-between">
            <div className="flex gap-1">
              {(['all', 'active', 'done'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition"
                  style={
                    filter === f
                      ? { background: '#ec489933', color: '#f9a8d4', border: '1px solid #ec489966' }
                      : { color: '#ffffff44', border: '1px solid transparent' }
                  }
                >
                  {f}
                </button>
              ))}
            </div>
            <span className="text-xs text-white/30">
              {doneCount}/{total} done
            </span>
          </div>

          {filtered.length === 0 ? (
            <div className="py-6 text-center">
              <p className="mb-3 text-sm text-white/30 italic">
                {filter === 'all' ? 'No todos yet' : `No ${filter} todos`}
              </p>
              {filter === 'all' && total === 0 && (
                <button
                  onClick={() => {
                    for (const todo of SEED_TODOS) {
                      todosCollection.insert(todo)
                    }
                  }}
                  className="rounded-lg border border-pink-500/30 bg-pink-500/10 px-4 py-2 text-xs text-pink-300 transition hover:bg-pink-500/20"
                >
                  Load example todos
                </button>
              )}
            </div>
          ) : (
            <ul className="space-y-2">
              {filtered.map((todo) => (
                <li
                  key={todo.id}
                  className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/5 px-4 py-3 transition hover:bg-white/10"
                >
                  <button
                    onClick={() => toggleTodo(todo.id, todo.done)}
                    className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 transition"
                    style={{
                      borderColor: todo.done ? '#ec4899' : '#ffffff44',
                      background: todo.done ? '#ec489933' : 'transparent',
                    }}
                  >
                    {todo.done && <span className="text-xs text-pink-400">✓</span>}
                  </button>
                  <span
                    className="flex-1 text-sm transition"
                    style={{
                      color: todo.done ? '#ffffff44' : '#ffffffcc',
                      textDecoration: todo.done ? 'line-through' : 'none',
                    }}
                  >
                    {todo.text}
                  </span>
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="text-white/20 transition hover:text-red-400"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-4 rounded-xl border border-white/10 bg-black/30 p-4 backdrop-blur-md">
          <div className="flex items-start justify-between gap-4">
            <p className="text-xs text-white/40">
              Data is persisted to <span className="font-mono text-pink-400/80">localStorage</span>{' '}
              via <span className="font-mono text-pink-400/80">localStorageCollectionOptions</span> — mutations are
              optimistic and reactive via <span className="font-mono text-pink-400/80">useLiveQuery</span>.
            </p>
            <button
              onClick={() => {
                clearAllTodos()
              }}
              className="flex-shrink-0 rounded-lg border border-white/20 px-3 py-1.5 text-xs text-white/40 transition hover:border-red-400/40 hover:text-red-400"
            >
              Clear storage
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
