import { CalendarArrowDown, Search, SlidersHorizontal, X } from 'lucide-react'

const statuses = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected']

export default function SearchFilterBar({
  search,
  status,
  sort,
  onSearchChange,
  onStatusChange,
  onSortChange,
  onClear,
}) {
  const hasFilters = Boolean(search || status || sort !== 'newest')

  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-200/40 sm:p-5" aria-label="Search and filter applications">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <SlidersHorizontal aria-hidden="true" className="size-4 text-brand-600" />
          Find an opportunity
        </div>
        {hasFilters && (
          <button className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 transition hover:text-brand-700" onClick={onClear} type="button">
            <X aria-hidden="true" size={14} /> Clear filters
          </button>
        )}
      </div>
      <div className="grid gap-3 md:grid-cols-[minmax(0,1.5fr)_minmax(150px,0.8fr)_minmax(190px,0.9fr)]">
        <label className="relative grid gap-1.5 text-xs font-semibold text-slate-600">
          Search company
          <Search aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 size-4 text-slate-400" />
          <input
            aria-label="Search company"
            className="rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-100"
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by company name"
            type="search"
            value={search}
          />
        </label>
        <label className="grid gap-1.5 text-xs font-semibold text-slate-600">
          Application status
          <select
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm font-medium text-slate-800 outline-none transition focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-100"
            onChange={(event) => onStatusChange(event.target.value)}
            value={status}
          >
            <option value="">All statuses</option>
            {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-xs font-semibold text-slate-600">
          Sort by application date
          <span className="relative">
            <CalendarArrowDown aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <select
              className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm font-medium text-slate-800 outline-none transition focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-100"
              onChange={(event) => onSortChange(event.target.value)}
              value={sort}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </span>
        </label>
      </div>
      {hasFilters && (
        <p className="text-xs text-slate-500" aria-live="polite">
          Filters active{search && <> · Company: <span className="font-semibold text-slate-700">“{search}”</span></>}{status && <> · Status: <span className="font-semibold text-slate-700">{status}</span></>}{sort !== 'newest' && <> · Oldest applications first</>}
        </p>
      )}
    </section>
  )
}
