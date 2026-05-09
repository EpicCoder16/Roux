import { apiFetch } from '../utils/api'

/**
 * Recipe Service - API layer for recipe operations
 * Structured to work with real backend endpoints
 */

/**
 * List all recipes with optional query params
 * @param {Object} params - Query parameters (sort, search, tag)
 * @returns {Promise<Array>} List of recipes
 */
export async function listRecipes(params = {}) {
  try {
    const queryParams = new URLSearchParams()
    if (params.sort) queryParams.append('sort', params.sort)
    if (params.search) queryParams.append('search', params.search)
    if (params.tag) queryParams.append('tag', params.tag)

    const queryString = queryParams.toString()
    const path = `/api/recipes${queryString ? `?${queryString}` : ''}`

    const data = await apiFetch(path)
    return data.recipes || []
  } catch (error) {
    console.error('Error fetching recipes:', error)
    // Return empty array on error (frontend-only fallback)
    return []
  }
}

/**
 * Get a single recipe by ID
 * @param {string} id - Recipe ID
 * @returns {Promise<Object|null>} Recipe object or null
 */
export async function getRecipe(id) {
  try {
    const data = await apiFetch(`/api/recipes/${id}`)
    return data.recipe || null
  } catch (error) {
    console.error('Error fetching recipe:', error)
    return null
  }
}

/**
 * Delete a recipe by ID
 * @param {string} id - Recipe ID
 * @returns {Promise<boolean>} Success status
 */
export async function deleteRecipe(id) {
  try {
    await apiFetch(`/api/recipes/${id}`, {
      method: 'DELETE',
    })
    return true
  } catch (error) {
    console.error('Error deleting recipe:', error)
    throw error
  }
}

/**
 * Create a new recipe
 * @param {Object} recipeData - Recipe data
 * @returns {Promise<Object>} Created recipe
 */
export async function createRecipe(recipeData) {
  try {
    const data = await apiFetch('/api/recipes', {
      method: 'POST',
      body: JSON.stringify(recipeData),
    })
    return data.recipe || data
  } catch (error) {
    console.error('Error creating recipe:', error)
    throw error
  }
}
