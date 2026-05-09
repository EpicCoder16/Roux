import { Router } from 'express'
import { dailyChallengeController } from '../controllers/dailyChallengeController'

const router = Router()

// GET /api/daily-challenges/today
router.get('/today', dailyChallengeController.getToday)

// GET /api/daily-challenges
router.get('/', dailyChallengeController.getAll)

// POST /api/daily-challenges (admin only - for now open, add auth later)
router.post('/', dailyChallengeController.create)

export default router
