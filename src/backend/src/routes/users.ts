import { Router } from 'express'
import { userController } from '../controllers/userController'
import { requireSession, optionalSession } from '../middleware/auth'

const router = Router()

// POST /api/users (create user from authToken OR from active session)
router.post('/', optionalSession, userController.create)

// GET /api/users/me (requires session)
router.get('/me', requireSession, userController.getMe)

// DELETE /api/users/me (requires session)
router.delete('/me', requireSession, userController.deleteMe)

// GET /api/users/:uuid
router.get('/:uuid', userController.getByUUID)

export default router
