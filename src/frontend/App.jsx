import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ToastProvider } from './contexts/ToastContext'
import Sidebar from './components/Sidebar'
import ProtectedRoute from './components/ProtectedRoute'
import LandingPage from './pages/LandingPage'
import AuthPage from './pages/AuthPage'
import CookPage from './pages/CookPage'
import StreakPage from './pages/StreakPage'
import CommunityPage from './pages/CommunityPage'
import PublishRecipePage from './pages/PublishRecipePage'
import EditRecipePage from './pages/EditRecipePage'
import RecipeDetailPage from './pages/RecipeDetailPage'
import CookRecipePage from './pages/CookRecipePage'
import PricingPage from './pages/PricingPage'
import CheckoutPage from './pages/CheckoutPage'
import MealPlanPage from './pages/MealPlanPage'
import ShopPage from './pages/ShopPage'
import ProfilePage from './pages/ProfilePage'

function AppContent() {
  const location = useLocation()
  const isLanding = location.pathname === '/'

  // Don't show sidebar on landing page or auth page
  if (isLanding || location.pathname === '/auth') {
    return (
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
      </Routes>
    )
  }

  return (
    <div className="min-h-screen bg-warm-gray-900 flex">
      <Sidebar />
      <main className="flex-1 ml-64">
        <Routes>
          <Route 
            path="/cook" 
            element={
              <ProtectedRoute>
                <CookPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/streak" 
            element={
              <ProtectedRoute>
                <StreakPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/community" 
            element={
              <ProtectedRoute>
                <CommunityPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/recipes/new" 
            element={
              <ProtectedRoute>
                <PublishRecipePage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/recipes/:id/edit" 
            element={
              <ProtectedRoute>
                <EditRecipePage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/recipes/:id" 
            element={
              <ProtectedRoute>
                <RecipeDetailPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/cook/:id" 
            element={
              <ProtectedRoute>
                <CookRecipePage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/shop" 
            element={
              <ProtectedRoute>
                <ShopPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/pricing" 
            element={
              <ProtectedRoute>
                <PricingPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/checkout" 
            element={
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/meal-plan" 
            element={
              <ProtectedRoute>
                <MealPlanPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </main>
    </div>
  )
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </AuthProvider>
    </Router>
  )
}

export default App