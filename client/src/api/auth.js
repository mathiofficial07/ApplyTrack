import api, { clearCsrfToken, csrfRequest } from './client'

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me')
  return data.user
}

export async function registerUser(credentials) {
  const { data } = await csrfRequest('post', '/auth/register', credentials)
  return data.user
}

export async function loginUser(credentials) {
  const { data } = await csrfRequest('post', '/auth/login', credentials)
  return data.user
}

export async function logoutUser() {
  try {
    await csrfRequest('post', '/auth/logout')
  } finally {
    clearCsrfToken()
  }
}
