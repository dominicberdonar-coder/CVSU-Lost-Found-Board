import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If an existing token is rejected as invalid/expired on a protected route, clear it
    if (error.response?.status === 401 && localStorage.getItem('token')) {
      const requestUrl = error.config?.url || ''
      if (!requestUrl.includes('/auth/login') && !requestUrl.includes('/auth/register')) {
        localStorage.removeItem('token')
      }
    }
    return Promise.reject(error)
  }
)

export default api
