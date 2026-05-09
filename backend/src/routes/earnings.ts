import { Router } from 'express'
import { earningsController } from '../controllers/earningsController'
import { requireSession } from '../middleware/auth'

const router = Router()

// GET /api/earnings (requires session)
router.get('/', requireSession, earningsController.getMyEarnings)

export default router
