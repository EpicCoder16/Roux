import { ShopItem, DietaryTag, Allergen, Difficulty, TransactionType, WithdrawalStatus, SubmissionStatus } from './enums'

export interface User {
  uuid: string
  name: string
  email?: string // Email for login
  passwordHash?: string // Hashed password (not returned in API responses)
  profilePicture: string
  coins: number
  inventory: Record<ShopItem, number>
  followers: string[] // Array of user UUIDs
  following: string[] // Array of user UUIDs
  likedRecipes: string[] // Array of recipe UUIDs
  createdRecipes: string[] // Array of recipe UUIDs
  dietaryPreference: DietaryTag
  allergies: Allergen[]
  streak: number
  lastDailyCompleted: string | null // ISO date string
  // New fields
  phoneVerified: boolean
  phoneNumber: string | null // Encrypted/hashed
  isPro: boolean
  proExpiresAt: string | null // ISO date string
  recipesCompleted: number // For gatekeeping
  recipesUploaded: number
  earningsEligibleRecipesThisWeek: number // Rate limiting for Pro users
  lastEarningsEligibleRecipeDate: string | null // ISO date string (weekly reset)
  createdAt?: string // ISO date string
}

export interface Recipe {
  recipeUUID: string
  name: string
  authorUUID: string
  cookTime: number // in minutes
  images: string[]
  tags: string[]
  ingredients: string[]
  allergens: Allergen[]
  dietaryTags: DietaryTag[]
  steps: string[]
  createdAt: string // ISO date string
  // New fields
  difficulty: Difficulty
  videos: string[] // Cloudinary URLs
  isSponsored: boolean
  isDailyChallenge: boolean
  isEarningEligible: boolean // Pro tier: creator can earn from this
  completionCount: number // Cached count
  unlockLevel: number // Required level to unlock
}

export interface Session {
  sessionId: string
  userUUID: string
  createdAt: string // ISO date string
  expiresAt: string // ISO date string
}

export interface CreateRecipeData {
  name: string
  cookTime: number
  images: string[]
  tags: string[]
  ingredients: string[]
  allergens: Allergen[]
  dietaryTags: DietaryTag[]
  steps: string[]
  difficulty?: Difficulty
  videos?: string[]
  isSponsored?: boolean
  isEarningEligible?: boolean // Pro users only
}

export interface RecipeCompletion {
  completionId: string
  recipeUUID: string
  userUUID: string // who completed it
  completedAt: string // ISO date string
  earnedCoins: number // coins earned by completer
  creatorEarnedCoins: number // coins earned by recipe creator
}

export interface DailyChallenge {
  challengeId: string
  recipeUUID: string
  challengeDate: string // YYYY-MM-DD format
  difficulty: Difficulty
}

export interface UserProgression {
  progressionId: string
  userUUID: string
  currentLevel: number
  totalRecipesCompleted: number
  unlockedDifficulties: Difficulty[]
  createdAt: string
  updatedAt: string
}

export interface CoinTransaction {
  transactionId: string
  userUUID: string
  amount: number // positive for earning, negative for spending
  transactionType: TransactionType
  relatedRecipeUUID: string | null
  relatedShopItem: string | null
  createdAt: string
}

export interface Withdrawal {
  withdrawalId: string
  userUUID: string
  amountCoins: number
  solAmount: number
  walletAddress: string
  transactionSignature: string | null // Solana tx signature
  status: WithdrawalStatus
  phoneVerified: boolean
  createdAt: string
  completedAt: string | null
}

export interface RecipeSubmission {
  id: string
  userId: string
  recipeId: string
  imageUrl: string
  submittedAt: string // ISO date string
  status: SubmissionStatus
  rejectionReason: string | null
}
