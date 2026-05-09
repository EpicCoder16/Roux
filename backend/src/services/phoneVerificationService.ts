import { v4 as uuidv4 } from 'uuid'
import { userDB } from '../db/database'

// In-memory storage for verification codes (use Redis in production)
const verificationCodes = new Map<string, {
  code: string
  phoneNumber: string
  expiresAt: number
  attempts: number
}>()

// Verification code expiry: 10 minutes
const CODE_EXPIRY_MS = 10 * 60 * 1000
const MAX_ATTEMPTS = 5

// Development mode: skip real SMS sending
const DEV_MODE = process.env.NODE_ENV === 'development' || process.env.PHONE_VERIFICATION_DEV_MODE === 'true'

/**
 * Generate a 6-digit verification code
 */
function generateCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

/**
 * Send verification code via SMS
 * In dev mode, just logs the code instead of sending real SMS
 */
async function sendSMS(phoneNumber: string, code: string): Promise<boolean> {
  if (DEV_MODE) {
    // Dev mode: just log the code
    console.log('\n' + '='.repeat(60))
    console.log('📱 PHONE VERIFICATION (DEV MODE)')
    console.log('='.repeat(60))
    console.log(`Phone Number: ${phoneNumber}`)
    console.log(`Verification Code: ${code}`)
    console.log('='.repeat(60) + '\n')
    return true
  }

  // Production: Use Twilio (if configured)
  const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID
  const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN
  const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER

  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_PHONE_NUMBER) {
    console.warn('⚠️  Twilio not configured. Using dev mode (codes will be logged).')
    console.log(`Verification Code for ${phoneNumber}: ${code}`)
    return true
  }

  try {
    // Import Twilio dynamically (install: npm install twilio)
    const twilio = require('twilio')
    const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)

    await client.messages.create({
      body: `Your Roux verification code is: ${code}. Valid for 10 minutes.`,
      from: TWILIO_PHONE_NUMBER,
      to: phoneNumber
    })

    return true
  } catch (error: any) {
    console.error('Failed to send SMS:', error.message)
    // Fallback to dev mode if Twilio fails
    console.log(`Verification Code for ${phoneNumber}: ${code}`)
    return true
  }
}

/**
 * Normalize phone number (remove formatting, add country code if missing)
 */
function normalizePhoneNumber(phoneNumber: string): string {
  // Remove all non-digit characters
  let normalized = phoneNumber.replace(/\D/g, '')

  // If no country code, assume US (+1)
  if (normalized.length === 10) {
    normalized = '1' + normalized
  }

  // Add + prefix for Twilio
  return '+' + normalized
}

/**
 * Request phone verification code
 * Sends SMS with verification code
 */
export async function requestPhoneVerification(
  userUUID: string,
  phoneNumber: string
): Promise<{
  success: boolean
  message?: string
  error?: string
}> {
  try {
    const user = userDB.getByUUID(userUUID)
    if (!user) {
      return { success: false, error: 'User not found' }
    }

    // Normalize phone number
    const normalized = normalizePhoneNumber(phoneNumber)

    // Generate verification code
    const code = generateCode()
    const expiresAt = Date.now() + CODE_EXPIRY_MS

    // Store verification code (keyed by userUUID)
    verificationCodes.set(userUUID, {
      code,
      phoneNumber: normalized,
      expiresAt,
      attempts: 0
    })

    // Send SMS
    const sent = await sendSMS(normalized, code)

    if (!sent) {
      return { success: false, error: 'Failed to send verification code' }
    }

    return {
      success: true,
      message: DEV_MODE 
        ? 'Verification code sent (check console in dev mode)' 
        : 'Verification code sent to your phone'
    }
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to request verification' }
  }
}

/**
 * Verify phone verification code
 * Validates code and marks user's phone as verified
 */
export function verifyPhoneCode(
  userUUID: string,
  code: string
): {
  success: boolean
  error?: string
} {
  try {
    const user = userDB.getByUUID(userUUID)
    if (!user) {
      return { success: false, error: 'User not found' }
    }

    // Get stored verification code
    const stored = verificationCodes.get(userUUID)

    if (!stored) {
      return { success: false, error: 'No verification code found. Please request a new code.' }
    }

    // Check expiry
    if (Date.now() > stored.expiresAt) {
      verificationCodes.delete(userUUID)
      return { success: false, error: 'Verification code expired. Please request a new code.' }
    }

    // Check attempts
    if (stored.attempts >= MAX_ATTEMPTS) {
      verificationCodes.delete(userUUID)
      return { success: false, error: 'Too many failed attempts. Please request a new code.' }
    }

    // Verify code
    if (code !== stored.code) {
      stored.attempts += 1
      verificationCodes.set(userUUID, stored)
      return { success: false, error: 'Invalid verification code' }
    }

    // Code is valid - mark phone as verified
    user.phoneVerified = true
    user.phoneNumber = stored.phoneNumber
    userDB.update(user)

    // Remove verification code
    verificationCodes.delete(userUUID)

    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to verify code' }
  }
}

/**
 * Clean up expired verification codes (run periodically)
 */
export function cleanupExpiredCodes(): void {
  const now = Date.now()
  for (const [userUUID, stored] of verificationCodes.entries()) {
    if (now > stored.expiresAt) {
      verificationCodes.delete(userUUID)
    }
  }
}

// Clean up expired codes every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(cleanupExpiredCodes, 5 * 60 * 1000)
}
