import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CreditCard, Lock } from 'lucide-react'
import { purchasePlan, getPlanDetails } from '../services/billingService'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import RightPanel from '../components/RightPanel'

export default function CheckoutPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user, updateUser } = useAuth()
  const { showToast } = useToast()
  
  const planParam = searchParams.get('plan') || 'premium'
  const planDetails = getPlanDetails(planParam)

  const [formData, setFormData] = useState({
    name: user?.name || user?.email?.split('@')[0] || '',
    email: user?.email || '',
    cardNumber: '',
    expiry: '',
    cvc: '',
    zip: '',
  })
  const [errors, setErrors] = useState({})
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    if (planParam !== 'premium' && planParam !== 'legendary') {
      navigate('/pricing')
    }
  }, [planParam, navigate])

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const formatCardNumber = (value) => {
    const cleaned = value.replace(/\s/g, '')
    const match = cleaned.match(/.{1,4}/g) || []
    return match.join(' ').substring(0, 19)
  }

  const formatExpiry = (value) => {
    const cleaned = value.replace(/\D/g, '')
    if (cleaned.length >= 2) {
      return cleaned.substring(0, 2) + '/' + cleaned.substring(2, 4)
    }
    return cleaned
  }

  const validate = () => {
    const newErrors = {}

    if (!formData.name.trim()) newErrors.name = 'Name is required'
    if (!formData.email.trim() || !formData.email.includes('@')) {
      newErrors.email = 'Valid email is required'
    }
    if (!formData.cardNumber.replace(/\s/g, '').match(/^\d{16}$/)) {
      newErrors.cardNumber = 'Card number must be 16 digits'
    }
    if (!formData.expiry.match(/^\d{2}\/\d{2}$/)) {
      newErrors.expiry = 'Expiry must be MM/YY'
    }
    if (!formData.cvc.match(/^\d{3,4}$/)) {
      newErrors.cvc = 'CVC must be 3-4 digits'
    }
    if (!formData.zip.match(/^\d{5}(-\d{4})?$/)) {
      newErrors.zip = 'ZIP code is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validate()) {
      return
    }

    setProcessing(true)

    try {
      const updatedUser = await purchasePlan(planParam)
      updateUser(updatedUser)
      
      showToast(`You're ${planDetails.name} now!`, 'success')
      navigate('/profile')
    } catch (error) {
      showToast('Purchase failed. Please try again.', 'error')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 ml-64">
        <div className="p-8">
          <div className="max-w-2xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <button
                onClick={() => navigate('/pricing')}
                className="text-sm text-warm-gray-400 hover:text-warm-gray-200 mb-4 inline-flex items-center gap-2"
              >
                ← Back to pricing
              </button>
              <h1 className="font-heading text-4xl font-bold text-warm-gray-50 mb-2">
                Checkout
              </h1>
              <p className="text-warm-gray-400">
                Secure checkout - powered by Stripe (test mode)
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Order summary */}
              <div className="card-soft p-6 mb-6">
                <h2 className="font-heading text-xl font-semibold text-warm-gray-50 mb-4">
                  Order Summary
                </h2>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-warm-gray-300">{planDetails.name} Plan</span>
                  <span className="font-semibold text-warm-gray-50">
                    ${planDetails.price}/month
                  </span>
                </div>
                <p className="text-sm text-warm-gray-400">Billed monthly</p>
              </div>

              {/* Contact info */}
              <div className="card-soft p-6 space-y-4">
                <h2 className="font-heading text-xl font-semibold text-warm-gray-50 mb-4">
                  Contact Information
                </h2>

                <div>
                  <label className="block text-sm font-medium text-warm-gray-300 mb-2">
                    Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    className={`w-full px-4 py-3 bg-warm-gray-800 border rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500 ${
                      errors.name ? 'border-red-500' : 'border-warm-gray-700'
                    }`}
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-400">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-warm-gray-300 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    className={`w-full px-4 py-3 bg-warm-gray-800 border rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500 ${
                      errors.email ? 'border-red-500' : 'border-warm-gray-700'
                    }`}
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-400">{errors.email}</p>
                  )}
                </div>
              </div>

              {/* Payment */}
              <div className="card-soft p-6 space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <CreditCard className="w-5 h-5 text-kitchen-orange-400" />
                  <h2 className="font-heading text-xl font-semibold text-warm-gray-50">
                    Payment Information
                  </h2>
                </div>

                <div>
                  <label className="block text-sm font-medium text-warm-gray-300 mb-2">
                    Card Number
                  </label>
                  <input
                    type="text"
                    value={formData.cardNumber}
                    onChange={(e) => updateField('cardNumber', formatCardNumber(e.target.value))}
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                    className={`w-full px-4 py-3 bg-warm-gray-800 border rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500 ${
                      errors.cardNumber ? 'border-red-500' : 'border-warm-gray-700'
                    }`}
                  />
                  {errors.cardNumber && (
                    <p className="mt-1 text-sm text-red-400">{errors.cardNumber}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-warm-gray-300 mb-2">
                      Expiry
                    </label>
                    <input
                      type="text"
                      value={formData.expiry}
                      onChange={(e) => updateField('expiry', formatExpiry(e.target.value))}
                      placeholder="MM/YY"
                      maxLength={5}
                      className={`w-full px-4 py-3 bg-warm-gray-800 border rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500 ${
                        errors.expiry ? 'border-red-500' : 'border-warm-gray-700'
                      }`}
                    />
                    {errors.expiry && (
                      <p className="mt-1 text-sm text-red-400">{errors.expiry}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-warm-gray-300 mb-2">
                      CVC
                    </label>
                    <input
                      type="text"
                      value={formData.cvc}
                      onChange={(e) => updateField('cvc', e.target.value.replace(/\D/g, '').substring(0, 4))}
                      placeholder="123"
                      maxLength={4}
                      className={`w-full px-4 py-3 bg-warm-gray-800 border rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500 ${
                        errors.cvc ? 'border-red-500' : 'border-warm-gray-700'
                      }`}
                    />
                    {errors.cvc && (
                      <p className="mt-1 text-sm text-red-400">{errors.cvc}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-warm-gray-300 mb-2">
                    ZIP Code
                  </label>
                  <input
                    type="text"
                    value={formData.zip}
                    onChange={(e) => updateField('zip', e.target.value.replace(/\D/g, '').substring(0, 10))}
                    placeholder="12345"
                    className={`w-full px-4 py-3 bg-warm-gray-800 border rounded-lg text-warm-gray-50 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500 ${
                      errors.zip ? 'border-red-500' : 'border-warm-gray-700'
                    }`}
                  />
                  {errors.zip && (
                    <p className="mt-1 text-sm text-red-400">{errors.zip}</p>
                  )}
                </div>
              </div>

              {/* Submit */}
              <div className="flex items-center gap-3 p-4 bg-warm-gray-800/50 rounded-lg border border-warm-gray-700">
                <Lock className="w-5 h-5 text-kitchen-orange-400" />
                <span className="text-sm text-warm-gray-400">
                  Your payment information is encrypted and secure
                </span>
              </div>

              <button
                type="submit"
                disabled={processing}
                className="w-full btn-primary py-4 text-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {processing ? 'Processing...' : 'Purchase'}
              </button>
            </form>
          </div>
        </div>
      </div>

      <RightPanel />
    </div>
  )
}
