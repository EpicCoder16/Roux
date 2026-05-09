import { useState, useRef, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Plus, X, Save, Upload, Trash2 } from 'lucide-react'
import { getRecipe, updateRecipe, deleteRecipe } from '../data/recipesRepo'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { uploadImage } from '../utils/imageUpload'
import RightPanel from '../components/RightPanel'
import DeleteConfirmModal from '../components/DeleteConfirmModal'

export default function EditRecipePage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const { user } = useAuth()
  const { showToast } = useToast()
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    coverImageUrl: '',
    coverImageFile: null,
    ingredients: [{ item: '', amount: '' }],
    steps: [{ title: '', instructions: '', timerMinutes: '' }],
    tags: [''],
  })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [loading, setLoading] = useState(true)
  const [deleteModal, setDeleteModal] = useState({ isOpen: false })
  const [deleting, setDeleting] = useState(false)
  const fileInputRef = useRef(null)

  // Load recipe data on mount
  useEffect(() => {
    if (!id) {
      navigate('/profile')
      return
    }

    const recipe = getRecipe(id)
    if (!recipe) {
      navigate('/profile')
      return
    }

    // Check ownership
    const userId = user?.uuid || user?.id || user?.uid
    if (recipe.authorId !== userId) {
      navigate('/profile')
      return
    }

    // Pre-fill form with recipe data
    setFormData({
      title: recipe.title || '',
      description: recipe.description || '',
      coverImageUrl: recipe.coverImageUrl || '',
      coverImageFile: null,
      ingredients: recipe.ingredients && recipe.ingredients.length > 0 
        ? recipe.ingredients 
        : [{ item: '', amount: '' }],
      steps: recipe.steps && recipe.steps.length > 0
        ? recipe.steps.map(s => ({
            title: s.title || '',
            instructions: s.instructions || '',
            timerMinutes: s.timerMinutes ? String(s.timerMinutes) : '',
          }))
        : [{ title: '', instructions: '', timerMinutes: '' }],
      tags: recipe.tags && recipe.tags.length > 0 ? recipe.tags : [''],
    })
    setLoading(false)
  }, [id, user, navigate])

  // Redirect if not logged in
  if (!user) {
    navigate('/auth')
    return null
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-warm-gray-400">Loading recipe...</div>
      </div>
    )
  }

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const addIngredient = () => {
    setFormData(prev => ({
      ...prev,
      ingredients: [...prev.ingredients, { item: '', amount: '' }]
    }))
  }

  const removeIngredient = (index) => {
    if (formData.ingredients.length > 1) {
      setFormData(prev => ({
        ...prev,
        ingredients: prev.ingredients.filter((_, i) => i !== index)
      }))
    }
  }

  const updateIngredient = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      ingredients: prev.ingredients.map((ing, i) => 
        i === index ? { ...ing, [field]: value } : ing
      )
    }))
  }

  const addStep = () => {
    setFormData(prev => ({
      ...prev,
      steps: [...prev.steps, { title: '', instructions: '', timerMinutes: '' }]
    }))
  }

  const removeStep = (index) => {
    if (formData.steps.length > 1) {
      setFormData(prev => ({
        ...prev,
        steps: prev.steps.filter((_, i) => i !== index)
      }))
    }
  }

  const updateStep = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      steps: prev.steps.map((step, i) => 
        i === index ? { ...step, [field]: value } : step
      )
    }))
  }

  const updateTags = (value) => {
    const tagList = value.split(',').map(t => t.trim()).filter(t => t)
    setFormData(prev => ({ ...prev, tags: tagList.length > 0 ? tagList : [''] }))
  }

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must be less than 5MB')
      return
    }

    setUploadingImage(true)
    try {
      const userId = user?.uuid || user?.id || user?.uid || 'anonymous'
      const imageUrl = await uploadImage(file, userId)
      setFormData(prev => ({ ...prev, coverImageUrl: imageUrl, coverImageFile: file }))
    } catch (error) {
      console.error('Error uploading image:', error)
      alert('Failed to upload image. Please try again.')
    } finally {
      setUploadingImage(false)
    }
  }

  const removeImage = () => {
    setFormData(prev => ({ ...prev, coverImageUrl: '', coverImageFile: null }))
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const validate = () => {
    const newErrors = {}
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required'
    }
    
    const validIngredients = formData.ingredients.filter(ing => ing.item.trim())
    if (validIngredients.length === 0) {
      newErrors.ingredients = 'At least one ingredient is required'
    }
    
    const validSteps = formData.steps.filter(step => step.instructions.trim())
    if (validSteps.length === 0) {
      newErrors.steps = 'At least one step is required'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validate()) {
      return
    }
    
    setIsSubmitting(true)
    
    try {
      const ingredients = formData.ingredients
        .filter(ing => ing.item.trim())
        .map(ing => ({
          item: ing.item.trim(),
          amount: ing.amount.trim() || undefined,
        }))
      
      const steps = formData.steps
        .filter(step => step.instructions.trim())
        .map(step => ({
          title: step.title.trim() || undefined,
          instructions: step.instructions.trim(),
          timerMinutes: step.timerMinutes ? parseInt(step.timerMinutes, 10) : undefined,
        }))
      
      const tags = formData.tags.filter(t => t.trim())
      
      const updated = updateRecipe(id, {
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        coverImageUrl: formData.coverImageUrl.trim() || undefined,
        ingredients,
        steps,
        tags: tags.length > 0 ? tags : undefined,
      })

      if (!updated) {
        throw new Error('Failed to update recipe')
      }
      
      // Show success toast
      showToast('Recipe updated successfully', 'success')
      
      // Navigate back to profile page
      navigate('/profile')
    } catch (error) {
      console.error('Error updating recipe:', error)
      showToast('Failed to update recipe. Please try again.', 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteClick = () => {
    setDeleteModal({ isOpen: true })
  }

  const handleDeleteConfirm = async () => {
    setDeleting(true)
    try {
      const success = deleteRecipe(id)
      if (success) {
        showToast(`"${formData.title}" deleted successfully`, 'success')
        setDeleteModal({ isOpen: false })
        // Navigate back to profile page
        navigate('/profile')
      } else {
        throw new Error('Delete failed')
      }
    } catch (error) {
      console.error('Delete error:', error)
      showToast('Failed to delete recipe', 'error')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 ml-64">
        <div className="p-8">
          <div className="max-w-4xl mx-auto">
            <div className="mb-8">
              <button
                onClick={() => navigate('/profile')}
                className="text-sm text-warm-gray-400 hover:text-warm-gray-200 mb-4 inline-flex items-center gap-2"
              >
                ← Back to profile
              </button>
              <h1 className="font-heading text-4xl font-bold text-warm-gray-50 mb-3">
                Edit Recipe
              </h1>
              <p className="text-warm-gray-400">
                Update your recipe details
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-warm-gray-300 mb-2">
                  Title <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  className={`w-full px-4 py-3 bg-warm-gray-800 border rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500 ${
                    errors.title ? 'border-red-500' : 'border-warm-gray-700'
                  }`}
                  placeholder="e.g., Perfect Scrambled Eggs"
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-400">{errors.title}</p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-warm-gray-300 mb-2">
                  Short Description <span className="text-warm-gray-500">(optional)</span>
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 bg-warm-gray-800 border border-warm-gray-700 rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500"
                  placeholder="A brief description of your recipe..."
                />
              </div>

              {/* Cover Image Upload */}
              <div>
                <label className="block text-sm font-medium text-warm-gray-300 mb-2">
                  Cover Image <span className="text-warm-gray-500">(optional)</span>
                </label>
                {formData.coverImageUrl ? (
                  <div className="space-y-3">
                    <div className="relative w-full h-64 bg-warm-gray-700 rounded-lg overflow-hidden">
                      <img 
                        src={formData.coverImageUrl} 
                        alt="Cover preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={removeImage}
                      className="text-sm text-red-400 hover:text-red-300 flex items-center gap-2"
                    >
                      <X className="w-4 h-4" />
                      Remove Image
                    </button>
                  </div>
                ) : (
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageSelect}
                      className="hidden"
                      disabled={uploadingImage}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingImage}
                      className="w-full px-4 py-8 bg-warm-gray-800 border-2 border-dashed border-warm-gray-700 rounded-lg text-warm-gray-400 hover:border-kitchen-orange-500 hover:text-kitchen-orange-400 transition-colors flex flex-col items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {uploadingImage ? (
                        <>
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-kitchen-orange-500"></div>
                          <span>Uploading image...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-8 h-8" />
                          <span>Click to upload an image</span>
                          <span className="text-xs">JPG, PNG, or GIF (max 5MB)</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Ingredients */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium text-warm-gray-300">
                    Ingredients <span className="text-red-400">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={addIngredient}
                    className="text-sm text-kitchen-orange-400 hover:text-kitchen-orange-300 flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    Add Ingredient
                  </button>
                </div>
                {errors.ingredients && (
                  <p className="mb-2 text-sm text-red-400">{errors.ingredients}</p>
                )}
                <div className="space-y-3">
                  {formData.ingredients.map((ing, index) => (
                    <div key={index} className="flex gap-3">
                      <input
                        type="text"
                        value={ing.item}
                        onChange={(e) => updateIngredient(index, 'item', e.target.value)}
                        placeholder="Ingredient name"
                        className="flex-1 px-4 py-2 bg-warm-gray-800 border border-warm-gray-700 rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500"
                      />
                      <input
                        type="text"
                        value={ing.amount || ''}
                        onChange={(e) => updateIngredient(index, 'amount', e.target.value)}
                        placeholder="Amount (optional)"
                        className="flex-1 px-4 py-2 bg-warm-gray-800 border border-warm-gray-700 rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500"
                      />
                      {formData.ingredients.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeIngredient(index)}
                          className="px-3 py-2 text-warm-gray-400 hover:text-red-400 transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Steps */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium text-warm-gray-300">
                    Steps <span className="text-red-400">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={addStep}
                    className="text-sm text-kitchen-orange-400 hover:text-kitchen-orange-300 flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    Add Step
                  </button>
                </div>
                {errors.steps && (
                  <p className="mb-2 text-sm text-red-400">{errors.steps}</p>
                )}
                <div className="space-y-4">
                  {formData.steps.map((step, index) => (
                    <div key={index} className="card-soft p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-sm font-medium text-warm-gray-400">
                          Step {index + 1}
                        </span>
                        {formData.steps.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeStep(index)}
                            className="ml-auto text-warm-gray-400 hover:text-red-400 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <div className="space-y-3">
                        <input
                          type="text"
                          value={step.title || ''}
                          onChange={(e) => updateStep(index, 'title', e.target.value)}
                          placeholder="Step title (optional)"
                          className="w-full px-4 py-2 bg-warm-gray-700 border border-warm-gray-600 rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500"
                        />
                        <textarea
                          value={step.instructions}
                          onChange={(e) => updateStep(index, 'instructions', e.target.value)}
                          placeholder="Instructions *"
                          rows={3}
                          className="w-full px-4 py-2 bg-warm-gray-700 border border-warm-gray-600 rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500"
                        />
                        <input
                          type="number"
                          value={step.timerMinutes || ''}
                          onChange={(e) => updateStep(index, 'timerMinutes', e.target.value)}
                          placeholder="Timer minutes (optional)"
                          min="0"
                          className="w-full px-4 py-2 bg-warm-gray-700 border border-warm-gray-600 rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-medium text-warm-gray-300 mb-2">
                  Tags <span className="text-warm-gray-500">(optional, comma-separated)</span>
                </label>
                <input
                  type="text"
                  value={formData.tags.join(', ')}
                  onChange={(e) => updateTags(e.target.value)}
                  className="w-full px-4 py-3 bg-warm-gray-800 border border-warm-gray-700 rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500"
                  placeholder="e.g., Vegetarian, Quick, Beginner"
                />
              </div>

              {/* Action buttons at bottom */}
              <div className="flex gap-4 pt-6 border-t border-warm-gray-700 sticky bottom-0 bg-warm-gray-900 pb-6">
                <button
                  type="button"
                  onClick={() => navigate('/profile')}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteClick}
                  disabled={deleting || isSubmitting}
                  className="flex items-center gap-2 px-6 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Trash2 className="w-5 h-5" />
                  Delete Recipe
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || deleting}
                  className="btn-primary flex items-center gap-2 ml-auto"
                >
                  <Save className="w-5 h-5" />
                  {isSubmitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <RightPanel />

      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false })}
        onConfirm={handleDeleteConfirm}
        itemName={formData.title}
        itemType="recipe"
      />
    </div>
  )
}
