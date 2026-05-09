import { progressionDB, userDB } from '../db/database'
import { UserProgression } from '../models/types'
import { Difficulty } from '../models/enums'

/**
 * Get user progression
 */
export function getUserProgression(userUUID: string): UserProgression | null {
  return progressionDB.getByUser(userUUID)
}

/**
 * Check if user can unlock a difficulty level
 */
export function canUnlockDifficulty(userUUID: string, difficulty: Difficulty): boolean {
  const progression = progressionDB.getByUser(userUUID)
  if (!progression) return false

  return progression.unlockedDifficulties.includes(difficulty)
}

/**
 * Check if user has completed enough recipes to upload
 */
export function canUploadRecipe(userUUID: string, minRecipes: number = 5): boolean {
  const user = userDB.getByUUID(userUUID)
  if (!user) return false

  return user.recipesCompleted >= minRecipes
}
