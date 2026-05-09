import { useNavigate } from 'react-router-dom'
import { Clock, UtensilsCrossed, Edit2, Coins } from 'lucide-react'
import { motion } from 'framer-motion'
import { canEditRecipe } from '../utils/recipePermissions'
import { useAuth } from '../contexts/AuthContext'

export default function RecipeCard({ recipe, index = 0, onDelete, onEdit, pageContext = "community" }) {
  const { user } = useAuth()
  const navigate = useNavigate()

  const handleEditClick = (e) => {
    e.stopPropagation()
    navigate(`/recipes/${recipe.id}/edit`)
  }

  const handleCardClick = () => {
    // In my-recipes context, clicking card goes to edit screen
    // Otherwise, go to detail view
    if (pageContext === "my-recipes") {
      navigate(`/recipes/${recipe.id}/edit`)
    } else {
      navigate(`/recipes/${recipe.id}`, { 
        state: { from: pageContext } 
      })
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ 
          duration: 0.5, 
          delay: index * 0.05,
          type: "spring",
          stiffness: 100,
          damping: 15
        }}
        whileHover={{ 
          y: -8, 
          scale: 1.02,
          transition: { duration: 0.3 }
        }}
        onClick={handleCardClick}
        className="card-soft p-6 hover:shadow-soft-lg transition-all duration-300 cursor-pointer group relative border border-warm-gray-700/30 hover:border-kitchen-orange-500/30"
      >
        {/* Edit button (ONLY in "my-recipes" context) - Delete is on edit screen */}
        {pageContext === "my-recipes" && canEditRecipe(recipe, user, pageContext) && (
          <button
            onClick={handleEditClick}
            className="absolute top-4 right-4 z-10 p-2 text-warm-gray-400 hover:text-kitchen-orange-400 hover:bg-warm-gray-700 rounded-lg transition-colors"
            title="Edit recipe"
          >
            <Edit2 className="w-4 h-4" />
          </button>
        )}

        {/* Cover image - larger and more prominent */}
        {recipe.image || recipe.coverImageUrl ? (
          <div className="w-full h-64 bg-warm-gray-700 rounded-xl mb-5 overflow-hidden relative">
            <img 
              src={recipe.image || recipe.coverImageUrl} 
              alt={recipe.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
            {/* Subtle gradient overlay on hover */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
        ) : (
          <div className="w-full h-64 bg-gradient-to-br from-warm-gray-700/80 to-warm-gray-800/80 rounded-xl mb-5 flex items-center justify-center text-warm-gray-500">
            <UtensilsCrossed className="w-16 h-16" />
          </div>
        )}

        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <h3 
              className="font-heading text-xl font-bold text-warm-gray-50 mb-3 group-hover:text-kitchen-orange-400 transition-colors line-clamp-2 leading-tight"
            >
              {recipe.title}
            </h3>
            {recipe.description && (
              <p className="text-base text-warm-gray-400 mb-4 line-clamp-3 leading-relaxed">
                {recipe.description}
              </p>
            )}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-kitchen-orange-500/20 flex items-center justify-center text-warm-gray-50 font-semibold text-sm flex-shrink-0 border border-kitchen-orange-500/30">
                {(recipe.creator?.name || recipe.authorName)?.[0]?.toUpperCase() || '?'}
              </div>
              <span className="text-sm font-medium text-warm-gray-300 truncate">
                {recipe.creator?.name || recipe.authorName}
              </span>
            </div>
          </div>
        </div>

        {/* Tags */}
        {recipe.tags && recipe.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-5">
            {recipe.tags.slice(0, 4).map((tag, idx) => (
              <span
                key={idx}
                className="text-xs font-medium bg-kitchen-orange-500/10 text-kitchen-orange-300 px-3 py-1.5 rounded-full border border-kitchen-orange-500/20"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Stats */}
        <div className="flex items-center justify-between pt-5 border-t border-warm-gray-700/50">
          <div className="flex items-center gap-6 text-sm text-warm-gray-400">
            <span className="flex items-center gap-2">
              <UtensilsCrossed className="w-5 h-5 flex-shrink-0 text-kitchen-orange-400/60" />
              <span className="font-medium">{recipe.ingredients?.length || 0} ingredients</span>
            </span>
            <span className="flex items-center gap-2">
              <Clock className="w-5 h-5 flex-shrink-0 text-kitchen-orange-400/60" />
              <span className="font-medium">{recipe.steps?.length || 0} steps</span>
            </span>
          </div>
          {/* Coin value badge */}
          {(recipe.coinValue || recipe.coinReward) && (
            <div className="flex items-center gap-1 text-xs font-medium bg-kitchen-orange-500/10 text-kitchen-orange-300 px-2.5 py-1 rounded-full border border-kitchen-orange-500/20">
              <Coins className="w-3.5 h-3.5" />
              +{recipe.coinValue ?? recipe.coinReward} coins
            </div>
          )}
        </div>
      </motion.div>
    </>
  )
}
