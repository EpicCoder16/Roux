import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calendar, TrendingUp, UtensilsCrossed, Lock } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { getAllRecipes } from '../data/seedRecipes'
import RightPanel from '../components/RightPanel'

export default function MealPlanPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const currentPlan = user?.plan || 'free'

  const [formData, setFormData] = useState({
    goal: 'maintain',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    mealsPerDay: 3,
    days: 7,
    dietaryPreferences: {
      vegetarian: false,
      vegan: false,
      halal: false,
      noPork: false,
      glutenFree: false,
    },
  })

  const [mealPlan, setMealPlan] = useState(null)
  const [generating, setGenerating] = useState(false)

  const maxDays = currentPlan === 'legendary' ? 30 : 7

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const updatePreference = (key, value) => {
    setFormData(prev => ({
      ...prev,
      dietaryPreferences: { ...prev.dietaryPreferences, [key]: value }
    }))
  }

  const generateMealPlan = () => {
    setGenerating(true)

    // Simulate generation delay
    setTimeout(() => {
      const recipes = getAllRecipes()
      const days = formData.days
      const mealsPerDay = formData.mealsPerDay
      const plan = []

      // Simple meal plan generation - pick random recipes and distribute
      for (let day = 1; day <= days; day++) {
        const dayMeals = []
        for (let meal = 0; meal < mealsPerDay; meal++) {
          const randomRecipe = recipes[Math.floor(Math.random() * recipes.length)]
          dayMeals.push({
            mealName: meal === 0 ? 'Breakfast' : meal === 1 ? 'Lunch' : 'Dinner',
            recipe: randomRecipe,
          })
        }
        plan.push({
          day,
          meals: dayMeals,
        })
      }

      setMealPlan(plan)
      setGenerating(false)
    }, 1000)
  }

  if (currentPlan === 'free') {
    return (
      <div className="min-h-screen flex">
        <div className="flex-1 ml-64">
          <div className="p-4 lg:p-6">
            <div className="max-w-2xl">
              <div className="card-soft p-12 text-center">
                <div className="w-16 h-16 bg-kitchen-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Lock className="w-8 h-8 text-kitchen-orange-400" />
                </div>
                <h2 className="font-heading text-3xl font-bold text-warm-gray-50 mb-4">
                  Unlock Meal Planning
                </h2>
                <p className="text-warm-gray-400 mb-8 max-w-md mx-auto">
                  Get personalized meal plans with macro tracking, dietary preferences, and smart recipe matching from our database.
                </p>
                <button
                  onClick={() => navigate('/pricing')}
                  className="btn-primary"
                >
                  Upgrade to Premium
                </button>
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
        <div className="p-4 lg:p-6">
          <div>
            <h1 className="font-heading text-4xl font-bold text-warm-gray-50 mb-3">
              Meal Planner
            </h1>
            <p className="text-warm-gray-400 mb-8">
              Generate personalized meal plans from our recipe database
            </p>

            {!mealPlan ? (
              <div className="card-soft p-8">
                <h2 className="font-heading text-xl font-semibold text-warm-gray-50 mb-6">
                  Plan Settings
                </h2>

                <div className="space-y-6">
                  {/* Goal */}
                  <div>
                    <label className="block text-sm font-medium text-warm-gray-300 mb-2">
                      Goal
                    </label>
                    <div className="flex gap-3">
                      {['cut', 'bulk', 'maintain'].map(goal => (
                        <button
                          key={goal}
                          type="button"
                          onClick={() => updateField('goal', goal)}
                          className={`px-4 py-2 rounded-lg font-medium transition-all ${
                            formData.goal === goal
                              ? 'bg-kitchen-orange-500 text-white'
                              : 'bg-warm-gray-800 text-warm-gray-300 hover:bg-warm-gray-700'
                          }`}
                        >
                          {goal.charAt(0).toUpperCase() + goal.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Calories or Macros */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-warm-gray-300 mb-2">
                        Daily Calories (optional)
                      </label>
                      <input
                        type="number"
                        value={formData.calories}
                        onChange={(e) => updateField('calories', e.target.value)}
                        placeholder="2000"
                        className="w-full px-4 py-3 bg-warm-gray-800 border border-warm-gray-700 rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-warm-gray-300 mb-2">
                        Meals per day
                      </label>
                      <select
                        value={formData.mealsPerDay}
                        onChange={(e) => updateField('mealsPerDay', parseInt(e.target.value))}
                        className="w-full px-4 py-3 bg-warm-gray-800 border border-warm-gray-700 rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500"
                      >
                        {[3, 4, 5].map(num => (
                          <option key={num} value={num}>{num} meals</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Macros (optional) */}
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-warm-gray-300 mb-2">
                        Protein (g)
                      </label>
                      <input
                        type="number"
                        value={formData.protein}
                        onChange={(e) => updateField('protein', e.target.value)}
                        placeholder="150"
                        className="w-full px-4 py-3 bg-warm-gray-800 border border-warm-gray-700 rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-warm-gray-300 mb-2">
                        Carbs (g)
                      </label>
                      <input
                        type="number"
                        value={formData.carbs}
                        onChange={(e) => updateField('carbs', e.target.value)}
                        placeholder="200"
                        className="w-full px-4 py-3 bg-warm-gray-800 border border-warm-gray-700 rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-warm-gray-300 mb-2">
                        Fat (g)
                      </label>
                      <input
                        type="number"
                        value={formData.fat}
                        onChange={(e) => updateField('fat', e.target.value)}
                        placeholder="65"
                        className="w-full px-4 py-3 bg-warm-gray-800 border border-warm-gray-700 rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500"
                      />
                    </div>
                  </div>

                  {/* Days */}
                  <div>
                    <label className="block text-sm font-medium text-warm-gray-300 mb-2">
                      Plan Duration (days)
                    </label>
                    <input
                      type="number"
                      value={formData.days}
                      onChange={(e) => {
                        const days = Math.min(maxDays, Math.max(1, parseInt(e.target.value) || 1))
                        updateField('days', days)
                      }}
                      min="1"
                      max={maxDays}
                      className="w-full px-4 py-3 bg-warm-gray-800 border border-warm-gray-700 rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500"
                    />
                    <p className="text-xs text-warm-gray-500 mt-1">
                      {currentPlan === 'premium' ? 'Premium: up to 7 days' : 'Legendary: up to 30 days'}
                    </p>
                  </div>

                  {/* Dietary preferences */}
                  <div>
                    <label className="block text-sm font-medium text-warm-gray-300 mb-3">
                      Dietary Preferences
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {Object.entries(formData.dietaryPreferences).map(([key, value]) => (
                        <label key={key} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={value}
                            onChange={(e) => updatePreference(key, e.target.checked)}
                            className="w-4 h-4 text-kitchen-orange-500 bg-warm-gray-800 border-warm-gray-700 rounded focus:ring-kitchen-orange-500"
                          />
                          <span className="text-sm text-warm-gray-300 capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Generate button */}
                  <button
                    onClick={generateMealPlan}
                    disabled={generating}
                    className="w-full btn-primary py-4 text-lg disabled:opacity-50"
                  >
                    {generating ? 'Generating plan...' : 'Generate Meal Plan'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-2xl font-semibold text-warm-gray-50">
                    Your Meal Plan
                  </h2>
                  <button
                    onClick={() => setMealPlan(null)}
                    className="text-sm text-kitchen-orange-400 hover:text-kitchen-orange-300"
                  >
                    Generate New Plan
                  </button>
                </div>

                {mealPlan.map((day) => (
                  <div key={day.day} className="card-soft p-6">
                    <h3 className="font-heading text-lg font-semibold text-warm-gray-50 mb-4 flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-kitchen-orange-400" />
                      Day {day.day}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {day.meals.map((meal, idx) => (
                        <div key={idx} className="bg-warm-gray-800/50 rounded-lg p-4">
                          <div className="text-sm font-medium text-kitchen-orange-400 mb-2">
                            {meal.mealName}
                          </div>
                          <div className="text-warm-gray-50 font-medium mb-1">
                            {meal.recipe.title}
                          </div>
                          <div className="text-xs text-warm-gray-400">
                            {meal.recipe.timeMinutes} min • {meal.recipe.difficulty}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <RightPanel />
    </div>
  )
}
