import { motion } from 'framer-motion'
import { useState } from 'react'
import { ChefHat, Clock, UtensilsCrossed, Coins } from 'lucide-react'
import chiliGarlicChickenImage from '../assets/Chili-Garlic-Chicken-2-3.jpg'
import mariaImage from '../assets/maria.png'

function DrawBorder({ on, variant = 'normal' }) {
  // Match your card rounding. Tweak these two numbers only if you change rounded-* on the card.
  const rx = variant === 'today' ? 18 : 14
  const strokeWidth = 2
  // Offset the path so the inner edge of the stroke aligns with the card border
  // Since stroke is centered on path, we offset inward by ~0.3% to account for stroke width
  const offset = 0.3

  return (
    <div className="absolute inset-0 pointer-events-none overflow-visible z-[1]">
      <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <motion.rect
          x={offset}
          y={offset}
          width={100 - offset * 2}
          height={100 - offset * 2}
          rx={rx}
          ry={rx}
          fill="none"
          stroke="rgb(249, 115, 22)"
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength="1"
          strokeDasharray="1"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{
            pathLength: on ? 1 : 0,
            opacity: on ? 1 : 0,
          }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
          style={{
            filter: 'drop-shadow(0 0 8px rgba(249, 115, 22, 0.65))',
          }}
        />
      </svg>
    </div>
  )
}

