import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  withCredentials: true,
})

let csrfTokenRequest

export async function getCsrfToken() {
  if (!csrfTokenRequest) {
    csrfTokenRequest = api.get('/auth/csrf')
      .then(({ data }) => data.csrfToken)
      .catch((error) => {
        csrfTokenRequest = undefined
        throw error
      })
  }
  return csrfTokenRequest
}

export async function csrfRequest(method, url, data) {
  const csrfToken = await getCsrfToken()
  return api.request({
    method,
    url,
    data,
    headers: { 'X-CSRF-Token': csrfToken },
  })
}

export function clearCsrfToken() {
  csrfTokenRequest = undefined
}

export default api
