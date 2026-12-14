import { useCallback, useEffect, useState } from 'react'
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  CalendarDays,
  CircleX,
  Clock3,
  Plus,
  Send,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { fetchApplicationStats } from '../api/applications'
import DashboardStatCard from '../components/DashboardStatCard'
import LoadingState from '../components/LoadingState'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../context/useAuth'

const statuses = [
  { label: 'Applied', icon: Send, tone: 'blue', bar: 'bg-blue-500' },
  { label: 'Shortlisted', icon: Sparkles, tone: 'violet', bar: 'bg-violet-500' },
  { label: 'Interview', icon: CalendarDays, tone: 'amber', bar: 'bg-amber-500' },
  { label: 'Selected', icon: BadgeCheck, tone: 'emerald', bar: 'bg-emerald-500' },
  { label: 'Rejected', icon: CircleX, tone: 'rose', bar: 'bg-rose-500' },
]

function formatDate(value) {
  if (!value) return 'Date not set'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date not set'
    : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(date)
}

function ApplicationRow({ application, interview = false }) {
  return (
    <article className="flex flex-col gap-3 rounded-xl border border-slate-100 bg-white p-4 transition hover:border-brand-100 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-sm font-bold text-brand-700">
          {application.companyName?.trim()?.[0]?.toUpperCase() || <BriefcaseBusiness aria-hidden="true" size={17} />}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-slate-900">{application.companyName}</p>
          <p className="mt-1 truncate text-xs text-slate-500">{application.roleTitle}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 pl-[52px] sm:pl-0">
        {interview
          ? <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700"><CalendarDays aria-hidden="true" size={14} />{formatDate(application.interviewDate)}</span>
          : <span className="inline-flex items-center gap-1.5 text-xs text-slate-500"><Clock3 aria-hidden="true" size={14} />Applied {formatDate(application.appliedDate)}</span>}
        {!interview && <StatusBadge status={application.status} />}
        <Link
          aria-label={`Edit ${application.companyName}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 transition hover:text-brand-900"
          to={`/applications/${application._id}/edit`}
        >
          Edit <ArrowRight aria-hidden="true" size={14} />
        </Link>
      </div>
    </article>
  )
}

function SectionHeading({ title, linkTo, linkLabel }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-base font-bold tracking-tight text-slate-900">{title}</h2>
      {linkTo && <Link className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-900" to={linkTo}>{linkLabel} <ArrowRight aria-hidden="true" size={14} /></Link>}
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadStats = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setStats(await fetchApplicationStats())
    } catch {
      setError('Could not load your dashboard. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadStats()
  }, [loadStats])

  const recent = stats?.recent || []
  const interviews = stats?.upcomingInterviews || []
  const hasApplications = Boolean(stats?.total)
  const firstName = user?.fullName?.trim().split(/\s+/)[0] || 'there'

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-5 rounded-3xl border border-brand-100 bg-gradient-to-br from-white via-white to-brand-50 p-6 shadow-sm shadow-brand-950/[0.03] sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">Your job search at a glance</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-slate-950 sm:text-4xl">Welcome back, {firstName}!</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Here's an overview of your job search progress. Keep moving toward your next opportunity.</p>
        </div>
        <Link className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-200 transition hover:-translate-y-0.5 hover:bg-brand-700" to="/applications/new">
          <Plus aria-hidden="true" size={17} /> Add application
        </Link>
      </div>

      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 sm:flex-row sm:items-center sm:justify-between" role="alert">
          <span>{error}</span>
          <button className="w-fit font-bold underline underline-offset-2" onClick={loadStats} type="button">Retry</button>
        </div>
      )}

      {loading
        ? <LoadingState label="Loading your dashboard..." />
        : stats && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <DashboardStatCard
                description="Opportunities you are tracking"
                featured
                icon={BriefcaseBusiness}
                label="Total applications"
                value={stats.total}
              />
              {statuses.map(({ label, icon, tone }) => (
                <DashboardStatCard
                  description="Applications in this stage"
                  icon={icon}
                  key={label}
                  label={label}
                  tone={tone}
                  value={stats.statuses[label] || 0}
                />
              ))}
            </div>

            {hasApplications ? (
              <div className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
                <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-6">
                  <SectionHeading linkLabel="All applications" linkTo="/applications" title="Recent applications" />
                  <div className="space-y-3">
                    {recent.length
                      ? recent.map((application) => <ApplicationRow application={application} key={application._id} />)
                      : <p className="py-6 text-center text-sm text-slate-500">Your recent applications will appear here.</p>}
                  </div>
                </section>

                <div className="space-y-5">
                  <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-6">
                    <SectionHeading title="Application progress" />
                    <div className="space-y-4">
                      {statuses.map(({ label, bar }) => {
                        const count = stats.statuses[label] || 0
                        const percent = stats.total ? Math.round((count / stats.total) * 100) : 0
                        return (
                          <div key={label}>
                            <div className="mb-1.5 flex items-center justify-between text-xs">
                              <span className="font-semibold text-slate-600">{label}</span>
                              <span className="tabular-nums text-slate-500">{count} <span className="text-slate-400">· {percent}%</span></span>
                            </div>
                            <div aria-label={`${label}: ${percent}%`} className="h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuemax={100} aria-valuemin={0} aria-valuenow={percent}>
                              <div className={`h-full rounded-full transition-all duration-500 ${bar}`} style={{ width: `${percent}%` }} />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </section>

                  <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-6">
                    <SectionHeading linkLabel="View all" linkTo="/applications" title="Upcoming interviews" />
                    <div className="space-y-3">
                      {interviews.length
                        ? interviews.map((application) => <ApplicationRow application={application} interview key={application._id} />)
                        : <div className="rounded-xl bg-slate-50 px-4 py-5 text-center">
                          <CalendarDays aria-hidden="true" className="mx-auto size-5 text-slate-400" />
                          <p className="mt-2 text-xs text-slate-500">No upcoming interviews yet. Keep tracking your progress.</p>
                        </div>}
                    </div>
                  </section>
                </div>
              </div>
            ) : (
              <section className="rounded-2xl border border-dashed border-brand-200 bg-white px-6 py-10 text-center shadow-sm">
                <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-700"><BriefcaseBusiness aria-hidden="true" size={21} /></span>
                <h2 className="mt-4 text-lg font-bold text-slate-900">Your journey starts here</h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">You haven’t added any job applications yet. Add your first opportunity and start tracking your progress.</p>
                <Link className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-700" to="/applications/new">
                  <Plus aria-hidden="true" size={17} /> Add your first application
                </Link>
              </section>
            )}
          </>
        )}
    </section>
  )
}
