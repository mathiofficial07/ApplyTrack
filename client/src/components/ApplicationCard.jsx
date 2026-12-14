import { Link } from 'react-router-dom'
import { CalendarDays, ExternalLink, MapPin, Pencil, Trash2 } from 'lucide-react'
import StatusBadge from './StatusBadge'

const statuses = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected']

function formatDate(value) {
  if (!value) return 'Not set'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Not set'
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date)
}

export default function ApplicationCard({ application, onStatusChange, onDelete }) {
  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 transition duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg hover:shadow-slate-300/30">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-50 to-violet-100 text-sm font-bold text-brand-700" aria-hidden="true">
            {application.companyName?.trim()?.[0]?.toUpperCase() || '?'}
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-slate-950">{application.companyName}</h2>
            <p className="mt-1 truncate text-sm font-medium text-slate-500">{application.roleTitle}</p>
          </div>
        </div>
        <StatusBadge status={application.status} />
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-x-3 gap-y-4 rounded-xl bg-slate-50 p-4">
        <div>
          <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400"><MapPin aria-hidden="true" size={12} /> Location</dt>
          <dd className="mt-1 truncate text-xs font-semibold text-slate-700">{application.location || 'Not set'}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400"><CalendarDays aria-hidden="true" size={12} /> Applied</dt>
          <dd className="mt-1 text-xs font-semibold text-slate-700">{formatDate(application.appliedDate)}</dd>
        </div>
        {application.interviewDate && (
          <div className="col-span-2">
            <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-amber-600"><CalendarDays aria-hidden="true" size={12} /> Interview</dt>
            <dd className="mt-1 text-xs font-semibold text-slate-700">{formatDate(application.interviewDate)}</dd>
          </div>
        )}
      </dl>
      {application.notes && (
        <details className="group mt-4 rounded-xl border border-slate-100 px-3 py-2.5">
          <summary className="cursor-pointer list-none text-xs font-bold text-slate-600 marker:hidden">
            <span className="group-open:hidden">Show notes</span>
            <span className="hidden group-open:inline">Hide notes</span>
          </summary>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{application.notes}</p>
        </details>
      )}
      {application.jobUrl && (
        <a className="mt-3 inline-flex w-fit items-center gap-1.5 text-xs font-bold text-brand-700 hover:text-brand-900" href={application.jobUrl} target="_blank" rel="noreferrer">View job posting <ExternalLink aria-hidden="true" size={13} /></a>
      )}
      <div className="mt-auto flex flex-wrap items-end gap-2 border-t border-slate-100 pt-4">
        <label className="grid min-w-36 flex-1 gap-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
          Change status
          <select
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold normal-case tracking-normal text-slate-700 outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            aria-label={`Change status for ${application.companyName}`}
            value={application.status}
            onChange={(event) => onStatusChange(application._id, event.target.value)}
          >
            {statuses.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <Link aria-label={`Edit ${application.companyName}`} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-800" to={`/applications/${application._id}/edit`}>
          <Pencil aria-hidden="true" size={13} /> Edit
        </Link>
        <button aria-label={`Delete ${application.companyName}`} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-100 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:border-rose-200 hover:bg-rose-100" type="button" onClick={() => onDelete(application)}>
          <Trash2 aria-hidden="true" size={13} /> Delete
        </button>
      </div>
    </article>
  )
}
