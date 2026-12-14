import api, { csrfRequest } from './client'

export async function fetchApplications(params = {}) {
  const { data } = await api.get('/applications', { params })
  return data
}

export async function fetchApplicationStats() {
  const { data } = await api.get('/applications/stats')
  return data
}

export async function fetchApplication(id) {
  const { data } = await api.get(`/applications/${id}`)
  return data.data
}

export async function createApplication(application) {
  const { data } = await csrfRequest('post', '/applications', application)
  return data.data
}

export async function updateApplication(id, application) {
  const { data } = await csrfRequest('put', `/applications/${id}`, application)
  return data.data
}

export async function updateApplicationStatus(id, status) {
  const { data } = await csrfRequest('patch', `/applications/${id}/status`, { status })
  return data.data
}

export async function deleteApplication(id) {
  await csrfRequest('delete', `/applications/${id}`)
}
