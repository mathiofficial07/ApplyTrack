import { Link } from 'react-router-dom'
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'
import { useAuth } from '../context/useAuth'

const features = [
  {
    number: '01',
    title: 'Every application, organized',
    description: 'Keep company, role, application date, links, and notes together instead of scattered across tabs.',
    icon: '▤',
  },
  {
    number: '02',
    title: 'Know where you stand',
    description: 'See each opportunity move from Applied to Interview, Selected, or another clear status.',
    icon: '◷',
  },
  {
    number: '03',
    title: 'Be ready for what is next',
    description: 'Keep interview dates and useful context close so you can focus on the conversation.',
    icon: '↗',
  },
]

const sampleApplications = [
  { company: 'Northstar', role: 'Product Designer', status: 'Interview', color: 'bg-amber-100 text-amber-700' },
  { company: 'Vertex Labs', role: 'Frontend Engineer', status: 'Applied', color: 'bg-indigo-100 text-indigo-700' },
  { company: 'Fieldnote', role: 'UX Researcher', status: 'Shortlisted', color: 'bg-emerald-100 text-emerald-700' },
]

function DashboardPreview() {
  return (
    <div
      className="relative mx-auto w-full max-w-xl rounded-3xl border border-white/80 bg-white p-3 shadow-2xl shadow-indigo-950/15 sm:p-5"
      aria-label="Illustrative dashboard preview with sample data"
    >
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-slate-50">
        <div className="flex items-center justify-between border-b border-slate-100 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-lg bg-indigo-600 text-xs font-black text-white">A</span>
            <span className="text-sm font-extrabold text-slate-800">Your dashboard</span>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-700">SAMPLE PREVIEW</span>
        </div>

        <div className="p-4 sm:p-6">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">A snapshot of your search</p>
              <p className="mt-1 text-xl font-black tracking-tight text-slate-950 sm:text-2xl">Keep moving forward</p>
            </div>
            <span className="hidden rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 sm:block">This month</span>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <div className="rounded-xl bg-indigo-600 p-3 text-white sm:p-4">
              <p className="text-[10px] font-semibold text-indigo-100 sm:text-xs">Applications</p>
              <p className="mt-2 text-2xl font-black sm:text-3xl">12</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-white p-3 sm:p-4">
              <p className="text-[10px] font-semibold text-slate-500 sm:text-xs">Interviews</p>
              <p className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">03</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-white p-3 sm:p-4">
              <p className="text-[10px] font-semibold text-slate-500 sm:text-xs">Shortlisted</p>
              <p className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">04</p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-100 bg-white p-3 sm:p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-extrabold text-slate-800">Recent opportunities</p>
              <span className="text-xs font-semibold text-indigo-600">Example data</span>
            </div>
            <div className="space-y-2">
              {sampleApplications.map((application) => (
                <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2.5" key={application.company}>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-800 sm:text-sm">{application.company}</p>
                    <p className="truncate text-[10px] text-slate-500 sm:text-xs">{application.role}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${application.color}`}>
                    {application.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-5 -left-3 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-xl sm:flex">
        <span className="grid size-9 place-items-center rounded-xl bg-emerald-100 text-lg text-emerald-700">✓</span>
        <div><p className="text-xs font-extrabold text-slate-900">Your next step, in view</p><p className="text-[10px] text-slate-500">Dates and notes stay together</p></div>
      </div>
    </div>
  )
}

export default function LandingPage() {
  const { user } = useAuth()
  const workspacePath = user ? '/dashboard' : '/register'

  return (
    <div className="min-h-screen overflow-hidden bg-white text-slate-900">
      <Navbar />
      <main>
        <section className="relative isolate overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-violet-50">
          <div className="absolute -right-32 -top-32 -z-10 size-96 rounded-full bg-violet-200/40 blur-3xl" />
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-2 lg:gap-10 lg:py-28">
            <div className="max-w-2xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-4 py-2 text-xs font-bold text-indigo-700 shadow-sm">
                <span className="size-2 rounded-full bg-emerald-500" />
                A calmer way to manage your job search
              </div>
              <h1 className="max-w-xl text-5xl font-bold leading-[1.04] tracking-[-0.04em] text-slate-950 sm:text-6xl lg:text-7xl">
                Your next opportunity, <span className="text-indigo-600">in focus.</span>
              </h1>
              <p className="mt-6 max-w-lg text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                Keep every application, interview date, and follow-up note in one clear place. Spend less time tracking and more time preparing.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-indigo-600 px-7 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
                  to={workspacePath}
                >
                  Get started <span aria-hidden="true">→</span>
                </Link>
                <a
                  className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-7 py-3.5 text-sm font-extrabold text-slate-700 transition hover:border-indigo-200 hover:text-indigo-700"
                  href="#features"
                >
                  Explore features
                </a>
              </div>
              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-500">
                <span className="flex items-center gap-2"><span className="text-emerald-600">✓</span> Simple to use</span>
                <span className="flex items-center gap-2"><span className="text-emerald-600">✓</span> Your search, organized</span>
                <span className="flex items-center gap-2"><span className="text-emerald-600">✓</span> Built for momentum</span>
              </div>
            </div>
            <DashboardPreview />
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28" id="features">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-indigo-600">Everything in one place</p>
            <h2 className="mt-4 text-3xl font-bold tracking-[-0.04em] text-slate-950 sm:text-5xl">Less juggling. More forward motion.</h2>
            <p className="mt-5 text-base leading-7 text-slate-600">A lightweight workspace that keeps the important details close at hand.</p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {features.map((feature) => (
              <article className="rounded-3xl border border-slate-200 bg-white p-7 transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-950/5" key={feature.number}>
                <div className="flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-2xl bg-indigo-50 text-2xl font-bold text-indigo-600">{feature.icon}</span>
                  <span className="text-xs font-extrabold tracking-widest text-slate-300">{feature.number}</span>
                </div>
                <h3 className="mt-7 text-xl font-bold tracking-tight text-slate-900">{feature.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{feature.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-slate-950 py-20 text-white sm:py-24" id="how-it-works">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-indigo-300">How it works</p>
                <h2 className="mt-4 text-3xl font-bold tracking-[-0.04em] sm:text-5xl">A clearer search in three simple steps.</h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  ['01', 'Add an opportunity', 'Save the role and company details as soon as you apply.'],
                  ['02', 'Track each step', 'Update the status as you hear back and move forward.'],
                  ['03', 'Stay prepared', 'Keep interview dates and notes ready when it matters.'],
                ].map(([number, title, description]) => (
                  <article className="rounded-2xl border border-white/10 bg-white/5 p-5" key={number}>
                    <span className="text-sm font-black text-indigo-300">{number}</span>
                    <h3 className="mt-5 font-extrabold">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24" id="about">
          <div className="grid gap-8 rounded-[2rem] bg-indigo-50 p-8 sm:p-12 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-indigo-600">About ApplyTrack</p>
              <h2 className="mt-4 text-3xl font-bold tracking-[-0.04em] text-slate-950 sm:text-4xl">Make room for the work that moves you forward.</h2>
              <p className="mt-4 leading-7 text-slate-600">ApplyTrack is a straightforward job-search companion for keeping application details, progress, and interview preparation from slipping through the cracks.</p>
            </div>
            <Link className="inline-flex items-center justify-center gap-2 rounded-full bg-indigo-600 px-7 py-3.5 text-sm font-extrabold text-white transition hover:bg-indigo-700" to={workspacePath}>
              Open your dashboard <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
