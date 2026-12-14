import { NavLink, Link } from 'react-router-dom'
import { ArrowRight, BriefcaseBusiness, LayoutDashboard } from 'lucide-react'

const navigation = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'Applications', to: '/applications', icon: BriefcaseBusiness },
]

export default function Sidebar({ onNavigate }) {
  return (
    <div className="flex h-full flex-col bg-white px-5 py-7">
      <Link className="mb-12 flex items-center gap-3 text-xl font-black tracking-[-0.04em] text-slate-950" to="/" onClick={onNavigate}>
        <span className="grid size-11 place-items-center rounded-2xl bg-brand-600 text-white shadow-md shadow-brand-200">
          <BriefcaseBusiness aria-hidden="true" size={19} strokeWidth={2.2} />
        </span>
        ApplyTrack
      </Link>
      <div className="mb-4 flex items-center gap-3 px-3">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-slate-400">Workspace</p>
        <span aria-hidden="true" className="h-px flex-1 bg-slate-100" />
      </div>
      <nav className="space-y-1.5" aria-label="Dashboard navigation">
        {navigation.map((item) => (
          <NavLink
            className={({ isActive }) => `group relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold tracking-tight transition ${
              isActive
                ? 'bg-brand-50 text-brand-700 before:absolute before:bottom-2 before:left-0 before:top-2 before:w-1 before:rounded-full before:bg-brand-600'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
            }`}
            end={item.end}
            key={item.to}
            onClick={onNavigate}
            to={item.to}
          >
            {({ isActive }) => (
              <>
                <item.icon
                  aria-hidden="true"
                  className={`size-[18px] shrink-0 transition-colors ${
                    isActive ? 'text-brand-600' : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                  strokeWidth={1.9}
                />
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto rounded-3xl bg-gradient-to-br from-slate-950 to-slate-900 p-5 text-white shadow-lg shadow-slate-900/10">
        <p className="text-sm font-extrabold tracking-tight">Keep your momentum</p>
        <p className="mt-2 text-xs leading-5 text-slate-300">Small steps add up. Keep each opportunity moving.</p>
        <Link className="mt-4 inline-flex text-xs font-extrabold text-indigo-300 hover:text-white" to="/applications/new" onClick={onNavigate}>
          Add an application <ArrowRight aria-hidden="true" className="ml-1 size-4" />
        </Link>
      </div>
    </div>
  )
}
