import { Request, Response } from 'express'
import { getTodayChallenge, setDailyChallenge, getRecentChallenges } from '../services/dailyChallengeService'
import { Difficulty } from '../models/enums'

export const dailyChallengeController = {
  getToday: (req: Request, res: Response) => {
    try {
      const challenge = getTodayChallenge()
      if (!challenge) {
        return res.status(404).json({ error: 'No daily challenge found for today' })
      }
      res.json(challenge)
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to get today challenge' })
    }
  },

  getAll: (req: Request, res: Response) => {
    try {
      const limit = parseInt(req.query.limit as string) || 30
      const challenges = getRecentChallenges(limit)
      res.json({ challenges })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to get challenges' })
    }
  },

  create: (req: Request, res: Response) => {
    try {
      // This would typically be admin-only
      const { recipeUUID, difficulty } = req.body

      if (!recipeUUID || !difficulty) {
        return res.status(400).json({ error: 'recipeUUID and difficulty are required' })
      }

      if (!Object.values(Difficulty).includes(difficulty)) {
        return res.status(400).json({ error: 'Invalid difficulty' })
      }

      const challenge = setDailyChallenge(recipeUUID, difficulty as Difficulty)
      
      if (!challenge) {
        return res.status(404).json({ error: 'Recipe not found' })
      }

      res.json({ success: true, challenge })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to create daily challenge' })
    }
  }
}
