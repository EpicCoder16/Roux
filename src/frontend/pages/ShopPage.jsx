import { useState } from 'react'
import { motion } from 'framer-motion'
import { Coins, Lightbulb, Shield, Zap, Clock, ChefHat, Award } from 'lucide-react'
import { shopItems } from '../mockData'
import RedeemCoinsCard from '../components/RedeemCoinsCard'
import { useToast } from '../contexts/ToastContext'
import { useAuth } from '../contexts/AuthContext'
import { spendCoins } from '../services/coins'

const iconMap = {
  '🛡️': Shield,
  '⚡': Zap,
  '⏰': Clock,
  '👨‍🍳': ChefHat,
  '🥇': Award,
}

export default function ShopPage() {
  const [items] = useState(shopItems)
  const { user, refreshUser } = useAuth()
  const { showToast } = useToast()
  
  // Coins come ONLY from auth.user.coins (single source of truth)
  const coins = user?.coins ?? 0

  const categories = {
    'streak_saver': 'Streak Protection',
    'boost': 'Boosts',
    'cosmetic': 'Cosmetics',
  }

  const groupedItems = items.reduce((acc, item) => {
    if (!acc[item.type]) {
      acc[item.type] = []
    }
    acc[item.type].push(item)
    return acc
  }, {})

  const handlePurchase = (item) => {
    const result = spendCoins(item.price)
    if (result.ok) {
      refreshUser() // Refresh auth state so coins update everywhere
      showToast(`Purchased ${item.name}!`, 'success')
      // This would be an API call later
      console.log(`Purchased: ${item.name}`)
    } else {
      showToast('Not enough coins!', 'error')
    }
  }

  const handleRedeem = (data) => {
    // Coins already deducted by RedeemCoinsCard via spendCoins
    refreshUser() // Refresh auth state so coins update everywhere
    showToast(`Redeemed ${data.coinAmount} coins for ${data.solAmount || 'SOL'}!`, 'success')
    console.log('Redemption successful:', data)
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-heading text-4xl font-bold text-warm-gray-50 mb-3">
              Shop
            </h1>
            <p className="text-warm-gray-400 text-lg">
              Spend your coins on helpful items and boosts
            </p>
          </div>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.5, type: "spring" }}
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-3 bg-warm-gray-800 rounded-lg px-6 py-3 border border-warm-gray-700"
          >
            <motion.div
              animate={{ rotate: [0, 15, -15, 15, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 2 }}
            >
              <Coins className="w-6 h-6 text-kitchen-orange-400" />
            </motion.div>
            <span className="font-heading text-2xl font-semibold text-warm-gray-50">
              {coins}
            </span>
          </motion.div>
        </div>

        {Object.entries(groupedItems).map(([type, typeItems], categoryIndex) => (
          <motion.div 
            key={type} 
            className="mb-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: categoryIndex * 0.2 }}
          >
            <motion.h2 
              className="font-heading text-2xl font-semibold text-warm-gray-50 mb-4"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: categoryIndex * 0.2 + 0.1 }}
            >
              {categories[type]}
            </motion.h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {typeItems.map((item, itemIndex) => {
                const canAfford = coins >= item.price
                const globalIndex = categoryIndex * 10 + itemIndex
                
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 40, scale: 0.9 }}
                    animate={{ opacity: canAfford ? 1 : 0.6, y: 0, scale: 1 }}
                    transition={{ 
                      duration: 0.5, 
                      delay: categoryIndex * 0.2 + itemIndex * 0.1,
                      type: "spring",
                      stiffness: 100,
                      damping: 15
                    }}
                    whileHover={canAfford ? { 
                      y: -10, 
                      scale: 1.03,
                      transition: { duration: 0.3 }
                    } : {}}
                    whileTap={{ scale: 0.97 }}
                    className={`card-soft p-6 ${canAfford ? 'hover:shadow-soft-lg cursor-pointer' : 'opacity-60'}`}
                  >
                    <motion.div 
                      className="mb-4"
                      whileHover={{ 
                        scale: 1.2, 
                        rotate: [0, -10, 10, -10, 0],
                        transition: { duration: 0.5 }
                      }}
                    >
                      {(() => {
                        const IconComponent = iconMap[item.icon]
                        return IconComponent ? (
                          <IconComponent className="w-12 h-12 text-kitchen-orange-500" />
                        ) : (
                          <span className="text-4xl">{item.icon}</span>
                        )
                      })()}
                    </motion.div>
                    <motion.h3 
                      className="font-heading text-lg font-semibold text-warm-gray-50 mb-2"
                      whileHover={{ x: 4, color: canAfford ? '#f97316' : undefined }}
                      transition={{ duration: 0.2 }}
                    >
                      {item.name}
                    </motion.h3>
                    <p className="text-sm text-warm-gray-400 mb-4">
                      {item.description}
                    </p>
                    <div className="flex items-center justify-between pt-4 border-t border-warm-gray-700">
                      <motion.div 
                        className="flex items-center gap-2"
                        whileHover={canAfford ? { scale: 1.1 } : {}}
                        transition={{ type: "spring", stiffness: 400, damping: 10 }}
                      >
                        <motion.div
                          animate={canAfford ? { 
                            rotate: [0, 15, -15, 0],
                            scale: [1, 1.2, 1]
                          } : {}}
                          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                        >
                          <Coins className={`w-4 h-4 ${canAfford ? 'text-kitchen-orange-400' : 'text-warm-gray-500'}`} />
                        </motion.div>
                        <span className={`font-semibold ${canAfford ? 'text-warm-gray-50' : 'text-warm-gray-500'}`}>
                          {item.price}
                        </span>
                      </motion.div>
                      <motion.button
                        onClick={() => handlePurchase(item)}
                        disabled={!canAfford}
                        whileHover={canAfford ? { 
                          scale: 1.05, 
                          boxShadow: "0 8px 25px rgba(249, 115, 22, 0.4)",
                          y: -2
                        } : {}}
                        whileTap={canAfford ? { scale: 0.95 } : {}}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                          canAfford
                            ? 'bg-kitchen-orange-500 hover:bg-kitchen-orange-600 text-white shadow-soft'
                            : 'bg-warm-gray-700 text-warm-gray-500 cursor-not-allowed'
                        }`}
                      >
                        Buy
                      </motion.button>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        ))}

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          whileHover={{ scale: 1.02, y: -4 }}
          className="card-soft p-6 bg-kitchen-orange-500/10 border-kitchen-orange-500/30"
        >
          <motion.p 
            className="text-warm-gray-300 flex items-center gap-2"
            animate={{ opacity: [1, 0.8, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Lightbulb className="w-5 h-5 text-kitchen-orange-400 flex-shrink-0" />
            <span><strong>Tip:</strong> Earn coins by completing quests and cooking community recipes. 
            Use them to enhance your cooking journey!</span>
          </motion.p>
        </motion.div>

        {/* Solana Redemption Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="mt-10"
        >
          <RedeemCoinsCard 
            exchangeRate={10000}
            onRedeem={handleRedeem}
          />
        </motion.div>
      </div>
    </div>
  )
}