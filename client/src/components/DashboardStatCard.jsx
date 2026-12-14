export default function DashboardStatCard({ label, value, description, icon: Icon, tone = 'indigo', featured = false }) {
  const tones = {
    indigo: {
      icon: 'bg-indigo-50 text-indigo-600',
      featuredIcon: 'bg-white/15 text-white',
      surface: 'border-indigo-200 bg-gradient-to-br from-indigo-600 to-violet-700 text-white shadow-lg shadow-indigo-200/60',
      label: 'text-indigo-100',
      value: 'text-white',
      description: 'text-indigo-100',
    },
    blue: {
      icon: 'bg-blue-50 text-blue-600',
      surface: 'border-slate-200 bg-white text-slate-950 shadow-sm shadow-slate-200/50',
      label: 'text-slate-500',
      value: 'text-slate-950',
      description: 'text-slate-400',
    },
    violet: {
      icon: 'bg-violet-50 text-violet-600',
      surface: 'border-slate-200 bg-white text-slate-950 shadow-sm shadow-slate-200/50',
      label: 'text-slate-500',
      value: 'text-slate-950',
      description: 'text-slate-400',
    },
    amber: {
      icon: 'bg-amber-50 text-amber-600',
      surface: 'border-slate-200 bg-white text-slate-950 shadow-sm shadow-slate-200/50',
      label: 'text-slate-500',
      value: 'text-slate-950',
      description: 'text-slate-400',
    },
    emerald: {
      icon: 'bg-emerald-50 text-emerald-600',
      surface: 'border-slate-200 bg-white text-slate-950 shadow-sm shadow-slate-200/50',
      label: 'text-slate-500',
      value: 'text-slate-950',
      description: 'text-slate-400',
    },
    rose: {
      icon: 'bg-rose-50 text-rose-600',
      surface: 'border-slate-200 bg-white text-slate-950 shadow-sm shadow-slate-200/50',
      label: 'text-slate-500',
      value: 'text-slate-950',
      description: 'text-slate-400',
    },
  }
  const palette = tones[tone] || tones.indigo

  return (
    <article className={`group rounded-2xl border p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-6 ${
      featured ? palette.surface : `${palette.surface} hover:border-indigo-200`
    }`}>
      <div className="flex items-center justify-between gap-3">
        <span className={`text-sm font-semibold ${palette.label}`}>{label}</span>
        {Icon && (
          <span className={`grid size-10 place-items-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${
            featured ? palette.featuredIcon : palette.icon
          }`}>
            <Icon aria-hidden="true" className="size-[18px]" strokeWidth={1.9} />
          </span>
        )}
      </div>
      <strong className={`mt-4 block text-4xl font-bold tracking-[-0.04em] tabular-nums ${palette.value}`}>
        {value}
      </strong>
      <span className={`mt-2 block text-xs font-medium ${palette.description}`}>{description}</span>
    </article>
  )
}
