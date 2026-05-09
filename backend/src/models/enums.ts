export enum ShopItem {
  STREAK_SAVER = 'STREAK_SAVER',
  L1_TIP = 'L1_TIP',
  L2_TIP = 'L2_TIP',
  L3_TIP = 'L3_TIP'
}

export enum DietaryTag {
  NONE = 'NONE',
  VEGAN = 'VEGAN',
  VEGETARIAN = 'VEGETARIAN',
  PESCATARIAN = 'PESCATARIAN',
  KETO = 'KETO'
}

export enum Allergen {
  Lactose = 'Lactose',
  Eggs = 'Eggs',
  Peanuts = 'Peanuts',
  TreeNuts = 'TreeNuts',
  Soy = 'Soy',
  Wheat = 'Wheat',
  Gluten = 'Gluten',
  Fish = 'Fish',
  Shellfish = 'Shellfish'
}

// Shop item costs
export const SHOP_ITEM_COSTS: Record<ShopItem, number> = {
  [ShopItem.STREAK_SAVER]: 50,
  [ShopItem.L1_TIP]: 100,
  [ShopItem.L2_TIP]: 200,
  [ShopItem.L3_TIP]: 300
}

export enum Difficulty {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced'
}

export enum TransactionType {
  RECIPE_COMPLETION = 'recipe_completion',
  CREATOR_EARNINGS = 'creator_earnings',
  SHOP_PURCHASE = 'shop_purchase',
  WITHDRAWAL = 'withdrawal',
  STREAK_BONUS = 'streak_bonus'
}

export enum WithdrawalStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed'
}

export enum SubmissionStatus {
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

// Minimum recipes to complete before uploading
export const MIN_RECIPES_FOR_UPLOAD = 5

// Coin rewards (adjust as needed)
export const COINS_PER_RECIPE_COMPLETION = 50
export const CREATOR_EARNINGS_PERCENTAGE = 0.1 // 10% of completer's reward
export const STREAK_BONUS_COINS = 10 // Bonus per day of streak
