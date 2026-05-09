import { Request, Response } from 'express'
import { AuthManager } from '../services/authService'

export const authController = {
  // Signup: Create new user with email and password
  signup: async (req: Request, res: Response) => {
    try {
      const { email, password, name } = req.body

      if (!email || !password || !name) {
        return res.status(400).json({ error: 'Email, password, and name are required' })
      }

      const result = await AuthManager.signup(email, password, name)

      if ('error' in result) {
        return res.status(400).json({ error: result.error })
      }

      // Remove passwordHash from response
      const { passwordHash, ...userWithoutPassword } = result.user

      res.json({
        sessionId: result.sessionId,
        user: userWithoutPassword
      })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Signup failed' })
    }
  },

  // Login: Create session from email and password
  login: async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body

      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' })
      }

      const result = await AuthManager.login(email, password)

      if ('error' in result) {
        return res.status(401).json({ error: result.error })
      }

      // Remove passwordHash from response
      const { passwordHash, ...userWithoutPassword } = result.user

      res.json({
        sessionId: result.sessionId,
        user: userWithoutPassword
      })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Login failed' })
    }
  },

  // Logout: Delete session
  logout: (req: Request, res: Response) => {
    try {
      const sessionId = req.sessionId

      if (!sessionId) {
        return res.status(400).json({ error: 'Session ID required' })
      }

      AuthManager.logout(sessionId)
      res.json({ ok: true, message: 'Logged out successfully' })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Logout failed' })
    }
  },

  // Check: Validate session and return user if valid
  check: (req: Request, res: Response) => {
    try {
      // Get sessionId from Authorization header or fallback
      const authHeader = req.headers.authorization
      let sessionId: string | undefined

      if (authHeader && authHeader.startsWith('Bearer ')) {
        sessionId = authHeader.substring(7)
      } else {
        sessionId = req.headers['x-session-id'] as string || req.query.sessionId as string
      }

      if (!sessionId) {
        return res.json({ ok: false })
      }

      const valid = AuthManager.checkSessionID(sessionId)
      if (!valid) {
        return res.json({ ok: false })
      }

      const user = AuthManager.getUserFromSession(sessionId)
      if (!user) {
        return res.json({ ok: false })
      }

      // Remove passwordHash from response
      const { passwordHash, ...userWithoutPassword } = user

      res.json({ ok: true, user: userWithoutPassword })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Check failed' })
    }
  }
}
