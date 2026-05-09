/**
 * User Store - Single source of truth for user persistence
 * Manages localStorage operations for user data (avatar, plan, etc.)
 */

const USER_STORAGE_KEY = 'roux_user'

/**
 * Get stored user from localStorage
 * @returns {Object|null} User object or null
 */
export function getStoredUser() {
  try {
    const stored = localStorage.getItem(USER_STORAGE_KEY)
    return stored ? JSON.parse(stored) : null
  } catch (error) {
    console.error('Error reading user from storage:', error)
    return null
  }
}

/**
 * Save user to localStorage
 * @param {Object} user - User object to save
 * @returns {boolean} Success status
 */
export function setStoredUser(user) {
  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
    return true
  } catch (error) {
    console.error('Error saving user to storage:', error)
    return false
  }
}

/**
 * Update stored user by merging patch into existing user
 * @param {Object} patch - Fields to update
 * @returns {Object|null} Updated user object or null
 */
export function updateStoredUser(patch) {
  try {
    const existingUser = getStoredUser()
    if (!existingUser) {
      console.warn('No existing user found to update')
      return null
    }

    const updatedUser = {
      ...existingUser,
      ...patch,
    }

    setStoredUser(updatedUser)
    return updatedUser
  } catch (error) {
    console.error('Error updating user in storage:', error)
    return null
  }
}
