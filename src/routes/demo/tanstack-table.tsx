import { createFileRoute } from '@tanstack/react-router'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState,
} from '@tanstack/react-table'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

export const Route = createFileRoute('/demo/tanstack-table')({
  component: TanStackTableDemo,
})

type User = {
  id: number
  firstName: string
  lastName: string
  age: number
  email: string
  phone: string
  gender: string
  company: { department: string; title: string; name: string }
  address: { city: string; state: string }
}

type DummyUsersResponse = { users: Array<User>; total: number }

async function fetchUsers(): Promise<Array<User>> {
  const res = await fetch('https://dummyjson.com/users?limit=100&select=id,firstName,lastName,age,email,phone,gender,company,address')
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json() as DummyUsersResponse
  return data.users
}

const GENDER_COLORS = {
  male: '#3b82f6',
  female: '#ec4899',
}

const columnHelper = createColumnHelper<User>()

const columns = [
  columnHelper.accessor((row) => `${row.firstName} ${row.lastName}`, {
    id: 'name',
    header: 'Name',
    cell: (info) => <span className="font-medium text-white">{info.getValue()}</span>,
  }),
  columnHelper.accessor('age', {
    header: 'Age',
    cell: (info) => info.getValue(),
  }),
  columnHelper.accessor('gender', {
    header: 'Gender',
    cell: (info) => {
      const g = info.getValue()
      const color = GENDER_COLORS[g as keyof typeof GENDER_COLORS] ?? '#6b7280'
      return (
        <span
          className="rounded-full px-2 py-0.5 text-xs font-medium capitalize"
          style={{ color, background: `${color}22`, border: `1px solid ${color}44` }}
        >
          {g}
        </span>
      )
    },
  }),
  columnHelper.accessor('company.department', {
    id: 'department',
    header: 'Department',
  }),
  columnHelper.accessor('company.title', {
    id: 'title',
    header: 'Role',
  }),
  columnHelper.accessor('address.city', {
    id: 'city',
    header: 'City',
    cell: (info) => (
      <span className="text-white/60">
        {info.getValue()}, {info.row.original.address.state}
      </span>
    ),
  }),
  columnHelper.accessor('email', {
    header: 'Email',
    cell: (info) => (
      <a href={`mailto:${info.getValue()}`} className="text-blue-400 hover:underline text-xs">
        {info.getValue()}
      </a>
    ),
  }),
]

function TanStackTableDemo() {
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState('')

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['dummyjson-users'],
    queryFn: fetchUsers,
    staleTime: 5 * 60 * 1000,
  })

  const table = useReactTable({
    data: data ?? [],
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 8 } },
  })

  return (
    <div
      className="flex min-h-screen items-start justify-center p-6 pt-12"
      style={{
        backgroundImage:
          'radial-gradient(50% 50% at 95% 5%, #f97316 0%, #78350f 70%, #0f0805 100%)',
      }}
    >
      <div className="w-full max-w-5xl">
        <div className="mb-6">
          <span className="rounded-full border border-orange-500/40 bg-orange-500/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-orange-400 shadow-[0_0_12px_#f9731644]">
            TABLE
          </span>
          <h1 className="mt-3 text-3xl font-bold text-white">TanStack Table</h1>
          <p className="mt-1 text-white/60">
            100 real users from DummyJSON — sorting, filtering & pagination, zero markup opinions.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-black/50 p-6 backdrop-blur-md shadow-xl">
          <div className="mb-4 flex items-center gap-3">
            <input
              value={globalFilter}
              onChange={(e) => {
                setGlobalFilter(e.target.value)
                table.setPageIndex(0)
              }}
              placeholder="Search name, department, city…"
              className="flex-1 rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-sm text-white placeholder-white/40 outline-none focus:border-orange-400/60 focus:ring-1 focus:ring-orange-400/40"
              disabled={isLoading}
            />
            <div className="flex items-center gap-2 text-sm text-white/40">
              {isFetching && (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-orange-400" />
              )}
              <span>{table.getFilteredRowModel().rows.length} rows</span>
              <button
                onClick={() => refetch()}
                className="rounded-lg border border-white/20 px-3 py-1.5 text-xs transition hover:bg-white/10"
                title="Refetch"
              >
                ↻
              </button>
            </div>
          </div>

          {isError ? (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
              {(error as Error).message}
              <button onClick={() => refetch()} className="ml-3 underline">Retry</button>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full text-sm">
                  <thead>
                    {table.getHeaderGroups().map((hg) => (
                      <tr key={hg.id} className="border-b border-white/10 bg-white/5">
                        {hg.headers.map((header) => (
                          <th
                            key={header.id}
                            className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-white/50 select-none"
                            style={{ cursor: header.column.getCanSort() ? 'pointer' : 'default' }}
                            onClick={header.column.getToggleSortingHandler()}
                          >
                            <span className="flex items-center gap-1">
                              {flexRender(header.column.columnDef.header, header.getContext())}
                              {header.column.getIsSorted() === 'asc' && ' ↑'}
                              {header.column.getIsSorted() === 'desc' && ' ↓'}
                              {!header.column.getIsSorted() && header.column.getCanSort() && (
                                <span className="text-white/20">↕</span>
                              )}
                            </span>
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>
                  <tbody>
                    {isLoading
                      ? Array.from({ length: 8 }).map((_, i) => (
                          <tr key={i} className="border-b border-white/5">
                            {columns.map((_, j) => (
                              <td key={j} className="px-4 py-3">
                                <div className="h-4 animate-pulse rounded bg-white/10" />
                              </td>
                            ))}
                          </tr>
                        ))
                      : table.getRowModel().rows.map((row) => (
                          <tr
                            key={row.id}
                            className="border-b border-white/5 transition-colors hover:bg-white/5"
                          >
                            {row.getVisibleCells().map((cell) => (
                              <td key={cell.id} className="px-4 py-3 text-white/70">
                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                              </td>
                            ))}
                          </tr>
                        ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-white/50">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => table.setPageIndex(0)}
                    disabled={!table.getCanPreviousPage()}
                    className="rounded-lg border border-white/20 px-3 py-1.5 transition hover:bg-white/10 disabled:opacity-30"
                  >
                    «
                  </button>
                  <button
                    onClick={() => table.previousPage()}
                    disabled={!table.getCanPreviousPage()}
                    className="rounded-lg border border-white/20 px-3 py-1.5 transition hover:bg-white/10 disabled:opacity-30"
                  >
                    ‹
                  </button>
                  <button
                    onClick={() => table.nextPage()}
                    disabled={!table.getCanNextPage()}
                    className="rounded-lg border border-white/20 px-3 py-1.5 transition hover:bg-white/10 disabled:opacity-30"
                  >
                    ›
                  </button>
                  <button
                    onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                    disabled={!table.getCanNextPage()}
                    className="rounded-lg border border-white/20 px-3 py-1.5 transition hover:bg-white/10 disabled:opacity-30"
                  >
                    »
                  </button>
                </div>
                <span>
                  Page{' '}
                  <strong className="text-white">
                    {table.getState().pagination.pageIndex + 1} / {table.getPageCount()}
                  </strong>
                </span>
                <select
                  value={table.getState().pagination.pageSize}
                  onChange={(e) => table.setPageSize(Number(e.target.value))}
                  className="rounded-lg border border-white/20 bg-black/40 px-2 py-1.5 text-white"
                >
                  {[8, 15, 25, 50].map((n) => (
                    <option key={n} value={n}>
                      {n} / page
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
