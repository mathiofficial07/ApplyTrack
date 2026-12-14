const statusStyles = {
  Applied: 'bg-blue-50 text-blue-700 ring-blue-200',
  Shortlisted: 'bg-violet-50 text-violet-700 ring-violet-200',
  Interview: 'bg-amber-50 text-amber-700 ring-amber-200',
  Selected: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 ring-rose-200',
}

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 text-[11px] font-extrabold ring-1 ring-inset ${statusStyles[status] || 'bg-slate-50 text-slate-700 ring-slate-200'}`}>
      {status}
    </span>
  )
}
