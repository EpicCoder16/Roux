import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../contexts/AuthContext'
import { ChefHat } from 'lucide-react'

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState('login') // 'login' or 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signup, login } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      let result
      if (activeTab === 'signup') {
        if (!name.trim()) {
          setError('Name is required')
          setLoading(false)
          return
        }
        if (!email.trim()) {
          setError('Email is required')
          setLoading(false)
          return
        }
        if (!password) {
          setError('Password is required')
          setLoading(false)
          return
        }
        result = await signup(email.trim(), password, name.trim())
      } else {
        if (!email.trim()) {
          setError('Email is required')
          setLoading(false)
          return
        }
        if (!password) {
          setError('Password is required')
          setLoading(false)
          return
        }
        result = await login(email.trim(), password)
      }

      if (!result.success) {
        setError(result.error || 'Authentication failed')
      }
    } catch (err) {
      setError(err.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#1f1e1b] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-kitchen-orange-500/20 rounded-full mb-4">
            <ChefHat className="w-8 h-8 text-kitchen-orange-500" />
          </div>
          <h1 className="text-3xl font-heading font-bold text-warm-gray-50 mb-2">
            Roux
          </h1>
          <p className="text-warm-gray-400">
            Learn to cook the way Duolingo teaches languages
          </p>
        </div>

        {/* Tabs */}
        <div className="bg-warm-gray-800/50 backdrop-blur-sm rounded-xl border border-warm-gray-700/50 p-6 mb-6">
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => {
                setActiveTab('login')
                setError('')
              }}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                activeTab === 'login'
                  ? 'bg-kitchen-orange-500 text-white'
                  : 'text-warm-gray-400 hover:text-warm-gray-200'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => {
                setActiveTab('signup')
                setError('')
              }}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                activeTab === 'signup'
                  ? 'bg-kitchen-orange-500 text-white'
                  : 'text-warm-gray-400 hover:text-warm-gray-200'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-warm-gray-300 mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 bg-warm-gray-900 border border-warm-gray-700 rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500"
                placeholder="Enter your email"
                required
              />
            </div>

            {activeTab === 'signup' && (
              <div>
                <label className="block text-sm font-medium text-warm-gray-300 mb-2">
                  Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 bg-warm-gray-900 border border-warm-gray-700 rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500"
                  placeholder="Enter your name"
                  required={activeTab === 'signup'}
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-warm-gray-300 mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 bg-warm-gray-900 border border-warm-gray-700 rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500"
                placeholder="Enter your password"
                required
              />
            </div>

            {error && (
              <div className="p-3 bg-red-900/20 border border-red-500/30 rounded-lg text-red-400 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-kitchen-orange-500 hover:bg-kitchen-orange-600 text-white font-semibold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Loading...' : activeTab === 'signup' ? 'Sign Up' : 'Login'}
            </button>
          </form>
        </div>

        {/* Info */}
        <p className="text-center text-sm text-warm-gray-500">
          {activeTab === 'signup'
            ? 'Create an account to start your cooking journey'
            : 'Welcome back! Continue your cooking journey'}
        </p>
      </motion.div>
    </div>
  )
}
