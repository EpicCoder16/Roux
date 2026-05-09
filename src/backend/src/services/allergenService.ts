import { recipeDB, userDB } from '../db/database'
import { Allergen, DietaryTag } from '../models/enums'

/**
 * Check if a recipe is safe for a user based on allergies and dietary preferences
 * Returns true if safe, false if unsafe
 */
export function checkAllergens(userUUID: string, recipeUUID: string): boolean {
  const user = userDB.getByUUID(userUUID)
  const recipe = recipeDB.getByUUID(recipeUUID)

  if (!user || !recipe) {
    return false
  }

  // Check allergies: if user has any allergy that recipe contains, it's unsafe
  for (const userAllergy of user.allergies) {
    if (recipe.allergens.includes(userAllergy)) {
      return false // Unsafe - user is allergic to something in recipe
    }
  }

  // Check dietary preferences
  const userDiet = user.dietaryPreference
  
  // If user has NONE preference, any recipe is fine (allergy check already done)
  if (userDiet === DietaryTag.NONE) {
    return true
  }

  // If user has a specific dietary preference, recipe must include that tag
  if (!recipe.dietaryTags.includes(userDiet)) {
    return false // Recipe doesn't match user's dietary preference
  }

  return true // All checks passed
}
