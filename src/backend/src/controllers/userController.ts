import { Request, Response } from 'express'
import { v4 as uuidv4 } from 'uuid'
import { userDB } from '../db/database'
import { DietaryTag } from '../models/enums'
import { AuthManager } from '../services/authService'

export const userController = {
  // Create user from authToken OR from active session
  create: (req: Request, res: Response) => {
    try {
      const { authToken } = req.body
      const sessionId = req.sessionId

      let userUUID: string

      if (sessionId) {
        // Create from active session
        userUUID = AuthManager.getUserUUIDFromSession(sessionId)!
      } else if (authToken) {
        // Create from authToken
        const sessionIdFromToken = AuthManager.login(authToken)
        userUUID = AuthManager.getUserUUIDFromSession(sessionIdFromToken)!
      } else {
        return res.status(400).json({ error: 'Either authToken or active session required' })
      }

      // Check if user already exists
      const existingUser = userDB.getByUUID(userUUID)
      if (existingUser) {
        return res.json({ success: true, uuid: userUUID, message: 'User already exists' })
      }

      // Create user (this should have been done in login, but handle it here too)
      res.json({ success: true, uuid: userUUID })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to create user' })
    }
  },

  // Get current user (me)
  getMe: (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const user = userDB.getByUUID(userUUID)
      if (!user) {
        return res.status(404).json({ error: 'User not found' })
      }

      // Return user data (exclude sensitive info if needed)
      res.json({
        uuid: user.uuid,
        name: user.name,
        profilePicture: user.profilePicture,
        coins: user.coins,
        coinBalance: user.coins, // Alias for consistency
        inventory: user.inventory,
        followers: user.followers,
        following: user.following,
        likedRecipes: user.likedRecipes,
        createdRecipes: user.createdRecipes,
        dietaryPreference: user.dietaryPreference,
        allergies: user.allergies,
        streak: user.streak,
        lastDailyCompleted: user.lastDailyCompleted,
        recipesCompleted: user.recipesCompleted,
        cookedCount: user.recipesCompleted // Alias for consistency
      })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to get user' })
    }
  },

  // Delete current user
  deleteMe: (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      userDB.delete(userUUID)
      res.json({ success: true, message: 'User deleted successfully' })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete user' })
    }
  },

  // Get user by UUID
  getByUUID: (req: Request, res: Response) => {
    try {
      const { uuid } = req.params
      const user = userDB.getByUUID(uuid)

      if (!user) {
        return res.status(404).json({ error: 'User not found' })
      }

      // Return public user data
      res.json({
        uuid: user.uuid,
        name: user.name,
        profilePicture: user.profilePicture,
        followers: user.followers.length,
        following: user.following.length,
        createdRecipes: user.createdRecipes.length
      })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to get user' })
    }
  }
}
