import { createFileRoute } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { useState } from 'react'

export const Route = createFileRoute('/demo/tanstack-form')({
  component: TanStackFormDemo,
})

const TAKEN_USERNAMES = ['admin', 'root', 'user', 'test']

function FieldError({ errors }: { errors: Array<string | undefined> }) {
  const error = errors.filter(Boolean)[0]
  if (!error) return null
  return <p className="mt-1 text-xs text-red-400">{error}</p>
}

function TanStackFormDemo() {
  const [submitted, setSubmitted] = useState<Record<string, unknown> | null>(null)

  const form = useForm({
    defaultValues: {
      username: '',
      email: '',
      role: 'developer',
      password: '',
      bio: '',
    },
    onSubmit: async ({ value }) => {
      await new Promise((r) => setTimeout(r, 800))
      setSubmitted(value)
    },
  })

  if (submitted) {
    return (
      <div
        className="flex min-h-screen items-center justify-center p-6"
        style={{
          backgroundImage:
            'radial-gradient(50% 50% at 95% 5%, #eab308 0%, #713f12 70%, #100c02 100%)',
        }}
      >
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-black/50 p-8 text-center shadow-xl backdrop-blur-md">
          <div className="mb-4 text-5xl">✅</div>
          <h2 className="mb-4 text-xl font-bold text-white">Form Submitted!</h2>
          <pre className="mb-6 rounded-xl bg-white/5 p-4 text-left text-xs text-white/70 border border-white/10">
            {JSON.stringify(submitted, null, 2)}
          </pre>
          <button
            onClick={() => { setSubmitted(null); form.reset() }}
            className="rounded-lg bg-yellow-500/80 px-5 py-2 font-semibold text-black transition hover:bg-yellow-400"
          >
            Reset
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      className="flex min-h-screen items-start justify-center p-6 pt-12"
      style={{
        backgroundImage:
          'radial-gradient(50% 50% at 95% 5%, #eab308 0%, #713f12 70%, #100c02 100%)',
      }}
    >
      <div className="w-full max-w-lg">
        <div className="mb-6">
          <span className="rounded-full border border-yellow-500/40 bg-yellow-500/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-yellow-400 shadow-[0_0_12px_#eab30844]">
            FORM
          </span>
          <h1 className="mt-3 text-3xl font-bold text-white">TanStack Form</h1>
          <p className="mt-1 text-white/60">
            Type-safe validation, async checks & granular field subscriptions.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-black/50 p-6 shadow-xl backdrop-blur-md">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              form.handleSubmit()
            }}
            className="space-y-5"
          >
            {/* Username */}
            <form.Field
              name="username"
              validators={{
                onChange: ({ value }) =>
                  !value
                    ? 'Username is required'
                    : value.length < 3
                      ? 'Min 3 characters'
                      : /[^a-z0-9_]/.test(value)
                        ? 'Only lowercase letters, numbers & underscores'
                        : undefined,
                onChangeAsync: async ({ value }) => {
                  await new Promise((r) => setTimeout(r, 400))
                  return TAKEN_USERNAMES.includes(value) ? `"${value}" is already taken` : undefined
                },
                onChangeAsyncDebounceMs: 400,
              }}
            >
              {(field) => (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-white/80">
                    Username
                    {field.state.meta.isValidating && (
                      <span className="ml-2 text-xs text-yellow-400/70">checking…</span>
                    )}
                  </label>
                  <input
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    placeholder="your_handle"
                    className="w-full rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-white placeholder-white/30 outline-none transition focus:border-yellow-400/60 focus:ring-1 focus:ring-yellow-400/40"
                  />
                  <FieldError errors={field.state.meta.errors} />
                </div>
              )}
            </form.Field>

            {/* Email */}
            <form.Field
              name="email"
              validators={{
                onChange: ({ value }) =>
                  !value
                    ? 'Email is required'
                    : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
                      ? 'Enter a valid email'
                      : undefined,
              }}
            >
              {(field) => (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-white/80">
                    Email
                  </label>
                  <input
                    type="email"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-white placeholder-white/30 outline-none transition focus:border-yellow-400/60 focus:ring-1 focus:ring-yellow-400/40"
                  />
                  <FieldError errors={field.state.meta.errors} />
                </div>
              )}
            </form.Field>

            {/* Role */}
            <form.Field name="role">
              {(field) => (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-white/80">
                    Role
                  </label>
                  <select
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className="w-full rounded-lg border border-white/20 bg-[#1a1a1a] px-4 py-2.5 text-white outline-none transition focus:border-yellow-400/60"
                  >
                    <option value="developer">Developer</option>
                    <option value="designer">Designer</option>
                    <option value="pm">Product Manager</option>
                    <option value="devops">DevOps</option>
                  </select>
                </div>
              )}
            </form.Field>

            {/* Password */}
            <form.Field
              name="password"
              validators={{
                onChange: ({ value }) =>
                  !value
                    ? 'Password is required'
                    : value.length < 8
                      ? 'Min 8 characters'
                      : !/[A-Z]/.test(value)
                        ? 'Include at least one uppercase letter'
                        : !/[0-9]/.test(value)
                          ? 'Include at least one number'
                          : undefined,
              }}
            >
              {(field) => {
                const val = field.state.value
                const strength =
                  val.length === 0 ? 0
                  : val.length < 8 ? 1
                  : !(/[A-Z]/.test(val) && /[0-9]/.test(val)) ? 2
                  : val.length >= 12 ? 4
                  : 3
                const colors = ['', '#ef4444', '#f97316', '#eab308', '#22c55e']
                const labels = ['', 'Weak', 'Fair', 'Good', 'Strong']
                return (
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-white/80">
                      Password
                    </label>
                    <input
                      type="password"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      placeholder="••••••••"
                      className="w-full rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-white placeholder-white/30 outline-none transition focus:border-yellow-400/60 focus:ring-1 focus:ring-yellow-400/40"
                    />
                    {val.length > 0 && (
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex flex-1 gap-1">
                          {[1, 2, 3, 4].map((i) => (
                            <div
                              key={i}
                              className="h-1 flex-1 rounded-full transition-all"
                              style={{ background: i <= strength ? colors[strength] : '#ffffff22' }}
                            />
                          ))}
                        </div>
                        <span className="text-xs" style={{ color: colors[strength] }}>
                          {labels[strength]}
                        </span>
                      </div>
                    )}
                    <FieldError errors={field.state.meta.errors} />
                  </div>
                )
              }}
            </form.Field>

            {/* Bio */}
            <form.Field
              name="bio"
              validators={{
                onChange: ({ value }) =>
                  value.length > 200 ? `${value.length}/200 — too long` : undefined,
              }}
            >
              {(field) => (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-white/80">
                    Bio{' '}
                    <span className="text-white/40 font-normal">
                      ({field.state.value.length}/200)
                    </span>
                  </label>
                  <textarea
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    rows={3}
                    placeholder="Tell us about yourself…"
                    className="w-full resize-none rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-white placeholder-white/30 outline-none transition focus:border-yellow-400/60 focus:ring-1 focus:ring-yellow-400/40"
                  />
                  <FieldError errors={field.state.meta.errors} />
                </div>
              )}
            </form.Field>

            <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
              {([canSubmit, isSubmitting]) => (
                <button
                  type="submit"
                  disabled={!canSubmit || isSubmitting}
                  className="w-full rounded-lg bg-yellow-500 py-2.5 font-semibold text-black transition hover:bg-yellow-400 disabled:opacity-50"
                >
                  {isSubmitting ? 'Creating account…' : 'Create Account'}
                </button>
              )}
            </form.Subscribe>
          </form>
        </div>
      </div>
    </div>
  )
}
