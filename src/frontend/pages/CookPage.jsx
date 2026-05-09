/**
 * CookPage - "Today's Cooking Quests" dashboard
 * 
 * This page displays a visual, animated quest hub with:
 * - Today's Quest card (highlighted with progress bar if mid-quest)
 * - Regular quest cards with hover animations and glows
 * - Animated charts for weekly activity and coin breakdown
 * - Enhanced streak and coins cards with progress indicators
 * 
 * Dummy Data Configuration:
 * - Weekly activity data: Modify weeklyActivityData in this file
 * - Coin breakdown data: Modify coinsBreakdownData in this file
 * - Coins history: Modify coinsHistory in this file or pass as prop to CoinsCard
 * 
 * Animation Configuration:
 * - To adjust animation timings: Modify transition durations in individual components
 * - To disable animations: Remove motion components' animate props in components
 * - Motion config: Components use consistent easing [0.23, 1, 0.32, 1] for cohesive feel
 * 
 * Performance Notes:
 * - Animations use transform and opacity for GPU acceleration
 * - Idle animations (breathing effects) use subtle amplitudes and slow timings
 * - Charts are rendered as SVG for optimal performance
 */

import { useState, useEffect, useMemo } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Flame, MessageCircle, Coins, Lightbulb, ChefHat, Sparkles, RefreshCw, Clock, UtensilsCrossed } from 'lucide-react'
import { getAllRecipes } from '../data/seedRecipes'
import { listRecipes } from '../data/recipesRepo'
import { getOrSelectDailyRecipe, clearDailyRecipeId } from '../utils/dailyRecipe'
import CookingPath from '../components/CookingPath'
import WeeklyActivityChart from '../components/WeeklyActivityChart'
import CoinsBreakdownChart from '../components/CoinsBreakdownChart'
import StreakCard from '../components/StreakCard'
import CoinsCard from '../components/CoinsCard'
import RecipeCard from '../components/RecipeCard'
import { useAuth } from '../contexts/AuthContext'

