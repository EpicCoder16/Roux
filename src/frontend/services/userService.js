import { apiFetch } from '../utils/api'

/**
 * User Service - API layer for user/profile operations
 */

/**
 * Get current user profile
 * @returns {Promise<Object>} User profile data
 */
export async function getCurrentUser() {
  try {
    const data = await apiFetch('/api/me')
    return data.user || data
  } catch (error) {
    console.error('Error fetching current user:', error)
    return null
  }
}

/**
 * Get user statistics
 * @returns {Promise<Object>} User stats
 */
export async function getUserStats() {
  try {
    const data = await apiFetch('/api/me/stats')
    return data.stats || data
  } catch (error) {
    console.error('Error fetching user stats:', error)
    return null
  }
}

/**
 * Get user's uploaded recipes
 * @returns {Promise<Array>} List of user's recipes
 */
export async function getUserRecipes() {
  try {
    const data = await apiFetch('/api/me/recipes')
    return data.recipes || []
  } catch (error) {
    console.error('Error fetching user recipes:', error)
    return []
  }
}

/**
 * Get user's recent activity
 * @param {number} limit - Number of activities to fetch
 * @returns {Promise<Array>} List of activities
 */
export async function getUserActivity(limit = 10) {
  try {
    const data = await apiFetch(`/api/me/activity?limit=${limit}`)
    return data.activities || data.activity || []
  } catch (error) {
    console.error('Error fetching user activity:', error)
    return []
  }
}

/**
 * Delete current user account
 * @returns {Promise<Object>} Success response
 */
export async function deleteAccount() {
  try {
    const data = await apiFetch('/api/users/me', {
      method: 'DELETE',
    })
    return data
  } catch (error) {
    console.error('Error deleting account:', error)
    throw error
  }
}
