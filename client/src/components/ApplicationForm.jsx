import { useEffect, useState } from 'react'
import { validateApplication } from '../utils/validation'

const statuses = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected']

function toDateInput(value) {
  if (!value) return ''
  return String(value).slice(0, 10)
}

export default function ApplicationForm({
  initialValue,
  onSubmit,
  submitting,
  serverErrors = {},
  onFieldChange,
}) {
  const [values, setValues] = useState({
    companyName: '',
    roleTitle: '',
    jobUrl: '',
    location: '',
    status: 'Applied',
    appliedDate: '',
    interviewDate: '',
    notes: '',
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (initialValue) {
      setValues({
        companyName: initialValue.companyName || '',
        roleTitle: initialValue.roleTitle || '',
        jobUrl: initialValue.jobUrl || '',
        location: initialValue.location || '',
        status: initialValue.status || 'Applied',
        appliedDate: toDateInput(initialValue.appliedDate),
        interviewDate: toDateInput(initialValue.interviewDate),
        notes: initialValue.notes || '',
      })
    }
  }, [initialValue])

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
    onFieldChange?.(name)
  }

  function fieldError(name) {
    return errors[name] || serverErrors[name]
  }

  function validate() {
    const nextErrors = validateApplication(values)
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!validate()) return
    onSubmit({
      ...values,
      interviewDate: values.interviewDate || null,
      jobUrl: values.jobUrl || '',
      location: values.location || '',
    })
  }

  return (
    <form className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-8" onSubmit={handleSubmit} noValidate>
      <div className="grid gap-5 md:grid-cols-2">
        <label className="grid gap-2 text-sm font-bold text-slate-700">
          Company name *
          <input aria-describedby={fieldError('companyName') ? 'companyName-error' : undefined} aria-invalid={Boolean(fieldError('companyName'))} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100" name="companyName" value={values.companyName} onChange={handleChange} maxLength={120} />
          {fieldError('companyName') && <span className="text-xs font-semibold text-rose-700" id="companyName-error">{fieldError('companyName')}</span>}
        </label>
        <label className="grid gap-2 text-sm font-bold text-slate-700">
          Role title *
          <input aria-describedby={fieldError('roleTitle') ? 'roleTitle-error' : undefined} aria-invalid={Boolean(fieldError('roleTitle'))} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100" name="roleTitle" value={values.roleTitle} onChange={handleChange} maxLength={120} />
          {fieldError('roleTitle') && <span className="text-xs font-semibold text-rose-700" id="roleTitle-error">{fieldError('roleTitle')}</span>}
        </label>
        <label className="grid gap-2 text-sm font-bold text-slate-700">
          Job URL
          <input aria-describedby={fieldError('jobUrl') ? 'jobUrl-error' : undefined} aria-invalid={Boolean(fieldError('jobUrl'))} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100" name="jobUrl" type="url" value={values.jobUrl} onChange={handleChange} />
          {fieldError('jobUrl') && <span className="text-xs font-semibold text-rose-700" id="jobUrl-error">{fieldError('jobUrl')}</span>}
        </label>
        <label className="grid gap-2 text-sm font-bold text-slate-700">
          Location
          <input className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100" name="location" value={values.location} onChange={handleChange} maxLength={120} />
        </label>
        <label className="grid gap-2 text-sm font-bold text-slate-700">
          Status
          <select aria-describedby={fieldError('status') ? 'status-error' : undefined} aria-invalid={Boolean(fieldError('status'))} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-bold text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100" name="status" value={values.status} onChange={handleChange}>
            {statuses.map((status) => <option key={status}>{status}</option>)}
          </select>
          {fieldError('status') && <span className="text-xs font-semibold text-rose-700" id="status-error">{fieldError('status')}</span>}
        </label>
        <label className="grid gap-2 text-sm font-bold text-slate-700">
          Applied date *
          <input aria-describedby={fieldError('appliedDate') ? 'appliedDate-error' : undefined} aria-invalid={Boolean(fieldError('appliedDate'))} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100" name="appliedDate" type="date" value={values.appliedDate} onChange={handleChange} />
          {fieldError('appliedDate') && <span className="text-xs font-semibold text-rose-700" id="appliedDate-error">{fieldError('appliedDate')}</span>}
        </label>
        <label className="grid gap-2 text-sm font-bold text-slate-700">
          Interview date
          <input aria-describedby={fieldError('interviewDate') ? 'interviewDate-error' : undefined} aria-invalid={Boolean(fieldError('interviewDate'))} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100" name="interviewDate" type="date" value={values.interviewDate} onChange={handleChange} />
          {fieldError('interviewDate') && <span className="text-xs font-semibold text-rose-700" id="interviewDate-error">{fieldError('interviewDate')}</span>}
        </label>
      </div>
      <label className="grid gap-2 text-sm font-bold text-slate-700">
        Notes
        <textarea aria-describedby={fieldError('notes') ? 'notes-error' : undefined} aria-invalid={Boolean(fieldError('notes'))} className="resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100" name="notes" value={values.notes} onChange={handleChange} maxLength={2000} rows={5} />
        {fieldError('notes') && <span className="text-xs font-semibold text-rose-700" id="notes-error">{fieldError('notes')}</span>}
      </label>
      <button className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60" type="submit" disabled={submitting}>
        {submitting ? 'Saving...' : 'Save application'}
      </button>
    </form>
  )
}
