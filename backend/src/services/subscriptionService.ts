import { v4 as uuidv4 } from 'uuid'
import { userDB, transactionDB } from '../db/database'
import { TransactionType } from '../models/enums'

// FAKE PAYMENT PROCESSING - FOR DEVELOPMENT ONLY
// This simulates payment processing without real payment gateways

const FAKE_PAYMENT_MODE = true // Always fake for now
const PRO_SUBSCRIPTION_PRICE_USD = 9.99 // $9.99/month
const PRO_SUBSCRIPTION_PRICE_COINS = 5000 // Alternative: pay with 5000 coins
const SUBSCRIPTION_DURATION_DAYS = 30

// Fake payment IDs for tracking
const fakePaymentIds = new Set<string>()

/**
 * Fake payment processing - simulates successful payment
 */
function fakeProcessPayment(paymentMethod: 'stripe' | 'paypal' | 'coins', amount: number): {
  success: boolean
  paymentId: string
  error?: string
} {
  if (FAKE_PAYMENT_MODE) {
    // Simulate payment processing delay
    const paymentId = `fake_payment_${uuidv4()}`
    fakePaymentIds.add(paymentId)

    // Log fake payment
    console.log('\n' + '='.repeat(60))
    console.log('💳 FAKE PAYMENT PROCESSED')
    console.log('='.repeat(60))
    console.log(`Payment Method: ${paymentMethod}`)
    console.log(`Amount: $${amount.toFixed(2)} USD`)
    console.log(`Payment ID: ${paymentId}`)
    console.log(`Status: ✅ APPROVED`)
    console.log('='.repeat(60) + '\n')

    return {
      success: true,
      paymentId
    }
  }

  // If you want real payments later, implement here with Stripe/PayPal/etc.
  return {
    success: false,
    paymentId: '',
    error: 'Real payment processing not implemented'
  }
}

/**
 * Upgrade user to Pro subscription
 * Accepts either payment (fake) or coins
 */
export function upgradeToPro(
  userUUID: string,
  paymentMethod: 'stripe' | 'paypal' | 'coins' = 'coins',
  paymentInfo?: {
    // For Stripe: { token: string }
    // For PayPal: { orderId: string }
    // For coins: { amount: number }
  }
): {
  success: boolean
  proExpiresAt?: string
  error?: string
} {
  try {
    const user = userDB.getByUUID(userUUID)
    if (!user) {
      return { success: false, error: 'User not found' }
    }

    // Check if already Pro and not expired
    if (user.isPro && user.proExpiresAt) {
      const expiresAt = new Date(user.proExpiresAt)
      if (expiresAt > new Date()) {
        return { success: false, error: 'User already has active Pro subscription' }
      }
    }

    let paymentProcessed = false

    if (paymentMethod === 'coins') {
      // Pay with coins
      const cost = PRO_SUBSCRIPTION_PRICE_COINS
      
      if (user.coins < cost) {
        return { success: false, error: `Insufficient coins. Required: ${cost}, Available: ${user.coins}` }
      }

      // Deduct coins
      user.coins -= cost
      paymentProcessed = true

      // Record transaction
      transactionDB.create({
        transactionId: uuidv4(),
        userUUID: user.uuid,
        amount: -cost, // Negative for spending
        transactionType: TransactionType.SHOP_PURCHASE, // Using shop purchase type
        relatedRecipeUUID: null,
        relatedShopItem: 'PRO_SUBSCRIPTION',
        createdAt: new Date().toISOString()
      })

    } else {
      // Fake payment processing (Stripe/PayPal)
      const amount = PRO_SUBSCRIPTION_PRICE_USD
      const result = fakeProcessPayment(paymentMethod, amount)

      if (!result.success) {
        return { success: false, error: result.error || 'Payment processing failed' }
      }

      paymentProcessed = true
    }

    if (!paymentProcessed) {
      return { success: false, error: 'Payment processing failed' }
    }

    // Activate Pro subscription
    const now = new Date()
    const expiresAt = new Date(now.getTime() + SUBSCRIPTION_DURATION_DAYS * 24 * 60 * 60 * 1000)

    user.isPro = true
    user.proExpiresAt = expiresAt.toISOString()
    userDB.update(user)

    return {
      success: true,
      proExpiresAt: user.proExpiresAt
    }
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to upgrade subscription' }
  }
}

/**
 * Check subscription status
 */
export function getSubscriptionStatus(userUUID: string): {
  isPro: boolean
  proExpiresAt: string | null
  daysRemaining: number | null
  isExpired: boolean
} {
  const user = userDB.getByUUID(userUUID)
  
  if (!user || !user.isPro || !user.proExpiresAt) {
    return {
      isPro: false,
      proExpiresAt: null,
      daysRemaining: null,
      isExpired: true
    }
  }

  const expiresAt = new Date(user.proExpiresAt)
  const now = new Date()
  const isExpired = expiresAt <= now
  const daysRemaining = isExpired 
    ? 0 
    : Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

  // Auto-expire if past due date
  if (isExpired && user.isPro) {
    user.isPro = false
    user.proExpiresAt = null
    userDB.update(user)
  }

  return {
    isPro: !isExpired,
    proExpiresAt: user.proExpiresAt,
    daysRemaining,
    isExpired
  }
}

/**
 * Cancel subscription (immediate, no refund in fake mode)
 */
export function cancelSubscription(userUUID: string): {
  success: boolean
  error?: string
} {
  try {
    const user = userDB.getByUUID(userUUID)
    if (!user) {
      return { success: false, error: 'User not found' }
    }

    user.isPro = false
    user.proExpiresAt = null
    userDB.update(user)

    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to cancel subscription' }
  }
}

/**
 * Renew subscription (extend expiry date)
 */
export function renewSubscription(userUUID: string, paymentMethod: 'stripe' | 'paypal' | 'coins' = 'coins'): {
  success: boolean
  proExpiresAt?: string
  error?: string
} {
  // Same as upgrade, but extends existing subscription
  return upgradeToPro(userUUID, paymentMethod)
}
