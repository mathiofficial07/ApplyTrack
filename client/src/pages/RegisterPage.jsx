import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import AuthPageLayout from './AuthPageLayout'
import { useAuth } from '../context/useAuth'

function validateForm({ fullName, email, password, confirmPassword }) {
  const errors = {}
  if (fullName.trim().length < 2 || fullName.trim().length > 100) {
    errors.fullName = 'Enter a name between 2 and 100 characters.'
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
    errors.email = 'Enter a valid email address.'
  }
  if (
    password.length < 12 ||
    password.length > 128 ||
    new TextEncoder().encode(password).length > 72 ||
    !/[a-z]/.test(password) ||
    !/[A-Z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[^A-Za-z0-9]/.test(password)
  ) {
    errors.password = 'Use 12–72 UTF-8 bytes with lowercase, uppercase, a number, and a symbol.'
  }
  if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match.'
  return errors
}

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' })
  const [showPasswords, setShowPasswords] = useState(false)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setServerError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const validationErrors = validateForm(form)
    setErrors(validationErrors)
    setServerError('')
    if (Object.keys(validationErrors).length) return

    setLoading(true)
    try {
      await register(form)
      navigate('/dashboard', { replace: true })
    } catch (requestError) {
      const responseErrors = requestError.response?.data?.errors
      if (responseErrors?.length) {
        setErrors(Object.fromEntries(responseErrors.map(({ field, message }) => [field, message])))
      }
      setServerError(requestError.response?.data?.message || 'Unable to create your account. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthPageLayout
      description="Create an account to organize every opportunity in one place."
      eyebrow="Get started"
      footer={<>Already have an account? <Link className="font-semibold text-brand-700 hover:text-brand-800" to="/login">Sign in</Link></>}
      title="Create your account"
    >
      <form className="space-y-4" noValidate onSubmit={handleSubmit}>
        {serverError && <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">{serverError}</p>}
        <FormField error={errors.fullName} htmlFor="register-full-name" label="Full name">
          <input autoComplete="name" className={inputClass(errors.fullName)} id="register-full-name" maxLength={100} name="fullName" onChange={updateField} required value={form.fullName} />
        </FormField>
        <FormField error={errors.email} htmlFor="register-email" label="Email address">
          <input autoComplete="email" className={inputClass(errors.email)} id="register-email" maxLength={254} name="email" onChange={updateField} required type="email" value={form.email} />
        </FormField>
        <FormField error={errors.password} htmlFor="register-password" label="Password">
          <div className="relative">
            <input autoComplete="new-password" className={`${inputClass(errors.password)} pr-12`} id="register-password" name="password" onChange={updateField} required type={showPasswords ? 'text' : 'password'} value={form.password} />
            <PasswordVisibilityButton visible={showPasswords} onToggle={() => setShowPasswords((visible) => !visible)} />
          </div>
          <p className="mt-1.5 text-xs text-slate-400">At least 12 characters with uppercase, lowercase, a number, and a symbol.</p>
        </FormField>
        <FormField error={errors.confirmPassword} htmlFor="register-confirm-password" label="Confirm password">
          <div className="relative">
            <input autoComplete="new-password" className={`${inputClass(errors.confirmPassword)} pr-12`} id="register-confirm-password" name="confirmPassword" onChange={updateField} required type={showPasswords ? 'text' : 'password'} value={form.confirmPassword} />
            <PasswordVisibilityButton visible={showPasswords} onToggle={() => setShowPasswords((visible) => !visible)} />
          </div>
        </FormField>
        <button className="mt-2 inline-flex w-full items-center justify-center rounded-xl bg-brand-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-200 transition hover:bg-brand-700 disabled:cursor-wait disabled:opacity-70" disabled={loading} type="submit">
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthPageLayout>
  )
}

function inputClass(error) {
  return `w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:ring-4 ${
    error
      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-100'
      : 'border-slate-200 focus:border-brand-500 focus:ring-brand-100'
  }`
}

function FormField({ children, error, htmlFor, label }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor={htmlFor}>{label}</label>
      {children}
      {error && <p className="mt-1.5 text-xs font-medium text-rose-700" role="alert">{error}</p>}
    </div>
  )
}

function PasswordVisibilityButton({ visible, onToggle }) {
  return (
    <button aria-label={visible ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-400 transition hover:text-slate-700" onClick={onToggle} type="button">
      {visible ? <EyeOff aria-hidden="true" size={18} /> : <Eye aria-hidden="true" size={18} />}
    </button>
  )
}
