import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: App })

function App() {
  return (
    <main className="page-wrap px-4 pb-8 pt-14">
      <section className="island-shell rise-in relative overflow-hidden rounded-[2rem] px-6 py-10 sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute -left-20 -top-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(79,184,178,0.32),transparent_66%)]" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(47,106,74,0.18),transparent_66%)]" />
        <p className="island-kicker mb-3">ເທັມເພລດພື້ນຖານ TanStack Start</p>
        <h1 className="display-title mb-5 max-w-3xl text-4xl leading-[1.02] font-bold tracking-tight text-[var(--sea-ink)] sm:text-6xl">
          ເລີ່ມຕົ້ນແບບງ່າຍໆ, ສົ່ງມອບໃຫ້ໄວ.
        </h1>
        <p className="mb-8 max-w-2xl text-base text-[var(--sea-ink-soft)] sm:text-lg">
          ຕົວເລີ່ມຕົ້ນພື້ນຖານນີ້ຕັ້ງໃຈເຮັດໃຫ້ເບົາບາງ: ມີສອງເສັ້ນທາງ, ໂຄງສ້າງທີ່ສະອາດ, ແລະ ສິ່ງທີ່ຈໍາເປັນທີ່ທ່ານຕ້ອງການເພື່ອສ້າງຈາກເລີ່ມຕົ້ນ.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="/about"
            className="rounded-full border border-[rgba(50,143,151,0.3)] bg-[rgba(79,184,178,0.14)] px-5 py-2.5 text-sm font-semibold text-[var(--lagoon-deep)] no-underline transition hover:-translate-y-0.5 hover:bg-[rgba(79,184,178,0.24)]"
          >
            ກ່ຽວກັບຕົວເລີ່ມຕົ້ນນີ້
          </a>
          <a
            href="https://tanstack.com/router"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-[rgba(23,58,64,0.2)] bg-white/50 px-5 py-2.5 text-sm font-semibold text-[var(--sea-ink)] no-underline transition hover:-translate-y-0.5 hover:border-[rgba(23,58,64,0.35)]"
          >
            ຄູ່ມື Router
          </a>
        </div>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          [
            'ການກຳນົດເສັ້ນທາງແບບ Type-Safe',
            'ເສັ້ນທາງ ແລະ ລິງຄ໌ຈະຢູ່ໃນສະພາວະດຽວກັນໃນທຸກໆໜ້າ.',
          ],
          [
            'ຟັງຊັນເຊີເວີ',
            'ຮ້ອງໃຊ້ໂຄ້ດເຊີເວີຈາກ UI ຂອງທ່ານໂດຍບໍ່ຕ້ອງສ້າງ API boilerplate.',
          ],
          [
            'ການສະຕຣີມມິງເປັນຄ່າເລີ່ມຕົ້ນ',
            'ສົ່ງມອບການຕອບສະໜອງແບບເຣັນເດີເທື່ອລະສ່ວນເພື່ອປະສົບການທີ່ໄວຂຶ້ນ.',
          ],
          [
            'Tailwind ແບບດັ້ງເດີມ',
            'ອອກແບບໄດ້ໄວດ້ວຍ utility-first styling ແລະ token ທີ່ໃຊ້ຄືນໄດ້.',
          ],
        ].map(([title, desc], index) => (
          <article
            key={title}
            className="island-shell feature-card rise-in rounded-2xl p-5"
            style={{ animationDelay: `${index * 90 + 80}ms` }}
          >
            <h2 className="mb-2 text-base font-semibold text-[var(--sea-ink)]">
              {title}
            </h2>
            <p className="m-0 text-sm text-[var(--sea-ink-soft)]">{desc}</p>
          </article>
        ))}
      </section>

      <section className="island-shell mt-8 rounded-2xl p-6">
        <p className="island-kicker mb-2">ເລີ່ມຕົ້ນໄວ</p>
        <ul className="m-0 list-disc space-y-2 pl-5 text-sm text-[var(--sea-ink-soft)]">
          <li>
            ແກ້ໄຂ <code>src/routes/index.tsx</code> ເພື່ອປັບແຕ່ງໜ້າຫຼັກ.
          </li>
          <li>
            ອັບເດດ <code>src/components/Header.tsx</code> ແລະ{' '}
            <code>src/components/Footer.tsx</code> ສຳລັບລິງຄ໌ແບຣນ.
          </li>
          <li>
            ເພີ່ມເສັ້ນທາງໃນ <code>src/routes</code> ແລະ ປັບແຕ່ງ visual tokens ໃນ{' '}
            <code>src/styles.css</code>.
          </li>
        </ul>
      </section>
    </main>
  )
}
