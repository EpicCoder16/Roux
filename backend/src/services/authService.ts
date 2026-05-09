import { v4 as uuidv4 } from 'uuid'
import bcrypt from 'bcrypt'
import { sessionDB, userDB, progressionDB } from '../db/database'
import { Session, User } from '../models/types'
import { DietaryTag, Difficulty } from '../models/enums'

// Session expiry: 7 days
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000

/**
 * AuthManager service
 * Handles authToken -> sessionId conversion and session management
 */
export class AuthManager {
  /**
   * Signup: Create a new user with email and password
   * Returns sessionId and user object
   */
  static async signup(email: string, password: string, name: string): Promise<{ sessionId: string; user: User } | { error: string }> {
    // Check if email already exists
    const existing = userDB.getByEmail(email)
    if (existing) {
      return { error: 'Email already registered. Please use login instead.' }
    }

    // Hash password
    const saltRounds = 10
    const passwordHash = await bcrypt.hash(password, saltRounds)

    // Create new user
    const userUUID = uuidv4()
    const now = new Date().toISOString()

    const user: User = {
      uuid: userUUID,
      name,
      email,
      passwordHash,
      profilePicture: '',
      coins: 0,
      inventory: {},
      followers: [],
      following: [],
      likedRecipes: [],
      createdRecipes: [],
      dietaryPreference: DietaryTag.NONE,
      allergies: [],
      streak: 0,
      lastDailyCompleted: null,
      phoneVerified: false,
      phoneNumber: null,
      isPro: false,
      proExpiresAt: null,
      recipesCompleted: 0,
      recipesUploaded: 0,
      earningsEligibleRecipesThisWeek: 0,
      lastEarningsEligibleRecipeDate: null,
      createdAt: now
    }

    userDB.create(user)

    // Create session
    const sessionId = uuidv4()
    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS)

    const session: Session = {
      sessionId,
      userUUID,
      createdAt: now,
      expiresAt: expiresAt.toISOString()
    }

    sessionDB.create(session)

    // Create initial progression
    progressionDB.create({
      progressionId: uuidv4(),
      userUUID: user.uuid,
      currentLevel: 1,
      totalRecipesCompleted: 0,
      unlockedDifficulties: [Difficulty.BEGINNER],
      createdAt: now,
      updatedAt: now
    })

    return { sessionId, user }
  }

  /**
   * Login: Create a session from email and password
   * Returns sessionId and user object
   */
  static async login(email: string, password: string): Promise<{ sessionId: string; user: User } | { error: string }> {
    // Get user by email
    const user = userDB.getByEmail(email)
    
    if (!user) {
      return { error: 'Invalid email or password' }
    }

    // Check password
    if (!user.passwordHash) {
      return { error: 'Invalid email or password' }
    }

    const passwordMatch = await bcrypt.compare(password, user.passwordHash)
    if (!passwordMatch) {
      return { error: 'Invalid email or password' }
    }

    // Create session
    const sessionId = uuidv4()
    const now = new Date()
    const expiresAt = new Date(now.getTime() + SESSION_DURATION_MS)

    const session: Session = {
      sessionId,
      userUUID: user.uuid,
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString()
    }

    sessionDB.create(session)

    return { sessionId, user }
  }

  /**
   * Check if sessionId is valid and not expired
   */
  static checkSessionID(sessionId: string): boolean {
    const session = sessionDB.getBySessionId(sessionId)
    if (!session) return false

    // Check if expired
    const now = new Date()
    const expiresAt = new Date(session.expiresAt)
    if (now > expiresAt) {
      sessionDB.delete(sessionId)
      return false
    }

    return true
  }

  /**
   * Logout: Delete session
   */
  static logout(sessionId: string): void {
    sessionDB.delete(sessionId)
  }

  /**
   * Get user UUID from session ID
   */
  static getUserUUIDFromSession(sessionId: string): string | null {
    const session = sessionDB.getBySessionId(sessionId)
    if (!session || !this.checkSessionID(sessionId)) return null
    return session.userUUID
  }

  /**
   * Get user from session ID
   */
  static getUserFromSession(sessionId: string): User | null {
    const userUUID = this.getUserUUIDFromSession(sessionId)
    if (!userUUID) return null
    return userDB.getByUUID(userUUID)
  }
}
