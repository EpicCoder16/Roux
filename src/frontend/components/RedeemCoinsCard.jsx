import { useState } from 'react'
import { motion } from 'framer-motion'
import { Coins, Wallet, ExternalLink, AlertCircle, CheckCircle2, X } from 'lucide-react'
import { useSolanaWallet } from '../contexts/SolanaWalletContext'
import { apiFetch } from '../utils/api'
import { useAuth } from '../contexts/AuthContext'
import { spendCoins, addCoins } from '../services/coins'

/**
 * RedeemCoinsCard - Component for redeeming coins for SOL
 * 
 * Props:
 * - currentCoins: number (user's current coin balance)
 * - onRedeem: function (callback after successful redemption)
 * - exchangeRate: number (coins per SOL, e.g., 10000 means 10000 coins = 1 SOL)
 * 
 * This component handles:
 * - Wallet connection
 * - Coin amount input
 * - SOL calculation
 * - API call to backend for redemption
 */

export default function RedeemCoinsCard({ 
  currentCoins = null, // If null, use auth.user.coins
  onRedeem = () => {},
  exchangeRate = 10000 // Default: 10000 coins = 1 SOL
}) {
  const { user, refreshUser } = useAuth()
  const { walletAddress, isConnected, connectWallet, disconnectWallet, isPhantomInstalled } = useSolanaWallet()
  
  // Use auth.user.coins if currentCoins not provided
  const coins = currentCoins ?? (user?.coins ?? 0)
  const [coinAmount, setCoinAmount] = useState('')
  const [isRedeeming, setIsRedeeming] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  // Calculate SOL amount
  const solAmount = coinAmount ? (parseFloat(coinAmount) / exchangeRate).toFixed(6) : '0'

  // Validate coin amount
  const isValidAmount = coinAmount && parseFloat(coinAmount) > 0 && parseFloat(coinAmount) <= coins
  const canRedeem = isConnected && isValidAmount && !isRedeeming

  const handleMaxClick = () => {
    setCoinAmount(coins.toString())
  }

  const handleRedeem = async () => {
    if (!canRedeem) return

    setError(null)
    setSuccess(false)
    setIsRedeeming(true)

    const redeemedCoinAmount = parseFloat(coinAmount)
    
    // Deduct coins immediately (coins service is source of truth)
    const result = spendCoins(redeemedCoinAmount)
    if (!result.ok) {
      setError('Insufficient coins')
      setIsRedeeming(false)
      return
    }

    try {
      // Use the correct endpoint: /api/withdrawals/request
      const data = await apiFetch('/api/withdrawals/request', {
        method: 'POST',
        body: JSON.stringify({
          walletAddress,
          coinAmount: redeemedCoinAmount,
        }),
      })

      setSuccess(true)
      setCoinAmount('')
      refreshUser() // Refresh auth state so coins update everywhere
      // Notify parent (coins already deducted by spendCoins)
      onRedeem({ ...data, coinAmount: redeemedCoinAmount, solAmount })
      
      // Reset success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      // Restore coins if API call failed
      addCoins(redeemedCoinAmount)
      refreshUser()
      setError(err.message || 'Failed to redeem coins. Please try again.')
    } finally {
      setIsRedeeming(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="card-soft p-6 bg-gradient-to-br from-purple-900/20 to-blue-900/20 border-purple-500/30"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-purple-500/20 rounded-lg">
          <Wallet className="w-6 h-6 text-purple-400" />
        </div>
        <div>
          <h3 className="font-heading text-lg font-semibold text-warm-gray-50">
            Redeem Coins for SOL
          </h3>
          <p className="text-sm text-warm-gray-400">
            Convert your cooking coins to Solana
          </p>
        </div>
      </div>

      {/* Wallet Connection Status */}
      {!isConnected && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mb-4 p-3 bg-warm-gray-800/50 rounded-lg border border-warm-gray-700"
        >
          <p className="text-sm text-warm-gray-300 mb-3">
            Connect your Phantom wallet to redeem coins
          </p>
          {!isPhantomInstalled && (
            <a
              href="https://phantom.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-purple-400 hover:text-purple-300 flex items-center gap-1"
            >
              Install Phantom Wallet <ExternalLink className="w-3 h-3" />
            </a>
          )}
          <motion.button
            onClick={connectWallet}
            disabled={!isPhantomInstalled}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`mt-2 w-full px-4 py-2 rounded-lg font-medium transition-all ${
              isPhantomInstalled
                ? 'bg-purple-600 hover:bg-purple-700 text-white'
                : 'bg-warm-gray-700 text-warm-gray-500 cursor-not-allowed'
            }`}
          >
            Connect Wallet
          </motion.button>
        </motion.div>
      )}

      {isConnected && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-4 p-3 bg-green-900/20 rounded-lg border border-green-500/30"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              <p className="text-sm text-green-400">
                Connected: {walletAddress.slice(0, 4)}...{walletAddress.slice(-4)}
              </p>
            </div>
            <motion.button
              onClick={disconnectWallet}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="p-1.5 hover:bg-red-900/30 rounded-lg transition-colors group"
              title="Disconnect wallet"
            >
              <X className="w-4 h-4 text-green-400 group-hover:text-red-400 transition-colors" />
            </motion.button>
          </div>
        </motion.div>
      )}

      {/* Coin Input */}
      {isConnected && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-warm-gray-300 mb-2">
              Coins to Redeem
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                min="1"
                max={coins}
                value={coinAmount}
                onChange={(e) => {
                  const value = e.target.value
                  if (value === '' || (parseFloat(value) >= 0 && parseFloat(value) <= coins)) {
                    setCoinAmount(value)
                    setError(null)
                  }
                }}
                placeholder="Enter amount"
                className="flex-1 px-4 py-2 bg-warm-gray-800 border border-warm-gray-700 rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <motion.button
                onClick={handleMaxClick}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2 bg-warm-gray-700 hover:bg-warm-gray-600 text-warm-gray-300 rounded-lg text-sm font-medium"
              >
                Max
              </motion.button>
            </div>
            <p className="mt-1 text-xs text-warm-gray-500">
              Available: {coins.toLocaleString()} coins
            </p>
          </div>

          {/* SOL Amount Display */}
          {coinAmount && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-warm-gray-800/50 rounded-lg border border-warm-gray-700"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-warm-gray-400">You will receive:</span>
                <span className="text-lg font-bold text-purple-400">{solAmount} SOL</span>
              </div>
              <p className="mt-1 text-xs text-warm-gray-500">
                Exchange rate: 1 SOL = {exchangeRate.toLocaleString()} coins
              </p>
            </motion.div>
          )}

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 bg-red-900/20 border border-red-500/30 rounded-lg flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 text-red-400" />
              <p className="text-sm text-red-400">{error}</p>
            </motion.div>
          )}

          {/* Success Message */}
          {success && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 bg-green-900/20 border border-green-500/30 rounded-lg flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              <p className="text-sm text-green-400">
                Success! Your coins have been redeemed. Check your wallet for SOL.
              </p>
            </motion.div>
          )}

          {/* Redeem Button */}
          <motion.button
            onClick={handleRedeem}
            disabled={!canRedeem}
            whileHover={canRedeem ? { scale: 1.02 } : {}}
            whileTap={canRedeem ? { scale: 0.98 } : {}}
            className={`w-full px-4 py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
              canRedeem
                ? 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-lg'
                : 'bg-warm-gray-700 text-warm-gray-500 cursor-not-allowed'
            }`}
          >
            {isRedeeming ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                />
                Processing...
              </>
            ) : (
              <>
                <Coins className="w-5 h-5" />
                Redeem for {solAmount || '0'} SOL
              </>
            )}
          </motion.button>
        </div>
      )}
    </motion.div>
  )
}
