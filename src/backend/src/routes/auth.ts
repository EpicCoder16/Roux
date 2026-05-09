import { Router } from 'express'
import { authController } from '../controllers/authController'
import { requireAuth } from '../middleware/auth'

const router = Router()

// POST /api/auth/signup
router.post('/signup', authController.signup)

// POST /api/auth/login
router.post('/login', authController.login)

// POST /api/auth/logout (requires auth)
router.post('/logout', requireAuth, authController.logout)

// GET /api/auth/check
router.get('/check', authController.check)

export default router
