import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, Search, RefreshCw } from 'lucide-react'
import { getAllRecipes } from '../data/seedRecipes'
import { listRecipes } from '../data/recipesRepo'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import RightPanel from '../components/RightPanel'
import RecipeCard from '../components/RecipeCard'

export default function CommunityPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showToast } = useToast()
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('recent')

  const fetchRecipes = useCallback(() => {
    setLoading(true)
    try {
      // Load from seed recipes and user-uploaded recipes
      const seedData = getAllRecipes()
      const userRecipes = listRecipes()
      
      // Filter out scrambled eggs recipes (case-insensitive)
      const filteredUserRecipes = userRecipes.filter(recipe => {
        const titleLower = recipe.title?.toLowerCase() || ''
        return !titleLower.includes('scrambled egg')
      })
      
      // Convert user recipes to match seed recipe format (they're already compatible)
      // Merge both sources, with user recipes appearing first (newest)
      let data = [...filteredUserRecipes, ...seedData]
      
      // Apply sorting
      if (sort === 'most-cooked') {
        data = [...data].sort((a, b) => (b.stats?.cooks || 0) - (a.stats?.cooks || 0))
      } else if (sort === 'highest-rated') {
        data = [...data].sort((a, b) => (b.stats?.avgRating || 0) - (a.stats?.avgRating || 0))
      } else {
        // recent (default) - already sorted by seed order
      }
      
      setRecipes(data)
    } catch (error) {
      console.error('Error loading recipes:', error)
      showToast('Failed to load recipes', 'error')
    } finally {
      setLoading(false)
    }
  }, [sort, showToast])

  useEffect(() => {
    fetchRecipes()
  }, [fetchRecipes])


  const filteredRecipes = recipes.filter(recipe => {
    if (!search) return true
    const searchLower = search.toLowerCase()
    return (
      recipe.title.toLowerCase().includes(searchLower) ||
      recipe.description?.toLowerCase().includes(searchLower) ||
      recipe.tags?.some(tag => tag.toLowerCase().includes(searchLower))
    )
  })

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 ml-64 pb-8">
        <div className="p-4 lg:p-6 min-h-[calc(100vh-2rem)]">
          <div>
            {/* Header */}
            <div className="mb-10 flex items-start justify-between">
              <div>
                <h1 className="font-heading text-5xl font-bold text-warm-gray-50 mb-4 bg-gradient-to-r from-warm-gray-50 to-warm-gray-300 bg-clip-text text-transparent">
                  Community Recipes
                </h1>
                <p className="text-warm-gray-400 text-xl">
                  Discover and cook amazing recipes from the community
                </p>
              </div>
              
              <div className="flex gap-3">
                <motion.button
                  onClick={fetchRecipes}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-secondary flex items-center gap-2"
                  disabled={loading}
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  Refresh
                </motion.button>
                <motion.button
                  onClick={() => navigate('/recipes/new')}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-primary flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Upload Recipe
                </motion.button>
              </div>
            </div>

            {/* Search and Sort */}
            <div className="mb-10 flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-warm-gray-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search recipes by name, description, or tags..."
                  className="w-full pl-12 pr-4 py-4 bg-warm-gray-800/50 border border-warm-gray-700/50 rounded-xl text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500/50 focus:border-kitchen-orange-500/50 text-base placeholder:text-warm-gray-500"
                />
              </div>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="px-5 py-4 bg-warm-gray-800/50 border border-warm-gray-700/50 rounded-xl text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500/50 focus:border-kitchen-orange-500/50 text-base cursor-pointer"
              >
                <option value="recent">Most Recent</option>
                <option value="most-cooked">Most Cooked</option>
                <option value="highest-rated">Highest Rated</option>
              </select>
            </div>

            {/* Recipe Grid or Empty State */}
            {loading ? (
              <div className="text-center py-12 text-warm-gray-400">Loading recipes...</div>
            ) : filteredRecipes.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="card-soft p-12 text-center"
              >
                <div className="text-6xl mb-6">👨‍🍳</div>
                <h2 className="font-heading text-2xl font-semibold text-warm-gray-50 mb-3">
                  {search ? 'No recipes found' : 'No recipes yet'}
                </h2>
                <p className="text-warm-gray-400 mb-8 max-w-md mx-auto">
                  {search 
                    ? 'Try adjusting your search or filters.'
                    : 'Be the first to publish a recipe! Share your favorite dish with the community.'}
                </p>
                {user && (
                  <motion.button
                    onClick={() => navigate('/recipes/new')}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="btn-primary"
                  >
                    Upload a Recipe
                  </motion.button>
                )}
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-8">
                {filteredRecipes.map((recipe, index) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    index={index}
                    pageContext="community"
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right sidebar */}
      <RightPanel />
    </div>
  )
}
