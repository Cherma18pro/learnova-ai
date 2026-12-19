import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
})

// Attaches the session token (JWT) to every request automatically.
// This is what lets the backend know "who" is calling without ever
// asking the user for their ID again after login.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('learnova_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// If the session expires / token is invalid, bounce back to login cleanly.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('learnova_token')
      localStorage.removeItem('learnova_user')
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api
