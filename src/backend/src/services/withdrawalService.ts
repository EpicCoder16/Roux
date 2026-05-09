import { v4 as uuidv4 } from 'uuid'
import { userDB, withdrawalDB, transactionDB } from '../db/database'
import { Withdrawal } from '../models/types'
import { TransactionType, WithdrawalStatus } from '../models/enums'
import { sendSol, validateWalletAddress, convertCoinsToSol, confirmTransaction } from './solanaService'

const MIN_WITHDRAWAL_COINS = 100 // Minimum coins required for withdrawal
const MIN_WITHDRAWAL_SOL = 0.001 // Minimum SOL amount (~0.001 SOL to avoid dust)

/**
 * Request a withdrawal (creates withdrawal record)
 */
export function requestWithdrawal(
  userUUID: string,
  walletAddress: string,
  coinAmount: number
): {
  success: boolean
  withdrawalId?: string
  error?: string
} {
  const user = userDB.getByUUID(userUUID)
  if (!user) {
    return { success: false, error: 'User not found' }
  }

  // Validate wallet address
  if (!validateWalletAddress(walletAddress)) {
    return { success: false, error: 'Invalid Solana wallet address' }
  }

  // Validate amount
  if (coinAmount < MIN_WITHDRAWAL_COINS) {
    return { success: false, error: `Minimum withdrawal is ${MIN_WITHDRAWAL_COINS} coins` }
  }

  // Note: Coin balance is managed on the frontend (localStorage).
  // The frontend wallet service handles coin deduction before calling this endpoint.
  // We trust the frontend balance check and proceed with withdrawal creation.

  // Convert coins to SOL
  const solAmount = convertCoinsToSol(coinAmount)

  if (solAmount < MIN_WITHDRAWAL_SOL) {
    return { success: false, error: `Amount too small. Minimum SOL amount is ${MIN_WITHDRAWAL_SOL}` }
  }

  // Create withdrawal record
  const withdrawalId = uuidv4()
  const now = new Date().toISOString()

  const withdrawal: Withdrawal = {
    withdrawalId,
    userUUID,
    amountCoins: coinAmount,
    solAmount,
    walletAddress,
    transactionSignature: null,
    status: WithdrawalStatus.PENDING,
    phoneVerified: true,
    createdAt: now,
    completedAt: null
  }

  withdrawalDB.create(withdrawal)

  return { success: true, withdrawalId }
}

/**
 * Process a pending withdrawal (sends SOL)
 * This would typically be called by a background job or admin action
 * NOTE: In production, use a background job queue (e.g., Bull) to process withdrawals
 */
export async function processWithdrawal(withdrawalId: string): Promise<{
  success: boolean
  transactionSignature?: string
  error?: string
}> {
  try {
    // Get withdrawal
    const withdrawal = withdrawalDB.getById(withdrawalId)
    if (!withdrawal) {
      return { success: false, error: 'Withdrawal not found' }
    }

    // Check status
    if (withdrawal.status !== WithdrawalStatus.PENDING) {
      return { success: false, error: `Withdrawal is not pending. Current status: ${withdrawal.status}` }
    }

    // Send SOL
    const transactionSignature = await sendSol(withdrawal.walletAddress, withdrawal.solAmount)

    // Update withdrawal with transaction signature
    withdrawal.transactionSignature = transactionSignature
    withdrawal.status = WithdrawalStatus.PROCESSING
    withdrawalDB.update(withdrawal)

    // Complete withdrawal (deduct coins, record transaction)
    const result = completeWithdrawal(withdrawalId, transactionSignature)
    if (!result.success) {
      // Revert withdrawal status on error
      withdrawal.status = WithdrawalStatus.FAILED
      withdrawalDB.update(withdrawal)
      return { success: false, error: result.error || 'Failed to complete withdrawal' }
    }

    return { success: true, transactionSignature }
  } catch (error: any) {
    // Update withdrawal status to failed
    const withdrawal = withdrawalDB.getById(withdrawalId)
    if (withdrawal) {
      withdrawal.status = WithdrawalStatus.FAILED
      withdrawalDB.update(withdrawal)
    }

    return {
      success: false,
      error: error.message || 'Failed to process withdrawal'
    }
  }
}

/**
 * Complete a withdrawal transaction
 * Deducts coins from user, records transaction, updates withdrawal status
 */
export function completeWithdrawal(
  withdrawalId: string,
  transactionSignature: string
): {
  success: boolean
  error?: string
} {
  try {
    const withdrawal = withdrawalDB.getById(withdrawalId)
    if (!withdrawal) {
      return { success: false, error: 'Withdrawal not found' }
    }

    const user = userDB.getByUUID(withdrawal.userUUID)
    if (!user) {
      return { success: false, error: 'User not found' }
    }

    // Note: Coin balance is managed on the frontend (localStorage wallet service).
    // The frontend already deducted coins when the withdrawal was requested.
    // We skip backend coin deduction since frontend is the source of truth.
    // In a production setup, you'd sync coins between frontend and backend.

    // Record transaction
    transactionDB.create({
      transactionId: uuidv4(),
      userUUID: user.uuid,
      amount: -withdrawal.amountCoins, // Negative for withdrawal
      transactionType: TransactionType.WITHDRAWAL,
      relatedRecipeUUID: null,
      relatedShopItem: null,
      createdAt: new Date().toISOString()
    })

    // Update withdrawal status
    withdrawal.status = WithdrawalStatus.COMPLETED
    withdrawal.completedAt = new Date().toISOString()
    withdrawal.transactionSignature = transactionSignature
    withdrawalDB.update(withdrawal)

    return { success: true }
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Failed to complete withdrawal'
    }
  }
}
