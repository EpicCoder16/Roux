import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Sparkles, Crown } from 'lucide-react'
import { motion } from 'framer-motion'
import { getPlanDetails } from '../services/billingService'
import { useAuth } from '../contexts/AuthContext'
import RightPanel from '../components/RightPanel'

export default function PricingPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [selectedPlan, setSelectedPlan] = useState('premium')
  const currentPlan = user?.plan || 'free'

  const premiumDetails = getPlanDetails('premium')
  const legendaryDetails = getPlanDetails('legendary')

  const handleContinue = () => {
    if (currentPlan === selectedPlan) {
      return // Can't purchase same plan
    }
    navigate(`/checkout?plan=${selectedPlan}`)
  }

  const canUpgrade = currentPlan === 'free' || (currentPlan === 'premium' && selectedPlan === 'legendary')

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 ml-64">
        <div className="p-8">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="text-center mb-12">
              <h1 className="font-heading text-5xl font-bold text-warm-gray-50 mb-4">
                Pricing on your terms
              </h1>
              <p className="text-warm-gray-400 text-lg max-w-2xl mx-auto">
                Unlock personalized nutrition planning, macro tracking, and meal plan generation powered by our recipe database.
              </p>
            </div>

            {/* Plan selector */}
            <div className="flex justify-center mb-8">
              <div className="inline-flex bg-warm-gray-800 p-1 rounded-lg border border-warm-gray-700">
                <button
                  onClick={() => setSelectedPlan('premium')}
                  className={`px-6 py-3 rounded-md font-medium transition-all ${
                    selectedPlan === 'premium'
                      ? 'bg-kitchen-orange-500 text-white'
                      : 'text-warm-gray-400 hover:text-warm-gray-200'
                  }`}
                >
                  Premium
                </button>
                <button
                  onClick={() => setSelectedPlan('legendary')}
                  className={`px-6 py-3 rounded-md font-medium transition-all ${
                    selectedPlan === 'legendary'
                      ? 'bg-kitchen-orange-500 text-white'
                      : 'text-warm-gray-400 hover:text-warm-gray-200'
                  }`}
                >
                  Legendary
                </button>
              </div>
            </div>

            {/* Plan card */}
            <motion.div
              key={selectedPlan}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="card-soft p-8 relative"
            >
              {/* Most popular badge */}
              {selectedPlan === 'legendary' && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-kitchen-orange-500 text-white px-4 py-1 rounded-full text-sm font-medium flex items-center gap-1">
                    <Sparkles className="w-4 h-4" />
                    Most Popular
                  </span>
                </div>
              )}

              {/* Current plan indicator */}
              {currentPlan === selectedPlan && (
                <div className="absolute top-6 right-6">
                  <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-medium border border-green-500/30">
                    Current Plan
                  </span>
                </div>
              )}

              <div className="flex items-start justify-between mb-6">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    {selectedPlan === 'legendary' ? (
                      <Crown className="w-8 h-8 text-kitchen-orange-500" />
                    ) : (
                      <Sparkles className="w-8 h-8 text-kitchen-orange-500" />
                    )}
                    <h2 className="font-heading text-3xl font-bold text-warm-gray-50">
                      {selectedPlan === 'premium' ? premiumDetails.name : legendaryDetails.name}
                    </h2>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-bold text-warm-gray-50">
                      ${selectedPlan === 'premium' ? premiumDetails.price : legendaryDetails.price}
                    </span>
                    <span className="text-warm-gray-400">/month</span>
                  </div>
                  <p className="text-sm text-warm-gray-400 mt-2">
                    {selectedPlan === 'premium' ? '7 meal plans per month' : '30 meal plans per month'}
                  </p>
                </div>
              </div>

              {/* Features */}
              <div className="space-y-4 mb-8">
                {(selectedPlan === 'premium' ? premiumDetails.features : legendaryDetails.features).map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-kitchen-orange-400 flex-shrink-0 mt-0.5" />
                    <span className="text-warm-gray-300">{feature}</span>
                  </div>
                ))}
              </div>

              {/* CTA */}
              <button
                onClick={handleContinue}
                disabled={currentPlan === selectedPlan || !canUpgrade}
                className={`w-full py-4 rounded-lg font-medium text-lg transition-all ${
                  currentPlan === selectedPlan || !canUpgrade
                    ? 'bg-warm-gray-700 text-warm-gray-500 cursor-not-allowed'
                    : 'btn-primary'
                }`}
              >
                {currentPlan === selectedPlan
                  ? 'Current Plan'
                  : currentPlan === 'premium' && selectedPlan === 'legendary'
                  ? 'Upgrade to Legendary'
                  : 'Get it now'}
              </button>
            </motion.div>
          </div>
        </div>
      </div>

      <RightPanel />
    </div>
  )
}
