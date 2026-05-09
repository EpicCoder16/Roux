import { Request, Response } from 'express'
import { completionDB, transactionDB } from '../db/database'
import { TransactionType } from '../models/enums'

export const earningsController = {
  getMyEarnings: (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      // Get all creator earnings transactions
      const transactions = transactionDB.getByUser(userUUID)
      const creatorTransactions = transactions.filter(t => t.transactionType === TransactionType.CREATOR_EARNINGS)

      const totalEarnings = creatorTransactions.reduce((sum, t) => sum + t.amount, 0)
      const weeklyEarnings = getWeeklyEarnings(creatorTransactions)
      const monthlyEarnings = getMonthlyEarnings(creatorTransactions)

      res.json({
        totalEarnings,
        weeklyEarnings,
        monthlyEarnings,
        transactions: creatorTransactions.slice(0, 50) // Last 50
      })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to get earnings' })
    }
  }
}

function getWeeklyEarnings(transactions: any[]): number {
  const now = new Date()
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  return transactions
    .filter(t => new Date(t.createdAt) >= weekAgo)
    .reduce((sum, t) => sum + t.amount, 0)
}

function getMonthlyEarnings(transactions: any[]): number {
  const now = new Date()
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
  return transactions
    .filter(t => new Date(t.createdAt) >= monthAgo)
    .reduce((sum, t) => sum + t.amount, 0)
}