export default function QuestCard({ recipe, onCook, index = 0 }) {
  const difficultyColors = {
    Beginner: 'text-green-400 bg-green-400/10',
    Easy: 'text-blue-400 bg-blue-400/10',
    Medium: 'text-yellow-400 bg-yellow-400/10',
    Hard: 'text-red-400 bg-red-400/10',
  }

  const [isHovered, setIsHovered] = useState(false)
  const [ripples, setRipples] = useState([])
  
  // Generate steam particles for hover animation
  const steamParticles = Array.from({ length: 5 }, (_, i) => ({
    id: i,
    delay: i * 0.2,
    offset: (Math.random() - 0.5) * 20,
  }))

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const newRipple = { id: Date.now() + Math.random(), x, y }
    setRipples((prev) => [...prev, newRipple])

    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== newRipple.id))
    }, 600)

    onCook?.(recipe)
  }

  const isToday = !!recipe.isTodayQuest

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        delay: index * 0.1,
        ease: [0.23, 1, 0.32, 1],
      }}
      whileHover={{
        y: -6,
        scale: 1.02,
        transition: { duration: 0.2, ease: [0.23, 1, 0.32, 1] },
      }}
      className="relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.div
        onClick={handleClick}
        className={`
          card-soft p-6 cursor-pointer group relative overflow-hidden
          ${isToday ? 'border-kitchen-orange-500/50 bg-kitchen-orange-500/5' : ''}
        `}
        style={{
          background: isToday
            ? 'linear-gradient(135deg, rgba(249, 115, 22, 0.05) 0%, rgba(15, 23, 42, 0.9) 100%)'
            : 'linear-gradient(135deg, rgba(31, 30, 27, 0.9) 0%, rgba(53, 51, 46, 0.9) 100%)',
        }}
        whileTap={{ scale: 0.98 }}
      >
        {/* Hover glow effect */}
        <motion.div
          className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(249, 115, 22, 0.15) 0%, transparent 70%)',
          }}
          transition={{ duration: 0.3 }}
        />

        {/* Border draw animation */}
        <DrawBorder on={isHovered} variant={isToday ? 'today' : 'normal'} />

        {/* Click ripple effects */}
        {ripples.map((r) => (
          <motion.div
            key={r.id}
            className="absolute rounded-full bg-kitchen-orange-400/40 pointer-events-none"
            style={{
              left: r.x,
              top: r.y,
              width: 20,
              height: 20,
              x: -10,
              y: -10,
            }}
            animate={{ scale: [0, 15], opacity: [0.6, 0] }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        ))}

        {/* Inner shadow */}
        <div
          className="absolute inset-0 rounded-xl pointer-events-none"
          style={{
            boxShadow:
              'inset 0 1px 0 rgba(255, 255, 255, 0.05), inset 0 -1px 0 rgba(0, 0, 0, 0.2)',
          }}
        />

        {isToday && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 + 0.3 }}
            className="flex items-center gap-2 mb-4 relative z-10"
          >
            <span className="text-xs font-medium text-kitchen-orange-400 bg-kitchen-orange-500/20 px-3 py-1 rounded-full border border-kitchen-orange-500/30">
              Today's Quest
            </span>
          </motion.div>
        )}

        <div className="relative z-10">
          {/* Recipe Image with vignette */}
          <motion.div
            className="w-full h-48 mb-4 rounded-lg overflow-hidden bg-warm-gray-700/50 relative"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: index * 0.1 + 0.2 }}
          >
            {isToday ? (
              <img
                src={chiliGarlicChickenImage}
                alt={recipe.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-warm-gray-700/80 to-warm-gray-800/80">
                <div className="text-center">
                  <UtensilsCrossed className="w-12 h-12 mb-2 opacity-40 text-warm-gray-500 mx-auto" />
                  <div className="text-xs text-warm-gray-500">Recipe Image</div>
                </div>
              </div>
            )}

            {/* Top and bottom vignette */}
            <div 
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `
                  radial-gradient(ellipse at center top, transparent 0%, rgba(0, 0, 0, 0.4) 100%),
                  radial-gradient(ellipse at center bottom, transparent 0%, rgba(0, 0, 0, 0.5) 100%)
                `,
              }}
            />
            
            {/* Steam overlay animation on hover */}
            {isHovered && (
              <div className="absolute inset-0 pointer-events-none">
                {steamParticles.map((particle) => (
                  <motion.div
                    key={particle.id}
                    className="steam-particle"
                    style={{
                      left: `${30 + particle.id * 15}%`,
                      bottom: '10%',
                      width: '20px',
                      height: '20px',
                      '--steam-offset': particle.offset,
                    }}
                    initial={{ opacity: 0 }}
                    animate={{ 
                      opacity: [0, 0.4, 0],
                      y: [0, -40, -60],
                      x: [0, particle.offset, particle.offset * 1.5],
                      scale: [0.8, 1.2, 1.4],
                    }}
                    transition={{
                      duration: 3,
                      delay: particle.delay,
                      repeat: Infinity,
                      ease: 'easeOut',
                    }}
                  />
                ))}
              </div>
            )}

            <motion.div
              className="absolute inset-0 bg-kitchen-orange-500/10"
              initial={{ opacity: 0 }}
              animate={{ opacity: isHovered ? 1 : 0 }}
              transition={{ duration: 0.3 }}
            />
          </motion.div>

          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h3 className="recipe-title text-2xl font-semibold text-warm-gray-50 mb-2 group-hover:text-kitchen-orange-400 transition-colors">
                {recipe.title}
              </h3>

              <div className="flex items-center gap-3 mb-3">
                {recipe.creator.name === '@maria' ? (
                  <img 
                    src={mariaImage} 
                    alt={recipe.creator.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-kitchen-orange-500/20 flex items-center justify-center text-warm-gray-50 font-medium text-sm">
                    {recipe.creator.avatar}
                  </div>
                )}
                <span className="text-sm text-warm-gray-400">
                  by {recipe.creator.name}
                </span>

                {recipe.creator.name === 'Roux' && (
                  <span className="text-xs text-warm-gray-500 bg-warm-gray-700 px-2 py-0.5 rounded">
                    Official
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            <motion.span
              whileHover={{ y: -2, scale: 1.05 }}
              className="text-xs text-warm-gray-300 bg-warm-gray-700 px-2 py-1 rounded flex items-center gap-1"
            >
              <Clock className="w-3 h-3" />
              {recipe.timeMinutes} min
            </motion.span>

            <motion.span
              whileHover={{ y: -2, scale: 1.05 }}
              className={`text-xs px-2 py-1 rounded ${
                difficultyColors[recipe.difficulty] || difficultyColors.Easy
              }`}
            >
              {recipe.difficulty}
            </motion.span>

            <motion.span
              whileHover={{ y: -2, scale: 1.05 }}
              className="text-xs text-warm-gray-300 bg-warm-gray-700 px-2 py-1 rounded flex items-center gap-1"
            >
              <UtensilsCrossed className="w-3 h-3" />
              {recipe.cookedCount.toLocaleString()} cooks
            </motion.span>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-warm-gray-700">
            <div className="flex items-center gap-2">
              <Coins className="w-4 h-4 text-kitchen-orange-400" />
              <span className="font-semibold text-warm-gray-50">
                {recipe.coinReward} coins
              </span>
            </div>

            <motion.button
              onClick={(e) => {
                e.stopPropagation()
                onCook?.(recipe)
              }}
              whileHover={{
                scale: 1.05,
                y: -2,
                boxShadow: '0 8px 24px rgba(249, 115, 22, 0.5)',
              }}
              whileTap={{ scale: 0.98 }}
              className="text-sm relative overflow-hidden px-6 py-3 rounded-lg font-medium text-white transition-all duration-200"
              style={{
                background: 'linear-gradient(to bottom, #fb923c, #f97316)',
                boxShadow: '0 4px 16px rgba(249, 115, 22, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
              }}
            >
              {/* Inner highlight */}
              <div 
                className="absolute inset-0 rounded-lg pointer-events-none"
                style={{
                  background: 'linear-gradient(to bottom, rgba(255, 255, 255, 0.15) 0%, transparent 50%)',
                }}
              />

              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                initial={{ x: '-100%' }}
                whileHover={{ x: '100%' }}
                transition={{ duration: 0.6 }}
              />

              <span className="relative z-10 flex items-center gap-2">
                <ChefHat className="w-4 h-4" />
                Start Cooking
              </span>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
