import { Router } from 'express'
import { searchController } from '../controllers/searchController'

const router = Router()

// GET /api/search?q=
router.get('/', searchController.search)

// GET /api/search/enhanced?q=
router.get('/enhanced', searchController.enhancedSearch)

export default router
