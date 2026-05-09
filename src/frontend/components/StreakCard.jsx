import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { Flame } from 'lucide-react'

/**
 * StreakCard - Enhanced streak card with animated progress and flickering flame icon
 * 
 * Props:
 * - currentStreak: number (e.g., 5)
 * - nextMilestone: number (e.g., 7, 30, etc.)
 * 
 * To adjust milestones or disable animations, modify the component props.
 */

export default function StreakCard({ currentStreak = 5, nextMilestone = 7 }) {
  const progress = Math.min((currentStreak / nextMilestone) * 100, 100)
  const daysUntilMilestone = nextMilestone - currentStreak

  // Animate flame flicker
  const [flameVariation, setFlameVariation] = useState(1)

  useEffect(() => {
    const interval = setInterval(() => {
      setFlameVariation(Math.random() * 0.3 + 0.85)
    }, 200 + Math.random() * 300)
    return () => clearInterval(interval)
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="card-soft p-5 relative overflow-hidden"
    >
      {/* Subtle background glow */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 50% 0%, rgba(249, 115, 22, 0.3) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10">
        {/* Keep cooking daily text */}
        <p className="text-sm text-warm-gray-300 mb-4">
          Keep cooking daily!
        </p>

        {/* Progress bar towards next milestone */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-warm-gray-400">
              {daysUntilMilestone > 0 
                ? `${daysUntilMilestone} day${daysUntilMilestone !== 1 ? 's' : ''} until ${nextMilestone}-day milestone`
                : `${nextMilestone}-day milestone`
              }
            </span>
            <span className="text-xs font-semibold text-kitchen-orange-400">
              {Math.round(progress)}%
            </span>
          </div>
          
          {/* Progress bar */}
          <div className="relative h-2 bg-warm-gray-700 rounded-full overflow-hidden">
            <motion.div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-kitchen-orange-500 to-kitchen-orange-400 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{
                duration: 1.5,
                ease: [0.34, 1.56, 0.64, 1],
              }}
              style={{
                boxShadow: '0 0 10px rgba(249, 115, 22, 0.5)',
              }}
            />
          </div>
        </div>

        {/* Circular progress ring with flame and +5 (wow moment) */}
        <div className="flex items-center justify-center">
          <div className="relative w-24 h-24">
            <svg className="transform -rotate-90" width={96} height={96}>
              {/* Background circle */}
              <circle
                cx={48}
                cy={48}
                r={42}
                fill="none"
                stroke="rgba(79, 75, 68, 0.3)"
                strokeWidth={4}
              />
              
              {/* Progress arc with animated sweep (wow moment) */}
              <motion.circle
                cx={48}
                cy={48}
                r={42}
                fill="none"
                stroke="url(#streakRingGradient)"
                strokeWidth={4}
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 42}
                initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
                animate={{
                  strokeDashoffset: 2 * Math.PI * 42 * (1 - progress / 100),
                }}
                transition={{
                  duration: 1.5,
                  ease: [0.34, 1.56, 0.64, 1],
                }}
                style={{
                  filter: 'drop-shadow(0 0 8px rgba(249, 115, 22, 0.6))',
                }}
              />
              
              <defs>
                <linearGradient id="streakRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="rgb(249, 115, 22)" />
                  <stop offset="100%" stopColor="rgb(251, 146, 60)" />
                </linearGradient>
              </defs>
            </svg>
            
            {/* Center: Flame icon and +5 text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <motion.div
                animate={{
                  scale: [1, flameVariation, 1],
                  rotate: [-2, 2, -2],
                }}
                transition={{
                  duration: 0.3 + Math.random() * 0.2,
                  repeat: Infinity,
                  ease: 'easeInOut'
                }}
                className="mb-0.5"
              >
                <Flame className="w-6 h-6 text-kitchen-orange-400" />
              </motion.div>
              <span className="text-xs font-bold text-kitchen-orange-400">
                +5
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
