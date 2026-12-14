import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Link className="font-extrabold text-slate-900" to="/">ApplyTrack</Link>
        <p>One clear place for every opportunity.</p>
        <span>Built for your next step.</span>
      </div>
    </footer>
  )
}
