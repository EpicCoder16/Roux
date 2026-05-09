import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Flame, Coins, Clock, Target, TrendingUp, Calendar, Star, ChefHat, Crown, Sparkles, Settings, Camera, Trash2, Plus } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { getUserStats, getUserActivity, getCurrentUser, deleteAccount } from '../services/userService'
import { getRecipesByAuthor } from '../data/recipesRepo'
import { getPlanDetails } from '../services/billingService'
import { uploadImage } from '../utils/imageUpload'
import { updateStoredUser } from '../services/userStore'
import { useToast } from '../contexts/ToastContext'
import RightPanel from '../components/RightPanel'
import RecipeCard from '../components/RecipeCard'
import DeleteConfirmModal from '../components/DeleteConfirmModal'

export default function ProfilePage() {
  const { user: authUser, isAuthenticated, updateUser, refreshUser, logout } = useAuth()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const fileInputRef = useRef(null)
  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState(null)
  const [userRecipes, setUserRecipes] = useState([])
  const [activity, setActivity] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (isAuthenticated && authUser) {
      const loadData = async () => {
        setLoading(true)
        try {
          // Get all possible userId formats (recipes might have been created with any of these)
          const userIds = [
            authUser.uuid,
            authUser.id,
            authUser.uid,
            authUser.email, // Sometimes email is used as ID
          ].filter(Boolean) // Remove undefined/null values
          
          // Load user's own recipes from recipesRepo (NOT seed recipes, NOT community)
          // Get recipes for all possible userId formats and merge them
          const userRecipesData = userIds.length > 0 ? userIds.reduce((acc, userId) => {
            const recipes = getRecipesByAuthor(userId)
            // Add recipes that aren't already in the accumulator
            recipes.forEach(recipe => {
              if (!acc.find(r => r.id === recipe.id)) {
                acc.push(recipe)
              }
            })
            return acc
          }, []) : []
          
          const [profileData, statsData, activityData] = await Promise.all([
            getCurrentUser(),
            getUserStats(),
            getUserActivity(10),
          ])
          
          setProfile(profileData || authUser)
          setStats(statsData || {
            currentStreak: authUser?.streak ?? 5, // TEMPORARY: Hard override to 5
            bestStreak: authUser?.streak ?? 5, // TEMPORARY: Hard override to 5
            totalCooks: 0,
            totalMinutes: 0,
            coinsEarned: 0,
            coinsAvailable: authUser?.coins ?? 0, // Use auth.user.coins as single source of truth
            xp: 0,
            level: 1,
            xpToNextLevel: 100,
            recipesUploaded: 0,
            totalCommunityCooks: 0,
            completionRate: null,
            averageRating: null,
            thisWeek: {
              cooks: 0,
              coins: 0,
              minutes: 0,
            },
          })
          setUserRecipes(userRecipesData)
          setActivity(activityData || [])
        } catch (error) {
          console.error('Error loading profile data:', error)
        } finally {
          setLoading(false)
        }
      }
      loadData()
    }
  }, [isAuthenticated, authUser])

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex">
        <div className="flex-1 ml-64">
          <div className="p-8">
            <div className="max-w-4xl mx-auto">
              <div className="card-soft p-12 text-center">
                <div className="text-6xl mb-6">👤</div>
                <h2 className="font-heading text-2xl font-semibold text-warm-gray-50 mb-3">
                  Sign in to view your profile
                </h2>
                <p className="text-warm-gray-400 mb-8">
                  Create an account or sign in to see your profile and published recipes.
                </p>
                <button
                  onClick={() => navigate('/auth')}
                  className="btn-primary"
                >
                  Sign In
                </button>
              </div>
            </div>
          </div>
        </div>
        <RightPanel />
      </div>
    )
  }

  const displayUser = profile || authUser
  const displayName = displayUser?.name || displayUser?.displayName || displayUser?.email || 'User'
  const initials = displayName[0]?.toUpperCase() || '?'
  // Merge stats with auth.user.coins for current balance (auth.user.coins is single source of truth)
  const userStats = {
    ...stats,
    currentStreak: stats?.currentStreak ?? authUser?.streak ?? 5, // TEMPORARY: Hard override to 5
    coinsAvailable: authUser?.coins ?? 0, // Use auth.user.coins as single source of truth
  }
  const currentPlan = displayUser?.plan || 'free'
  const avatarUrl = displayUser?.avatarUrl || displayUser?.photoURL || null

  const handleAvatarClick = () => {
    fileInputRef.current?.click()
  }

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file', 'error')
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image must be smaller than 5MB', 'error')
      return
    }

    setUploadingAvatar(true)

    try {
      const userId = authUser?.id || authUser?.uid || 'anonymous'
      const uploadedUrl = await uploadImage(file, userId, 'profile')

      // Update user with new avatar URL using userStore helper for persistence
      const updatedStoredUser = updateStoredUser({ avatarUrl: uploadedUrl })
      
      if (updatedStoredUser) {
        // Update both AuthContext state and local profile state
        updateUser({ avatarUrl: uploadedUrl })
        setProfile({ ...displayUser, avatarUrl: uploadedUrl })
        showToast('Profile picture updated!', 'success')
      } else {
        throw new Error('Failed to update stored user')
      }
    } catch (error) {
      console.error('Error uploading avatar:', error)
      showToast('Failed to upload profile picture', 'error')
    } finally {
      setUploadingAvatar(false)
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleDeleteAccount = async () => {
    setDeleting(true)
    try {
      await deleteAccount()
      showToast('Account deleted successfully', 'success')
      // Logout and redirect to landing page
      await logout()
      navigate('/')
    } catch (error) {
      console.error('Error deleting account:', error)
      showToast(error.message || 'Failed to delete account', 'error')
    } finally {
      setDeleting(false)
      setShowDeleteModal(false)
    }
  }

  const levelProgress = userStats.xpToNextLevel 
    ? ((userStats.xp % userStats.xpToNextLevel) / userStats.xpToNextLevel) * 100 
    : 0

  if (loading) {
    return (
      <div className="min-h-screen flex">
        <div className="flex-1 ml-64">
          <div className="p-8">
            <div className="text-center text-warm-gray-400">Loading profile...</div>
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
          <div className="max-w-6xl mx-auto">
            {/* Profile header */}
            <div className="card-soft p-8 mb-8">
              <div className="flex items-center gap-6 mb-6">
                <div className="relative">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={displayName}
                      className="w-24 h-24 rounded-full object-cover border-2 border-kitchen-orange-500"
                    />
                  ) : (
                    <div className="w-24 h-24 bg-kitchen-orange-500 rounded-full flex items-center justify-center text-4xl">
                      {initials}
                    </div>
                  )}
                  <button
                    onClick={handleAvatarClick}
                    disabled={uploadingAvatar}
                    className="absolute bottom-0 right-0 w-8 h-8 bg-kitchen-orange-500 rounded-full flex items-center justify-center border-2 border-warm-gray-900 hover:bg-kitchen-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Change profile picture"
                  >
                    <Camera className="w-4 h-4 text-white" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </div>
                <div>
                  <h1 className="font-heading text-4xl font-bold text-warm-gray-50 mb-2">
                    {displayName}
                  </h1>
                  {displayUser?.email && (
                    <div className="text-warm-gray-400">
                      {displayUser.email}
                    </div>
                  )}
                </div>
              </div>

              {/* Level and XP */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-warm-gray-400">Level {userStats.level || 1}</span>
                  <span className="text-sm text-warm-gray-400">{userStats.xp || 0} XP</span>
                </div>
                <div className="relative h-3 bg-warm-gray-700 rounded-full overflow-hidden">
                  <div
                    className="absolute inset-y-0 left-0 bg-kitchen-orange-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(levelProgress, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-warm-gray-500 mt-1">
                  {userStats.xpToNextLevel ? `${userStats.xpToNextLevel - (userStats.xp % userStats.xpToNextLevel)} XP to next level` : ''}
                </p>
              </div>

              {/* Quick stats grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-warm-gray-700">
                <div className="text-center">
                  <div className="mb-2 flex justify-center">
                    <Flame className="w-6 h-6 text-kitchen-orange-500" />
                  </div>
                  <div className="font-heading text-xl font-semibold text-warm-gray-50">
                    {userStats.currentStreak ?? 5}
                  </div>
                  <div className="text-xs text-warm-gray-400">Day Streak</div>
                </div>
                <div className="text-center">
                  <div className="mb-2 flex justify-center">
                    <Coins className="w-6 h-6 text-kitchen-orange-500" />
                  </div>
                  <div className="font-heading text-xl font-semibold text-warm-gray-50">
                    {userStats.coinsAvailable || 0}
                  </div>
                  <div className="text-xs text-warm-gray-400">Coins</div>
                </div>
                <div className="text-center">
                  <div className="mb-2 flex justify-center">
                    <ChefHat className="w-6 h-6 text-kitchen-orange-500" />
                  </div>
                  <div className="font-heading text-xl font-semibold text-warm-gray-50">
                    {userStats.totalCooks || 0}
                  </div>
                  <div className="text-xs text-warm-gray-400">Total Cooks</div>
                </div>
                <div className="text-center">
                  <div className="mb-2 flex justify-center">
                    <User className="w-6 h-6 text-kitchen-orange-500" />
                  </div>
                  <div className="font-heading text-xl font-semibold text-warm-gray-50">
                    {userStats.recipesUploaded || userRecipes.length}
                  </div>
                  <div className="text-xs text-warm-gray-400">Recipes</div>
                </div>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Streaks */}
              <div className="card-soft p-6">
                <h2 className="font-heading text-xl font-semibold text-warm-gray-50 mb-4 flex items-center gap-2">
                  <Flame className="w-5 h-5 text-kitchen-orange-500" />
                  Streaks
                </h2>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-warm-gray-400">Current Streak</span>
                    <span className="font-semibold text-warm-gray-50">{userStats.currentStreak ?? 5} days</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-warm-gray-400">Best Streak</span>
                    <span className="font-semibold text-warm-gray-50">{userStats.bestStreak ?? 5} days</span>
                  </div>
                </div>
              </div>

              {/* Cooking Stats */}
              <div className="card-soft p-6">
                <h2 className="font-heading text-xl font-semibold text-warm-gray-50 mb-4 flex items-center gap-2">
                  <ChefHat className="w-5 h-5 text-kitchen-orange-500" />
                  Cooking Stats
                </h2>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-warm-gray-400">Total Cooks</span>
                    <span className="font-semibold text-warm-gray-50">{userStats.totalCooks || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-warm-gray-400">Minutes Cooked</span>
                    <span className="font-semibold text-warm-gray-50">{userStats.totalMinutes || 0}</span>
                  </div>
                </div>
              </div>

              {/* Coins */}
              <div className="card-soft p-6">
                <h2 className="font-heading text-xl font-semibold text-warm-gray-50 mb-4 flex items-center gap-2">
                  <Coins className="w-5 h-5 text-kitchen-orange-500" />
                  Coins
                </h2>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-warm-gray-400">Available</span>
                    <span className="font-semibold text-warm-gray-50">{userStats.coinsAvailable || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-warm-gray-400">Lifetime Earned</span>
                    <span className="font-semibold text-warm-gray-50">{userStats.coinsEarned || 0}</span>
                  </div>
                </div>
              </div>

              {/* Recipe Stats */}
              <div className="card-soft p-6">
                <h2 className="font-heading text-xl font-semibold text-warm-gray-50 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-kitchen-orange-500" />
                  Recipe Stats
                </h2>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-warm-gray-400">Recipes Uploaded</span>
                    <span className="font-semibold text-warm-gray-50">{userStats.recipesUploaded || userRecipes.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-warm-gray-400">Community Cooks</span>
                    <span className="font-semibold text-warm-gray-50">{userStats.totalCommunityCooks || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-warm-gray-400">Completion Rate</span>
                    <span className="font-semibold text-warm-gray-50">
                      {userStats.completionRate !== null ? `${userStats.completionRate}%` : '—'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-warm-gray-400">Average Rating</span>
                    <span className="font-semibold text-warm-gray-50 flex items-center gap-1">
                      {userStats.averageRating !== null ? (
                        <>
                          <Star className="w-4 h-4 text-kitchen-orange-400 fill-kitchen-orange-400" />
                          {userStats.averageRating.toFixed(1)}
                        </>
                      ) : '—'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* This Week */}
            {userStats.thisWeek && (
              <div className="card-soft p-6 mb-8">
                <h2 className="font-heading text-xl font-semibold text-warm-gray-50 mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-kitchen-orange-500" />
                  This Week
                </h2>
                <div className="grid grid-cols-3 gap-6">
                  <div>
                    <div className="text-2xl font-semibold text-warm-gray-50 mb-1">
                      {userStats.thisWeek.cooks || 0}
                    </div>
                    <div className="text-sm text-warm-gray-400">Cooks Completed</div>
                  </div>
                  <div>
                    <div className="text-2xl font-semibold text-warm-gray-50 mb-1 flex items-center gap-1">
                      <Coins className="w-5 h-5 text-kitchen-orange-400" />
                      {userStats.thisWeek.coins || 0}
                    </div>
                    <div className="text-sm text-warm-gray-400">Coins Earned</div>
                  </div>
                  <div>
                    <div className="text-2xl font-semibold text-warm-gray-50 mb-1 flex items-center gap-1">
                      <Clock className="w-5 h-5 text-kitchen-orange-400" />
                      {userStats.thisWeek.minutes || 0}
                    </div>
                    <div className="text-sm text-warm-gray-400">Minutes Cooked</div>
                  </div>
                </div>
              </div>
            )}

            {/* Subscription Plan */}
            <div className="card-soft p-6 mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-xl font-semibold text-warm-gray-50 flex items-center gap-2">
                  {currentPlan === 'legendary' ? (
                    <Crown className="w-5 h-5 text-kitchen-orange-500" />
                  ) : currentPlan === 'premium' ? (
                    <Sparkles className="w-5 h-5 text-kitchen-orange-500" />
                  ) : (
                    <User className="w-5 h-5 text-kitchen-orange-500" />
                  )}
                  Subscription Plan
                </h2>
                <button
                  onClick={() => navigate('/pricing')}
                  className="text-sm text-kitchen-orange-400 hover:text-kitchen-orange-300 flex items-center gap-2"
                >
                  <Settings className="w-4 h-4" />
                  Manage
                </button>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-warm-gray-400">Current Plan</span>
                  <span className="font-semibold text-warm-gray-50">
                    {getPlanDetails(currentPlan).name}
                  </span>
                </div>
                {currentPlan !== 'free' && displayUser?.planSince && (
                  <div className="flex justify-between items-center">
                    <span className="text-warm-gray-400">Member since</span>
                    <span className="text-warm-gray-300">
                      {new Date(displayUser.planSince).toLocaleDateString()}
                    </span>
                  </div>
                )}
                {currentPlan !== 'free' && displayUser?.nextBillingDate && (
                  <div className="flex justify-between items-center">
                    <span className="text-warm-gray-400">Next billing</span>
                    <span className="text-warm-gray-300">
                      {new Date(displayUser.nextBillingDate).toLocaleDateString()}
                    </span>
                  </div>
                )}
                {currentPlan === 'free' && (
                  <button
                    onClick={() => navigate('/pricing')}
                    className="w-full mt-4 btn-primary text-sm"
                  >
                    Upgrade to Premium
                  </button>
                )}
              </div>
            </div>

            {/* My Recipes */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-heading text-2xl font-semibold text-warm-gray-50">
                  My Recipes
                </h2>
                <button
                  onClick={() => navigate('/recipes/new')}
                  className="btn-primary flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Upload Recipe
                </button>
              </div>
              {userRecipes.length === 0 ? (
                <div className="card-soft p-12 text-center">
                  <div className="text-6xl mb-6">👨‍🍳</div>
                  <h3 className="font-heading text-xl font-semibold text-warm-gray-50 mb-3">
                    You haven't published any recipes yet
                  </h3>
                  <p className="text-warm-gray-400 mb-6 max-w-md mx-auto">
                    Share your favorite recipes with the community! Upload your first recipe to get started.
                  </p>
                  <button
                    onClick={() => navigate('/recipes/new')}
                    className="btn-primary"
                  >
                    Upload a Recipe
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {userRecipes.map((recipe, index) => (
                    <RecipeCard
                      key={recipe.id}
                      recipe={recipe}
                      index={index}
                      pageContext="my-recipes"
                      onDelete={() => {
                        // Reload user recipes after delete
                        const userId = authUser?.id || authUser?.uid
                        if (userId) {
                          setUserRecipes(getRecipesByAuthor(userId))
                        }
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Recent Activity */}
            {activity.length > 0 && (
              <div className="card-soft p-6">
                <h2 className="font-heading text-xl font-semibold text-warm-gray-50 mb-4">
                  Recent Activity
                </h2>
                <div className="space-y-3">
                  {activity.map((act, idx) => (
                    <div key={idx} className="flex items-center justify-between py-2 border-b border-warm-gray-700 last:border-0">
                      <div className="flex items-center gap-3">
                        <ChefHat className="w-5 h-5 text-kitchen-orange-400" />
                        <div>
                          <div className="text-warm-gray-50 font-medium">{act.recipeName || 'Recipe'}</div>
                          <div className="text-sm text-warm-gray-400">
                            {act.date ? new Date(act.date).toLocaleDateString() : '—'}
                          </div>
                        </div>
                      </div>
                      {act.coinsEarned && (
                        <div className="flex items-center gap-1 text-kitchen-orange-400 font-semibold">
                          <Coins className="w-4 h-4" />
                          +{act.coinsEarned}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Danger Zone - Delete Account */}
            <div className="card-soft p-6 border-2 border-red-500/20">
              <h2 className="font-heading text-xl font-semibold text-warm-gray-50 mb-2 flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-red-400" />
                Danger Zone
              </h2>
              <p className="text-warm-gray-400 mb-4 text-sm">
                Once you delete your account, there is no going back. Please be certain.
              </p>
              <button
                onClick={() => setShowDeleteModal(true)}
                disabled={deleting}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                {deleting ? 'Deleting...' : 'Delete Account'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right sidebar - unchanged */}
      <RightPanel />

      {/* Delete Account Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteAccount}
        itemName={displayName}
        itemType="account"
      />
    </div>
  )
}