export default function CookPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user: authUser } = useAuth()
  const [selectedRecipe, setSelectedRecipe] = useState(null)
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)

  // Load recipes from same source as Community page (seed + user recipes)
  useEffect(() => {
    setLoading(true)
    try {
      const seedRecipes = getAllRecipes()
      const userRecipes = listRecipes()
      // Merge both sources, with user recipes appearing first (newest)
      const allRecipes = [...userRecipes, ...seedRecipes]
      setRecipes(allRecipes)
    } catch (error) {
      console.error('Error loading recipes:', error)
      setRecipes([])
    } finally {
      setLoading(false)
    }
  }, [])

  // Get Recipe of the Day (stable per day)
  const dailyRecipe = useMemo(() => {
    if (recipes.length === 0) return null
    return getOrSelectDailyRecipe(recipes)
  }, [recipes])

  // Get 6 random recipes for "More ideas" (exclude daily recipe)
  const moreIdeasRecipes = useMemo(() => {
    if (recipes.length === 0) return []
    const otherRecipes = recipes.filter(r => r.id !== dailyRecipe?.id)
    // Shuffle and take 6
    const shuffled = [...otherRecipes].sort(() => Math.random() - 0.5)
    return shuffled.slice(0, 6)
  }, [recipes, dailyRecipe])

  const handleRerollDaily = () => {
    clearDailyRecipeId()
    // Force re-computation by updating a dependency
    window.location.reload()
  }

  // Dummy data for charts - customize these or fetch from API
  const weeklyActivityData = [
    { day: 'Mon', recipes: 2 },
    { day: 'Tue', recipes: 3 },
    { day: 'Wed', recipes: 1 },
    { day: 'Thu', recipes: 4 },
    { day: 'Fri', recipes: 2 },
    { day: 'Sat', recipes: 5 },
    { day: 'Sun', recipes: 3 },
  ]

  const coinsBreakdownData = [
    { source: 'Daily Quests', coins: 450, color: 'rgb(249, 115, 22)', colorClass: 'bg-kitchen-orange-500' },
    { source: 'Community Recipes', coins: 620, color: 'rgb(34, 197, 94)', colorClass: 'bg-green-500' },
    { source: 'Streak Bonuses', coins: 175, color: 'rgb(245, 158, 11)', colorClass: 'bg-amber-500' },
  ]

  const coinsHistory = [980, 1020, 1085, 1150, 1190, 1215, 1245] // Last 7 days

  // Handle recipe passed via navigation state (from CommunityPage)
  useEffect(() => {
    if (location.state?.recipe) {
      setSelectedRecipe(location.state.recipe)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      // Clear the state to avoid re-selecting on re-render
      window.history.replaceState({}, document.title)
    }
  }, [location.state])

  const handleComplete = () => {
    // Recipe completed - reset to empty state
    setSelectedRecipe(null)
  }

  const handleExit = () => {
    setSelectedRecipe(null)
  }

  // Get user stats from auth context (coins come from auth.user.coins - single source of truth)
  // TEMPORARY: Hard override streak to 5
  const user = authUser || { streak: 5, level: 1 }
  const coins = authUser?.coins ?? 0 // Use auth.user.coins as single source of truth

  // Show cooking path if recipe is selected
  if (selectedRecipe) {
    return (
      <div className="min-h-screen flex">
        {/* Top header bar */}
        <div className="fixed top-0 left-64 right-0 h-20 bg-warm-gray-800/95 backdrop-blur-sm border-b border-warm-gray-700 z-40 flex items-center justify-between px-8">
          <div className="flex items-center gap-6">
            <h2 className="font-heading text-xl font-semibold text-warm-gray-50">
              Cooking: {selectedRecipe.title}
            </h2>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-warm-gray-300">
              <ChefHat className="w-5 h-5 text-kitchen-orange-400" />
              <span className="font-semibold">{user.level || 1}</span>
            </div>
            <div className="flex items-center gap-2 text-warm-gray-300">
              <Flame className="w-5 h-5 text-kitchen-orange-400" />
              <span className="font-semibold">{user.streak ?? 5}</span>
            </div>
            <div className="flex items-center gap-2 text-warm-gray-300">
              <Coins className="w-5 h-5 text-kitchen-orange-400" />
              <span className="font-semibold">{coins}</span>
            </div>
          </div>
        </div>

        {/* Main content area - Cooking path */}
        <div className="flex-1 pt-20">
          <CookingPath
            recipe={selectedRecipe}
            onComplete={handleComplete}
            onExit={handleExit}
          />
        </div>

        {/* Right panel - keep original for cooking path view */}
        <div className="w-80 p-6 space-y-4">
          <StreakCard currentStreak={user.streak ?? 5} nextMilestone={7} />
          <CoinsCard currentCoins={coins} coinsHistory={coinsHistory} />
        </div>
      </div>
    )
  }

  // Show recipe feed with enhanced dashboard
  return (
    <div className="min-h-screen flex flex-col lg:flex-row relative">
      {/* Ambient lighting layers */}
      <div 
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background: `
            radial-gradient(circle at 20% 30%, rgba(249, 115, 22, 0.06) 0%, transparent 50%),
            radial-gradient(circle at 80% 70%, rgba(212, 165, 116, 0.04) 0%, transparent 50%)
          `,
        }}
      />
      
      {/* Top header bar */}
      <div className="fixed top-0 left-64 right-0 h-20 bg-warm-gray-800/95 backdrop-blur-sm border-b border-warm-gray-700/50 z-40 flex items-center justify-between px-8">
        {/* Left: roux logo */}
        <div className="flex items-center">
        </div>
        
        {/* Center: Title */}
        <div className="flex-1 flex justify-center">
          <h2 className="font-body text-lg font-medium text-warm-gray-50">
            Today's Cooking Quests
          </h2>
        </div>
        
        {/* Right: Stats icons */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-warm-gray-300">
            <Flame className="w-5 h-5 text-kitchen-orange-400" />
            <span className="font-semibold text-warm-gray-50">{user.streak ?? 5}</span>
          </div>
          <div className="flex items-center gap-2 text-warm-gray-300">
            <MessageCircle className="w-5 h-5 text-warm-gray-400" />
            <span className="font-semibold text-warm-gray-50">0</span>
          </div>
          <div className="flex items-center gap-2 text-warm-gray-300">
            <Coins className="w-5 h-5 text-kitchen-orange-400" />
            <span className="font-semibold text-warm-gray-50">{coins}</span>
          </div>
        </div>
      </div>

      {/* Main content area - Recipe feed */}
      <div className="flex-1 pt-20 lg:min-w-0 relative z-10 lg:pr-96">
        <div className="max-w-4xl mx-auto p-8 space-y-6">
          {loading ? (
            <div className="text-center py-12 text-warm-gray-400">Loading recipes...</div>
          ) : recipes.length === 0 ? (
            // Empty state
            <div className="card-soft p-12 text-center">
              <div className="text-6xl mb-6">👨‍🍳</div>
              <h2 className="font-heading text-2xl font-semibold text-warm-gray-50 mb-3">
                No community recipes yet
              </h2>
              <p className="text-warm-gray-400 mb-8 max-w-md mx-auto">
                Start by exploring recipes in the Community or uploading your own.
              </p>
              <button
                onClick={() => navigate('/community')}
                className="btn-primary"
              >
                Go to Community
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Recipe of the Day - Featured Card - EMPHASIZED */}
              {dailyRecipe && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="relative mb-10"
                >
                  {/* Today's Quest Badge - Prominent but slightly smaller */}
                  <div className="absolute top-4 left-4 z-20">
                    <span className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold text-white bg-kitchen-orange-500 border-2 border-kitchen-orange-400 shadow-xl shadow-kitchen-orange-500/40 animate-pulse">
                      Today's Quest
                    </span>
                  </div>

                  {/* Recipe Card with Orange Glow - Still emphasized but smaller */}
                  <div 
                    className="relative bg-warm-gray-800 rounded-2xl overflow-hidden border-2 border-kitchen-orange-500/60 shadow-xl shadow-kitchen-orange-500/30 hover:border-kitchen-orange-500 hover:shadow-xl hover:shadow-kitchen-orange-500/50 transition-all duration-300 cursor-pointer group"
                    onClick={() => navigate(`/cook/${dailyRecipe.id}`, { state: { recipe: dailyRecipe } })}
                  >
                    {/* Recipe Image - Reduced height */}
                    {(dailyRecipe.image || dailyRecipe.coverImageUrl) ? (
                      <div className="w-full h-64 bg-warm-gray-700 overflow-hidden relative">
                        <img
                          src={dailyRecipe.image || dailyRecipe.coverImageUrl}
                          alt={dailyRecipe.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                      </div>
                    ) : (
                      <div className="w-full h-64 bg-gradient-to-br from-warm-gray-700 to-warm-gray-800 flex items-center justify-center">
                        <UtensilsCrossed className="w-20 h-20 text-warm-gray-600" />
                      </div>
                    )}

                    {/* Card Content - Reduced padding */}
                    <div className="p-6 space-y-4">
                      {/* Title - Smaller but still prominent */}
                      <h3 className="font-heading text-3xl font-bold text-warm-gray-50 leading-tight">
                        {dailyRecipe.title}
                      </h3>

                      {/* Creator Info */}
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-kitchen-orange-500/20 border-2 border-kitchen-orange-500/40 flex items-center justify-center text-warm-gray-50 font-bold text-sm">
                          {(dailyRecipe.creator?.name || dailyRecipe.authorName)?.[0]?.toUpperCase() || '?'}
                        </div>
                        <span className="text-warm-gray-300 text-sm font-medium">
                          by {(dailyRecipe.creator?.name || dailyRecipe.authorName || 'Unknown').startsWith('@') 
                            ? (dailyRecipe.creator?.name || dailyRecipe.authorName)
                            : `@${(dailyRecipe.creator?.name || dailyRecipe.authorName || 'unknown').toLowerCase().replace(/\s+/g, '')}`}
                        </span>
                      </div>

                      {/* Metadata Pills - Slightly smaller */}
                      <div className="flex items-center gap-2.5 flex-wrap">
                        {/* Time */}
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-warm-gray-700/80 text-white text-sm font-semibold">
                          <Clock className="w-4 h-4" />
                          <span>{dailyRecipe.timeMinutes || dailyRecipe.cookTime || 30} min</span>
                        </div>

                        {/* Difficulty */}
                        <div className={`inline-flex items-center px-3 py-1.5 rounded-full text-white text-sm font-semibold ${
                          (dailyRecipe.difficulty || 'Easy').toLowerCase() === 'easy' || (dailyRecipe.difficulty || 'Easy').toLowerCase() === 'beginner'
                            ? 'bg-green-500/80'
                            : (dailyRecipe.difficulty || 'Easy').toLowerCase() === 'medium' || (dailyRecipe.difficulty || 'Easy').toLowerCase() === 'intermediate'
                            ? 'bg-yellow-500/80'
                            : 'bg-red-500/80'
                        }`}>
                          {(dailyRecipe.difficulty || 'Easy')}
                        </div>

                        {/* Cook Count */}
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-warm-gray-700/80 text-white text-sm font-semibold">
                          <ChefHat className="w-4 h-4" />
                          <span>{dailyRecipe.stats?.cooks || dailyRecipe.cookedCount || 0} cooks</span>
                        </div>
                      </div>

                      {/* Bottom Section - Coins & Start Cooking Button */}
                      <div className="flex items-center justify-between pt-4 border-t border-warm-gray-700/50">
                        {/* Coins */}
                        <div className="flex items-center gap-2 text-white">
                          <Coins className="w-5 h-5 text-kitchen-orange-400" />
                          <span className="font-bold text-lg">+{dailyRecipe.coinValue || dailyRecipe.coinReward || 30} coins</span>
                        </div>

                        {/* Start Cooking Button - Slightly smaller */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            navigate(`/cook/${dailyRecipe.id}`, { state: { recipe: dailyRecipe } })
                          }}
                          className="flex items-center gap-2 px-6 py-3 bg-kitchen-orange-500 hover:bg-kitchen-orange-600 text-white font-bold text-base rounded-lg transition-all duration-200 shadow-lg shadow-kitchen-orange-500/40 hover:shadow-xl hover:shadow-kitchen-orange-500/50 hover:scale-105"
                        >
                          <ChefHat className="w-5 h-5" />
                          Start Cooking
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* More Recipes - 2 Column Grid with Smaller Cards */}
              {moreIdeasRecipes.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {moreIdeasRecipes.map((recipe, index) => (
                    <motion.div
                      key={recipe.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: (index + 1) * 0.1 }}
                      className="relative"
                    >
                      {/* Recipe Card - Smaller */}
                      <div 
                        className="relative bg-warm-gray-800 rounded-xl overflow-hidden border-2 border-warm-gray-700/50 hover:border-kitchen-orange-500/40 hover:shadow-lg hover:shadow-kitchen-orange-500/10 transition-all duration-300 cursor-pointer group"
                        onClick={() => navigate(`/cook/${recipe.id}`, { state: { recipe } })}
                      >
                        {/* Recipe Image - Smaller */}
                        {(recipe.image || recipe.coverImageUrl) ? (
                          <div className="w-full h-40 bg-warm-gray-700 overflow-hidden relative">
                            <img
                              src={recipe.image || recipe.coverImageUrl}
                              alt={recipe.title}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                          </div>
                        ) : (
                          <div className="w-full h-40 bg-gradient-to-br from-warm-gray-700 to-warm-gray-800 flex items-center justify-center">
                            <UtensilsCrossed className="w-12 h-12 text-warm-gray-600" />
                          </div>
                        )}

                        {/* Card Content - Smaller padding and text */}
                        <div className="p-4 space-y-3">
                          {/* Title - Smaller */}
                          <h3 className="font-heading text-xl font-bold text-warm-gray-50 leading-tight line-clamp-2">
                            {recipe.title}
                          </h3>

                          {/* Creator Info - Smaller */}
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-kitchen-orange-500/20 border border-kitchen-orange-500/30 flex items-center justify-center text-warm-gray-50 font-semibold text-xs">
                              {(recipe.creator?.name || recipe.authorName)?.[0]?.toUpperCase() || '?'}
                            </div>
                            <span className="text-warm-gray-400 text-xs">
                              by {(recipe.creator?.name || recipe.authorName || 'Unknown').startsWith('@') 
                                ? (recipe.creator?.name || recipe.authorName)
                                : `@${(recipe.creator?.name || recipe.authorName || 'unknown').toLowerCase().replace(/\s+/g, '')}`}
                            </span>
                          </div>

                          {/* Metadata Pills - Smaller */}
                          <div className="flex items-center gap-2 flex-wrap">
                            {/* Time */}
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-warm-gray-700/80 text-white text-xs font-medium">
                              <Clock className="w-3.5 h-3.5" />
                              <span>{recipe.timeMinutes || recipe.cookTime || 30} min</span>
                            </div>

                            {/* Difficulty */}
                            <div className={`inline-flex items-center px-2.5 py-1 rounded-full text-white text-xs font-medium ${
                              (recipe.difficulty || 'Easy').toLowerCase() === 'easy' || (recipe.difficulty || 'Easy').toLowerCase() === 'beginner'
                                ? 'bg-green-500/80'
                                : (recipe.difficulty || 'Easy').toLowerCase() === 'medium' || (recipe.difficulty || 'Easy').toLowerCase() === 'intermediate'
                                ? 'bg-yellow-500/80'
                                : 'bg-red-500/80'
                            }`}>
                              {(recipe.difficulty || 'Easy')}
                            </div>

                            {/* Cook Count */}
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-warm-gray-700/80 text-white text-xs font-medium">
                              <ChefHat className="w-3.5 h-3.5" />
                              <span>{recipe.stats?.cooks || recipe.cookedCount || 0} cooks</span>
                            </div>
                          </div>

                          {/* Bottom Section - Coins & Start Cooking Button - Smaller */}
                          <div className="flex items-center justify-between pt-3 border-t border-warm-gray-700/50">
                            {/* Coins */}
                            <div className="flex items-center gap-1.5 text-white">
                              <Coins className="w-4 h-4 text-kitchen-orange-400" />
                              <span className="font-semibold text-sm">+{recipe.coinValue || recipe.coinReward || 30} coins</span>
                            </div>

                            {/* Start Cooking Button - Smaller */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                navigate(`/cook/${recipe.id}`, { state: { recipe } })
                              }}
                              className="flex items-center gap-1.5 px-4 py-2 bg-kitchen-orange-500 hover:bg-kitchen-orange-600 text-white font-semibold text-sm rounded-lg transition-all duration-200 shadow-md shadow-kitchen-orange-500/30 hover:shadow-lg hover:shadow-kitchen-orange-500/40 hover:scale-105"
                            >
                              <ChefHat className="w-4 h-4" />
                              Start Cooking
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right sidebar - Charts and stats */}
      <div 
        className="fixed right-0 top-20 bottom-0 w-full lg:w-96 border-t lg:border-t-0 lg:border-l border-warm-gray-700/50 z-30 overflow-y-auto"
        style={{
          background: 'linear-gradient(to bottom, rgba(31, 30, 27, 0.95) 0%, rgba(26, 25, 22, 0.98) 100%)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <div className="p-6 space-y-6 lg:space-y-4">
          {/* Enhanced Streak Card - Top Card */}
          <StreakCard currentStreak={user.streak ?? 5} nextMilestone={7} />

          {/* Enhanced Coins Card */}
          <CoinsCard currentCoins={coins} coinsHistory={coinsHistory} />

          {/* Weekly Activity Chart */}
          <WeeklyActivityChart weeklyData={weeklyActivityData} />

          {/* Coins Breakdown Chart */}
          <CoinsBreakdownChart coinsData={coinsBreakdownData} />

          {/* Kitchen Tip */}
          <div className="card-soft p-5">
            <div className="flex items-start gap-3">
              <Lightbulb className="w-6 h-6 text-kitchen-orange-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-heading font-semibold text-warm-gray-50 text-base mb-2">
                  Kitchen Tip
                </h3>
                <p className="text-sm text-warm-gray-300 leading-relaxed">
                  Select a recipe from Community to start cooking!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}