import { Request, Response } from 'express'
import { RecipeService } from '../services/recipeService'
import { checkAllergens } from '../services/allergenService'
import { completeRecipe } from '../services/completionService'

export const recipeController = {
  create: (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const recipeData = req.body
      
      // Validate required fields
      if (!recipeData.name || !recipeData.steps || recipeData.steps.length === 0) {
        return res.status(400).json({ error: 'Missing required fields: name, steps' })
      }

      const result = RecipeService.createRecipe(userUUID, recipeData)
      
      if ('error' in result) {
        return res.status(400).json({ error: result.error })
      }

      res.json({ success: true, recipeUUID: result.recipeUUID })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to create recipe' })
    }
  },

  getByUUID: (req: Request, res: Response) => {
    try {
      const { uuid } = req.params
      const recipe = RecipeService.loadRecipe(uuid)

      if (!recipe) {
        return res.status(404).json({ error: 'Recipe not found' })
      }

      res.json(recipe)
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to get recipe' })
    }
  },

  like: (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const { uuid } = req.params
      const success = RecipeService.likeRecipe(userUUID, uuid)

      if (!success) {
        return res.status(400).json({ error: 'Failed to like recipe' })
      }

      res.json({ success: true })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to like recipe' })
    }
  },

  checkAllergens: (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const { uuid } = req.params
      const isSafe = checkAllergens(userUUID, uuid)

      res.json({ safe: isSafe })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to check allergens' })
    }
  },

  complete: (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const { uuid } = req.params
      const result = completeRecipe(userUUID, uuid)

      if (!result.success) {
        return res.status(400).json({ error: result.message || 'Failed to complete recipe' })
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

  toggleEarningEligible: (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const { uuid } = req.params
      const result = RecipeService.toggleEarningEligible(userUUID, uuid)

      if (!result.success) {
        return res.status(400).json({ error: result.error || 'Failed to toggle earning eligibility' })
      }

      res.json({ success: true })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to toggle earning eligibility' })
    }
  }
}
