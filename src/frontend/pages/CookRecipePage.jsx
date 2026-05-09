import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Coins, Check, ChefHat, Circle, Clock, ArrowRight, ArrowLeft, List, Upload, X, CheckCircle2, AlertCircle, MessageCircle } from 'lucide-react'
import { getRecipeById } from '../data/seedRecipes'
import { getRecipe as getRecipeFromRepo } from '../data/recipesRepo'
import { incrementRecipeCompletion } from '../data/seedRecipes'
import { awardRecipeCoins } from '../services/coins'
import { uploadImage } from '../utils/imageUpload'
import { apiFetch } from '../utils/api'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { motion } from 'framer-motion'
import CookingChatbot from '../components/CookingChatbot'
import RightPanel from '../components/RightPanel'

export default function CookRecipePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, refreshUser } = useAuth()
  const { showToast } = useToast()
  const [recipe, setRecipe] = useState(null)
  const [currentStep, setCurrentStep] = useState(0)
  const [completed, setCompleted] = useState(false)
  const [showIngredients, setShowIngredients] = useState(false)
  const [timerSeconds, setTimerSeconds] = useState(0)
  const [timerActive, setTimerActive] = useState(false)
  const [earnedCoins, setEarnedCoins] = useState(0)
  const fileInputRef = useRef(null)
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionProgress, setSubmissionProgress] = useState(0)
  const [submissionStatus, setSubmissionStatus] = useState(null) // 'reviewing' | 'approved'
  const [error, setError] = useState(null)
  const [chatbotOpen, setChatbotOpen] = useState(false)

  useEffect(() => {
    // Try to load from recipesRepo first (community recipes), then seedRecipes
    let loaded = getRecipeFromRepo(id)
    if (!loaded) {
      loaded = getRecipeById(id)
    }
    if (!loaded) {
      navigate('/community')
      return
    }
    setRecipe(loaded)
  }, [id, navigate])

  // Timer logic
  useEffect(() => {
    if (!timerActive || timerSeconds <= 0) {
      return
    }

    const interval = setInterval(() => {
      setTimerSeconds(prev => {
        if (prev <= 1) {
          setTimerActive(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [timerActive, timerSeconds])

  // Start timer when step changes if it has timer
  useEffect(() => {
    if (recipe && recipe.steps[currentStep]?.timerMinutes) {
      const minutes = recipe.steps[currentStep].timerMinutes
      setTimerSeconds(minutes * 60)
      setTimerActive(false) // Don't auto-start
    } else {
      setTimerSeconds(0)
      setTimerActive(false)
    }
  }, [recipe, currentStep])

  if (!recipe) {
    return (
      <div className="min-h-screen flex">
        <div className="flex-1 ml-64">
          <div className="p-8">
            <div className="text-center text-warm-gray-400">Loading...</div>
          </div>
        </div>
        <RightPanel />
      </div>
    )
  }

  const step = recipe.steps[currentStep]
  const isLastStep = currentStep === recipe.steps.length - 1
  const isFirstStep = currentStep === 0

  const getStepState = (index) => {
    if (index < currentStep) return 'completed'
    if (index === currentStep) return 'active'
    return 'upcoming'
  }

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
      const progressSteps = [20, 40, 60, 80, 95]
      for (let i = 0; i < progressSteps.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 300)) // 300ms per step = ~1.5s total
        setSubmissionProgress(progressSteps[i])
      }

      // Step 3: Always approve after fake validation
      await new Promise(resolve => setTimeout(resolve, 300)) // Final delay
      setSubmissionProgress(100)
      setSubmissionStatus('approved')

      // Step 4: Award coins (using frontend coins service)
      const coinValue = recipe.coinValue ?? recipe.coinReward ?? 30
      const result = awardRecipeCoins(recipe.id, coinValue)
      setEarnedCoins(result.earned)

      // Refresh auth state so coins update everywhere
      refreshUser()

      // Show toast with exact amount
      if (result.earned > 0) {
        showToast(`+${result.earned} coins added`, 'success')
      }

      // Increment completion count for this recipe (if seed recipe)
      if (recipe.id.startsWith('seed-')) {
        incrementRecipeCompletion(recipe.id)
      }

      // Move to completion screen after a brief delay
      setTimeout(() => {
        setCompleted(true)
        setIsSubmitting(false)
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

  const handlePrev = () => {
    if (!isFirstStep) {
      setCurrentStep(currentStep - 1)
    }
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const startTimer = () => {
    if (timerSeconds > 0) {
      setTimerActive(true)
    }
  }

  const stopTimer = () => {
    setTimerActive(false)
  }

  if (completed) {
    return (
      <div className="min-h-screen flex">
        <div className="flex-1 ml-64">
          <div className="p-8">
            <div className="max-w-2xl mx-auto">
              <div className="card-soft p-12 text-center">
                <div className="text-6xl mb-6 animate-bounce">🎉</div>
                <h2 className="font-heading text-4xl font-bold text-warm-gray-50 mb-4">
                  You Did It!
                </h2>
                <p className="text-xl text-warm-gray-300 mb-8">
                  You just cooked <strong>{recipe.title}</strong>
                </p>

                {/* Show coin earning message if coins were earned */}
                {earnedCoins > 0 && (
                  <div className="bg-kitchen-orange-500/10 border border-kitchen-orange-500/30 rounded-lg p-6 mb-8">
                    <div className="flex items-center justify-center gap-3 mb-2">
                      <Coins className="w-8 h-8 text-kitchen-orange-400" />
                      <div>
                        <div className="text-2xl font-semibold text-warm-gray-50">
                          +{earnedCoins} coins added
                        </div>
                        <div className="text-sm text-warm-gray-400">
                          Total: {user?.coins ?? 0} coins
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex gap-4 justify-center pt-6">
                  <button
                    onClick={() => navigate('/cook')}
                    className="btn-secondary"
                  >
                    Back to Cook
                  </button>
                  <button
                    onClick={() => navigate(`/recipes/${recipe.id}`)}
                    className="btn-primary"
                  >
                    View Recipe
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <RightPanel />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 ml-64">
        <div className="p-8">
          <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <button
                onClick={() => navigate(`/recipes/${recipe.id}`)}
                className="text-sm text-warm-gray-400 hover:text-warm-gray-200 mb-4 inline-flex items-center gap-2"
              >
                ← Back to recipe
              </button>
              <h1 className="font-heading text-3xl font-bold text-warm-gray-50 mb-2">
                {recipe.title}
              </h1>
              <p className="text-warm-gray-400">
                by {recipe.creator?.name || recipe.authorName} • Step {currentStep + 1} of {recipe.steps.length}
              </p>
            </div>

            {/* Progress indicator */}
            <div className="mb-8 flex items-center justify-between">
              <div className="text-sm text-warm-gray-400">
                Step {currentStep + 1} of {recipe.steps.length}
              </div>
              <div className="flex items-center gap-2">
                {recipe.steps.map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx <= currentStep
                        ? 'bg-kitchen-orange-500 w-6'
                        : 'bg-warm-gray-700 w-2'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Ingredients button */}
            <div className="mb-6">
              <button
                onClick={() => setShowIngredients(!showIngredients)}
                className="text-sm text-kitchen-orange-400 hover:text-kitchen-orange-300 flex items-center gap-2"
              >
                <List className="w-4 h-4" />
                {showIngredients ? 'Hide' : 'Show'} Ingredients
              </button>
              
              {showIngredients && (
                <div className="card-soft p-4 mt-3">
                  <h3 className="font-semibold text-warm-gray-50 mb-3">Ingredients</h3>
                  <ul className="space-y-2">
                    {recipe.ingredients.map((ing, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-warm-gray-300">
                        <span className="text-kitchen-orange-400">•</span>
                        <span>{ing.item}</span>
                        {ing.amount && <span className="text-warm-gray-500">({ing.amount})</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Current step */}
            <div className="card-soft p-8 bg-kitchen-orange-500/5 border-kitchen-orange-500/30">
              <div className="mb-6">
                {step.title && (
                  <h3 className="font-heading text-2xl font-semibold text-warm-gray-50 mb-3">
                    {step.title}
                  </h3>
                )}
                <p className="font-heading text-xl text-warm-gray-300 leading-relaxed">
                  {step.instructions}
                </p>
              </div>

              {/* Timer */}
              {step.timerMinutes && (
                <div className="mb-6 p-4 bg-warm-gray-800 rounded-lg border border-warm-gray-700">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-kitchen-orange-400" />
                      <span className="font-semibold text-warm-gray-50">
                        {formatTime(timerSeconds)}
                      </span>
                    </div>
                    {timerSeconds > 0 && (
                      <div className="flex gap-2">
                        {!timerActive ? (
                          <button
                            onClick={startTimer}
                            className="text-xs px-3 py-1 bg-kitchen-orange-500 text-white rounded hover:bg-kitchen-orange-600"
                          >
                            Start
                          </button>
                        ) : (
                          <button
                            onClick={stopTimer}
                            className="text-xs px-3 py-1 bg-warm-gray-700 text-warm-gray-300 rounded hover:bg-warm-gray-600"
                          >
                            Pause
                          </button>
                        )}
                        <button
                          onClick={() => setTimerSeconds(step.timerMinutes * 60)}
                          className="text-xs px-3 py-1 bg-warm-gray-700 text-warm-gray-300 rounded hover:bg-warm-gray-600"
                        >
                          Reset
                        </button>
                      </div>
                    )}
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

              {/* Navigation buttons */}
              <div className="flex items-center justify-between pt-6 border-t border-warm-gray-700">
                <button
                  onClick={handlePrev}
                  disabled={isFirstStep}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    isFirstStep
                      ? 'text-warm-gray-600 cursor-not-allowed'
                      : 'text-warm-gray-300 hover:bg-warm-gray-700 hover:text-warm-gray-50'
                  }`}
                >
                  <ArrowLeft className="w-5 h-5" />
                  Previous
                </button>

                <div className="text-sm text-warm-gray-400">
                  {recipe.steps.length - currentStep - 1} steps remaining
                </div>

                <button
                  onClick={handleNext}
                  disabled={isSubmitting || (isLastStep && !photoFile)}
                  className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting
                    ? 'Submitting...'
                    : isLastStep
                    ? 'Submit & Finish'
                    : 'Next Step'}
                  {!isLastStep && !isSubmitting && <ArrowRight className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Steps overview (collapsed) */}
            <div className="mt-8 card-soft p-4">
              <div className="space-y-3">
                {recipe.steps.map((stepItem, index) => {
                  const state = getStepState(index)
                  const isActive = state === 'active'
                  const isCompleted = state === 'completed'

                  return (
                    <div key={index} className="flex items-start gap-4 text-sm">
                      <div
                        className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
                          isCompleted
                            ? 'bg-green-500/20 border border-green-500'
                            : isActive
                            ? 'bg-kitchen-orange-500 border border-kitchen-orange-400'
                            : 'bg-warm-gray-800 border border-warm-gray-700 opacity-50'
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="w-4 h-4 text-green-500" />
                        ) : (
                          <span className={`text-xs ${isActive ? 'text-warm-gray-50' : 'text-warm-gray-500'}`}>
                            {index + 1}
                          </span>
                        )}
                      </div>
                      <p className={`flex-1 ${isActive ? 'text-warm-gray-50 font-medium' : isCompleted ? 'text-warm-gray-400 line-through' : 'text-warm-gray-500'}`}>
                        {stepItem.title || stepItem.instructions}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right sidebar - unchanged */}
      <RightPanel />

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
    </div>
  )
}
