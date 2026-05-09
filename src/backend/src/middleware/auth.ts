import { Request, Response, NextFunction } from 'express'
import { AuthManager } from '../services/authService'

// Extend Express Request to include userUUID
declare global {
  namespace Express {
    interface Request {
      userUUID?: string
      sessionId?: string
    }
  }
}

/**
 * Middleware: requireAuth (alias: requireSession)
 * Validates session from Authorization: Bearer <sessionId> header
 * Attaches userUUID and sessionId to request
 */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  // Get sessionId from Authorization header: Bearer <sessionId>
  const authHeader = req.headers.authorization
  
  let sessionId: string | undefined

  if (authHeader && authHeader.startsWith('Bearer ')) {
    sessionId = authHeader.substring(7)
  } else {
    // Fallback: Check X-Session-Id header or query param (for backward compatibility)
    sessionId = req.headers['x-session-id'] as string || req.query.sessionId as string
  }

  if (!sessionId) {
    return res.status(401).json({ error: 'Authentication required' })
  }

  if (!AuthManager.checkSessionID(sessionId)) {
    return res.status(401).json({ error: 'Invalid or expired session' })
  }

  const userUUID = AuthManager.getUserUUIDFromSession(sessionId)
  if (!userUUID) {
    return res.status(401).json({ error: 'Session invalid' })
  }

  // Attach to request
  req.sessionId = sessionId
  req.userUUID = userUUID
  next()
}

// Alias for backward compatibility
export const requireSession = requireAuth

/**
 * Optional session middleware (doesn't fail if no session)
 */
export function optionalSession(req: Request, res: Response, next: NextFunction) {
  // Get sessionId from Authorization header or fallback
  const authHeader = req.headers.authorization
  let sessionId: string | undefined

  if (authHeader && authHeader.startsWith('Bearer ')) {
    sessionId = authHeader.substring(7)
  } else {
    sessionId = req.headers['x-session-id'] as string || req.query.sessionId as string
  }

  if (sessionId && AuthManager.checkSessionID(sessionId)) {
    req.sessionId = sessionId
    req.userUUID = AuthManager.getUserUUIDFromSession(sessionId) || undefined
  }
  
  next()
}
