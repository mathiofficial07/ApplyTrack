import { useState } from 'react'
import { ChevronDown, LogOut, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

function initialsFor(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || '?'
}

export default function UserProfileMenu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')

  if (!user) return null

  async function handleLogout() {
    setError('')
    try {
      await logout()
      navigate('/', { replace: true })
    } catch {
      setError('Could not contact the server to end your session.')
    }
  }

  return (
    <div className="relative">
      <button
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1.5 pr-3 text-left transition hover:border-brand-200 hover:bg-brand-50/50"
        onClick={() => setOpen((current) => !current)}
        type="button"
      >
        <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-brand-600 to-violet-600 text-xs font-bold text-white">
          {initialsFor(user.fullName)}
        </span>
        <span className="hidden max-w-36 truncate text-sm font-semibold text-slate-700 sm:block">{user.fullName}</span>
        <ChevronDown aria-hidden="true" className={`hidden size-4 text-slate-400 transition sm:block ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10" role="menu">
          <div className="border-b border-slate-100 px-3 py-3">
            <p className="truncate text-sm font-bold text-slate-900">{user.fullName}</p>
            <p className="mt-1 truncate text-xs text-slate-500">{user.email}</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-2.5 text-xs text-slate-500">
            <UserRound aria-hidden="true" className="size-4" />
            Account profile
          </div>
          {error && <p className="px-3 py-2 text-xs text-rose-700" role="alert">{error}</p>}
          <button
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-slate-600 transition hover:bg-rose-50 hover:text-rose-700"
            onClick={handleLogout}
            role="menuitem"
            type="button"
          >
            <LogOut aria-hidden="true" className="size-4" />
            Log out
          </button>
        </div>
      )}
    </div>
  )
}
