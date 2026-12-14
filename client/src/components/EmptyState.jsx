import { BriefcaseBusiness, Search } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function EmptyState({ filtered = false, onClear }) {
  return (
    <div className="grid min-h-72 place-content-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center shadow-sm">
      <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-700" aria-hidden="true">
        {filtered ? <Search size={22} /> : <BriefcaseBusiness size={22} />}
      </div>
      <h2 className="mt-4 text-lg font-bold text-slate-900">{filtered ? 'No matching applications' : 'Your journey starts here.'}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{filtered
        ? 'No opportunities match these filters. Try changing your search or status.'
        : "You haven't added any job applications yet. Add your first opportunity and start tracking your progress."}</p>
      {filtered
        ? <button className="mx-auto mt-5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50" onClick={onClear} type="button">Clear filters</button>
        : <Link className="mx-auto mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-700" to="/applications/new">Add your first application</Link>}
    </div>
  )
}
