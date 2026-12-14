import { BriefcaseBusiness, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function AuthPageLayout({ children, eyebrow, title, description, footer }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-brand-50 via-white to-violet-50 px-4 py-10 sm:px-6">
      <div className="pointer-events-none absolute -left-32 top-12 size-80 rounded-full bg-violet-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 size-96 rounded-full bg-brand-200/40 blur-3xl" />
      <div className="relative w-full max-w-md">
        <Link className="mx-auto mb-8 flex w-fit items-center gap-3 text-xl font-bold tracking-tight text-slate-950" to="/">
          <span className="grid size-10 place-items-center rounded-xl bg-brand-600 text-white shadow-lg shadow-brand-200">
            <BriefcaseBusiness aria-hidden="true" size={20} />
          </span>
          ApplyTrack
        </Link>
        <section className="rounded-3xl border border-white/80 bg-white/95 p-6 shadow-2xl shadow-indigo-950/10 backdrop-blur sm:p-9">
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">{eyebrow}</p>
            <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-slate-950">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
          </div>
          {children}
          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck aria-hidden="true" className="size-4 text-emerald-600" />
            Your account is protected with secure sign-in
          </div>
        </section>
        <p className="mt-5 text-center text-sm text-slate-500">{footer}</p>
      </div>
    </main>
  )
}
