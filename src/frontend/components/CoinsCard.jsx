import { motion } from 'framer-motion'
import { useState } from 'react'
import { Coins } from 'lucide-react'

/**
 * CoinsCard - Enhanced coins card with shimmer effect and sparkline chart
 * 
 * Props:
 * - currentCoins: number (e.g., 505)
 * - coinsHistory: array of numbers for last 7 days (e.g., [420, 430, 445, 455, 470, 490, 505])
 * 
 * To adjust data, modify the props or use mockData.
 * To disable animations, remove motion components' animate props.
 */

export default function CoinsCard({ currentCoins = 505, coinsHistory = null }) {
  // Default dummy data - coins earned over last 7 days
  const defaultHistory = [420, 430, 445, 455, 470, 490, 505]
  const history = coinsHistory || defaultHistory

  const [isHovered, setIsHovered] = useState(false)

  // Sparkline chart dimensions
  const sparklineWidth = 120
  const sparklineHeight = 40
  const padding = 4

  // Calculate sparkline path
  const minCoin = Math.min(...history)
  const maxCoin = Math.max(...history)
  const range = maxCoin - minCoin || 1

  const getX = (index) => (index / (history.length - 1)) * (sparklineWidth - padding * 2) + padding
  const getY = (value) => sparklineHeight - ((value - minCoin) / range) * (sparklineHeight - padding * 2) - padding

  const sparklinePath = history
    .map((value, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(value)}`)
    .join(' ')

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="card-soft p-5 relative overflow-hidden"
    >
      {/* Shimmer animation background */}
      <motion.div
        className="absolute inset-0 opacity-0"
        animate={{
          opacity: isHovered ? [0, 0.1, 0] : 0,
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
        style={{
          background: 'linear-gradient(45deg, transparent 30%, rgba(249, 115, 22, 0.2) 50%, transparent 70%)',
          backgroundSize: '200% 200%',
        }}
      />

      {/* Subtle glow effect */}
      <div
        className="absolute top-0 right-0 w-24 h-24 opacity-10 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(249, 115, 22, 0.4) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-3">
          {/* Animated coin icon */}
          <div className="relative">
            <motion.div
              animate={{
                rotate: [0, 5, -5, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
            >
              <Coins className="w-8 h-8 text-kitchen-orange-400" />
            </motion.div>
          </div>
          
          <div className="flex-1">
            <h3 className="font-heading font-semibold text-warm-gray-50 text-base mb-0.5">
              Coins
            </h3>
            <p className="text-2xl font-bold text-kitchen-orange-400">
              {currentCoins.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Sparkline chart */}
        <div className="mt-4 pt-4 border-t border-warm-gray-700/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-warm-gray-400">Last 7 days</span>
            <span className="text-xs font-semibold text-green-400">
              +{currentCoins - history[0]} coins
            </span>
          </div>
          
          <div className="relative">
            <svg width={sparklineWidth} height={sparklineHeight} className="overflow-visible">
              {/* Gradient definitions */}
              <defs>
                <linearGradient id="coinsSparklineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="rgba(249, 115, 22, 0.4)" />
                  <stop offset="100%" stopColor="rgba(249, 115, 22, 0.01)" />
                </linearGradient>
                <linearGradient id="coinsSparklineStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgb(251, 146, 60)" />
                  <stop offset="100%" stopColor="rgb(249, 115, 22)" />
                </linearGradient>
              </defs>
              
              {/* Area fill */}
              <motion.path
                d={`${sparklinePath} L ${getX(history.length - 1)} ${sparklineHeight - padding} L ${getX(0)} ${sparklineHeight - padding} Z`}
                fill="url(#coinsSparklineGradient)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.3 }}
                transition={{ duration: 0.8, delay: 0.3 }}
              />
              
              {/* Animated line with gradient */}
              <motion.path
                d={sparklinePath}
                fill="none"
                stroke="url(#coinsSparklineStroke)"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{
                  pathLength: { duration: 1, ease: [0.23, 1, 0.32, 1] },
                  opacity: { duration: 0.6 }
                }}
              />

              {/* Data points */}
              {history.map((value, i) => (
                <motion.circle
                  key={i}
                  cx={getX(i)}
                  cy={getY(value)}
                  r={2}
                  fill="rgb(249, 115, 22)"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    delay: 1 + i * 0.1,
                    duration: 0.3
                  }}
                />
              ))}
            </svg>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
