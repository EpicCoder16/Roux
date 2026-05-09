import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { getRecipesByAuthor } from '../data/recipesRepo'
import { useAuth } from '../contexts/AuthContext'
import RightPanel from '../components/RightPanel'
import RecipeCard from '../components/RecipeCard'

export default function RecipesPage() {
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    try {
      // STRICT: ONLY show recipes where authorId matches the currently logged-in user
      // NO seeded recipes, NO other users' recipes
      if (isAuthenticated && user) {
        // Get all possible userId formats (recipes might have been created with any of these)
        const userIds = [
          user.uuid,
          user.id,
          user.uid,
          user.email, // Sometimes email is used as ID
        ].filter(Boolean) // Remove undefined/null values
        
        if (userIds.length > 0) {
          // Get recipes for all possible userId formats and merge them
          const allUserRecipes = userIds.reduce((acc, userId) => {
            const recipes = getRecipesByAuthor(userId)
            // Add recipes that aren't already in the accumulator
            recipes.forEach(recipe => {
              if (!acc.find(r => r.id === recipe.id)) {
                acc.push(recipe)
              }
            })
            return acc
          }, [])
          
          // Filter out scrambled eggs recipes
          const filteredRecipes = allUserRecipes.filter(r => {
            const titleLower = r.title?.toLowerCase() || ''
            // Check if recipe authorId matches any of the possible userIds
            const matchesUser = userIds.includes(r.authorId)
            return matchesUser && !titleLower.includes('scrambled egg')
          })
          
          // Sort by creation date (newest first)
          filteredRecipes.sort((a, b) => 
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
          
          setRecipes(filteredRecipes)
        } else {
          setRecipes([])
        }
      } else {
        setRecipes([])
      }
    } catch (error) {
      console.error('Error loading recipes:', error)
      setRecipes([])
    } finally {
      setLoading(false)
    }
  }, [user, isAuthenticated])

  const handleDelete = (recipeId) => {
    // Optimistic update: remove from UI immediately
    setRecipes(prev => prev.filter(r => r.id !== recipeId))
  }

  const refreshRecipes = () => {
    // Reload recipes after edit/delete operations
    if (isAuthenticated && user) {
      // Get all possible userId formats (recipes might have been created with any of these)
      const userIds = [
        user.uuid,
        user.id,
        user.uid,
        user.email, // Sometimes email is used as ID
      ].filter(Boolean) // Remove undefined/null values
      
      if (userIds.length > 0) {
        // Get recipes for all possible userId formats and merge them
        const allUserRecipes = userIds.reduce((acc, userId) => {
          const recipes = getRecipesByAuthor(userId)
          // Add recipes that aren't already in the accumulator
          recipes.forEach(recipe => {
            if (!acc.find(r => r.id === recipe.id)) {
              acc.push(recipe)
            }
          })
          return acc
        }, [])
        
        // Filter out scrambled eggs recipes
        const filteredRecipes = allUserRecipes.filter(r => {
          const titleLower = r.title?.toLowerCase() || ''
          // Check if recipe authorId matches any of the possible userIds
          const matchesUser = userIds.includes(r.authorId)
          return matchesUser && !titleLower.includes('scrambled egg')
        })
        
        // Sort by creation date (newest first)
        filteredRecipes.sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        
        setRecipes(filteredRecipes)
      }
    }
  }

  const hasRecipes = recipes.length > 0

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 ml-64 pb-8">
        <div className="p-4 lg:p-6 min-h-[calc(100vh-2rem)]">
          <div>
            {/* Header */}
            <div className="mb-10 flex items-start justify-between">
              <div>
                <h1 className="font-heading text-5xl font-bold text-warm-gray-50 mb-4 bg-gradient-to-r from-warm-gray-50 to-warm-gray-300 bg-clip-text text-transparent">
                  My Published Recipes
                </h1>
                <p className="text-warm-gray-400 text-xl">
                  Manage your published recipes — edit or delete at any time
                </p>
              </div>
              
              <motion.button
                onClick={() => navigate('/recipes/new')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn-primary flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Publish Recipe
              </motion.button>
            </div>

            {/* Blank slate or recipe grid */}
            {!hasRecipes ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="card-soft p-12 text-center max-w-2xl mx-auto"
              >
                <div className="text-6xl mb-6">👨‍🍳</div>
                <h2 className="font-heading text-2xl font-semibold text-warm-gray-50 mb-3">
                  You haven't published any recipes yet
                </h2>
                <p className="text-warm-gray-400 mb-8 max-w-md mx-auto">
                  Share your favorite recipes with the community! Upload your first recipe to get started.
                </p>
                <motion.button
                  onClick={() => navigate('/recipes/new')}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-primary"
                >
                  Upload a recipe
                </motion.button>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-8">
                {recipes.map((recipe, index) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    index={index}
                    pageContext="my-recipes"
                    onDelete={handleDelete}
                    onEdit={refreshRecipes}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right sidebar - unchanged */}
      <RightPanel />
    </div>
  )
}
