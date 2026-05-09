import Database from 'better-sqlite3'
import path from 'path'
import { User, Recipe, Session, RecipeCompletion, DailyChallenge, UserProgression, CoinTransaction, Withdrawal, RecipeSubmission } from '../models/types'
import { DietaryTag, Allergen, Difficulty, TransactionType, WithdrawalStatus, SubmissionStatus } from '../models/enums'

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '../../roux.db')
const db = new Database(dbPath)

// Enable foreign keys
db.pragma('foreign_keys = ON')

// Migration helper - check if column exists
function columnExists(tableName: string, columnName: string): boolean {
  try {
    const info = db.pragma(`table_info(${tableName})`) as any[]
    return info.some(col => col.name === columnName)
  } catch {
    return false
  }
}

// Initialize database tables with migrations
export function initDatabase() {
  // Auth tokens table
  db.exec(`
    CREATE TABLE IF NOT EXISTS auth_tokens (
      authToken TEXT PRIMARY KEY,
      userUUID TEXT NOT NULL UNIQUE,
      createdAt TEXT NOT NULL,
      FOREIGN KEY(userUUID) REFERENCES users(uuid)
    )
  `)

  // Sessions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      sessionId TEXT PRIMARY KEY,
      userUUID TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      expiresAt TEXT NOT NULL,
      FOREIGN KEY(userUUID) REFERENCES users(uuid)
    )
  `)

  // Users table - create with base columns
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      uuid TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      profilePicture TEXT NOT NULL DEFAULT '',
      coins INTEGER NOT NULL DEFAULT 0,
      inventory TEXT NOT NULL DEFAULT '{}',
      followers TEXT NOT NULL DEFAULT '[]',
      following TEXT NOT NULL DEFAULT '[]',
      likedRecipes TEXT NOT NULL DEFAULT '[]',
      createdRecipes TEXT NOT NULL DEFAULT '[]',
      dietaryPreference TEXT NOT NULL DEFAULT 'NONE',
      allergies TEXT NOT NULL DEFAULT '[]',
      streak INTEGER NOT NULL DEFAULT 0,
      lastDailyCompleted TEXT
    )
  `)

  // Migrations: Add new columns to users table
  if (!columnExists('users', 'phoneVerified')) {
    db.exec(`ALTER TABLE users ADD COLUMN phoneVerified INTEGER NOT NULL DEFAULT 0`)
  }
  if (!columnExists('users', 'phoneNumber')) {
    db.exec(`ALTER TABLE users ADD COLUMN phoneNumber TEXT`)
  }
  if (!columnExists('users', 'isPro')) {
    db.exec(`ALTER TABLE users ADD COLUMN isPro INTEGER NOT NULL DEFAULT 0`)
  }
  if (!columnExists('users', 'proExpiresAt')) {
    db.exec(`ALTER TABLE users ADD COLUMN proExpiresAt TEXT`)
  }
  if (!columnExists('users', 'recipesCompleted')) {
    db.exec(`ALTER TABLE users ADD COLUMN recipesCompleted INTEGER NOT NULL DEFAULT 0`)
  }
  if (!columnExists('users', 'recipesUploaded')) {
    db.exec(`ALTER TABLE users ADD COLUMN recipesUploaded INTEGER NOT NULL DEFAULT 0`)
  }
  if (!columnExists('users', 'earningsEligibleRecipesThisWeek')) {
    db.exec(`ALTER TABLE users ADD COLUMN earningsEligibleRecipesThisWeek INTEGER NOT NULL DEFAULT 0`)
  }
  if (!columnExists('users', 'lastEarningsEligibleRecipeDate')) {
    db.exec(`ALTER TABLE users ADD COLUMN lastEarningsEligibleRecipeDate TEXT`)
  }
  if (!columnExists('users', 'createdAt')) {
    db.exec(`ALTER TABLE users ADD COLUMN createdAt TEXT`)
  }
  if (!columnExists('users', 'passwordHash')) {
    db.exec(`ALTER TABLE users ADD COLUMN passwordHash TEXT`)
  }
  if (!columnExists('users', 'email')) {
    // SQLite doesn't support adding UNIQUE columns directly
    // Add column without UNIQUE, then create unique index
    db.exec(`ALTER TABLE users ADD COLUMN email TEXT`)
    db.exec(`CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email) WHERE email IS NOT NULL`)
  }

  // Recipes table - create with base columns
  db.exec(`
    CREATE TABLE IF NOT EXISTS recipes (
      recipeUUID TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      authorUUID TEXT NOT NULL,
      cookTime INTEGER NOT NULL,
      images TEXT NOT NULL DEFAULT '[]',
      tags TEXT NOT NULL DEFAULT '[]',
      ingredients TEXT NOT NULL DEFAULT '[]',
      allergens TEXT NOT NULL DEFAULT '[]',
      dietaryTags TEXT NOT NULL DEFAULT '[]',
      steps TEXT NOT NULL DEFAULT '[]',
      createdAt TEXT NOT NULL
    )
  `)

  // Migrations: Add new columns to recipes table
  if (!columnExists('recipes', 'difficulty')) {
    db.exec(`ALTER TABLE recipes ADD COLUMN difficulty TEXT NOT NULL DEFAULT 'beginner'`)
  }
  if (!columnExists('recipes', 'videos')) {
    db.exec(`ALTER TABLE recipes ADD COLUMN videos TEXT NOT NULL DEFAULT '[]'`)
  }
  if (!columnExists('recipes', 'isSponsored')) {
    db.exec(`ALTER TABLE recipes ADD COLUMN isSponsored INTEGER NOT NULL DEFAULT 0`)
  }
  if (!columnExists('recipes', 'isDailyChallenge')) {
    db.exec(`ALTER TABLE recipes ADD COLUMN isDailyChallenge INTEGER NOT NULL DEFAULT 0`)
  }
  if (!columnExists('recipes', 'isEarningEligible')) {
    db.exec(`ALTER TABLE recipes ADD COLUMN isEarningEligible INTEGER NOT NULL DEFAULT 0`)
  }
  if (!columnExists('recipes', 'completionCount')) {
    db.exec(`ALTER TABLE recipes ADD COLUMN completionCount INTEGER NOT NULL DEFAULT 0`)
  }
  if (!columnExists('recipes', 'unlockLevel')) {
    db.exec(`ALTER TABLE recipes ADD COLUMN unlockLevel INTEGER NOT NULL DEFAULT 1`)
  }

  // Recipe submissions table (photo submissions before completion)
  db.exec(`
    CREATE TABLE IF NOT EXISTS recipe_submissions (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      recipeId TEXT NOT NULL,
      imageUrl TEXT NOT NULL,
      submittedAt TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'APPROVED',
      rejectionReason TEXT,
      UNIQUE(userId, recipeId)
    )
  `)
  db.exec(`CREATE INDEX IF NOT EXISTS idx_submissions_user ON recipe_submissions(userId)`)
  db.exec(`CREATE INDEX IF NOT EXISTS idx_submissions_recipe ON recipe_submissions(recipeId)`)
  db.exec(`CREATE INDEX IF NOT EXISTS idx_submissions_status ON recipe_submissions(status)`)

  // Recipe completions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS recipe_completions (
      completionId TEXT PRIMARY KEY,
      recipeUUID TEXT NOT NULL,
      userUUID TEXT NOT NULL,
      completedAt TEXT NOT NULL,
      earnedCoins INTEGER NOT NULL,
      creatorEarnedCoins INTEGER NOT NULL
    )
  `)
  db.exec(`CREATE INDEX IF NOT EXISTS idx_completions_recipe ON recipe_completions(recipeUUID)`)
  db.exec(`CREATE INDEX IF NOT EXISTS idx_completions_user ON recipe_completions(userUUID)`)

  // Daily challenges table
  db.exec(`
    CREATE TABLE IF NOT EXISTS daily_challenges (
      challengeId TEXT PRIMARY KEY,
      recipeUUID TEXT NOT NULL,
      challengeDate TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      UNIQUE(recipeUUID, challengeDate)
    )
  `)
  db.exec(`CREATE INDEX IF NOT EXISTS idx_daily_challenge_date ON daily_challenges(challengeDate)`)

  // User progression table
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_progression (
      progressionId TEXT PRIMARY KEY,
      userUUID TEXT NOT NULL UNIQUE,
      currentLevel INTEGER NOT NULL DEFAULT 1,
      totalRecipesCompleted INTEGER NOT NULL DEFAULT 0,
      unlockedDifficulties TEXT NOT NULL DEFAULT '["beginner"]',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    )
  `)

  // Coin transactions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS coin_transactions (
      transactionId TEXT PRIMARY KEY,
      userUUID TEXT NOT NULL,
      amount INTEGER NOT NULL,
      transactionType TEXT NOT NULL,
      relatedRecipeUUID TEXT,
      relatedShopItem TEXT,
      createdAt TEXT NOT NULL
    )
  `)
  db.exec(`CREATE INDEX IF NOT EXISTS idx_transactions_user ON coin_transactions(userUUID)`)
  db.exec(`CREATE INDEX IF NOT EXISTS idx_transactions_type ON coin_transactions(transactionType)`)

  // Withdrawals table
  db.exec(`
    CREATE TABLE IF NOT EXISTS withdrawals (
      withdrawalId TEXT PRIMARY KEY,
      userUUID TEXT NOT NULL,
      amountCoins INTEGER NOT NULL,
      solAmount REAL NOT NULL,
      walletAddress TEXT NOT NULL,
      transactionSignature TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      phoneVerified INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL,
      completedAt TEXT
    )
  `)

  console.log('Database initialized')
}

// Helper functions for JSON serialization
function parseJSON<T>(json: string, defaultValue: T): T {
  try {
    return JSON.parse(json) as T
  } catch {
    return defaultValue
  }
}

function stringifyJSON(value: any): string {
  return JSON.stringify(value)
}

// User operations
export const userDB = {
  create: (user: User): void => {
    const now = new Date().toISOString()
    const createdAt = user.createdAt || now // Use provided createdAt or current time
    
    const stmt = db.prepare(`
      INSERT INTO users (
        uuid, name, email, passwordHash, profilePicture, coins, inventory,
        followers, following, likedRecipes, createdRecipes,
        dietaryPreference, allergies, streak, lastDailyCompleted,
        phoneVerified, phoneNumber, isPro, proExpiresAt,
        recipesCompleted, recipesUploaded,
        earningsEligibleRecipesThisWeek, lastEarningsEligibleRecipeDate,
        createdAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    stmt.run(
      user.uuid,
      user.name,
      user.email || null,
      user.passwordHash || null,
      user.profilePicture,
      user.coins,
      stringifyJSON(user.inventory),
      stringifyJSON(user.followers),
      stringifyJSON(user.following),
      stringifyJSON(user.likedRecipes),
      stringifyJSON(user.createdRecipes),
      user.dietaryPreference,
      stringifyJSON(user.allergies),
      user.streak,
      user.lastDailyCompleted,
      user.phoneVerified ? 1 : 0,
      user.phoneNumber || null,
      user.isPro ? 1 : 0,
      user.proExpiresAt || null,
      user.recipesCompleted,
      user.recipesUploaded,
      user.earningsEligibleRecipesThisWeek,
      user.lastEarningsEligibleRecipeDate || null,
      createdAt
    )
  },

  getByUUID: (uuid: string): User | null => {
    const stmt = db.prepare('SELECT * FROM users WHERE uuid = ?')
    const row = stmt.get(uuid) as any
    if (!row) return null

    return {
      uuid: row.uuid,
      name: row.name,
      email: row.email || null,
      passwordHash: row.passwordHash || null, // Include for internal auth checks
      profilePicture: row.profilePicture || '',
      coins: row.coins || 0,
      inventory: parseJSON(row.inventory, {}),
      followers: parseJSON(row.followers, []),
      following: parseJSON(row.following, []),
      likedRecipes: parseJSON(row.likedRecipes, []),
      createdRecipes: parseJSON(row.createdRecipes, []),
      dietaryPreference: (row.dietaryPreference || 'NONE') as DietaryTag,
      allergies: parseJSON(row.allergies, []) as Allergen[],
      streak: row.streak || 0,
      lastDailyCompleted: row.lastDailyCompleted || null,
      phoneVerified: row.phoneVerified === 1,
      phoneNumber: row.phoneNumber || null,
      isPro: row.isPro === 1,
      proExpiresAt: row.proExpiresAt || null,
      recipesCompleted: row.recipesCompleted || 0,
      recipesUploaded: row.recipesUploaded || 0,
      earningsEligibleRecipesThisWeek: row.earningsEligibleRecipesThisWeek || 0,
      lastEarningsEligibleRecipeDate: row.lastEarningsEligibleRecipeDate || null,
      createdAt: row.createdAt || null
    }
  },

  getByEmail: (email: string): User | null => {
    const stmt = db.prepare('SELECT * FROM users WHERE email = ?')
    const row = stmt.get(email) as any
    if (!row) return null

    return {
      uuid: row.uuid,
      name: row.name,
      email: row.email || null,
      passwordHash: row.passwordHash || null, // Include for internal auth checks
      profilePicture: row.profilePicture || '',
      coins: row.coins || 0,
      inventory: parseJSON(row.inventory, {}),
      followers: parseJSON(row.followers, []),
      following: parseJSON(row.following, []),
      likedRecipes: parseJSON(row.likedRecipes, []),
      createdRecipes: parseJSON(row.createdRecipes, []),
      dietaryPreference: (row.dietaryPreference || 'NONE') as DietaryTag,
      allergies: parseJSON(row.allergies, []) as Allergen[],
      streak: row.streak || 0,
      lastDailyCompleted: row.lastDailyCompleted || null,
      phoneVerified: row.phoneVerified === 1,
      phoneNumber: row.phoneNumber || null,
      isPro: row.isPro === 1,
      proExpiresAt: row.proExpiresAt || null,
      recipesCompleted: row.recipesCompleted || 0,
      recipesUploaded: row.recipesUploaded || 0,
      earningsEligibleRecipesThisWeek: row.earningsEligibleRecipesThisWeek || 0,
      lastEarningsEligibleRecipeDate: row.lastEarningsEligibleRecipeDate || null,
      createdAt: row.createdAt || null
    }
  },

  update: (user: User): void => {
    const stmt = db.prepare(`
      UPDATE users SET
        name = ?, profilePicture = ?, coins = ?, inventory = ?,
        followers = ?, following = ?, likedRecipes = ?, createdRecipes = ?,
        dietaryPreference = ?, allergies = ?, streak = ?, lastDailyCompleted = ?,
        phoneVerified = ?, phoneNumber = ?, isPro = ?, proExpiresAt = ?,
        recipesCompleted = ?, recipesUploaded = ?,
        earningsEligibleRecipesThisWeek = ?, lastEarningsEligibleRecipeDate = ?, createdAt = ?
      WHERE uuid = ?
    `)
    stmt.run(
      user.name,
      user.profilePicture,
      user.coins,
      stringifyJSON(user.inventory),
      stringifyJSON(user.followers),
      stringifyJSON(user.following),
      stringifyJSON(user.likedRecipes),
      stringifyJSON(user.createdRecipes),
      user.dietaryPreference,
      stringifyJSON(user.allergies),
      user.streak,
      user.lastDailyCompleted,
      user.phoneVerified ? 1 : 0,
      user.phoneNumber || null,
      user.isPro ? 1 : 0,
      user.proExpiresAt || null,
      user.recipesCompleted,
      user.recipesUploaded,
      user.earningsEligibleRecipesThisWeek,
      user.lastEarningsEligibleRecipeDate || null,
      user.createdAt || new Date().toISOString(),
      user.uuid
    )
  },

  delete: (uuid: string): void => {
    const stmt = db.prepare('DELETE FROM users WHERE uuid = ?')
    stmt.run(uuid)
  }
}

