import { useEffect, useState } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { Clock, UtensilsCrossed, ArrowRight, Calendar, Trash2 } from 'lucide-react'
import { getRecipeById } from '../data/seedRecipes'
import { deleteRecipe } from '../services/recipeService'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { canEditRecipe } from '../utils/recipePermissions'
import RightPanel from '../components/RightPanel'
import DeleteConfirmModal from '../components/DeleteConfirmModal'

export default function RecipeDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const { showToast } = useToast()
  const [recipe, setRecipe] = useState(null)
  const [deleteModal, setDeleteModal] = useState({ isOpen: false })
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const loaded = getRecipeById(id)
    if (!loaded) {
      navigate('/community')
      return
    }
    setRecipe(loaded)
  }, [id, navigate])

  // Determine page context from referrer or URL
  // If coming from Profile/Recipes, allow editing; otherwise community context
  const pageContext = location.state?.from === 'my-recipes' || location.pathname.includes('/profile') ? 'my-recipes' : 'community'
  
  // Only allow delete if in my-recipes context AND user owns the recipe
  const canDelete = recipe ? canEditRecipe(recipe, user, pageContext) : false

  const handleDelete = async () => {
    if (!recipe) return
    setDeleting(true)
    try {
      await deleteRecipe(recipe.id)
      showToast(`"${recipe.title}" deleted successfully`, 'success')
      navigate(pageContext === 'my-recipes' ? '/profile' : '/community')
    } catch (error) {
      showToast('Failed to delete recipe', 'error')
    } finally {
      setDeleting(false)
    }
  }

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

  // Calculate estimated time (rough estimate based on steps and timers)
  const estimatedTime = recipe.steps.reduce((acc, step) => {
    return acc + (step.timerMinutes || 2) // Default 2 minutes per step
  }, 0)

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 ml-64">
        <div className="p-8">
          <div className="max-w-4xl mx-auto">
            {/* Back button */}
            <button
              onClick={() => navigate(pageContext === 'my-recipes' ? '/profile' : '/community')}
              className="text-sm text-warm-gray-400 hover:text-warm-gray-200 mb-6 inline-flex items-center gap-2"
            >
              ← Back to {pageContext === 'my-recipes' ? 'my recipes' : 'community'}
            </button>

            {/* Cover image or placeholder */}
            {recipe.image || recipe.coverImageUrl ? (
              <div className="w-full h-64 md:h-80 bg-warm-gray-700 rounded-lg mb-6 overflow-hidden">
                <img 
                  src={recipe.image || recipe.coverImageUrl} 
                  alt={recipe.title}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : null}

            {/* Header */}
            <div className="mb-8">
              <div className="flex items-start justify-between mb-3">
                <h1 className="font-heading text-4xl font-bold text-warm-gray-50">
                  {recipe.title}
                </h1>
                {canDelete && (
                  <button
                    onClick={() => setDeleteModal({ isOpen: true })}
                    className="p-2 text-warm-gray-400 hover:text-red-400 hover:bg-warm-gray-700 rounded-lg transition-colors"
                    disabled={deleting}
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>
              
              {recipe.description && (
                <p className="text-lg text-warm-gray-300 mb-4">
                  {recipe.description}
                </p>
              )}

              <div className="flex items-center gap-6 text-sm text-warm-gray-400 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-kitchen-orange-500/20 flex items-center justify-center text-warm-gray-50 font-medium">
                    {(recipe.creator?.name || recipe.authorName)?.[0]?.toUpperCase() || '?'}
                  </div>
                  <span>{recipe.creator?.name || recipe.authorName}</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(recipe.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Tags */}
              {recipe.tags && recipe.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {recipe.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="text-xs bg-warm-gray-700 text-warm-gray-300 px-3 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Quick stats */}
              <div className="flex items-center gap-6 mb-6 text-sm text-warm-gray-400">
                <div className="flex items-center gap-1">
                  <UtensilsCrossed className="w-4 h-4" />
                  <span>{recipe.ingredients.length} ingredients</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>~{Math.ceil(estimatedTime)} min</span>
                </div>
                <div className="flex items-center gap-1">
                  <ArrowRight className="w-4 h-4" />
                  <span>{recipe.steps.length} steps</span>
                </div>
              </div>

              {/* Start Cooking button */}
              <button
                onClick={() => navigate(`/cook/${recipe.id}`)}
                className="btn-primary text-lg px-8 py-4 flex items-center gap-2"
              >
                Start Cooking
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            {/* Ingredients */}
            <div className="card-soft p-6 mb-8">
              <h2 className="font-heading text-2xl font-semibold text-warm-gray-50 mb-4">
                Ingredients
              </h2>
              <ul className="space-y-3">
                {recipe.ingredients.map((ing, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="text-kitchen-orange-400 mt-1">•</span>
                    <div className="flex-1">
                      <span className="text-warm-gray-50">{ing.item}</span>
                      {ing.amount && (
                        <span className="text-warm-gray-400 ml-2">({ing.amount})</span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Steps preview */}
            <div className="card-soft p-6">
              <h2 className="font-heading text-2xl font-semibold text-warm-gray-50 mb-4">
                Steps
              </h2>
              <ol className="space-y-4">
                {recipe.steps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-kitchen-orange-500/20 flex items-center justify-center text-kitchen-orange-400 font-semibold">
                      {idx + 1}
                    </div>
                    <div className="flex-1">
                      {step.title && (
                        <h3 className="font-semibold text-warm-gray-50 mb-1">
                          {step.title}
                        </h3>
                      )}
                      <p className="text-warm-gray-300">
                        {step.instructions}
                      </p>
                      {step.timerMinutes && (
                        <div className="mt-2 flex items-center gap-1 text-sm text-warm-gray-400">
                          <Clock className="w-4 h-4" />
                          <span>{step.timerMinutes} minutes</span>
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>

      {/* Right sidebar - unchanged */}
      <RightPanel />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false })}
        onConfirm={handleDelete}
        itemName={recipe?.title || ''}
        itemType="recipe"
      />
    </div>
  )
}
