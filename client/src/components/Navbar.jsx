import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const links = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'About', href: '#about' },
]

export default function Navbar() {
  const { user } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8" aria-label="Main navigation">
        <Link className="flex items-center gap-3 text-xl font-black tracking-tight text-slate-950" to="/" aria-label="ApplyTrack home">
          <span className="grid size-10 place-items-center rounded-xl bg-indigo-600 text-lg text-white shadow-lg shadow-indigo-200">
            A
          </span>
          ApplyTrack
        </Link>

        <button
          className="grid size-10 place-items-center rounded-lg border border-slate-200 text-slate-700 md:hidden"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="landing-navigation"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="text-xl" aria-hidden="true">{menuOpen ? '×' : '≡'}</span>
        </button>

        <div
          id="landing-navigation"
          className={`${menuOpen ? 'flex' : 'hidden'} absolute left-0 right-0 top-full flex-col gap-5 border-b border-slate-200 bg-white px-5 py-5 md:static md:flex md:flex-row md:items-center md:border-0 md:bg-transparent md:p-0`}
        >
          {links.map((link) => (
            <a
              className="text-sm font-semibold text-slate-600 transition hover:text-indigo-600"
              href={link.href}
              key={link.href}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </a>
          ))}
          {!user && <Link
            className="inline-flex items-center justify-center rounded-full px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:text-brand-700"
            to="/login"
            onClick={() => setMenuOpen(false)}
          >
            Login
          </Link>}
          <Link
            className="inline-flex items-center justify-center rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
            to={user ? '/dashboard' : '/register'}
            onClick={() => setMenuOpen(false)}
          >
            {user ? 'Dashboard' : 'Get started'}
          </Link>
        </div>
      </nav>
    </header>
  )
}
