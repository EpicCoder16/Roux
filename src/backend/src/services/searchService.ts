import { recipeDB, userDB } from '../db/database'
import { Recipe } from '../models/types'

/**
 * Basic search: simple text matching
 */
export function search(query: string): { recipes: Recipe[], users: any[] } {
  const lowerQuery = query.toLowerCase().trim()
  if (!lowerQuery) {
    return { recipes: [], users: [] }
  }

  const allRecipes = recipeDB.getAll()
  
  // Filter recipes by name, tags, ingredients
  const recipes = allRecipes.filter(recipe => {
    const nameMatch = recipe.name.toLowerCase().includes(lowerQuery)
    const tagMatch = recipe.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
    const ingredientMatch = recipe.ingredients.some(ing => ing.toLowerCase().includes(lowerQuery))
    
    return nameMatch || tagMatch || ingredientMatch
  })

  // Note: User search would need user listing, but we don't have that yet
  // For now, return empty users array
  const users: any[] = []

  return { recipes, users }
}

/**
 * Enhanced search with weighted ranking
 * - Name matches: highest weight (3x)
 * - Tag matches: medium weight (2x)
 * - Ingredient matches: lower weight (1x)
 */
export function enhancedSearch(query: string): { recipes: Recipe[], users: any[] } {
  const lowerQuery = query.toLowerCase().trim()
  if (!lowerQuery) {
    return { recipes: [], users: [] }
  }

  const allRecipes = recipeDB.getAll()
  
  // Score each recipe
  const scoredRecipes = allRecipes.map(recipe => {
    let score = 0

    // Name matches: 3 points per word match
    const nameWords = recipe.name.toLowerCase().split(/\s+/)
    nameWords.forEach(word => {
      if (word.includes(lowerQuery)) {
        score += 3
      }
    })
    if (recipe.name.toLowerCase().includes(lowerQuery)) {
      score += 3 // Bonus for full match
    }

    // Tag matches: 2 points
    recipe.tags.forEach(tag => {
      if (tag.toLowerCase().includes(lowerQuery)) {
        score += 2
      }
    })

    // Ingredient matches: 1 point
    recipe.ingredients.forEach(ing => {
      if (ing.toLowerCase().includes(lowerQuery)) {
        score += 1
      }
    })

    return { recipe, score }
  })

  // Filter out zero-score and sort by score descending
  const filtered = scoredRecipes.filter(item => item.score > 0)
  filtered.sort((a, b) => b.score - a.score)

  const recipes = filtered.map(item => item.recipe)

  // User search not implemented yet
  const users: any[] = []

  return { recipes, users }
}
