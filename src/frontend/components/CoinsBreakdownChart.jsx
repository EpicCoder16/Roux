import { motion } from 'framer-motion'
import { useState } from 'react'

/**
 * CoinsBreakdownChart - Animated bar chart showing coin sources breakdown
 * 
 * Data structure expected:
 * coinsData = [
 *   { source: 'Daily Quests', coins: 120, color: '#f97316' },
 *   { source: 'Community Recipes', coins: 80, color: '#22c55e' },
 *   { source: 'Streak Bonuses', coins: 50, color: '#f59e0b' },
 * ]
 * 
 * To adjust dummy data, modify the `coinsData` prop or the default value in this component.
 * To disable animations, remove the motion components' animate props.
 */

export default function CoinsBreakdownChart({ coinsData = null }) {
  // Default dummy data - coin sources breakdown
  const defaultData = [
    { source: 'Daily Quests', coins: 120, color: 'rgb(249, 115, 22)', colorClass: 'bg-kitchen-orange-500' },
    { source: 'Community Recipes', coins: 80, color: 'rgb(34, 197, 94)', colorClass: 'bg-green-500' },
    { source: 'Streak Bonuses', coins: 50, color: 'rgb(245, 158, 11)', colorClass: 'bg-amber-500' },
  ]

  const data = coinsData || defaultData
  const [hoveredIndex, setHoveredIndex] = useState(null)

  // Calculate max value for scaling
  const maxCoins = Math.max(...data.map(d => d.coins), 1)
  const totalCoins = data.reduce((sum, d) => sum + d.coins, 0)

  // Chart dimensions - responsive to container
  const barHeight = 40
  const barSpacing = 12
  const maxBarWidth = 180 // Reduced to fit within sidebar better

  return (
    <div className="card-soft p-4">
      <h3 className="font-heading font-semibold text-warm-gray-50 text-base mb-4">
        Coins Breakdown
      </h3>
      
      <div className="space-y-4 overflow-hidden">
        {data.map((item, index) => {
          const percentage = (item.coins / maxCoins) * 100
          const barWidth = (item.coins / maxCoins) * maxBarWidth

          return (
            <div
              key={index}
              className="relative"
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <div className="flex items-center gap-2 mb-1 min-w-0">
                <span className="text-xs text-warm-gray-300 w-28 flex-shrink-0 text-right truncate">
                  {item.source}
                </span>
                
                <div className="flex-1 relative h-8 min-w-0">
                  {/* Background bar */}
                  <div className="absolute inset-0 bg-warm-gray-700 rounded-full" />
                  
                  {/* Animated bar */}
                  <motion.div
                    className={`absolute inset-y-0 left-0 rounded-full ${item.colorClass || 'bg-kitchen-orange-500'}`}
                    initial={{ width: 0 }}
                    animate={{ width: barWidth }}
                    transition={{
                      duration: 1,
                      delay: index * 0.15,
                      ease: [0.34, 1.56, 0.64, 1], // Bounce easing
                    }}
                    style={{
                      boxShadow: hoveredIndex === index 
                        ? `0 0 15px ${item.color}` 
                        : 'none',
                      maxWidth: '100%'
                    }}
                  />
                </div>

                {/* Value label */}
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ 
                    opacity: hoveredIndex === index ? 1 : 0.7,
                    x: hoveredIndex === index ? 0 : -5
                  }}
                  className="text-sm font-semibold text-warm-gray-50 w-12 flex-shrink-0 text-right"
                >
                  {item.coins}
                </motion.div>
              </div>

              {/* Tooltip on hover */}
              {hoveredIndex === index && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute left-0 top-full mt-2 px-3 py-2 bg-warm-gray-800 border border-warm-gray-700 rounded-lg shadow-lg z-10"
                >
                  <div className="text-xs text-warm-gray-300 mb-1">{item.source}</div>
                  <div className="text-sm font-semibold text-kitchen-orange-400">
                    {item.coins} coins ({Math.round((item.coins / totalCoins) * 100)}%)
                  </div>
                </motion.div>
              )}
            </div>
          )
        })}

        {/* Total */}
        <div className="pt-4 mt-4 border-t border-warm-gray-700 flex items-center justify-between">
          <span className="text-sm font-semibold text-warm-gray-50">Total</span>
          <span className="text-lg font-bold text-kitchen-orange-400">
            {totalCoins} coins
          </span>
        </div>
      </div>
    </div>
  )
}
