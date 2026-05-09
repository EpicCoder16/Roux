import { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { apiFetch, getSessionId, setSessionId, removeSessionId } from '../utils/api'
import { 
  getSessionUserId,
  setSessionUserId,
  clearSession as clearCoinsSession,
  getCurrentUser,
  getUserRecord,
  createUserRecord,
  updateUserRecord,
  ensureUserCoinsDefault,
  getCoins,
} from '../services/coins'

// TEMPORARY: Hard override - all streaks show 5
const STREAK_VALUE = 5

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const location = useLocation()

  // Check auth status on mount
  useEffect(() => {
    checkAuth()
  }, [])

  const refreshUser = () => {
    const userId = getSessionUserId()
    if (!userId) return
    
    // Load user from coins service
    const userRecord = getUserRecord(userId)
    if (userRecord) {
      // Ensure coins default if missing
      ensureUserCoinsDefault(userId)
      const coins = getCoins()
      
      // Update user state with coins from service
      setUser(prevUser => prevUser ? {
        ...prevUser,
        ...userRecord,
        coins: coins,
        streak: STREAK_VALUE, // TEMPORARY: Hard override to 5
      } : null)
    }
  }

  const checkAuth = async () => {
    const sessionId = getSessionId()
    
    if (!sessionId) {
      setLoading(false)
      return
    }

    try {
      const data = await apiFetch('/api/auth/check')
      if (data.ok && data.user) {
        const userId = data.user.id || data.user.uuid || data.user.email
        
        // Load or create user record from coins service
        let userRecord = getUserRecord(userId)
        
        if (!userRecord) {
          // First time login - create user record with default 1000 coins
          userRecord = createUserRecord(userId, {
            name: data.user.name,
            email: data.user.email,
            avatarUrl: null,
            plan: 'free',
          })
        } else {
          // Ensure coins default if missing (for older accounts)
          ensureUserCoinsDefault(userId)
        }
        
        const coins = getCoins()
        
        // Merge API user with stored data
        const mergedUser = {
          ...data.user,
          id: userId,
          coins: coins, // Get from coins service
          streak: STREAK_VALUE, // TEMPORARY: Hard override to 5
          avatarUrl: userRecord.avatarUrl || null,
          plan: userRecord.plan || 'free',
          planSince: userRecord.planSince,
          nextBillingDate: userRecord.nextBillingDate,
        }
        
        setUser(mergedUser)
        setSessionUserId(userId) // Set session userId in coins service
      } else {
        removeSessionId()
        clearCoinsSession()
        setUser(null)
      }
    } catch (error) {
      // On error, try to load from coins service if session exists
      const userId = getSessionUserId()
      if (userId) {
        const userRecord = getUserRecord(userId)
        if (userRecord) {
          ensureUserCoinsDefault(userId)
          const coins = getCoins()
          setUser({ 
            ...userRecord, 
            coins: coins,
            streak: STREAK_VALUE
          })
        }
      }
    } finally {
      setLoading(false)
    }
  }

  const updateUser = (updates) => {
    const userId = getSessionUserId()
    if (!userId) return
    
    // TEMPORARY: Ensure streak stays at 5
    const updatesWithStreak = { ...updates, streak: STREAK_VALUE }
    const updated = updateUserRecord(userId, updatesWithStreak)
    if (updated) {
      const coins = getCoins()
      setUser(prevUser => prevUser ? { 
        ...prevUser, 
        ...updated, 
        coins: coins,
        streak: STREAK_VALUE 
      } : null)
    }
  }

  const signup = async (email, password, name) => {
    try {
      const data = await apiFetch('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ email, password, name }),
      })

      setSessionId(data.sessionId)
      
      const userId = data.user.id || data.user.uuid || data.user.email
      
      // Create user record with default 1000 coins (only if new user)
      const userRecord = createUserRecord(userId, {
        name: data.user.name || name,
        email: data.user.email || email,
        avatarUrl: null,
        plan: 'free',
      })
      
      const coins = getCoins()
      
      const newUser = {
        ...data.user,
        id: userId,
        coins: coins, // Get from coins service
        streak: STREAK_VALUE,
        avatarUrl: userRecord.avatarUrl,
        plan: userRecord.plan,
      }
      
      setUser(newUser)
      setSessionUserId(userId) // Set session userId in coins service

      // Redirect to intended route or /cook
      const redirectTo = localStorage.getItem('redirectAfterAuth') || '/cook'
      localStorage.removeItem('redirectAfterAuth')
      navigate(redirectTo)

      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  const login = async (email, password) => {
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })

      setSessionId(data.sessionId)
      
      const userId = data.user.id || data.user.uuid || data.user.email
      
      // Load or create user record from coins service
      let userRecord = getUserRecord(userId)
      
      if (!userRecord) {
        // First time login - create user record with default 1000 coins
        userRecord = createUserRecord(userId, {
          name: data.user.name,
          email: data.user.email,
          avatarUrl: null,
          plan: 'free',
        })
      } else {
        // Ensure coins default if missing (for older accounts)
        ensureUserCoinsDefault(userId)
      }
      
      const coins = getCoins()
      
      // Merge API user with stored data
      const mergedUser = {
        ...data.user,
        id: userId,
        coins: coins, // Get from coins service
        streak: STREAK_VALUE,
        avatarUrl: userRecord.avatarUrl || null,
        plan: userRecord.plan || 'free',
        planSince: userRecord.planSince,
        nextBillingDate: userRecord.nextBillingDate,
      }
      
      setUser(mergedUser)
      setSessionUserId(userId) // Set session userId in coins service

      // Redirect to intended route or /cook
      const redirectTo = localStorage.getItem('redirectAfterAuth') || '/cook'
      localStorage.removeItem('redirectAfterAuth')
      navigate(redirectTo)

      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  const logout = async () => {
    try {
      await apiFetch('/api/auth/logout', {
        method: 'POST',
      })
    } catch (error) {
      // Continue logout even if API call fails
      console.error('Logout error:', error)
    } finally {
      // Clear session only - DO NOT delete roux_users data
      removeSessionId()
      clearCoinsSession()
      setUser(null)
      navigate('/')
    }
  }

  const requireAuth = (redirectTo = '/cook') => {
    if (!user && !loading) {
      // Store intended destination
      const currentPath = location.pathname
      if (currentPath !== '/auth' && currentPath !== '/') {
        localStorage.setItem('redirectAfterAuth', currentPath)
      } else {
        localStorage.setItem('redirectAfterAuth', redirectTo)
      }
      navigate('/auth')
      return false
    }
    return true
  }

  const value = {
    user,
    setUser,
    loading,
    isAuthenticated: !!user,
    signup,
    login,
    logout,
    checkAuth,
    requireAuth,
    refreshUser,
    updateUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
