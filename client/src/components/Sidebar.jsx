import { NavLink, Link } from 'react-router-dom'
import { ArrowRight, BriefcaseBusiness, LayoutDashboard } from 'lucide-react'

const navigation = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'Applications', to: '/applications', icon: BriefcaseBusiness },
]

export default function Sidebar({ onNavigate }) {
  return (
    <div className="flex h-full flex-col bg-white px-5 py-6">
      <Link className="mb-10 flex items-center gap-3 text-lg font-black tracking-tight text-slate-950" to="/" onClick={onNavigate}>
        <span className="grid size-10 place-items-center rounded-xl bg-brand-600 text-white shadow-lg shadow-brand-200">
          <BriefcaseBusiness aria-hidden="true" size={19} strokeWidth={2.2} />
        </span>
        ApplyTrack
      </Link>
      <p className="mb-3 px-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-400">Workspace</p>
      <nav className="space-y-1" aria-label="Dashboard navigation">
        {navigation.map((item) => (
          <NavLink
            className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition ${
              isActive
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
            }`}
            end={item.end}
            key={item.to}
            onClick={onNavigate}
            to={item.to}
          >
            <item.icon aria-hidden="true" className="size-[18px] shrink-0" strokeWidth={1.9} />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto rounded-2xl bg-slate-950 p-4 text-white">
        <p className="text-sm font-extrabold">Keep your momentum</p>
        <p className="mt-2 text-xs leading-5 text-slate-300">Small steps add up. Keep each opportunity moving.</p>
        <Link className="mt-4 inline-flex text-xs font-extrabold text-indigo-300 hover:text-white" to="/applications/new" onClick={onNavigate}>
          Add an application <ArrowRight aria-hidden="true" className="ml-1 size-4" />
        </Link>
      </div>
    </div>
  )
}
