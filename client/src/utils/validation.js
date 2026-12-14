export function validateApplication(values) {
  const errors = {}

  if (!values.companyName?.trim()) errors.companyName = 'Company name is required'
  if (!values.roleTitle?.trim()) errors.roleTitle = 'Role title is required'
  if (!values.appliedDate) errors.appliedDate = 'Applied date is required'

  if (values.jobUrl) {
    try {
      const url = new URL(values.jobUrl)
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error()
    } catch {
      errors.jobUrl = 'Enter a valid HTTP or HTTPS URL'
    }
  }

  return errors
}
