import { Flame, Coins, Lightbulb } from 'lucide-react'
import { dailyTip } from '../mockData'
import { useAuth } from '../contexts/AuthContext'

export default function RightPanel() {
  const { user: authUser } = useAuth()
  // Use auth user data, fallback to 0 for consistency when not authenticated
  const user = {
    dailyGoal: { current: 1, target: 2 },
    streak: authUser?.streak ?? 5, // TEMPORARY: Hard override to 5
    coins: authUser?.coins ?? 0, // Use auth.user.coins as single source of truth
  }
  const progressPercentage = (user.dailyGoal.current / user.dailyGoal.target) * 100

  return (
    <div className="w-80 p-6 space-y-4">
      {/* Daily Goal */}
      <div className="card-soft p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-heading font-semibold text-warm-gray-50">Today's Goal</h3>
          <span className="text-xs text-warm-gray-400">
            {user.dailyGoal.current} / {user.dailyGoal.target}
          </span>
        </div>
        <div className="relative h-3 bg-warm-gray-700 rounded-full overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 bg-kitchen-orange-500 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(progressPercentage, 100)}%` }}
          />
        </div>
        <p className="text-xs text-warm-gray-400 mt-2">
          Cook {user.dailyGoal.target - user.dailyGoal.current} more recipe{user.dailyGoal.target - user.dailyGoal.current !== 1 ? 's' : ''} today
        </p>
      </div>

      {/* Streak */}
      <div className="card-soft p-5">
        <div className="flex items-center gap-3 mb-2">
          <Flame className="w-6 h-6 text-kitchen-orange-500" />
          <div>
            <h3 className="font-heading font-semibold text-warm-gray-50">
              {user.streak} Day Streak
            </h3>
            <p className="text-xs text-warm-gray-400">
              Keep cooking daily!
            </p>
          </div>
        </div>
      </div>

      {/* Coins */}
      <div className="card-soft p-5">
        <div className="flex items-center gap-3">
          <Coins className="w-6 h-6 text-kitchen-orange-500" />
          <div>
            <h3 className="font-heading font-semibold text-warm-gray-50">
              {user.coins} Coins
            </h3>
            <p className="text-xs text-warm-gray-400">
              Earn more by cooking recipes
            </p>
          </div>
        </div>
      </div>

      {/* Tip of the Day */}
      <div className="card-soft p-5">
        <div className="flex items-start gap-3">
          <Lightbulb className="w-6 h-6 text-kitchen-orange-500 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-heading font-semibold text-warm-gray-50 mb-2">
              {dailyTip.title}
            </h3>
            <p className="text-sm text-warm-gray-300 leading-relaxed">
              {dailyTip.content}
            </p>
            <span className="inline-block mt-2 text-xs text-kitchen-orange-400 bg-kitchen-orange-500/10 px-2 py-1 rounded">
              {dailyTip.category}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}