import { Request, Response } from 'express'
import { submitPhoto } from '../services/submissionService'
import { uploadImage } from '../utils/imageUpload'

// Note: We'll handle multipart/form-data or base64 image upload
// For now, we'll accept imageUrl from Cloudinary (uploaded client-side)
// Or we can handle file upload server-side if needed

export const submissionController = {
  submitPhoto: async (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const { recipeId } = req.params
      const { imageUrl } = req.body

      if (!recipeId || !imageUrl) {
        return res.status(400).json({ error: 'recipeId and imageUrl are required' })
      }

      // Validate imageUrl is a valid URL
      try {
        new URL(imageUrl)
      } catch {
        return res.status(400).json({ error: 'Invalid imageUrl format' })
      }

      // Submit photo (validation happens server-side if imageBuffer provided)
      // Since we're accepting imageUrl (already uploaded to Cloudinary),
      // we'll auto-approve after basic checks
      const result = await submitPhoto(userUUID, recipeId, imageUrl)

      if (!result.success) {
        return res.status(400).json({ 
          error: result.error || 'Photo validation failed',
          status: result.status,
          submission: result.submission
        })
      }

      res.json({
        status: result.status,
        imageUrl: result.submission?.imageUrl,
        submissionId: result.submission?.id
      })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to submit photo' })
    }
  }
}
