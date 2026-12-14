import { useCallback, useEffect, useState } from 'react'
import { BriefcaseBusiness, CalendarDays, CheckCircle2, Layers3, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import useApplications from '../hooks/useApplications'
import { deleteApplication, fetchApplicationStats, updateApplicationStatus } from '../api/applications'
import ApplicationList from '../components/ApplicationList'
import SearchFilterBar from '../components/SearchFilterBar'
import LoadingState from '../components/LoadingState'
import EmptyState from '../components/EmptyState'
import ConfirmDialog from '../components/ConfirmDialog'

function SummaryItem({ label, value, icon: Icon, tone }) {
  const styles = {
    indigo: 'bg-indigo-50 text-indigo-700',
    blue: 'bg-blue-50 text-blue-700',
    amber: 'bg-amber-50 text-amber-700',
    emerald: 'bg-emerald-50 text-emerald-700',
  }
  return (
    <article className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-4">
      <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${styles[tone]}`}>
        <Icon aria-hidden="true" size={18} />
      </span>
      <div className="min-w-0">
        <p className="truncate text-[11px] font-semibold text-slate-500">{label}</p>
        <p className="mt-0.5 text-xl font-bold tracking-tight text-slate-950 tabular-nums">{value}</p>
      </div>
    </article>
  )
}

export default function ApplicationsPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [sort, setSort] = useState('newest')
  const [pendingDelete, setPendingDelete] = useState(null)
  const [notice, setNotice] = useState('')
  const [summary, setSummary] = useState(null)
  const [summaryError, setSummaryError] = useState('')
  const { applications, loading, error, setError, load } = useApplications()

  const loadSummary = useCallback(async () => {
    setSummaryError('')
    try {
      setSummary(await fetchApplicationStats())
    } catch {
      setSummaryError('Could not load application summaries.')
    }
  }, [])

  useEffect(() => {
    load({ search: search || undefined, status: status || undefined, sort })
  }, [search, status, sort, load])

  useEffect(() => {
    loadSummary()
  }, [loadSummary])

  function currentFilters() {
    return { search: search || undefined, status: status || undefined, sort }
  }

  async function handleStatus(id, nextStatus) {
    setNotice('')
    try {
      await updateApplicationStatus(id, nextStatus)
      await Promise.all([load(currentFilters()), loadSummary()])
      setNotice('Application status updated.')
    } catch {
      setError('Could not update the application status. Please try again.')
    }
  }

  async function handleDelete() {
    if (!pendingDelete) return
    const deletedCompany = pendingDelete.companyName
    setNotice('')
    try {
      await deleteApplication(pendingDelete._id)
      setPendingDelete(null)
      await Promise.all([load(currentFilters()), loadSummary()])
      setNotice(`${deletedCompany} application deleted.`)
    } catch {
      setPendingDelete(null)
      setError('Could not delete the application. Please try again.')
    }
  }

  function clearFilters() {
    setSearch('')
    setStatus('')
    setSort('newest')
  }

  const activeApplications = summary
    ? Math.max(0, summary.total - (summary.statuses.Selected || 0) - (summary.statuses.Rejected || 0))
    : null
  const hasFilters = Boolean(search || status)
  const hasActiveControls = hasFilters || sort !== 'newest'

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">Track your journey</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-slate-950 sm:text-4xl">Your Applications</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Every opportunity in one place. Stay organized, follow your progress, and keep moving forward.</p>
        </div>
        <Link className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-200 transition hover:-translate-y-0.5 hover:bg-brand-700" to="/applications/new">
          <span aria-hidden="true" className="text-lg leading-none">+</span> Add application
        </Link>
      </div>

      <section aria-label="Application summary" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <SummaryItem icon={BriefcaseBusiness} label="Total applications" tone="indigo" value={summary?.total ?? '—'} />
        <SummaryItem icon={Layers3} label="Active applications" tone="blue" value={activeApplications ?? '—'} />
        <SummaryItem icon={CalendarDays} label="Interviews" tone="amber" value={summary?.statuses.Interview ?? '—'} />
        <SummaryItem icon={CheckCircle2} label="Selected" tone="emerald" value={summary?.statuses.Selected ?? '—'} />
      </section>
      {summaryError && <div className="flex items-center justify-between gap-3 text-xs text-rose-700" role="alert">
        <span>{summaryError}</span>
        <button className="font-bold underline underline-offset-2" onClick={loadSummary} type="button">Retry summary</button>
      </div>}

      <SearchFilterBar
        search={search}
        status={status}
        sort={sort}
        onSearchChange={setSearch}
        onStatusChange={setStatus}
        onSortChange={setSort}
        onClear={clearFilters}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-slate-800">
          {hasFilters ? 'Matching applications' : 'All applications'}
          {!loading && <span className="ml-2 font-medium text-slate-400">({applications.length}{summary && !hasFilters && applications.length < summary.total ? ` of ${summary.total}` : ''})</span>}
        </h2>
          {hasActiveControls && <button className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-900" onClick={clearFilters} type="button"><X aria-hidden="true" size={14} /> Clear filters</button>}
      </div>

      {notice && <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800" role="status">
        <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
        <span className="flex-1">{notice}</span>
        <button aria-label="Dismiss success message" className="rounded p-1 text-emerald-700 hover:bg-emerald-100" onClick={() => setNotice('')} type="button"><X aria-hidden="true" size={15} /></button>
      </div>}

      {error && <div className="flex flex-col gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 sm:flex-row sm:items-center sm:justify-between" role="alert">
        <span>{error}</span>
        <button className="w-fit font-bold underline underline-offset-2" onClick={() => load(currentFilters())} type="button">Retry</button>
      </div>}
      {loading
        ? <LoadingState label="Loading your applications..." />
        : applications.length === 0
          ? <EmptyState filtered={hasFilters} onClear={clearFilters} />
          : <ApplicationList
            applications={applications}
            onStatusChange={handleStatus}
            onDelete={setPendingDelete}
          />}
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete application?"
        message={pendingDelete ? `Remove ${pendingDelete.companyName} from ApplyTrack? This action cannot be undone.` : ''}
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </section>
  )
}
