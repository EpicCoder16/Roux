/**
 * Recipe permission helpers
 * Enforces strict rules about when recipes can be edited/deleted
 */

/**
 * Check if a recipe can be edited or deleted
 * @param {Object} recipe - The recipe object
 * @param {Object} user - The current user object
 * @param {string} pageContext - The context: "my-recipes", "community", or "cook"
 * @returns {boolean} - True only if recipe can be edited/deleted
 */
export function canEditRecipe(recipe, user, pageContext = "community") {
  // Only allow editing/deleting in "my-recipes" context
  if (pageContext !== "my-recipes") {
    return false
  }

  // User must be logged in
  if (!user) {
    return false
  }

  // Check ownership - recipe.creatorId must match user.id
  const userId = user.id || user.uid
  const recipeCreatorId = recipe.creatorId || recipe.authorId || recipe.ownerId

  return recipeCreatorId === userId
}

/**
 * Check if user owns a recipe (for display purposes only)
 * @param {Object} recipe - The recipe object
 * @param {Object} user - The current user object
 * @returns {boolean} - True if user owns the recipe
 */
export function isRecipeOwner(recipe, user) {
  if (!user || !recipe) {
    return false
  }

  const userId = user.id || user.uid
  const recipeCreatorId = recipe.creatorId || recipe.authorId || recipe.ownerId

  return recipeCreatorId === userId
}
