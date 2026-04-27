import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/demo/')({
  component: DemoIndex,
})

const demos = [
  {
    id: 'tanstack-query',
    label: 'QUERY',
    desc: 'ການຈັດການສະພາວະແບບ Async, ການເຮັດແຄຊ, ແລະ ການດຶງຂໍ້ມູນຄືນໃໝ່ໃນເບື້ອງຫຼັງ',
    color: '#f4a460',
    bg: 'radial-gradient(circle at 80% 20%, #f4a46044 0%, transparent 60%)',
    border: '#f4a46066',
    pkg: '@tanstack/react-query',
  },
  {
    id: 'tanstack-table',
    label: 'TABLE',
    desc: 'Headless UI ສຳລັບສ້າງຕາຕະລາງ ແລະ ຕາຕະລາງຂໍ້ມູນທີ່ມີປະສິດທິພາບ',
    color: '#f97316',
    bg: 'radial-gradient(circle at 80% 20%, #f9731644 0%, transparent 60%)',
    border: '#f9731666',
    pkg: '@tanstack/react-table',
  },
  {
    id: 'tanstack-form',
    label: 'FORM',
    desc: 'ການຈັດການສະພາວະຟອມແບບ Type-safe ພ້ອມກັບການກວດສອບຄວາມຖືກຕ້ອງ',
    color: '#eab308',
    bg: 'radial-gradient(circle at 80% 20%, #eab30844 0%, transparent 60%)',
    border: '#eab30866',
    pkg: '@tanstack/react-form',
  },
  {
    id: 'tanstack-store',
    label: 'STORE',
    desc: 'ສະໂຕຣ (Store) ທີ່ບໍ່ຂຶ້ນກັບເຟຣມເວີກ ສຳລັບສະພາວະທີ່ໃຊ້ຮ່ວມກັນ',
    color: '#22c55e',
    bg: 'radial-gradient(circle at 80% 20%, #22c55e44 0%, transparent 60%)',
    border: '#22c55e66',
    pkg: '@tanstack/store',
  },
  {
    id: 'tanstack-db',
    label: 'DB',
    desc: 'ຖານຂໍ້ມູນຝັ່ງໄຄລເອັນແບບ Optimistic ພ້ອມກັບການຄິວຣີແບບສົດໆ',
    color: '#ec4899',
    bg: 'radial-gradient(circle at 80% 20%, #ec489944 0%, transparent 60%)',
    border: '#ec489966',
    pkg: '@tanstack/db',
  },
  {
    id: 'tanstack-ai',
    label: 'AI',
    desc: 'ການຕອບສະໜອງ AI ແບບສະຕຣີມມິງ ພ້ອມກັບການຈັດການສະພາວະທີ່ມີໂຄງສ້າງ',
    color: '#a855f7',
    bg: 'radial-gradient(circle at 80% 20%, #a855f744 0%, transparent 60%)',
    border: '#a855f766',
    pkg: 'AI integration',
  },
  {
    id: 'tanstack-hotkeys',
    label: 'HOTKEYS',
    desc: 'ການຈັດການຄີລັດແປ້ນພິມ ພ້ອມກັບການຮັບຮູ້ບໍລິບົດ',
    color: '#ef4444',
    bg: 'radial-gradient(circle at 80% 20%, #ef444444 0%, transparent 60%)',
    border: '#ef444466',
    pkg: 'keyboard events',
  },
  {
    id: 'tanstack-pacer',
    label: 'PACER',
    desc: 'Debounce, throttle, ການຈຳກັດອັດຕາ ແລະ ການຈັດຄິວແບບ async',
    color: '#84cc16',
    bg: 'radial-gradient(circle at 80% 20%, #84cc1644 0%, transparent 60%)',
    border: '#84cc1666',
    pkg: '@tanstack/pacer',
  },
  {
    id: 'tanstack-virtual',
    label: 'VIRTUAL',
    desc: 'ເຮັດໃຫ້ລາຍການ ແລະ ຕາຕະລາງຂະໜາດໃຫຍ່ເປັນແບບເສມືນໂດຍບໍ່ຕ້ອງໃຊ້ຄວາມພະຍາຍາມ',
    color: '#14b8a6',
    bg: 'radial-gradient(circle at 80% 20%, #14b8a644 0%, transparent 60%)',
    border: '#14b8a666',
    pkg: '@tanstack/react-virtual',
  },
  {
    id: 'tanstack-router',
    label: 'ROUTER',
    desc: 'ການກຳນົດເສັ້ນທາງແບບ Type-safe ພ້ອມກັບພາລາມິເຕີຄົ້ນຫາ ແລະ ຕົວໂຫຼດຂໍ້ມູນ',
    color: '#3b82f6',
    bg: 'radial-gradient(circle at 80% 20%, #3b82f644 0%, transparent 60%)',
    border: '#3b82f666',
    pkg: '@tanstack/react-router',
  },
]

function DemoIndex() {
  return (
    <div className="min-h-screen bg-[var(--bg)] px-4 py-12">
      <div className="mx-auto max-w-5xl">
        <div className="mb-12 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[var(--sea-ink-soft)]">
            ສະໜາມເດັກຫຼິ້ນແບບໂຕ້ຕອບ
          </p>
          <h1 className="text-4xl font-bold text-[var(--sea-ink)] sm:text-5xl">
            ຕົວຢ່າງຫ້ອງສະໝຸດ TanStack
          </h1>
          <p className="mt-4 text-lg text-[var(--sea-ink-soft)]">
            ຄົ້ນຫາທຸກຫ້ອງສະໝຸດ TanStack ດ້ວຍຕົວຢ່າງທີ່ມີຊີວິດຊີວາ ແລະ ສາມາດໂຕ້ຕອບໄດ້.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {demos.map((demo) => (
            <a
              key={demo.id}
              href={`/demo/${demo.id}`}
              className="group relative overflow-hidden rounded-2xl border p-6 no-underline transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
              style={{
                background: `${demo.bg}, var(--card-bg, #0d1117)`,
                borderColor: demo.border,
              }}
            >
              <div
                className="mb-3 inline-flex items-center rounded-full px-3 py-1 text-xs font-bold tracking-widest uppercase"
                style={{
                  color: demo.color,
                  background: `${demo.color}22`,
                  border: `1px solid ${demo.color}44`,
                  boxShadow: `0 0 12px ${demo.color}33`,
                }}
              >
                {demo.label}
              </div>
              <p className="mb-3 text-sm text-white/70 leading-relaxed">
                {demo.desc}
              </p>
              <p
                className="font-mono text-xs"
                style={{ color: `${demo.color}99` }}
              >
                {demo.pkg}
              </p>
              <div
                className="absolute right-4 top-4 opacity-0 transition-opacity group-hover:opacity-100"
                style={{ color: demo.color }}
              >
                →
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
