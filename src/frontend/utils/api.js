/**
 * API Helper - Automatically adds Authorization header and handles 401
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

/**
 * Get session ID from localStorage
 */
export function getSessionId() {
  return localStorage.getItem('sessionId')
}

/**
 * Set session ID in localStorage
 */
export function setSessionId(sessionId) {
  localStorage.setItem('sessionId', sessionId)
}

/**
 * Remove session ID from localStorage
 */
export function removeSessionId() {
  localStorage.removeItem('sessionId')
}

/**
 * API fetch wrapper - automatically adds Authorization header
 * Handles 401 by redirecting to /auth
 */
export async function apiFetch(path, options = {}) {
  const sessionId = getSessionId()
  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path}`

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  // Add Authorization header if session exists
  if (sessionId) {
    headers['Authorization'] = `Bearer ${sessionId}`
  }

  const config = {
    ...options,
    headers,
  }

  try {
    const response = await fetch(url, config)

    // Handle 401 Unauthorized - redirect to auth page
    if (response.status === 401) {
      removeSessionId()
      // Store intended destination
      const currentPath = window.location.pathname
      if (currentPath !== '/auth' && currentPath !== '/') {
        localStorage.setItem('redirectAfterAuth', currentPath)
      }
      window.location.href = '/auth'
      throw new Error('Unauthorized')
    }

    // Check if response has JSON content
    const contentType = response.headers.get('content-type')
    if (!contentType || !contentType.includes('application/json')) {
      const text = await response.text()
      throw new Error(text || `HTTP ${response.status}: ${response.statusText}`)
    }

    // Parse JSON response
    const data = await response.json()

    // Throw error if response is not ok
    if (!response.ok) {
      throw new Error(data.error || `HTTP ${response.status}`)
    }

    return data
  } catch (error) {
    // Re-throw if already handled (401 redirect)
    if (error.message === 'Unauthorized') {
      throw error
    }
    
    // Better error messages
    if (error.message === 'Failed to fetch' || error.message === 'NetworkError when attempting to fetch resource.') {
      throw new Error('Cannot connect to server. Is the backend running on port 8080?')
    }
    
    throw error
  }
}
