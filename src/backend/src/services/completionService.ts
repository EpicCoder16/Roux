import { v4 as uuidv4 } from 'uuid'
import { userDB, recipeDB, completionDB, transactionDB, progressionDB } from '../db/database'
import { RecipeCompletion } from '../models/types'
import { COINS_PER_RECIPE_COMPLETION, CREATOR_EARNINGS_PERCENTAGE, STREAK_BONUS_COINS, TransactionType } from '../models/enums'
import { hasApprovedSubmission } from './submissionService'

/**
 * Complete a recipe for a user
 * - Awards coins to completer
 * - Awards coins to creator (if recipe is earning-eligible)
 * - Updates streak
 * - Records completion
 */
export function completeRecipe(userUUID: string, recipeUUID: string): {
  success: boolean
  earnedCoins: number
  creatorEarnedCoins: number
  streakBonus: number
  message?: string
} {
  const user = userDB.getByUUID(userUUID)
  const recipe = recipeDB.getByUUID(recipeUUID)

  if (!user || !recipe) {
    return {
      success: false,
      earnedCoins: 0,
      creatorEarnedCoins: 0,
      streakBonus: 0,
      message: 'User or recipe not found'
    }
  }

  // Check if user already completed this recipe
  if (completionDB.hasUserCompleted(userUUID, recipeUUID)) {
    return {
      success: false,
      earnedCoins: 0,
      creatorEarnedCoins: 0,
      streakBonus: 0,
      message: 'Recipe already completed'
    }
  }

  // Check if user has an APPROVED photo submission for this recipe
  if (!hasApprovedSubmission(userUUID, recipeUUID)) {
    return {
      success: false,
      earnedCoins: 0,
      creatorEarnedCoins: 0,
      streakBonus: 0,
      message: 'Photo submission required before completion',
      code: 'PHOTO_REQUIRED'
    }
  }

  const now = new Date().toISOString()
  const today = now.split('T')[0] // YYYY-MM-DD
  const lastDaily = user.lastDailyCompleted ? user.lastDailyCompleted.split('T')[0] : null

  // Calculate streak
  let streakBonus = 0
  let newStreak = user.streak

  if (lastDaily === today) {
    // Already completed today, no streak change
  } else if (lastDaily && getDaysBetween(lastDaily, today) === 1) {
    // Consecutive day
    newStreak = user.streak + 1
    streakBonus = STREAK_BONUS_COINS * newStreak
  } else {
    // New streak starting
    newStreak = 1
    streakBonus = STREAK_BONUS_COINS
  }

  // Calculate coins earned
  const baseCoins = COINS_PER_RECIPE_COMPLETION
  const totalEarned = baseCoins + streakBonus

  // Creator earnings (only if recipe is earning-eligible)
  let creatorEarnedCoins = 0
  if (recipe.isEarningEligible && recipe.authorUUID !== userUUID) {
    creatorEarnedCoins = Math.floor(totalEarned * CREATOR_EARNINGS_PERCENTAGE)
    
    // Award creator
    const creator = userDB.getByUUID(recipe.authorUUID)
    if (creator) {
      creator.coins += creatorEarnedCoins
      userDB.update(creator)

      // Record transaction for creator
      transactionDB.create({
        transactionId: uuidv4(),
        userUUID: creator.uuid,
        amount: creatorEarnedCoins,
        transactionType: TransactionType.CREATOR_EARNINGS,
        relatedRecipeUUID: recipeUUID,
        relatedShopItem: null,
        createdAt: now
      })
    }
  }

  // Update user
  user.coins += totalEarned
  user.streak = newStreak
  user.lastDailyCompleted = now
  user.recipesCompleted += 1
  userDB.update(user)

  // Record transaction for completer
  transactionDB.create({
    transactionId: uuidv4(),
    userUUID: user.uuid,
    amount: baseCoins,
    transactionType: TransactionType.RECIPE_COMPLETION,
    relatedRecipeUUID: recipeUUID,
    relatedShopItem: null,
    createdAt: now
  })

  if (streakBonus > 0) {
    transactionDB.create({
      transactionId: uuidv4(),
      userUUID: user.uuid,
      amount: streakBonus,
      transactionType: TransactionType.STREAK_BONUS,
      relatedRecipeUUID: recipeUUID,
      relatedShopItem: null,
      createdAt: now
    })
  }

  // Record completion
  const completion: RecipeCompletion = {
    completionId: uuidv4(),
    recipeUUID,
    userUUID,
    completedAt: now,
    earnedCoins: totalEarned,
    creatorEarnedCoins
  }
  completionDB.create(completion)

  // Update recipe completion count
  recipe.completionCount += 1
  recipeDB.update(recipe)

  // Update progression
  const progression = progressionDB.getByUser(userUUID)
  if (progression) {
    progression.totalRecipesCompleted += 1
    progression.updatedAt = now
    
    // Level up logic: every 10 recipes = 1 level
    const newLevel = Math.floor(progression.totalRecipesCompleted / 10) + 1
    if (newLevel > progression.currentLevel) {
      progression.currentLevel = newLevel
      // Unlock difficulties based on level
      if (progression.currentLevel >= 5 && !progression.unlockedDifficulties.includes('intermediate' as any)) {
        progression.unlockedDifficulties.push('intermediate' as any)
      }
      if (progression.currentLevel >= 10 && !progression.unlockedDifficulties.includes('advanced' as any)) {
        progression.unlockedDifficulties.push('advanced' as any)
      }
    }
    
    progressionDB.update(progression)
  }

  return {
    success: true,
    earnedCoins: totalEarned,
    creatorEarnedCoins,
    streakBonus
  }
}

// Helper: Calculate days between two dates (YYYY-MM-DD format)
function getDaysBetween(date1: string, date2: string): number {
  const d1 = new Date(date1)
  const d2 = new Date(date2)
  const diffTime = Math.abs(d2.getTime() - d1.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays
}
