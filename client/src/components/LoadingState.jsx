export default function LoadingState({ label = 'Loading applications...' }) {
  return (
    <div className="grid min-h-52 place-items-center rounded-2xl border border-slate-200 bg-white p-8 text-sm font-semibold text-slate-500 shadow-sm" role="status">
      <span className="flex items-center gap-3">
        <span className="size-5 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" aria-hidden="true" />
        {label}
      </span>
    </div>
  )
}
