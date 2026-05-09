import { Router } from 'express'
import { subscriptionController } from '../controllers/subscriptionController'
import { requireSession } from '../middleware/auth'

const router = Router()

// POST /api/subscription/upgrade (requires session)
router.post('/upgrade', requireSession, subscriptionController.upgrade)

// GET /api/subscription/status (requires session)
router.get('/status', requireSession, subscriptionController.getStatus)

// POST /api/subscription/cancel (requires session)
router.post('/cancel', requireSession, subscriptionController.cancel)

// POST /api/subscription/renew (requires session)
router.post('/renew', requireSession, subscriptionController.renew)

export default router
