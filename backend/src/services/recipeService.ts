import { v4 as uuidv4 } from 'uuid'
import { recipeDB, userDB } from '../db/database'
import { Recipe, CreateRecipeData } from '../models/types'
import { Difficulty, MIN_RECIPES_FOR_UPLOAD } from '../models/enums'

export class RecipeService {
  static createRecipe(userUUID: string, recipeData: CreateRecipeData): { recipeUUID: string } | { error: string } {
    // Check gatekeeping: must complete X recipes before uploading
    const user = userDB.getByUUID(userUUID)
    if (!user) {
      return { error: 'User not found' }
    }

    if (user.recipesCompleted < MIN_RECIPES_FOR_UPLOAD) {
      return { error: `Complete ${MIN_RECIPES_FOR_UPLOAD} recipes before uploading` }
    }

    // Check Pro tier rate limiting for earning-eligible recipes
    if (recipeData.isEarningEligible) {
      // Only Pro users can mark recipes as earning-eligible
      if (!user.isPro) {
        return { error: 'Pro subscription required to mark recipe as earning-eligible' }
      }

      // Check weekly limit: Pro users can mark 1 recipe per week
      const now = new Date()
      const lastDate = user.lastEarningsEligibleRecipeDate
      
      if (lastDate) {
        const lastWeekStart = RecipeService.getWeekStart(new Date(lastDate))
        const currentWeekStart = RecipeService.getWeekStart(now)
        
        if (lastWeekStart.getTime() === currentWeekStart.getTime() && user.earningsEligibleRecipesThisWeek >= 1) {
          return { error: 'You can only mark 1 recipe as earning-eligible per week' }
        }
      }

      // Reset counter if new week
      if (!lastDate || RecipeService.getWeekStart(new Date(lastDate)).getTime() !== RecipeService.getWeekStart(now).getTime()) {
        user.earningsEligibleRecipesThisWeek = 0
        user.lastEarningsEligibleRecipeDate = now.toISOString()
      }

      user.earningsEligibleRecipesThisWeek += 1
      user.lastEarningsEligibleRecipeDate = now.toISOString()
    }

    const recipeUUID = uuidv4()
    const recipe: Recipe = {
      recipeUUID,
      name: recipeData.name,
      authorUUID: userUUID,
      cookTime: recipeData.cookTime,
      images: recipeData.images || [],
      tags: recipeData.tags || [],
      ingredients: recipeData.ingredients || [],
      allergens: recipeData.allergens || [],
      dietaryTags: recipeData.dietaryTags || [],
      steps: recipeData.steps,
      createdAt: new Date().toISOString(),
      difficulty: recipeData.difficulty || Difficulty.BEGINNER,
      videos: recipeData.videos || [],
      isSponsored: recipeData.isSponsored || false,
      isDailyChallenge: false, // Set separately by admin
      isEarningEligible: recipeData.isEarningEligible || false,
      completionCount: 0,
      unlockLevel: 1 // Default, adjust based on difficulty
    }

    // Set unlock level based on difficulty
    if (recipe.difficulty === Difficulty.INTERMEDIATE) {
      recipe.unlockLevel = 5
    } else if (recipe.difficulty === Difficulty.ADVANCED) {
      recipe.unlockLevel = 10
    }

    recipeDB.create(recipe)

    // Add to user's created recipes
    user.createdRecipes.push(recipeUUID)
    user.recipesUploaded += 1
    userDB.update(user)

    return { recipeUUID }
  }

  static toggleEarningEligible(userUUID: string, recipeUUID: string): { success: boolean; error?: string } {
    const user = userDB.getByUUID(userUUID)
    const recipe = recipeDB.getByUUID(recipeUUID)

    if (!user || !recipe) {
      return { success: false, error: 'User or recipe not found' }
    }

    if (recipe.authorUUID !== userUUID) {
      return { success: false, error: 'Only recipe author can toggle earning eligibility' }
    }

    if (!user.isPro) {
      return { success: false, error: 'Pro subscription required' }
    }

    // Check weekly limit
    const now = new Date()
    const lastDate = user.lastEarningsEligibleRecipeDate
    
    if (lastDate) {
      const lastWeekStart = RecipeService.getWeekStart(new Date(lastDate))
      const currentWeekStart = RecipeService.getWeekStart(now)
      
      if (lastWeekStart.getTime() === currentWeekStart.getTime() && user.earningsEligibleRecipesThisWeek >= 1 && !recipe.isEarningEligible) {
        return { success: false, error: 'You can only mark 1 recipe as earning-eligible per week' }
      }
    }

    // Toggle
    recipe.isEarningEligible = !recipe.isEarningEligible
    
    if (recipe.isEarningEligible) {
      // Reset counter if new week
      if (!lastDate || RecipeService.getWeekStart(new Date(lastDate)).getTime() !== RecipeService.getWeekStart(now).getTime()) {
        user.earningsEligibleRecipesThisWeek = 0
        user.lastEarningsEligibleRecipeDate = now.toISOString()
      }
      user.earningsEligibleRecipesThisWeek += 1
      user.lastEarningsEligibleRecipeDate = now.toISOString()
    }

    recipeDB.update(recipe)
    userDB.update(user)

    return { success: true }
  }

  static loadRecipe(recipeUUID: string): Recipe | null {
    return recipeDB.getByUUID(recipeUUID)
  }

  static likeRecipe(userUUID: string, recipeUUID: string): boolean {
    const user = userDB.getByUUID(userUUID)
    if (!user) return false

    const recipe = recipeDB.getByUUID(recipeUUID)
    if (!recipe) return false

    // Toggle like (save/unsave)
    const index = user.likedRecipes.indexOf(recipeUUID)
    if (index === -1) {
      // Like it
      user.likedRecipes.push(recipeUUID)
    } else {
      // Unlike it
      user.likedRecipes.splice(index, 1)
    }

    userDB.update(user)
    return true
  }

  // Helper: Get week start (Monday)
  private static getWeekStart(date: Date): Date {
    const d = new Date(date)
    const day = d.getDay()
    const diff = d.getDate() - day + (day === 0 ? -6 : 1) // Adjust when day is Sunday
    d.setDate(diff)
    d.setHours(0, 0, 0, 0)
    return d
  }
}
