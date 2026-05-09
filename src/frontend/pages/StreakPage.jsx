import { Flame, Shield } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

export default function StreakPage() {
  const { user: authUser } = useAuth()
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  // TEMPORARY: Hard override streak to 5
  const currentStreak = authUser?.streak ?? 5
  // For weekly streak visualization, use a simple array based on current streak
  const weeklyStreak = [5, 7, 6, 5, 4, 6, currentStreak] // Sample data - adjust as needed
  const maxStreak = Math.max(...weeklyStreak, 1)

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="font-heading text-4xl font-bold text-warm-gray-50 mb-3">
            Your Streak
          </h1>
          <p className="text-warm-gray-400 text-lg">
            Track your daily cooking progress
          </p>
        </div>

        {/* Current streak display */}
        <div className="card-soft p-8 mb-8 text-center">
          <div className="mb-4 flex justify-center">
            <Flame className="w-16 h-16 text-kitchen-orange-500" />
          </div>
          <div className="font-heading text-5xl font-bold text-kitchen-orange-500 mb-2">
            {currentStreak}
          </div>
          <p className="text-warm-gray-400 text-lg">
            Day{currentStreak !== 1 ? 's' : ''} in a row
          </p>
        </div>

        {/* Weekly visualization */}
        <div className="card-soft p-6 mb-8">
          <h2 className="font-heading text-2xl font-semibold text-warm-gray-50 mb-6">
            This Week
          </h2>
          <div className="space-y-4">
            {weeklyStreak.map((streak, index) => (
              <div key={index} className="flex items-center gap-4">
                <div className="w-16 text-sm text-warm-gray-400">
                  {days[index]}
                </div>
                <div className="flex-1 bg-warm-gray-700 rounded-full h-8 relative overflow-hidden">
                  <div
                    className="absolute inset-y-0 left-0 bg-kitchen-orange-500 rounded-full flex items-center justify-end pr-3 transition-all duration-500"
                    style={{ width: `${(streak / maxStreak) * 100}%` }}
                  >
                    {streak > 0 && (
                      <span className="text-xs font-semibold text-white">
                        {streak}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Streak saver */}
        <div className="card-soft p-6 bg-kitchen-orange-500/10 border-kitchen-orange-500/30">
          <div className="flex items-start gap-4">
            <Shield className="w-8 h-8 text-kitchen-orange-500 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-heading text-xl font-semibold text-warm-gray-50 mb-2">
                Streak Saver
              </h3>
              <p className="text-warm-gray-400 mb-4">
                Protect your streak from one missed day. Available in the Shop.
              </p>
              <button className="btn-secondary text-sm">
                View in Shop →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}