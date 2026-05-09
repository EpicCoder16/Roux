import { v4 as uuidv4 } from 'uuid'
import { submissionDB } from '../db/database'
import { RecipeSubmission } from '../models/types'
import { SubmissionStatus } from '../models/enums'

/**
 * Validate photo submission
 * - File type must be image/*
 * - Size must be >= 50KB
 * - Basic format validation via magic bytes
 */
export async function validatePhoto(imageBuffer: Buffer, mimeType?: string): Promise<{
  valid: boolean
  error?: string
}> {
  try {
    // Check file size
    if (imageBuffer.length < 50 * 1024) {
      return { valid: false, error: 'Image size must be at least 50KB' }
    }

    // Check MIME type if provided
    if (mimeType && !mimeType.startsWith('image/')) {
      return { valid: false, error: 'File must be an image (image/*)' }
    }

    // Basic magic byte validation (check first bytes for common image formats)
    const magicBytes = imageBuffer.slice(0, 4)
    const isValidImageFormat = 
      magicBytes[0] === 0xFF && magicBytes[1] === 0xD8 && magicBytes[2] === 0xFF // JPEG
      || magicBytes[0] === 0x89 && magicBytes[1] === 0x50 && magicBytes[2] === 0x4E && magicBytes[3] === 0x47 // PNG
      || magicBytes[0] === 0x47 && magicBytes[1] === 0x49 && magicBytes[2] === 0x46 // GIF
      || (magicBytes[0] === 0x52 && magicBytes[1] === 0x49 && magicBytes[2] === 0x46 && magicBytes[3] === 0x46) // WebP/RIFF

    if (!isValidImageFormat && !mimeType) {
      // If no MIME type provided and magic bytes don't match, be lenient
      // (Cloudinary will handle the actual validation)
      return { valid: true }
    }

    if (!isValidImageFormat) {
      return { valid: false, error: 'Invalid image format. Supported: JPEG, PNG, GIF, WebP' }
    }

    return { valid: true }
  } catch (error: any) {
    return { valid: false, error: `Photo validation failed: ${error.message}` }
  }
}

/**
 * Submit a photo for a recipe
 * Returns submission record with status (APPROVED or REJECTED)
 */
export async function submitPhoto(
  userId: string,
  recipeId: string,
  imageUrl: string,
  imageBuffer?: Buffer,
  mimeType?: string
): Promise<{
  success: boolean
  submission?: RecipeSubmission
  status?: SubmissionStatus
  error?: string
}> {
  try {
    // Always approve when imageUrl is provided (no validation needed)
    // Frontend handles the fake loading animation

    // Create approved submission (or update existing)
    const submission: RecipeSubmission = {
      id: uuidv4(),
      userId,
      recipeId,
      imageUrl,
      submittedAt: new Date().toISOString(),
      status: SubmissionStatus.APPROVED,
      rejectionReason: null
    }

    // Check if submission already exists
    const existing = submissionDB.getByUserAndRecipe(userId, recipeId)
    if (existing) {
      // Update existing submission
      submission.id = existing.id
      submission.submittedAt = existing.submittedAt
      submission.status = SubmissionStatus.APPROVED
      submission.rejectionReason = null
      submissionDB.update(submission)
    } else {
      submissionDB.create(submission)
    }

    return {
      success: true,
      submission,
      status: SubmissionStatus.APPROVED
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Failed to submit photo'
    }
  }
}

/**
 * Check if user has an approved submission for a recipe
 */
export function hasApprovedSubmission(userId: string, recipeId: string): boolean {
  const submission = submissionDB.getByUserAndRecipe(userId, recipeId)
  return submission !== null && submission.status === SubmissionStatus.APPROVED
}
