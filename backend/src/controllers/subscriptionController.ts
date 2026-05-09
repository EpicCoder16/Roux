import { Request, Response } from 'express'
import {
  upgradeToPro,
  getSubscriptionStatus,
  cancelSubscription,
  renewSubscription
} from '../services/subscriptionService'

export const subscriptionController = {
  // Upgrade to Pro
  upgrade: (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const { paymentMethod = 'coins', paymentInfo } = req.body

      const validMethods = ['stripe', 'paypal', 'coins']
      if (!validMethods.includes(paymentMethod)) {
        return res.status(400).json({ error: `Invalid payment method. Use: ${validMethods.join(', ')}` })
      }

      const result = upgradeToPro(userUUID, paymentMethod as 'stripe' | 'paypal' | 'coins', paymentInfo)

      if (!result.success) {
        return res.status(400).json({ error: result.error || 'Failed to upgrade subscription' })
      }

      res.json({
        success: true,
        proExpiresAt: result.proExpiresAt,
        message: 'Successfully upgraded to Pro!'
      })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to upgrade subscription' })
    }
  },

  // Get subscription status
  getStatus: (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const status = getSubscriptionStatus(userUUID)
      res.json(status)
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to get subscription status' })
    }
  },

  // Cancel subscription
  cancel: (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const result = cancelSubscription(userUUID)

      if (!result.success) {
        return res.status(400).json({ error: result.error || 'Failed to cancel subscription' })
      }

      res.json({
        success: true,
        message: 'Subscription cancelled successfully'
      })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to cancel subscription' })
    }
  },

  // Renew subscription
  renew: (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const { paymentMethod = 'coins', paymentInfo } = req.body

      const validMethods = ['stripe', 'paypal', 'coins']
      if (!validMethods.includes(paymentMethod)) {
        return res.status(400).json({ error: `Invalid payment method. Use: ${validMethods.join(', ')}` })
      }

      const result = renewSubscription(userUUID, paymentMethod as 'stripe' | 'paypal' | 'coins')

      if (!result.success) {
        return res.status(400).json({ error: result.error || 'Failed to renew subscription' })
      }

      res.json({
        success: true,
        proExpiresAt: result.proExpiresAt,
        message: 'Subscription renewed successfully!'
      })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to renew subscription' })
    }
  }
}
