import { Link, useLocation } from 'react-router-dom'
import { ChefHat, Flame, Users, ShoppingCart, User, LogOut, Crown, Calendar, Sparkles } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { getPlanDetails } from '../services/billingService'

// Primary navigation items (top section)
const primaryNavItems = [
  { path: '/cook', label: 'Cook', icon: ChefHat },
  { path: '/streak', label: 'Streak', icon: Flame },
  { path: '/community', label: 'Community', icon: Users },
  { path: '/meal-plan', label: 'Meal Plan', icon: Calendar },
  { path: '/shop', label: 'Shop', icon: ShoppingCart },
]

export default function Sidebar() {
  const location = useLocation()
  const { user, logout, isAuthenticated } = useAuth()
  const currentPlan = user?.plan || 'free'
  const planDetails = getPlanDetails(currentPlan)

  const handleLogout = () => {
    logout()
  }

  const isActive = (path) => {
    return location.pathname === path ||
      (path === '/cook' && location.pathname === '/') ||
      (path === '/community' && location.pathname === '/community') ||
      (path === '/meal-plan' && location.pathname === '/meal-plan') ||
      (path === '/pricing' && location.pathname === '/pricing') ||
      (path === '/profile' && location.pathname === '/profile')
  }

  return (
    <aside 
      className="fixed left-0 top-0 h-screen w-64 border-r border-warm-gray-700/50 flex flex-col z-50"
      style={{
        background: 'linear-gradient(to bottom, rgba(42, 40, 36, 0.95) 0%, rgba(31, 30, 27, 0.98) 100%)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <div className="p-6 border-b border-warm-gray-700/50">
        <Link to="/">
          <h1 className="text-2xl font-heading font-bold text-kitchen-orange-500 hover:text-kitchen-orange-400 transition-colors cursor-pointer">
            roux
          </h1>
        </Link>
      </div>

      {/* Primary Navigation Section */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {primaryNavItems.map((item) => {
          const itemIsActive = isActive(item.path)
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`relative flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                itemIsActive
                  ? 'bg-warm-gray-700/60 text-kitchen-orange-400'
                  : 'text-warm-gray-300 hover:bg-warm-gray-700/40 hover:text-warm-gray-100'
              }`}
              style={{
                transform: itemIsActive ? 'translateX(2px)' : 'translateX(0)',
                boxShadow: itemIsActive 
                  ? '0 2px 8px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.03)' 
                  : 'none',
              }}
            >
              {/* Active item left glow bar */}
              {itemIsActive && (
                <div 
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full"
                  style={{
                    background: 'linear-gradient(to right, rgba(249, 115, 22, 0.8), rgba(249, 115, 22, 0.4))',
                    boxShadow: '0 0 12px rgba(249, 115, 22, 0.6)',
                  }}
                />
              )}
              {item.icon && (
                <item.icon 
                  className={`w-5 h-5 ${itemIsActive ? 'text-kitchen-orange-400' : 'text-warm-gray-300'}`}
                />
              )}
              <span className="font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Divider between sections */}
      <div className="border-t border-warm-gray-700/50 mx-4"></div>

      {/* Account & Billing Section (bottom) */}
      <div className="p-4 space-y-2 border-t border-warm-gray-700/30">
        {/* Upgrade Button - Premium Styling */}
        <Link
          to="/pricing"
          className={`relative flex items-center gap-3 px-4 py-3 rounded-full transition-all duration-200 font-medium ${
            isActive('/pricing')
              ? 'text-white'
              : 'text-white'
          }`}
          style={{
            background: currentPlan === 'free'
              ? 'linear-gradient(135deg, rgba(249, 115, 22, 0.9) 0%, rgba(234, 88, 12, 0.9) 100%)'
              : currentPlan === 'premium'
              ? 'linear-gradient(135deg, rgba(249, 115, 22, 0.7) 0%, rgba(234, 88, 12, 0.7) 100%)'
              : 'linear-gradient(135deg, rgba(251, 146, 60, 0.8) 0%, rgba(249, 115, 22, 0.8) 100%)',
            boxShadow: isActive('/pricing')
              ? '0 4px 12px rgba(249, 115, 22, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 0 20px rgba(249, 115, 22, 0.3)'
              : '0 2px 8px rgba(249, 115, 22, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
            transform: isActive('/pricing') ? 'scale(0.98)' : 'scale(1)',
          }}
          onMouseEnter={(e) => {
            if (!isActive('/pricing')) {
              e.currentTarget.style.boxShadow = '0 4px 16px rgba(249, 115, 22, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 0 24px rgba(249, 115, 22, 0.4)'
              e.currentTarget.style.transform = 'scale(1.02)'
            }
          }}
          onMouseLeave={(e) => {
            if (!isActive('/pricing')) {
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(249, 115, 22, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.15)'
              e.currentTarget.style.transform = 'scale(1)'
            }
          }}
        >
          {currentPlan === 'free' ? (
            <>
              <Sparkles className="w-5 h-5" />
              <span>Upgrade</span>
            </>
          ) : (
            <>
              <Crown className="w-5 h-5" />
              <span>{planDetails.name}</span>
            </>
          )}
        </Link>

        {/* Profile Button - Subtle styling */}
        <Link
          to="/profile"
          className={`relative flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
            isActive('/profile')
              ? 'bg-warm-gray-700/60 text-kitchen-orange-400'
              : 'text-warm-gray-300 hover:bg-warm-gray-700/40 hover:text-warm-gray-100'
          }`}
          style={{
            transform: isActive('/profile') ? 'translateX(2px)' : 'translateX(0)',
            boxShadow: isActive('/profile') 
              ? '0 2px 8px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.03)' 
              : 'none',
          }}
        >
          {isActive('/profile') && (
            <div 
              className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full"
              style={{
                background: 'linear-gradient(to right, rgba(249, 115, 22, 0.8), rgba(249, 115, 22, 0.4))',
                boxShadow: '0 0 12px rgba(249, 115, 22, 0.6)',
              }}
            />
          )}
          <div className="flex items-center gap-3 flex-1">
            {user?.avatarUrl ? (
              <img 
                src={user.avatarUrl} 
                alt={user.name || 'User'} 
                className="w-6 h-6 rounded-full object-cover"
              />
            ) : (
              <User className="w-5 h-5" />
            )}
            <span className="font-medium">Profile</span>
          </div>
        </Link>

        {/* Logout Button */}
        {isAuthenticated && (
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-warm-gray-300 hover:bg-warm-gray-700/40 hover:text-warm-gray-100 transition-all duration-200"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-warm-gray-700/30">
        <div className="text-xs text-warm-gray-400 text-center">
          Cook. Earn. Grow.
        </div>
      </div>
    </aside>
  )
}