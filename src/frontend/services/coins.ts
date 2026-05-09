/**
 * Coins Service - Single source of truth for coin operations
 * Manages per-user coins in localStorage using roux_users and roux_session
 */

const USERS_STORAGE_KEY = 'roux_users'
const SESSION_STORAGE_KEY = 'roux_session'

/**
 * Get the current session user ID
 */
export function getSessionUserId(): string | null {
  try {
    const session = localStorage.getItem(SESSION_STORAGE_KEY)
    if (!session) return null
    const parsed = JSON.parse(session)
    return parsed.userId || null
  } catch (error) {
    console.error('Error reading session from storage:', error)
    return null
  }
}

/**
 * Set the current session user ID
 */
export function setSessionUserId(userId: string): void {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ userId }))
  } catch (error) {
    console.error('Error setting session in storage:', error)
  }
}

/**
 * Clear the session
 */
export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY)
  } catch (error) {
    console.error('Error clearing session:', error)
  }
}

/**
 * Get all users map from localStorage
 */
function getUsersMap(): Record<string, any> {
  try {
    const stored = localStorage.getItem(USERS_STORAGE_KEY)
    return stored ? JSON.parse(stored) : {}
  } catch (error) {
    console.error('Error reading users from storage:', error)
    return {}
  }
}

/**
 * Save users map to localStorage
 */
function setUsersMap(users: Record<string, any>): void {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users))
  } catch (error) {
    console.error('Error saving users to storage:', error)
  }
}

/**
 * Get current user record
 */
export function getCurrentUser(): any | null {
  const userId = getSessionUserId()
  if (!userId) return null
  
  const users = getUsersMap()
  return users[userId] || null
}

/**
 * Ensure user has default coins (1000) if missing
 */
export function ensureUserCoinsDefault(userId: string): void {
  const users = getUsersMap()
  const user = users[userId]
  
  if (user && (user.coins === undefined || user.coins === null)) {
    user.coins = 1000
    users[userId] = user
    setUsersMap(users)
  }
}

/**
 * Create a new user record in roux_users
 */
export function createUserRecord(userId: string, initialData: any = {}): any {
  const users = getUsersMap()
  
  // If user already exists, return it
  if (users[userId]) {
    ensureUserCoinsDefault(userId)
    return users[userId]
  }
  
  const newUser = {
    id: userId,
    coins: 1000, // Default starting coins
    ...initialData,
  }
  
  users[userId] = newUser
  setUsersMap(users)
  return newUser
}

/**
 * Get user record by ID
 */
export function getUserRecord(userId: string): any | null {
  const users = getUsersMap()
  const user = users[userId]
  if (!user) return null
  
  // Ensure coins default if missing
  ensureUserCoinsDefault(userId)
  return users[userId]
}

/**
 * Update user record (merge patch)
 */
export function updateUserRecord(userId: string, patch: any): any | null {
  const users = getUsersMap()
  const existing = users[userId] || {}
  
  const updated = {
    ...existing,
    ...patch,
  }
  
  users[userId] = updated
  setUsersMap(users)
  return updated
}

/**
 * Get current user's coins
 */
export function getCoins(): number {
  const user = getCurrentUser()
  if (!user) return 0
  
  // Ensure coins default if missing
  if (user.coins === undefined || user.coins === null) {
    ensureUserCoinsDefault(user.id)
    return 1000
  }
  
  return user.coins ?? 0
}

/**
 * Set coins to a specific value (clamps >= 0)
 */
export function setCoins(next: number): number {
  const userId = getSessionUserId()
  if (!userId) return 0
  
  const users = getUsersMap()
  const user = users[userId]
  
  if (!user) {
    console.error('Cannot set coins: user not found')
    return 0
  }
  
  const clamped = Math.max(0, next)
  user.coins = clamped
  users[userId] = user
  setUsersMap(users)
  
  return clamped
}

/**
 * Add coins to current user's balance
 */
export function addCoins(amount: number): number {
  const current = getCoins()
  return setCoins(current + amount)
}

/**
 * Spend coins (subtract from balance)
 * Returns { ok: boolean, coins: number }
 */
export function spendCoins(cost: number): { ok: boolean; coins: number } {
  const current = getCoins()
  
  if (current < cost) {
    return { ok: false, coins: current }
  }
  
  const updated = setCoins(current - cost)
  return { ok: true, coins: updated }
}

/**
 * Recipe completion tracking - stored per user
 */
const COMPLETED_RECIPES_KEY_PREFIX = 'roux_completed_recipes_'

function getCompletedRecipesKey(userId: string): string {
  return `${COMPLETED_RECIPES_KEY_PREFIX}${userId}`
}

/**
 * Check if a recipe has been completed by the current user
 */
export function hasCompletedRecipe(recipeId: string): boolean {
  const userId = getSessionUserId()
  if (!userId) return false
  
  try {
    const key = getCompletedRecipesKey(userId)
    const completed = localStorage.getItem(key)
    if (!completed) return false
    
    const recipeIds = JSON.parse(completed)
    return Array.isArray(recipeIds) && recipeIds.includes(recipeId)
  } catch (error) {
    console.error('Error checking recipe completion:', error)
    return false
  }
}

/**
 * Mark a recipe as completed for the current user
 */
export function markRecipeCompleted(recipeId: string): void {
  const userId = getSessionUserId()
  if (!userId) return
  
  try {
    const key = getCompletedRecipesKey(userId)
    const existing = localStorage.getItem(key)
    const recipeIds = existing ? JSON.parse(existing) : []
    
    if (!Array.isArray(recipeIds) || recipeIds.includes(recipeId)) {
      return // Already completed
    }
    
    recipeIds.push(recipeId)
    localStorage.setItem(key, JSON.stringify(recipeIds))
  } catch (error) {
    console.error('Error marking recipe as completed:', error)
  }
}

/**
 * Get all completed recipe IDs for the current user
 */
export function getCompletedRecipeIds(): string[] {
  const userId = getSessionUserId()
  if (!userId) return []
  
  try {
    const key = getCompletedRecipesKey(userId)
    const completed = localStorage.getItem(key)
    if (!completed) return []
    
    const recipeIds = JSON.parse(completed)
    return Array.isArray(recipeIds) ? recipeIds : []
  } catch (error) {
    console.error('Error getting completed recipes:', error)
    return []
  }
}

/**
 * Award coins for completing a recipe (awards every time)
 * Returns { earned: number }
 */
export function awardRecipeCoins(recipeId: string, coinValue: number): { earned: number } {
  // Mark as completed
  markRecipeCompleted(recipeId)
  
  // Award coins every time (no anti-farm guard)
  const amount = Math.max(0, Math.floor(coinValue))
  if (amount > 0) {
    addCoins(amount)
  }
  
  return { earned: amount }
}
