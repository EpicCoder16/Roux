/**
 * Billing Service - Handle subscription plans
 * Uses localStorage as "database" until backend is ready
 * 
 * NOTE: User storage operations have been moved to userStore.js
 * This file now only handles billing-specific operations
 */

import { getStoredUser, setStoredUser } from './userStore'

/**
 * Get current user from storage (legacy - use userStore.getStoredUser instead)
 * @deprecated Use userStore.getStoredUser() instead
 */
export function getUserFromStorage() {
  return getStoredUser()
}

/**
 * Save user to storage (legacy - use userStore.setStoredUser instead)
 * @deprecated Use userStore.setStoredUser() instead
 */
export function saveUserToStorage(user) {
  return setStoredUser(user)
}

/**
 * Purchase a subscription plan
 * @param {string} plan - "premium" or "legendary"
 * @returns {Promise<Object>} Updated user object
 */
export async function purchasePlan(plan) {
  if (plan !== 'premium' && plan !== 'legendary') {
    throw new Error('Invalid plan')
  }

  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800))

  const user = getStoredUser()
  if (!user) {
    throw new Error('User not found')
  }

  const now = new Date()
  const nextMonth = new Date(now)
  nextMonth.setMonth(nextMonth.getMonth() + 1)

  const updatedUser = {
    ...user,
    plan: plan,
    planSince: now.toISOString(),
    nextBillingDate: nextMonth.toISOString(),
  }

  setStoredUser(updatedUser)
  return updatedUser
}

/**
 * Get plan details
 */
export function getPlanDetails(plan) {
  const plans = {
    free: {
      name: 'Free',
      price: 0,
      features: [],
    },
    premium: {
      name: 'Premium',
      price: 7.99,
      features: [
        'Set macros + calorie target',
        'Dietary preferences (veg, halal, no pork, etc.)',
        'Auto meal plan (7 days) from recipe database',
        'Smart grocery list export (basic)',
        'Save 3 goal profiles (cut/bulk/maintain)',
      ],
    },
    legendary: {
      name: 'Legendary',
      price: 15.99,
      features: [
        'Everything in Premium',
        'Macro cycling + training/rest day targets',
        'Auto meal plan (30 days)',
        'Pantry constraints (use what you already have)',
        'Allergy strict mode + substitutions',
        'Save unlimited goal profiles',
        'Priority recipe matching (higher variety)',
      ],
    },
  }

  return plans[plan] || plans.free
}