// Recipe operations
export const recipeDB = {
  create: (recipe: Recipe): void => {
    const stmt = db.prepare(`
      INSERT INTO recipes (
        recipeUUID, name, authorUUID, cookTime, images,
        tags, ingredients, allergens, dietaryTags, steps, createdAt,
        difficulty, videos, isSponsored, isDailyChallenge,
        isEarningEligible, completionCount, unlockLevel
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    stmt.run(
      recipe.recipeUUID,
      recipe.name,
      recipe.authorUUID,
      recipe.cookTime,
      stringifyJSON(recipe.images),
      stringifyJSON(recipe.tags),
      stringifyJSON(recipe.ingredients),
      stringifyJSON(recipe.allergens),
      stringifyJSON(recipe.dietaryTags),
      stringifyJSON(recipe.steps),
      recipe.createdAt,
      recipe.difficulty || Difficulty.BEGINNER,
      stringifyJSON(recipe.videos || []),
      recipe.isSponsored ? 1 : 0,
      recipe.isDailyChallenge ? 1 : 0,
      recipe.isEarningEligible ? 1 : 0,
      recipe.completionCount || 0,
      recipe.unlockLevel || 1
    )
  },

  getByUUID: (uuid: string): Recipe | null => {
    const stmt = db.prepare('SELECT * FROM recipes WHERE recipeUUID = ?')
    const row = stmt.get(uuid) as any
    if (!row) return null

    return {
      recipeUUID: row.recipeUUID,
      name: row.name,
      authorUUID: row.authorUUID,
      cookTime: row.cookTime,
      images: parseJSON(row.images, []),
      tags: parseJSON(row.tags, []),
      ingredients: parseJSON(row.ingredients, []),
      allergens: parseJSON(row.allergens, []) as Allergen[],
      dietaryTags: parseJSON(row.dietaryTags, []) as DietaryTag[],
      steps: parseJSON(row.steps, []),
      createdAt: row.createdAt,
      difficulty: (row.difficulty || Difficulty.BEGINNER) as Difficulty,
      videos: parseJSON(row.videos, []),
      isSponsored: row.isSponsored === 1,
      isDailyChallenge: row.isDailyChallenge === 1,
      isEarningEligible: row.isEarningEligible === 1,
      completionCount: row.completionCount || 0,
      unlockLevel: row.unlockLevel || 1
    }
  },

  getAll: (): Recipe[] => {
    const stmt = db.prepare('SELECT * FROM recipes ORDER BY createdAt DESC')
    const rows = stmt.all() as any[]
    return rows.map(row => ({
      recipeUUID: row.recipeUUID,
      name: row.name,
      authorUUID: row.authorUUID,
      cookTime: row.cookTime,
      images: parseJSON(row.images, []),
      tags: parseJSON(row.tags, []),
      ingredients: parseJSON(row.ingredients, []),
      allergens: parseJSON(row.allergens, []) as Allergen[],
      dietaryTags: parseJSON(row.dietaryTags, []) as DietaryTag[],
      steps: parseJSON(row.steps, []),
      createdAt: row.createdAt,
      difficulty: (row.difficulty || Difficulty.BEGINNER) as Difficulty,
      videos: parseJSON(row.videos, []),
      isSponsored: row.isSponsored === 1,
      isDailyChallenge: row.isDailyChallenge === 1,
      isEarningEligible: row.isEarningEligible === 1,
      completionCount: row.completionCount || 0,
      unlockLevel: row.unlockLevel || 1
    }))
  },

  update: (recipe: Recipe): void => {
    const stmt = db.prepare(`
      UPDATE recipes SET
        name = ?, authorUUID = ?, cookTime = ?, images = ?,
        tags = ?, ingredients = ?, allergens = ?, dietaryTags = ?,
        steps = ?, difficulty = ?, videos = ?, isSponsored = ?,
        isDailyChallenge = ?, isEarningEligible = ?, completionCount = ?, unlockLevel = ?
      WHERE recipeUUID = ?
    `)
    stmt.run(
      recipe.name,
      recipe.authorUUID,
      recipe.cookTime,
      stringifyJSON(recipe.images),
      stringifyJSON(recipe.tags),
      stringifyJSON(recipe.ingredients),
      stringifyJSON(recipe.allergens),
      stringifyJSON(recipe.dietaryTags),
      stringifyJSON(recipe.steps),
      recipe.difficulty,
      stringifyJSON(recipe.videos),
      recipe.isSponsored ? 1 : 0,
      recipe.isDailyChallenge ? 1 : 0,
      recipe.isEarningEligible ? 1 : 0,
      recipe.completionCount,
      recipe.unlockLevel,
      recipe.recipeUUID
    )
  }
}

// Auth token operations
export const authTokenDB = {
  create: (authToken: string, userUUID: string): void => {
    const stmt = db.prepare(`
      INSERT INTO auth_tokens (authToken, userUUID, createdAt)
      VALUES (?, ?, ?)
    `)
    stmt.run(authToken, userUUID, new Date().toISOString())
  },

  getByToken: (authToken: string): { authToken: string; userUUID: string; createdAt: string } | null => {
    const stmt = db.prepare('SELECT * FROM auth_tokens WHERE authToken = ?')
    const row = stmt.get(authToken) as any
    if (!row) return null

    return {
      authToken: row.authToken,
      userUUID: row.userUUID,
      createdAt: row.createdAt
    }
  },

  getByUserUUID: (userUUID: string): { authToken: string; userUUID: string; createdAt: string } | null => {
    const stmt = db.prepare('SELECT * FROM auth_tokens WHERE userUUID = ?')
    const row = stmt.get(userUUID) as any
    if (!row) return null

    return {
      authToken: row.authToken,
      userUUID: row.userUUID,
      createdAt: row.createdAt
    }
  },

  delete: (authToken: string): void => {
    const stmt = db.prepare('DELETE FROM auth_tokens WHERE authToken = ?')
    stmt.run(authToken)
  }
}

// Session operations
export const sessionDB = {
  create: (session: Session): void => {
    const stmt = db.prepare(`
      INSERT INTO sessions (sessionId, userUUID, createdAt, expiresAt)
      VALUES (?, ?, ?, ?)
    `)
    stmt.run(session.sessionId, session.userUUID, session.createdAt, session.expiresAt)
  },

  getBySessionId: (sessionId: string): Session | null => {
    const stmt = db.prepare('SELECT * FROM sessions WHERE sessionId = ?')
    const row = stmt.get(sessionId) as any
    if (!row) return null

    return {
      sessionId: row.sessionId,
      userUUID: row.userUUID,
      createdAt: row.createdAt,
      expiresAt: row.expiresAt
    }
  },

  delete: (sessionId: string): void => {
    const stmt = db.prepare('DELETE FROM sessions WHERE sessionId = ?')
    stmt.run(sessionId)
  },

  cleanupExpired: (): void => {
    const now = new Date().toISOString()
    const stmt = db.prepare('DELETE FROM sessions WHERE expiresAt < ?')
    stmt.run(now)
  }
}

// Recipe completion operations
export const completionDB = {
  create: (completion: RecipeCompletion): void => {
    const stmt = db.prepare(`
      INSERT INTO recipe_completions (
        completionId, recipeUUID, userUUID, completedAt,
        earnedCoins, creatorEarnedCoins
      ) VALUES (?, ?, ?, ?, ?, ?)
    `)
    stmt.run(
      completion.completionId,
      completion.recipeUUID,
      completion.userUUID,
      completion.completedAt,
      completion.earnedCoins,
      completion.creatorEarnedCoins
    )
  },

  getByRecipe: (recipeUUID: string): RecipeCompletion[] => {
    const stmt = db.prepare('SELECT * FROM recipe_completions WHERE recipeUUID = ? ORDER BY completedAt DESC')
    const rows = stmt.all(recipeUUID) as any[]
    return rows.map(row => ({
      completionId: row.completionId,
      recipeUUID: row.recipeUUID,
      userUUID: row.userUUID,
      completedAt: row.completedAt,
      earnedCoins: row.earnedCoins,
      creatorEarnedCoins: row.creatorEarnedCoins
    }))
  },

  getByUser: (userUUID: string): RecipeCompletion[] => {
    const stmt = db.prepare('SELECT * FROM recipe_completions WHERE userUUID = ? ORDER BY completedAt DESC')
    const rows = stmt.all(userUUID) as any[]
    return rows.map(row => ({
      completionId: row.completionId,
      recipeUUID: row.recipeUUID,
      userUUID: row.userUUID,
      completedAt: row.completedAt,
      earnedCoins: row.earnedCoins,
      creatorEarnedCoins: row.creatorEarnedCoins
    }))
  },

  hasUserCompleted: (userUUID: string, recipeUUID: string): boolean => {
    const stmt = db.prepare('SELECT 1 FROM recipe_completions WHERE userUUID = ? AND recipeUUID = ? LIMIT 1')
    const row = stmt.get(userUUID, recipeUUID)
    return !!row
  }
}

// Daily challenge operations
export const dailyChallengeDB = {
  create: (challenge: DailyChallenge): void => {
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO daily_challenges (
        challengeId, recipeUUID, challengeDate, difficulty
      ) VALUES (?, ?, ?, ?)
    `)
    stmt.run(challenge.challengeId, challenge.recipeUUID, challenge.challengeDate, challenge.difficulty)
  },

  getByDate: (date: string): DailyChallenge | null => {
    const stmt = db.prepare('SELECT * FROM daily_challenges WHERE challengeDate = ?')
    const row = stmt.get(date) as any
    if (!row) return null

    return {
      challengeId: row.challengeId,
      recipeUUID: row.recipeUUID,
      challengeDate: row.challengeDate,
      difficulty: row.difficulty as Difficulty
    }
  },

  getAll: (limit: number = 30): DailyChallenge[] => {
    const stmt = db.prepare('SELECT * FROM daily_challenges ORDER BY challengeDate DESC LIMIT ?')
    const rows = stmt.all(limit) as any[]
    return rows.map(row => ({
      challengeId: row.challengeId,
      recipeUUID: row.recipeUUID,
      challengeDate: row.challengeDate,
      difficulty: row.difficulty as Difficulty
    }))
  }
}

