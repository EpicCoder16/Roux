import { Request, Response } from 'express'
import { requestPhoneVerification, verifyPhoneCode } from '../services/phoneVerificationService'

export const phoneVerificationController = {
  // Request phone verification code
  request: async (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const { phoneNumber } = req.body

      if (!phoneNumber) {
        return res.status(400).json({ error: 'phoneNumber is required' })
      }

      const result = await requestPhoneVerification(userUUID, phoneNumber)

      if (!result.success) {
        return res.status(400).json({ error: result.error || 'Failed to request verification' })
      }

      res.json({
        success: true,
        message: result.message || 'Verification code sent'
      })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to request verification' })
    }
  },

  // Verify phone code
  verify: (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const { code } = req.body

      if (!code) {
        return res.status(400).json({ error: 'code is required' })
      }

      const result = verifyPhoneCode(userUUID, code)

      if (!result.success) {
        return res.status(400).json({ error: result.error || 'Failed to verify code' })
      }

      res.json({
        success: true,
        message: 'Phone verified successfully'
      })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to verify code' })
    }
  }
}
