import { motion } from 'framer-motion'
import { useState } from 'react'

/**
 * WeeklyActivityChart - Animated line/area chart showing cooking activity for the current week
 * 
 * Data structure expected:
 * weeklyData = [
 *   { day: 'Mon', recipes: 2 },
 *   { day: 'Tue', recipes: 3 },
 *   ...
 * ]
 * 
 * To adjust dummy data, modify the `weeklyData` prop or the default value in this component.
 * To disable animations, set animate={false} prop.
 */

export default function WeeklyActivityChart({ weeklyData = null }) {
  // Default dummy data - this week's cooking activity (Mon-Sun)
  const defaultData = [
    { day: 'Mon', recipes: 2 },
    { day: 'Tue', recipes: 3 },
    { day: 'Wed', recipes: 1 },
    { day: 'Thu', recipes: 4 },
    { day: 'Fri', recipes: 2 },
    { day: 'Sat', recipes: 5 },
    { day: 'Sun', recipes: 3 },
  ]

  const data = weeklyData || defaultData
  const [hoveredIndex, setHoveredIndex] = useState(null)

  // Chart dimensions - responsive to container
  // Account for card padding (p-6 = 24px on each side) and container padding
  const width = 280 // Reduced to fit within sidebar
  const height = 180
  const padding = { top: 20, right: 10, bottom: 30, left: 30 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom

  // Calculate max value for scaling
  const maxRecipes = Math.max(...data.map(d => d.recipes), 1)

  // Generate path coordinates
  const getX = (index) => (index / (data.length - 1)) * chartWidth + padding.left
  const getY = (value) => chartHeight - (value / maxRecipes) * chartHeight + padding.top

  // Create line path
  const linePath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(d.recipes)}`)
    .join(' ')

  // Create area path (closed path under the line)
  const areaPath = `${linePath} L ${getX(data.length - 1)} ${getY(0)} L ${getX(0)} ${getY(0)} Z`

  // Calculate initial path length for animation
  const pathLength = data.reduce((acc, d, i) => {
    if (i === 0) return 0
    const prevX = getX(i - 1)
    const prevY = getY(data[i - 1].recipes)
    const currX = getX(i)
    const currY = getY(d.recipes)
    const dist = Math.sqrt(Math.pow(currX - prevX, 2) + Math.pow(currY - prevY, 2))
    return acc + dist
  }, 0)

  return (
    <div className="card-soft p-4">
      <h3 className="font-heading font-semibold text-warm-gray-50 text-base mb-4">
        Weekly Activity
      </h3>
      
      <div className="relative w-full" style={{ maxWidth: `${width}px` }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet" style={{ maxWidth: '100%', height: 'auto' }}>
          {/* SVG Gradient Definitions */}
          <defs>
            <linearGradient id="weeklyActivityGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(249, 115, 22, 0.3)" />
              <stop offset="100%" stopColor="rgba(249, 115, 22, 0.05)" />
            </linearGradient>
            <linearGradient id="weeklyActivityLineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgb(249, 115, 22)" />
              <stop offset="100%" stopColor="rgb(212, 165, 116)" />
            </linearGradient>
          </defs>
          
          {/* Subtle grid lines - removed harsh gridlines per requirements */}

          {/* Area fill */}
          <motion.path
            d={areaPath}
            fill="url(#weeklyActivityGradient)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          />

          {/* Animated line with gradient */}
          <motion.path
            d={linePath}
            fill="none"
            stroke="url(#weeklyActivityLineGradient)"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{
              pathLength: { duration: 1.2, ease: [0.23, 1, 0.32, 1] },
              opacity: { duration: 0.6 }
            }}
          />

          {/* Data points with pulsing dots */}
          {data.map((d, i) => (
            <g key={i}>
              {/* Pulsing circle for active days */}
              {d.recipes > 0 && (
                <motion.circle
                  cx={getX(i)}
                  cy={getY(d.recipes)}
                  r={4}
                  fill="rgb(249, 115, 22)"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{
                    scale: [1, 1.5, 1],
                    opacity: [1, 0.6, 1],
                  }}
                  transition={{
                    delay: 1.2 + i * 0.1,
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut'
                  }}
                />
              )}
              
              {/* Hover indicator */}
              {hoveredIndex === i && (
                <motion.g
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <circle
                    cx={getX(i)}
                    cy={getY(d.recipes)}
                    r={6}
                    fill="rgb(249, 115, 22)"
                    opacity={0.3}
                  />
                  <circle
                    cx={getX(i)}
                    cy={getY(d.recipes)}
                    r={4}
                    fill="rgb(249, 115, 22)"
                  />
                </motion.g>
              )}

              {/* Invisible hover zone - constrained to chart area */}
              <rect
                x={Math.max(padding.left, getX(i) - 20)}
                y={padding.top}
                width={Math.min(40, getX(i) + 20 - Math.max(padding.left, getX(i) - 20))}
                height={chartHeight}
                fill="transparent"
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
              />

              {/* Day labels - ensure they stay within bounds */}
              <text
                x={getX(i)}
                y={height - padding.bottom + 12}
                textAnchor="middle"
                className="text-xs fill-warm-gray-400"
                style={{ fontSize: '10px' }}
              >
                {d.day}
              </text>
            </g>
          ))}

          {/* Tooltip on hover - ensure it stays within bounds */}
          {hoveredIndex !== null && (
            <motion.g
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <rect
                x={Math.max(padding.left, Math.min(getX(hoveredIndex) - 35, width - padding.right - 70))}
                y={Math.max(padding.top + 5, getY(data[hoveredIndex].recipes) - 35)}
                width={70}
                height={25}
                rx={4}
                fill="rgba(31, 30, 27, 0.95)"
                stroke="rgba(249, 115, 22, 0.5)"
                strokeWidth={1}
              />
              <text
                x={Math.max(padding.left + 35, Math.min(getX(hoveredIndex), width - padding.right - 35))}
                y={Math.max(padding.top + 22, getY(data[hoveredIndex].recipes) - 18)}
                textAnchor="middle"
                className="text-xs fill-warm-gray-50 font-semibold"
              >
                {data[hoveredIndex].recipes} recipe{data[hoveredIndex].recipes !== 1 ? 's' : ''}
              </text>
            </motion.g>
          )}
        </svg>
      </div>
    </div>
  )
}
