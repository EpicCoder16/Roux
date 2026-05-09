/**
 * Image compression utility
 * Resizes images before storing in localStorage to avoid size limits
 */

/**
 * Compress and resize image to max dimension
 * @param {File} file - Image file
 * @param {number} maxDimension - Maximum width or height (default: 256)
 * @returns {Promise<string>} Base64 data URL
 */
export function compressImage(file, maxDimension = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      const img = new Image()
      
      img.onload = () => {
        // Calculate new dimensions
        let width = img.width
        let height = img.height

        if (width > height) {
          if (width > maxDimension) {
            height = (height * maxDimension) / width
            width = maxDimension
          }
        } else {
          if (height > maxDimension) {
            width = (width * maxDimension) / height
            height = maxDimension
          }
        }

        // Create canvas and draw resized image
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        
        ctx.drawImage(img, 0, 0, width, height)

        // Convert to data URL (JPEG with 0.85 quality for balance)
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
        resolve(dataUrl)
      }

      img.onerror = () => {
        reject(new Error('Failed to load image'))
      }

      img.src = e.target.result
    }

    reader.onerror = () => {
      reject(new Error('Failed to read file'))
    }

    reader.readAsDataURL(file)
  })
}
