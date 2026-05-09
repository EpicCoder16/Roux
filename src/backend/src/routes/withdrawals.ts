import { Router } from 'express'
import { withdrawalController } from '../controllers/withdrawalController'
import { requireSession } from '../middleware/auth'

const router = Router()

// POST /api/withdrawals/request (requires session)
router.post('/request', requireSession, withdrawalController.request)

// GET /api/withdrawals (requires session)
router.get('/', requireSession, withdrawalController.getMyWithdrawals)

// GET /api/withdrawals/:withdrawalId (requires session)
router.get('/:withdrawalId', requireSession, withdrawalController.getById)

// POST /api/withdrawals/:withdrawalId/process (typically background job, but exposed for testing)
// TODO: Add admin middleware for production
router.post('/:withdrawalId/process', withdrawalController.process)

export default router
