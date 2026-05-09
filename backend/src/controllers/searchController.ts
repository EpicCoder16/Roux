import { Request, Response } from 'express'
import { search, enhancedSearch } from '../services/searchService'

export const searchController = {
  search: (req: Request, res: Response) => {
    try {
      const query = req.query.q as string

      if (!query) {
        return res.status(400).json({ error: 'Query parameter "q" is required' })
      }

      const results = search(query)
      res.json(results)
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Search failed' })
    }
  },

  enhancedSearch: (req: Request, res: Response) => {
    try {
      const query = req.query.q as string

      if (!query) {
        return res.status(400).json({ error: 'Query parameter "q" is required' })
      }

      const results = enhancedSearch(query)
      res.json(results)
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Enhanced search failed' })
    }
  }
}
