import { Request, Response } from 'express'
import { requestWithdrawal, processWithdrawal } from '../services/withdrawalService'
import { withdrawalDB } from '../db/database'

export const withdrawalController = {
  // Request a withdrawal (creates withdrawal record)
  request: (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const { walletAddress, coinAmount } = req.body

      if (!walletAddress || !coinAmount) {
        return res.status(400).json({ error: 'walletAddress and coinAmount are required' })
      }

      const result = requestWithdrawal(userUUID, walletAddress, coinAmount)

      if (!result.success) {
        return res.status(400).json({ error: result.error || 'Failed to request withdrawal' })
      }

      res.json({
        success: true,
        withdrawalId: result.withdrawalId,
        message: 'Withdrawal request created. Processing will begin shortly.'
      })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to request withdrawal' })
    }
  },

  // Process a withdrawal (sends SOL) - typically called by background job
  // For now, we'll allow manual processing via API, but in production use a job queue
  process: async (req: Request, res: Response) => {
    try {
      const { withdrawalId } = req.params

      if (!withdrawalId) {
        return res.status(400).json({ error: 'withdrawalId is required' })
      }

      const result = await processWithdrawal(withdrawalId)

      if (!result.success) {
        return res.status(400).json({ error: result.error || 'Failed to process withdrawal' })
      }

      res.json({
        success: true,
        transactionSignature: result.transactionSignature,
        message: 'Withdrawal processed successfully'
      })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to process withdrawal' })
    }
  },

  // Get user's withdrawals
  getMyWithdrawals: (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const withdrawals = withdrawalDB.getByUser(userUUID)
      res.json({ withdrawals })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to get withdrawals' })
    }
  },

  // Get specific withdrawal by ID
  getById: (req: Request, res: Response) => {
    try {
      const { withdrawalId } = req.params
      const withdrawal = withdrawalDB.getById(withdrawalId)

      if (!withdrawal) {
        return res.status(404).json({ error: 'Withdrawal not found' })
      }

      // Only allow user to see their own withdrawal
      const userUUID = req.userUUID
      if (userUUID && withdrawal.userUUID !== userUUID) {
        return res.status(403).json({ error: 'Forbidden' })
      }

      res.json(withdrawal)
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to get withdrawal' })
    }
  }
}
