import { Request, Response } from 'express'
import { completeRecipe } from '../services/completionService'
import { completionDB } from '../db/database'

export const completionController = {
  complete: (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const { recipeUUID } = req.body

      if (!recipeUUID) {
        return res.status(400).json({ error: 'recipeUUID is required' })
      }

      const result = completeRecipe(userUUID, recipeUUID)

      if (!result.success) {
        const statusCode = (result as any).code === 'PHOTO_REQUIRED' ? 400 : 400
        return res.status(statusCode).json({ 
          error: result.message || 'Failed to complete recipe',
          code: (result as any).code
        })
      }

      res.json({
        success: true,
        earnedCoins: result.earnedCoins,
        creatorEarnedCoins: result.creatorEarnedCoins,
        streakBonus: result.streakBonus
      })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to complete recipe' })
    }
  },

  getByRecipe: (req: Request, res: Response) => {
    try {
      const { uuid } = req.params
      const completions = completionDB.getByRecipe(uuid)
      res.json({ completions })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to get completions' })
    }
  },

  getByUser: (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID || req.params.uuid
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const completions = completionDB.getByUser(userUUID)
      res.json({ completions })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to get completions' })
    }
  }
}