// User progression operations
export const progressionDB = {
  create: (progression: UserProgression): void => {
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO user_progression (
        progressionId, userUUID, currentLevel, totalRecipesCompleted,
        unlockedDifficulties, createdAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `)
    stmt.run(
      progression.progressionId,
      progression.userUUID,
      progression.currentLevel,
      progression.totalRecipesCompleted,
      stringifyJSON(progression.unlockedDifficulties),
      progression.createdAt,
      progression.updatedAt
    )
  },

  getByUser: (userUUID: string): UserProgression | null => {
    const stmt = db.prepare('SELECT * FROM user_progression WHERE userUUID = ?')
    const row = stmt.get(userUUID) as any
    if (!row) return null

    return {
      progressionId: row.progressionId,
      userUUID: row.userUUID,
      currentLevel: row.currentLevel || 1,
      totalRecipesCompleted: row.totalRecipesCompleted || 0,
      unlockedDifficulties: parseJSON(row.unlockedDifficulties, [Difficulty.BEGINNER]) as Difficulty[],
      createdAt: row.createdAt,
      updatedAt: row.updatedAt
    }
  },

  update: (progression: UserProgression): void => {
    const stmt = db.prepare(`
      UPDATE user_progression SET
        currentLevel = ?, totalRecipesCompleted = ?,
        unlockedDifficulties = ?, updatedAt = ?
      WHERE userUUID = ?
    `)
    stmt.run(
      progression.currentLevel,
      progression.totalRecipesCompleted,
      stringifyJSON(progression.unlockedDifficulties),
      progression.updatedAt,
      progression.userUUID
    )
  }
}

// Coin transaction operations
export const transactionDB = {
  create: (transaction: CoinTransaction): void => {
    const stmt = db.prepare(`
      INSERT INTO coin_transactions (
        transactionId, userUUID, amount, transactionType,
        relatedRecipeUUID, relatedShopItem, createdAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `)
    stmt.run(
      transaction.transactionId,
      transaction.userUUID,
      transaction.amount,
      transaction.transactionType,
      transaction.relatedRecipeUUID || null,
      transaction.relatedShopItem || null,
      transaction.createdAt
    )
  },

  getByUser: (userUUID: string, limit: number = 50): CoinTransaction[] => {
    const stmt = db.prepare('SELECT * FROM coin_transactions WHERE userUUID = ? ORDER BY createdAt DESC LIMIT ?')
    const rows = stmt.all(userUUID, limit) as any[]
    return rows.map(row => ({
      transactionId: row.transactionId,
      userUUID: row.userUUID,
      amount: row.amount,
      transactionType: row.transactionType as TransactionType,
      relatedRecipeUUID: row.relatedRecipeUUID || null,
      relatedShopItem: row.relatedShopItem || null,
      createdAt: row.createdAt
    }))
  }
}

// Withdrawal operations
export const withdrawalDB = {
  create: (withdrawal: Withdrawal): void => {
    const stmt = db.prepare(`
      INSERT INTO withdrawals (
        withdrawalId, userUUID, amountCoins, solAmount,
        walletAddress, transactionSignature, status, phoneVerified,
        createdAt, completedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    stmt.run(
      withdrawal.withdrawalId,
      withdrawal.userUUID,
      withdrawal.amountCoins,
      withdrawal.solAmount,
      withdrawal.walletAddress,
      withdrawal.transactionSignature || null,
      withdrawal.status,
      withdrawal.phoneVerified ? 1 : 0,
      withdrawal.createdAt,
      withdrawal.completedAt || null
    )
  },

  getById: (withdrawalId: string): Withdrawal | null => {
    const stmt = db.prepare('SELECT * FROM withdrawals WHERE withdrawalId = ?')
    const row = stmt.get(withdrawalId) as any
    if (!row) return null

    return {
      withdrawalId: row.withdrawalId,
      userUUID: row.userUUID,
      amountCoins: row.amountCoins,
      solAmount: row.solAmount,
      walletAddress: row.walletAddress,
      transactionSignature: row.transactionSignature || null,
      status: row.status as WithdrawalStatus,
      phoneVerified: row.phoneVerified === 1,
      createdAt: row.createdAt,
      completedAt: row.completedAt || null
    }
  },

  getByUser: (userUUID: string): Withdrawal[] => {
    const stmt = db.prepare('SELECT * FROM withdrawals WHERE userUUID = ? ORDER BY createdAt DESC')
    const rows = stmt.all(userUUID) as any[]
    return rows.map(row => ({
      withdrawalId: row.withdrawalId,
      userUUID: row.userUUID,
      amountCoins: row.amountCoins,
      solAmount: row.solAmount,
      walletAddress: row.walletAddress,
      transactionSignature: row.transactionSignature || null,
      status: row.status as WithdrawalStatus,
      phoneVerified: row.phoneVerified === 1,
      createdAt: row.createdAt,
      completedAt: row.completedAt || null
    }))
  },

  update: (withdrawal: Withdrawal): void => {
    const stmt = db.prepare(`
      UPDATE withdrawals SET
        status = ?, transactionSignature = ?, completedAt = ?
      WHERE withdrawalId = ?
    `)
    stmt.run(
      withdrawal.status,
      withdrawal.transactionSignature || null,
      withdrawal.completedAt || null,
      withdrawal.withdrawalId
    )
  }
}

// Recipe submission operations
export const submissionDB = {
  create: (submission: RecipeSubmission): void => {
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO recipe_submissions (
        id, userId, recipeId, imageUrl, submittedAt, status, rejectionReason
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `)
    stmt.run(
      submission.id,
      submission.userId,
      submission.recipeId,
      submission.imageUrl,
      submission.submittedAt,
      submission.status,
      submission.rejectionReason || null
    )
  },

  getByUserAndRecipe: (userId: string, recipeId: string): RecipeSubmission | null => {
    const stmt = db.prepare('SELECT * FROM recipe_submissions WHERE userId = ? AND recipeId = ?')
    const row = stmt.get(userId, recipeId) as any
    if (!row) return null

    return {
      id: row.id,
      userId: row.userId,
      recipeId: row.recipeId,
      imageUrl: row.imageUrl,
      submittedAt: row.submittedAt,
      status: row.status as SubmissionStatus,
      rejectionReason: row.rejectionReason || null
    }
  },

  update: (submission: RecipeSubmission): void => {
    const stmt = db.prepare(`
      UPDATE recipe_submissions SET
        imageUrl = ?, status = ?, rejectionReason = ?
      WHERE id = ?
    `)
    stmt.run(
      submission.imageUrl,
      submission.status,
      submission.rejectionReason || null,
      submission.id
    )
  },

  getByUser: (userId: string, limit: number = 50): RecipeSubmission[] => {
    const stmt = db.prepare('SELECT * FROM recipe_submissions WHERE userId = ? ORDER BY submittedAt DESC LIMIT ?')
    const rows = stmt.all(userId, limit) as any[]
    return rows.map(row => ({
      id: row.id,
      userId: row.userId,
      recipeId: row.recipeId,
      imageUrl: row.imageUrl,
      submittedAt: row.submittedAt,
      status: row.status as SubmissionStatus,
      rejectionReason: row.rejectionReason || null
    }))
  }
}

export default db
