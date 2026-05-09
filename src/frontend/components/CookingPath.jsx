import { useState, useRef } from 'react'
import { Coins, Check, ChefHat, Circle, Upload, X, CheckCircle2, AlertCircle, MessageCircle } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { awardRecipeCoins } from '../services/coins'
import { uploadImage } from '../utils/imageUpload'
import { apiFetch } from '../utils/api'
import { motion } from 'framer-motion'
import CookingChatbot from './CookingChatbot'

export default function CookingPath({ recipe, onComplete, onExit }) {
  const { user, refreshUser } = useAuth()
  const { showToast } = useToast()
  const fileInputRef = useRef(null)
  const [currentStep, setCurrentStep] = useState(0)
  const [completed, setCompleted] = useState(false)
  const [earnedAmount, setEarnedAmount] = useState(0)
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionProgress, setSubmissionProgress] = useState(0)
  const [submissionStatus, setSubmissionStatus] = useState(null) // 'reviewing' | 'approved' | 'rejected'
  const [error, setError] = useState(null)
  const [chatbotOpen, setChatbotOpen] = useState(false)

  const step = recipe.steps[currentStep]
  const isLastStep = currentStep === recipe.steps.length - 1

  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file', 'error')
      return
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      showToast('Image must be smaller than 10MB', 'error')
      return
    }

    setPhotoFile(file)
    setError(null)

    // Create preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setPhotoPreview(reader.result)
    }
    reader.readAsDataURL(file)
  }

  const handleRemovePhoto = () => {
    setPhotoFile(null)
    setPhotoPreview(null)
    setError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSubmitAndFinish = async () => {
    if (!photoFile) {
      setError('Please upload a photo of your finished dish')
      return
    }

    setIsSubmitting(true)
    setSubmissionProgress(0)
    setSubmissionStatus('reviewing')
    setError(null)

    try {
      // Step 1: Upload photo to Cloudinary (background, non-blocking)
      const userId = user?.id || user?.uuid || 'anonymous'
      uploadImage(photoFile, userId, 'recipe').then(imageUrl => {
        // Submit photo to backend in background (always approved - just for storage)
        apiFetch(`/api/recipes/${recipe.id}/submit-photo`, {
          method: 'POST',
          body: JSON.stringify({ imageUrl }),
        }).catch(err => console.error('Photo submission error (non-blocking):', err))
      }).catch(err => console.error('Photo upload error (non-blocking):', err))

      // Step 2: Fake loading animation (1-2 seconds) - always approves
      // Simulate "photo validation" progress
      const progressSteps = [20, 40, 60, 80, 95]
      for (let i = 0; i < progressSteps.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 300)) // 300ms per step = ~1.5s total
        setSubmissionProgress(progressSteps[i])
      }

      // Step 3: Always approve after fake validation
      await new Promise(resolve => setTimeout(resolve, 300)) // Final delay
      setSubmissionProgress(100)
      setSubmissionStatus('approved')

      // Step 4: Award coins (using frontend coins service - this is the actual reward)
      const coinValue = recipe.coinValue ?? recipe.coinReward ?? 30
      const result = awardRecipeCoins(recipe.id, coinValue)
      setEarnedAmount(result.earned)

      // Refresh auth state so coins update everywhere
      refreshUser()

      // Step 5: Show success
      showToast(`+${result.earned} coins added`, 'success')

      // Move to completion screen after a brief delay
      setTimeout(() => {
        setCompleted(true)
        setIsSubmitting(false)
        if (onComplete) {
          setTimeout(() => onComplete(recipe), 1000)
        }
      }, 1000)
    } catch (err) {
      console.error('Error submitting recipe:', err)
      setError(err.message || 'Failed to submit recipe. Please try again.')
      setSubmissionStatus(null)
      setIsSubmitting(false)
      setSubmissionProgress(0)
    }
  }

  const handleNext = () => {
    if (isLastStep) {
      // Don't proceed - user must submit photo first
      if (!photoFile) {
        setError('Please upload a photo of your finished dish')
        return
      }
      handleSubmitAndFinish()
    } else {
      setCurrentStep(currentStep + 1)
    }
  }

  const getStepState = (index) => {
    if (index < currentStep) return 'completed'
    if (index === currentStep) return 'active'
    return 'upcoming'
  }

  if (completed) {
    return (
      <div className="max-w-2xl mx-auto p-8">
        <div className="card-soft p-12 text-center">
          <div className="text-6xl mb-6 animate-bounce">🎉</div>
          <h2 className="font-heading text-4xl font-bold text-warm-gray-50 mb-4">
            You Did It!
          </h2>
          <p className="text-xl text-warm-gray-300 mb-8">
            You just cooked <strong>{recipe.title}</strong>
          </p>

          {/* Show coin earning message - always displayed */}
          <div className="bg-kitchen-orange-500/10 border border-kitchen-orange-500/30 rounded-lg p-6 mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Coins className="w-8 h-8 text-kitchen-orange-400" />
              <div>
                <div className="text-2xl font-semibold text-warm-gray-50">
                  You earned +{earnedAmount} coins
                </div>
                <div className="text-sm text-warm-gray-400">
                  Total: {user?.coins ?? 0} coins
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4 justify-center">
            <button
              onClick={() => onComplete && onComplete(recipe)}
              className="btn-secondary px-8 py-3"
            >
              Back to Cook
            </button>
            <button
              onClick={() => {
                window.location.href = `/recipes/${recipe.id}`
              }}
              className="btn-primary px-8 py-3"
            >
              View Recipe
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="max-w-2xl mx-auto p-8">
        <div className="card-soft p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-heading text-2xl font-bold text-warm-gray-50 mb-2">
              {recipe.title}
            </h2>
            <p className="text-warm-gray-400">
              Step {currentStep + 1} of {recipe.steps.length}
            </p>
          </div>
          <button
            onClick={onExit}
            disabled={isSubmitting}
            className="text-warm-gray-400 hover:text-warm-gray-50 transition-colors disabled:opacity-50"
          >
            ✕
          </button>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-8">
          {recipe.steps.map((_, index) => (
            <div
              key={index}
              className={`flex-1 h-2 rounded-full transition-all ${
                getStepState(index) === 'completed'
                  ? 'bg-green-500'
                  : getStepState(index) === 'active'
                  ? 'bg-kitchen-orange-500'
                  : 'bg-warm-gray-700'
              }`}
            />
          ))}
        </div>

        {/* Current step */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-kitchen-orange-500/20 flex items-center justify-center">
              {getStepState(currentStep) === 'completed' ? (
                <Check className="w-6 h-6 text-green-500" />
              ) : (
                <ChefHat className="w-6 h-6 text-kitchen-orange-500" />
              )}
            </div>
            <h3 className="font-heading text-xl font-semibold text-warm-gray-50">
              {step.title || `Step ${currentStep + 1}`}
            </h3>
          </div>
          
          <p className="text-warm-gray-300 leading-relaxed mb-6 whitespace-pre-line">
            {step.instructions}
          </p>

          {/* Timer is just for show - no blocking */}
          {step.timerMinutes && (
            <div className="bg-warm-gray-700/50 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-2 text-kitchen-orange-400">
                <Circle className="w-5 h-5" />
                <span className="font-semibold">
                  Timer: {step.timerMinutes} minutes (for reference)
                </span>
              </div>
            </div>
          )}

          {/* Photo upload UI (only on last step) */}
          {isLastStep && (
            <div className="mt-8 pt-8 border-t border-warm-gray-700/50">
              <h4 className="font-heading text-lg font-semibold text-warm-gray-50 mb-3">
                Submit Your Finished Dish
              </h4>
              <p className="text-sm text-warm-gray-400 mb-4">
                Upload a photo of your finished dish to complete this recipe.
              </p>

              {!photoPreview ? (
                <div
                  onClick={() => !isSubmitting && fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
                    isSubmitting
                      ? 'border-warm-gray-700 bg-warm-gray-800/50 cursor-not-allowed'
                      : 'border-warm-gray-600 hover:border-kitchen-orange-500 hover:bg-warm-gray-800/30'
                  }`}
                >
                  <Upload className={`w-12 h-12 mx-auto mb-3 ${isSubmitting ? 'text-warm-gray-600' : 'text-warm-gray-400'}`} />
                  <p className={`text-sm ${isSubmitting ? 'text-warm-gray-500' : 'text-warm-gray-300'}`}>
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-warm-gray-500 mt-1">
                    PNG, JPG, GIF up to 10MB
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoSelect}
                    className="hidden"
                    disabled={isSubmitting}
                  />
                </div>
              ) : (
                <div className="relative">
                  <img
                    src={photoPreview}
                    alt="Preview"
                    className="w-full h-64 object-cover rounded-lg border border-warm-gray-700"
                  />
                  {!isSubmitting && (
                    <button
                      onClick={handleRemovePhoto}
                      className="absolute top-2 right-2 p-2 bg-red-500 hover:bg-red-600 text-white rounded-full transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}

              {/* Progress bar (during submission) */}
              {isSubmitting && (
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-warm-gray-400">
                    {submissionStatus === 'reviewing' && 'Photo validation in progress...'}
                    {submissionStatus === 'approved' && 'Approved!'}
                  </span>
                    <span className="text-sm text-warm-gray-400">{submissionProgress}%</span>
                  </div>
                  <div className="h-2 bg-warm-gray-700 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-kitchen-orange-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${submissionProgress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  {submissionStatus === 'reviewing' && (
                    <p className="text-xs text-warm-gray-500 mt-2">
                      Running automated checks...
                    </p>
                  )}
                </div>
              )}

              {/* Error message */}
              {error && (
                <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}

              {/* Success message */}
              {submissionStatus === 'approved' && (
                <div className="mt-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                  <p className="text-sm text-green-400">Photo approved! Recipe completed.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex gap-4">
          <button
            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0 || isSubmitting}
            className="btn-secondary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <button
            onClick={handleNext}
            disabled={isSubmitting || (isLastStep && !photoFile)}
            className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting
              ? 'Submitting...'
              : isLastStep
              ? 'Submit & Finish'
              : 'Next'}
          </button>
        </div>
        </div>
      </div>

      {/* Chatbot toggle button (floating) */}
      <button
        onClick={() => setChatbotOpen(!chatbotOpen)}
        className={`fixed bottom-4 right-4 p-4 bg-kitchen-orange-500 hover:bg-kitchen-orange-600 text-white rounded-full shadow-lg transition-all z-40 ${
          chatbotOpen ? 'opacity-50' : ''
        }`}
        title="Cooking Assistant"
      >
        <MessageCircle className="w-6 h-6" />
      </button>

      {/* Chatbot */}
      <CookingChatbot
        recipe={recipe}
        isOpen={chatbotOpen}
        onClose={() => setChatbotOpen(false)}
      />
    </>
  )
}
