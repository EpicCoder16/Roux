import { v4 as uuidv4 } from 'uuid'
import { dailyChallengeDB, recipeDB } from '../db/database'
import { DailyChallenge } from '../models/types'
import { Difficulty } from '../models/enums'

/**
 * Get today's daily challenge
 */
export function getTodayChallenge(): DailyChallenge | null {
  const today = new Date().toISOString().split('T')[0] // YYYY-MM-DD
  return dailyChallengeDB.getByDate(today)
}

/**
 * Set a recipe as today's daily challenge
 */
export function setDailyChallenge(recipeUUID: string, difficulty: Difficulty): DailyChallenge | null {
  const recipe = recipeDB.getByUUID(recipeUUID)
  if (!recipe) return null

  const today = new Date().toISOString().split('T')[0]
  
  const challenge: DailyChallenge = {
    challengeId: uuidv4(),
    recipeUUID,
    challengeDate: today,
    difficulty
  }

  dailyChallengeDB.create(challenge)

  // Update recipe
  recipe.isDailyChallenge = true
  recipeDB.update(recipe)

  return challenge
}

/**
 * Get recent daily challenges
 */
export function getRecentChallenges(limit: number = 30): DailyChallenge[] {
  return dailyChallengeDB.getAll(limit)
}
