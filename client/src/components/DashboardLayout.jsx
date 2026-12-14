import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { BriefcaseBusiness, Menu, X } from 'lucide-react'
import Sidebar from './Sidebar'
import UserProfileMenu from './UserProfileMenu'

export default function DashboardLayout() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 md:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-slate-200 md:block">
        <Sidebar />
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 hidden h-[73px] items-center justify-end border-b border-slate-200/80 bg-white/95 px-6 backdrop-blur md:flex lg:px-10">
          <UserProfileMenu />
        </header>
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/95 px-5 py-4 backdrop-blur md:hidden">
          <Link className="flex items-center gap-2 font-black text-slate-950" to="/">
            <span className="grid size-8 place-items-center rounded-lg bg-brand-600 text-white shadow-sm shadow-brand-200">
              <BriefcaseBusiness aria-hidden="true" size={16} strokeWidth={2.2} />
            </span>
            ApplyTrack
          </Link>
          <button
            aria-controls="mobile-dashboard-nav"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close dashboard navigation' : 'Open dashboard navigation'}
            className="grid size-10 place-items-center rounded-xl border border-slate-200 text-xl text-slate-700"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            {menuOpen
              ? <X aria-hidden="true" size={20} />
              : <Menu aria-hidden="true" size={20} />}
          </button>
        </header>
        {menuOpen && (
          <div
            className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px] md:hidden"
            onClick={() => setMenuOpen(false)}
          >
            <aside
              className="h-full w-72 max-w-[85vw] border-r border-slate-200 bg-white shadow-2xl shadow-slate-950/20"
              id="mobile-dashboard-nav"
              onClick={(event) => event.stopPropagation()}
            >
              <Sidebar onNavigate={() => setMenuOpen(false)} />
            </aside>
          </div>
        )}
        <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
