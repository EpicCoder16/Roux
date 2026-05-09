import { Router } from 'express'
import { shopController } from '../controllers/shopController'
import { requireSession } from '../middleware/auth'

const router = Router()

// POST /api/shop/buy (requires session)
router.post('/buy', requireSession, shopController.buy)

export default router
