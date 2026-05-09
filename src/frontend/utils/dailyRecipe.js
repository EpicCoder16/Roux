/**
 * Daily Recipe Utility
 * Manages "Recipe of the Day" selection that is stable per day
 */

/**
 * Get today's date as YYYY-MM-DD
 */
function getTodayKey() {
  const today = new Date()
  return today.toISOString().split('T')[0] // YYYY-MM-DD
}

/**
 * Get the Recipe of the Day ID for today
 * @returns {string|null} Recipe ID or null
 */
export function getDailyRecipeId() {
  const todayKey = getTodayKey()
  const storageKey = `roux_daily_recipe_${todayKey}`
  
  try {
    const storedId = localStorage.getItem(storageKey)
    return storedId || null
  } catch (error) {
    console.error('Error reading daily recipe ID:', error)
    return null
  }
}

/**
 * Set the Recipe of the Day ID for today
 * @param {string} recipeId - Recipe ID to store
 */
export function setDailyRecipeId(recipeId) {
  const todayKey = getTodayKey()
  const storageKey = `roux_daily_recipe_${todayKey}`
  
  try {
    localStorage.setItem(storageKey, recipeId)
  } catch (error) {
    console.error('Error storing daily recipe ID:', error)
  }
}

/**
 * Clear today's Recipe of the Day (allows reroll)
 */
export function clearDailyRecipeId() {
  const todayKey = getTodayKey()
  const storageKey = `roux_daily_recipe_${todayKey}`
  
  try {
    localStorage.removeItem(storageKey)
  } catch (error) {
    console.error('Error clearing daily recipe ID:', error)
  }
}

/**
 * Get or select Recipe of the Day from available recipes
 * @param {Array} recipes - Array of recipe objects
 * @returns {Object|null} Recipe object or null
 */
export function getOrSelectDailyRecipe(recipes) {
  if (!recipes || recipes.length === 0) {
    return null
  }

  const todayKey = getTodayKey()
  const storageKey = `roux_daily_recipe_${todayKey}`
  
  // Check if we have a stored recipe ID for today
  let dailyRecipeId = getDailyRecipeId()
  
  // Verify the stored recipe still exists in the list
  if (dailyRecipeId) {
    const storedRecipe = recipes.find(r => r.id === dailyRecipeId)
    if (storedRecipe) {
      return storedRecipe
    }
    // If stored recipe doesn't exist, clear it and pick a new one
    clearDailyRecipeId()
  }
  
  // Pick a random recipe
  const randomIndex = Math.floor(Math.random() * recipes.length)
  const selectedRecipe = recipes[randomIndex]
  
  // Store it for today
  setDailyRecipeId(selectedRecipe.id)
  
  return selectedRecipe
}
