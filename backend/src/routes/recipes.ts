import { Router } from 'express'
import { recipeController } from '../controllers/recipeController'
import { submissionController } from '../controllers/submissionController'
import { requireSession } from '../middleware/auth'

const router = Router()

// POST /api/recipes (requires session)
router.post('/', requireSession, recipeController.create)

// GET /api/recipes/:uuid
router.get('/:uuid', recipeController.getByUUID)

// POST /api/recipes/:uuid/like (requires session)
router.post('/:uuid/like', requireSession, recipeController.like)

// GET /api/recipes/:uuid/check-allergens (requires session)
router.get('/:uuid/check-allergens', requireSession, recipeController.checkAllergens)

// POST /api/recipes/:recipeId/submit-photo (requires session)
router.post('/:recipeId/submit-photo', requireSession, submissionController.submitPhoto)

// POST /api/recipes/:uuid/complete (requires session)
router.post('/:uuid/complete', requireSession, recipeController.complete)

// POST /api/recipes/:uuid/toggle-earning-eligible (requires session, Pro only)
router.post('/:uuid/toggle-earning-eligible', requireSession, recipeController.toggleEarningEligible)

export default router
