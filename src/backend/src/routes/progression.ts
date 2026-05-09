import { Router } from 'express'
import { progressionController } from '../controllers/progressionController'
import { requireSession } from '../middleware/auth'

const router = Router()

// GET /api/progression (requires session)
router.get('/', requireSession, progressionController.get)

// GET /api/progression/can-upload (requires session)
router.get('/can-upload', requireSession, progressionController.canUpload)

export default router
