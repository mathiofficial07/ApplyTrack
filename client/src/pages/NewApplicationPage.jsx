import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ApplicationForm from '../components/ApplicationForm'
import { createApplication } from '../api/applications'

export default function NewApplicationPage() {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  async function handleSubmit(values) {
    setSubmitting(true)
    setError('')
    setFieldErrors({})
    try {
      await createApplication(values)
      navigate('/applications')
    } catch (requestError) {
      setFieldErrors(Object.fromEntries(
        (requestError.response?.data?.errors || []).map(({ field, message }) => [field, message]),
      ))
      setError(requestError.response?.data?.message || 'Could not save the application.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-indigo-600">Create</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Add application</h1>
          <p className="mt-2 text-sm text-slate-500">Save the details now; update progress as you go.</p>
        </div>
        <Link className="text-sm font-bold text-indigo-700 hover:text-indigo-900" to="/applications">Back to applications</Link>
      </div>
      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800" role="alert">{error}</div>}
      <ApplicationForm
        onSubmit={handleSubmit}
        onFieldChange={(field) => setFieldErrors((current) => {
          const next = { ...current }
          delete next[field]
          return next
        })}
        serverErrors={fieldErrors}
        submitting={submitting}
      />
    </section>
  )
}
