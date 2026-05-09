import { Request, Response } from 'express'
import { getUserProgression, canUnlockDifficulty, canUploadRecipe } from '../services/progressionService'

export const progressionController = {
  get: (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const progression = getUserProgression(userUUID)
      if (!progression) {
        return res.status(404).json({ error: 'Progression not found' })
      }

      res.json(progression)
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to get progression' })
    }
  },

  canUpload: (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const canUpload = canUploadRecipe(userUUID)
      res.json({ canUpload })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to check upload permission' })
    }
  }
}
