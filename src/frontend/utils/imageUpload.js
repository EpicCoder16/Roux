/**
 * Upload an image file to Cloudinary and return its public URL
 * @param {File} file - The image file to upload
 * @param {string} userId - The user ID for organizing files (optional)
 * @param {string} type - Type of upload: 'recipe' or 'profile' (default: 'recipe')
 * @returns {Promise<string>} The public download URL of the uploaded image
 */
export async function uploadImage(file, userId = 'anonymous', type = 'recipe') {
  try {
    // Get Cloudinary configuration from environment variables
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

    if (!cloudName || !uploadPreset) {
      throw new Error('Cloudinary configuration is missing. Please set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET environment variables.')
    }

    // Determine folder based on type
    const folder = type === 'profile' 
      ? `roux/profiles/${userId}` 
      : `roux/recipes/${userId}`

    // Create form data for Cloudinary upload
    const formData = new FormData()
    formData.append('file', file)
    formData.append('upload_preset', uploadPreset)
    formData.append('folder', folder)
    formData.append('tags', type === 'profile' ? 'profile,roux' : 'recipe,roux') // Add tags for easier management

    // Upload to Cloudinary
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: 'POST',
        body: formData,
      }
    )

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error?.message || `Upload failed: ${response.statusText}`)
    }

    const data = await response.json()
    
    // Return the secure URL (or regular URL if you prefer)
    return data.secure_url || data.url
  } catch (error) {
    console.error('Error uploading image to Cloudinary:', error)
    throw new Error('Failed to upload image: ' + error.message)
  }
}
