import { Router } from 'express'
import { completionController } from '../controllers/completionController'
import { requireSession } from '../middleware/auth'

const router = Router()

// POST /api/completions/recipes/:uuid/complete (requires session)
router.post('/recipes/:uuid/complete', requireSession, completionController.complete)

// GET /api/completions/recipe/:uuid
router.get('/recipe/:uuid', completionController.getByRecipe)

// GET /api/completions/user/:uuid or /api/completions/me
router.get('/user/:uuid', completionController.getByUser)
router.get('/me', requireSession, completionController.getByUser)

export default router
