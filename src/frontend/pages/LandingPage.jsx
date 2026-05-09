import { Link, useNavigate } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef, useLayoutEffect, useState, useEffect } from 'react'
import { ChefHat, Users, Coins, Clock, TrendingUp, Award, Heart, Search, PlayCircle, Share2, BookOpen, UtensilsCrossed, Star } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import cookingBackground from '../assets/fruitsimage.png'
import dashboardImage from '../assets/dashboard.png'

// Animation variants - slowed down
const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1.2, ease: [0.22, 1, 0.36, 1] }
}

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.25
    }
  }
}

export default function LandingPage() {
  const containerRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start']
  })

  const backgroundY = useTransform(scrollYProgress, [0, 1], ['0%', '50%'])
  const { requireAuth, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  // Scroll to top on mount
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  const handleStartCooking = (e) => {
    e.preventDefault()
    if (isAuthenticated) {
      navigate('/cook')
    } else {
      requireAuth('/cook')
    }
  }

  return (
    <div
  ref={containerRef}
  className="relative bg-[#1f1e1b]"
    >

      {/* Hero Section with Background Image */}
      <section className="relative min-h-screen overflow-hidden bg-[#1f1e1b]">
        {/* Animated background image with explosion effect - only in hero */}
        <motion.div
          className="absolute inset-0 overflow-hidden"
          initial={{ 
            scale: 0,
            opacity: 0.6
          }}
          animate={{ 
            scale: 1.4,
            opacity: 0.8
          }}
          transition={{ 
            duration: 4.5,
            ease: [0.19, 1, 0.22, 1],
            delay: 0.3
          }}
          style={{
            backgroundImage: cookingBackground ? `url(${cookingBackground})` : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            filter: 'blur(3px)',
            transformOrigin: 'center center',
            width: '100%',
            height: '100%'
          }}
        >
          {/* Dark overlay for better text contrast */}
          <div className="absolute inset-0 bg-warm-gray-900/75" />
        </motion.div>

        {/* Additional gradient overlay for warmth */}
        <div className="absolute inset-0 bg-gradient-to-br from-kitchen-orange-900/20 via-transparent to-warm-gray-800/30 pointer-events-none" />

        {/* Grain texture overlay */}
        <div 
          className="absolute inset-0 opacity-[0.02] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            backgroundSize: '200px 200px'
          }}
        />

        <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-8 py-20">
          <div className="max-w-6xl mx-auto w-full">
            {/* Hero Content */}
            <motion.div
              className="text-center mb-24"
              variants={staggerContainer}
              initial="initial"
              animate="animate"
            >
              {/* Logo + Headline */}
              <motion.div 
                variants={fadeInUp} 
                transition={{ delay: 0.2, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                className="mb-8"
              >
                <h1 className="font-heading text-8xl md:text-9xl font-bold text-kitchen-orange-500 mb-6 tracking-tight leading-[0.9]">
                  roux
                </h1>
              </motion.div>

              {/* Subtext with emphasis */}
              <motion.div 
                variants={fadeInUp} 
                transition={{ delay: 0.6, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                className="mb-12"
              >
                <p className="text-3xl md:text-4xl text-warm-gray-200 mb-4 leading-tight font-light">
                  Cook recipes made by <Typewriter words={['crafty home cooks', 'professional chefs', 'innovative creators']} />
                </p>
                <p className="text-xl md:text-2xl text-warm-gray-400 leading-relaxed max-w-2xl mx-auto">
                  <span className="text-kitchen-orange-400 font-medium">One guided dish at a time.</span>
                  <br />
                  Earn coins. Build your streak.
                </p>
              </motion.div>

              {/* CTA Buttons */}
              <motion.div 
                variants={fadeInUp}
                transition={{ delay: 1.0, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-20"
              >
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                >
                  <a
                    href="#"
                    onClick={handleStartCooking}
                    className="group relative inline-flex items-center justify-center px-10 py-4 text-lg font-medium text-white bg-kitchen-orange-500 rounded-xl shadow-lg shadow-kitchen-orange-500/30 hover:shadow-xl hover:shadow-kitchen-orange-500/40 transition-all duration-300 overflow-hidden"
                  >
                    <span className="relative z-10">Start Cooking</span>
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-kitchen-orange-400 to-kitchen-orange-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      initial={false}
                    />
                  </a>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                >
                  <Link
                    to="/community"
                    className="inline-flex items-center justify-center px-10 py-4 text-lg font-medium text-warm-gray-200 bg-warm-gray-800/80 backdrop-blur-sm border border-warm-gray-700/50 rounded-xl hover:bg-warm-gray-700/80 hover:border-warm-gray-600 transition-all duration-300"
                  >
                    Browse Recipes
                  </Link>
                </motion.div>
              </motion.div>
            </motion.div>

            {/* Feature Cards */}
            <motion.div
              className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-20"
              variants={staggerContainer}
              initial="initial"
              whileInView="animate"
              viewport={{ once: true, margin: '-100px' }}
            >
              <FeatureCard
                icon={ChefHat}
                title="Cook Real Recipes"
                description="Step-by-step guidance from people who cook in real kitchens"
                delay={0}
              />
              <FeatureCard
                icon={Users}
                title="Made by Creators"
                description="Recipes from home cooks and chefs. Each one tells a story."
                delay={0.3}
              />
              <FeatureCard
                icon={Coins}
                title="Earn Your Way"
                description="Coins for every recipe you complete. Streaks for daily cooking."
                delay={0.6}
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Dashboard Image Section */}
      <section 
        className="relative px-8 py-16 w-full" 
        style={{ 
          background: '#262522',
          backgroundColor: '#262522',
        }}
      >
        <div className="max-w-6xl mx-auto w-full">
          {/* Layered Dashboard Image with Particle Flow */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative mt-8"
          >
              <div className="relative max-w-5xl mx-auto">
                {/* Multiple shadow layers for depth */}
                <div 
                  className="absolute inset-0 -z-20 blur-3xl opacity-40"
                  style={{
                    background: 'radial-gradient(ellipse at center, rgba(249, 115, 22, 0.25) 0%, transparent 70%)',
                    transform: 'translateY(60px) scale(1.15)',
                  }}
                />
                <div 
                  className="absolute inset-0 -z-10 blur-2xl opacity-30"
                  style={{
                    background: 'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.4) 0%, transparent 70%)',
                    transform: 'translateY(40px) scale(1.1)',
                  }}
                />
                
                {/* Particle flow container */}
                <div className="relative">
                  {/* Particle elements that flow in */}
                  {Array.from({ length: 12 }).map((_, i) => {
                    const angle = (i / 12) * Math.PI * 2
                    const distance = 200 + Math.random() * 100
                    const delay = 0.8 + i * 0.05
                    const size = 4 + Math.random() * 6
                    
                    return (
                      <motion.div
                        key={i}
                        className="absolute rounded-full"
                        style={{
                          width: `${size}px`,
                          height: `${size}px`,
                          left: '50%',
                          top: '50%',
                          background: `radial-gradient(circle, rgba(249, 115, 22, ${0.4 + Math.random() * 0.3}) 0%, transparent 70%)`,
                          filter: 'blur(2px)',
                        }}
                        initial={{
                          x: Math.cos(angle) * distance,
                          y: Math.sin(angle) * distance,
                          opacity: 0,
                          scale: 0,
                        }}
                        whileInView={{
                          x: 0,
                          y: 0,
                          opacity: [0, 0.6, 0.3, 0],
                          scale: [0, 1.5, 1, 0.5],
                        }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 2,
                          delay: delay,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                    )
                  })}
                  
                  {/* Layered container with perspective */}
                  <motion.div
                    className="relative z-10"
                    style={{
                      perspective: '1200px',
                    }}
                    initial={{ 
                      opacity: 0,
                      scale: 0.95,
                      y: 30,
                    }}
                    whileInView={{ 
                      opacity: 1,
                      scale: 1,
                      y: 0,
                    }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 1.2,
                      delay: 1.2,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={{ 
                      scale: 1.01,
                      transition: { duration: 0.3 }
                    }}
                  >
                    {/* Main dashboard image with layered effect */}
                    <motion.div
                      className="relative rounded-2xl overflow-visible bg-warm-gray-800"
                      style={{
                        transform: 'perspective(1200px) rotateX(3deg) rotateY(-2deg)',
                        transformStyle: 'preserve-3d',
                        boxShadow: `
                          0 0 0 1px rgba(255, 255, 255, 0.05),
                          0 8px 32px rgba(0, 0, 0, 0.3),
                          0 16px 64px rgba(0, 0, 0, 0.4),
                          0 32px 128px rgba(0, 0, 0, 0.5),
                          inset 0 1px 0 rgba(255, 255, 255, 0.1),
                          inset 0 -1px 0 rgba(0, 0, 0, 0.2)
                        `,
                      }}
                    >
                      {/* Image with flow-in animation */}
                      <motion.img 
                        src={dashboardImage} 
                        alt="Roux Dashboard" 
                        className="w-full h-auto"
                        initial={{
                          opacity: 0,
                          scale: 1.05,
                          filter: 'blur(10px)',
                        }}
                        whileInView={{
                          opacity: 1,
                          scale: 1,
                          filter: 'blur(0px)',
                        }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 1.5,
                          delay: 1.4,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                      
                      {/* Subtle gradient overlay for depth */}
                      <div 
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background: 'linear-gradient(to bottom, rgba(0, 0, 0, 0.15) 0%, transparent 25%, transparent 75%, rgba(0, 0, 0, 0.25) 100%)',
                        }}
                      />
                      
                      {/* Reflective highlight */}
                      <div 
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.03) 0%, transparent 50%)',
                        }}
                      />
                    </motion.div>
                    
                    {/* Additional depth layers */}
                    <div 
                      className="absolute inset-0 -z-10 rounded-2xl"
                      style={{
                        background: 'rgba(249, 115, 22, 0.05)',
                        transform: 'translateY(8px) translateX(-4px) scale(0.98)',
                        filter: 'blur(20px)',
                      }}
                    />
                    <div 
                      className="absolute inset-0 -z-20 rounded-2xl"
                      style={{
                        background: 'rgba(0, 0, 0, 0.3)',
                        transform: 'translateY(16px) translateX(-8px) scale(0.96)',
                        filter: 'blur(30px)',
                      }}
                    />
                    
                    {/* Promotional text at bottom right - overlapping into background */}
                    <motion.div
                      className="absolute bottom-8 -right-12 md:-right-16 lg:-right-20 z-30"
                      initial={{ opacity: 0, y: 20, x: 20 }}
                      whileInView={{ opacity: 1, y: 0, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: 2, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div 
                        className="px-6 py-4 rounded-xl backdrop-blur-md"
                        style={{
                          background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.2) 0%, rgba(212, 165, 116, 0.15) 100%)',
                          border: '1px solid rgba(249, 115, 22, 0.4)',
                          boxShadow: `
                            0 8px 32px rgba(249, 115, 22, 0.3),
                            0 0 0 1px rgba(249, 115, 22, 0.1),
                            inset 0 1px 0 rgba(255, 255, 255, 0.15)
                          `,
                        }}
                      >
                        <p className="text-sm font-semibold text-kitchen-orange-200 mb-1.5">
                          Start cooking today
                        </p>
                        <p className="text-xs text-warm-gray-300 leading-relaxed">
                          Join thousands of home cooks
                        </p>
                      </div>
                    </motion.div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
        </div>
        <div className="pb-8"></div>
      </section>

      {/* Filler Content Sections */}
      <section className="relative py-24 px-8" style={{ background: '#262522' }}>
        <div className="max-w-6xl mx-auto">
          {/* How It Works */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-20"
          >
            <h2 className="font-heading text-5xl font-bold text-warm-gray-50 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-warm-gray-400 max-w-2xl mx-auto">
              Start your cooking journey in three simple steps
            </p>
          </motion.div>

          {/* Modern Animated Timeline */}
          <div className="relative mb-24">
            {/* Connecting Line - Animated */}
            <div className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 -translate-y-1/2 overflow-visible">
              {/* Base gradient line */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-kitchen-orange-500/20 via-kitchen-orange-500/40 to-kitchen-orange-500/20"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.5, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'left' }}
              />
              
              {/* Animated glow effect */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-kitchen-orange-500/30 via-kitchen-orange-500/50 to-kitchen-orange-500/30 blur-sm"
                initial={{ scaleX: 0, opacity: 0 }}
                whileInView={{ scaleX: 1, opacity: [0, 0.6, 0.3] }}
                viewport={{ once: true }}
                transition={{ duration: 1.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'left' }}
              />
              
              {/* Animated dots along the line */}
              {[0.25, 0.5, 0.75].map((position, i) => (
                <motion.div
                  key={i}
                  className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-kitchen-orange-500"
                  style={{ left: `${position * 100}%` }}
                  initial={{ scale: 0, opacity: 0 }}
                  whileInView={{ scale: [0, 1.5, 1], opacity: [0, 1, 0.8] }}
                  viewport={{ once: true }}
                  transition={{
                    delay: 0.8 + i * 0.2,
                    duration: 0.6,
                    ease: [0.22, 1, 0.36, 1]
                  }}
                />
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 relative">
              {/* Step 1 */}
              <TimelineStep
                step={1}
                icon={Search}
                title="Choose a Recipe"
                description="Browse our collection of recipes created by real home cooks and professional chefs."
                delay={0.1}
              />

              {/* Step 2 */}
              <TimelineStep
                step={2}
                icon={PlayCircle}
                title="Follow Step-by-Step"
                description="Get guided through each step with clear instructions and helpful tips along the way."
                delay={0.3}
              />

              {/* Step 3 */}
              <TimelineStep
                step={3}
                icon={Share2}
                title="Earn & Share"
                description="Complete recipes to earn coins, build your streak, and share your creations."
                delay={0.5}
              />
            </div>
          </div>

          {/* Stats Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-24"
          >
            <StatCard
              icon={BookOpen}
              value="10K+"
              label="Recipes"
              delay={0.1}
              targetValue={10000}
            />
            <StatCard
              icon={Users}
              value="50K+"
              label="Active Cooks"
              delay={0.2}
              targetValue={50000}
            />
            <StatCard
              icon={UtensilsCrossed}
              value="1M+"
              label="Dishes Cooked"
              delay={0.3}
              targetValue={1000000}
            />
            <StatCard
              icon={Star}
              value="4.9"
              label="Average Rating"
              delay={0.4}
              isRating={true}
              targetValue={4.9}
            />
          </motion.div>

          {/* Benefits Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="mb-24"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="text-center mb-16"
            >
              <h2 className="font-heading text-5xl font-bold text-warm-gray-50 mb-4">
                Why Cook with Roux?
              </h2>
              <p className="text-xl text-warm-gray-400 max-w-2xl mx-auto">
                Discover what makes cooking with Roux special
              </p>
            </motion.div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <BenefitCard
                icon={Clock}
                title="Quick & Easy"
                description="Most recipes take 30 minutes or less. Perfect for busy weeknights and beginner cooks."
                delay={0.1}
              />
              <BenefitCard
                icon={TrendingUp}
                title="Level Up Your Skills"
                description="Track your progress and unlock new recipes as you improve your cooking abilities."
                delay={0.2}
              />
              <BenefitCard
                icon={Award}
                title="Earn Rewards"
                description="Collect coins and unlock special items in the shop as you complete more recipes."
                delay={0.3}
              />
              <BenefitCard
                icon={Heart}
                title="Community Driven"
                description="Connect with other cooks, share your favorite recipes, and discover new flavors."
                delay={0.4}
              />
            </div>
          </motion.div>

          {/* CTA Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <h2 className="font-heading text-4xl font-bold text-warm-gray-50 mb-6">
              Ready to Start Cooking?
            </h2>
            <p className="text-xl text-warm-gray-400 mb-8 max-w-2xl mx-auto">
              Join thousands of home cooks building their skills one recipe at a time.
            </p>
            <Link
              to="/cook"
              className="inline-flex items-center justify-center px-10 py-4 text-lg font-medium text-white bg-kitchen-orange-500 rounded-xl shadow-lg shadow-kitchen-orange-500/30 hover:shadow-xl hover:shadow-kitchen-orange-500/40 transition-all duration-300"
            >
              Get Started Free
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}

function Typewriter({ words }) {
  const [currentWordIndex, setCurrentWordIndex] = useState(0)
  const [currentText, setCurrentText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const [typingSpeed, setTypingSpeed] = useState(100)

  useEffect(() => {
    const currentWord = words[currentWordIndex]
    
    const handleTyping = () => {
      if (!isDeleting) {
        // Typing
        if (currentText.length < currentWord.length) {
          setCurrentText(currentWord.substring(0, currentText.length + 1))
          setTypingSpeed(70)
        } else {
          // Finished typing, wait then start deleting
          setTimeout(() => setIsDeleting(true), 700)
          setTypingSpeed(120)
        }
      } else {
        // Deleting
        if (currentText.length > 0) {
          setCurrentText(currentText.substring(0, currentText.length - 1))
          setTypingSpeed(50)
        } else {
          // Finished deleting, move to next word
          setIsDeleting(false)
          setCurrentWordIndex((prev) => (prev + 1) % words.length)
          setTypingSpeed(100)
        }
      }
    }

    const timer = setTimeout(handleTyping, typingSpeed)
    return () => clearTimeout(timer)
  }, [currentText, isDeleting, currentWordIndex, words, typingSpeed])

  return (
    <span className="inline-block text-kitchen-orange-400 font-medium">
      {currentText}
      <span className="animate-pulse">|</span>
    </span>
  )
}

function FeatureCard({ icon: Icon, title, description, delay }) {
  return (
    <motion.div
      variants={fadeInUp}
      transition={{ delay: delay + 0.2, duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
      className="group relative"
    >
      <motion.div
        className="card-soft p-8 h-full rounded-2xl transition-all duration-300 hover:bg-warm-gray-800/80 hover:border-warm-gray-600/50"
        whileHover={{ y: -4 }}
        style={{
          boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.05)'
        }}
      >
        <motion.div
          className="mb-6 flex items-center justify-center w-16 h-16 rounded-xl bg-kitchen-orange-500/10 border border-kitchen-orange-500/20 group-hover:bg-kitchen-orange-500/20 transition-colors duration-300"
          whileHover={{ scale: 1.1, rotate: 5 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        >
          <Icon className="w-8 h-8 text-kitchen-orange-500" />
        </motion.div>
        <h3 className="font-heading text-2xl font-semibold text-warm-gray-50 mb-3">
          {title}
        </h3>
        <p className="text-warm-gray-400 leading-relaxed">
          {description}
        </p>
      </motion.div>
    </motion.div>
  )
}

function TimelineStep({ step, icon: Icon, title, description, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="relative text-center"
    >
      {/* Animated Hexagon Shape */}
      <div className="mb-8 flex justify-center relative">
        {/* Outer hexagon constructed by lines */}
        <svg
          className="absolute inset-0 w-32 h-32"
          viewBox="0 0 120 120"
          style={{ transform: 'translate(-50%, -50%)', left: '50%', top: '50%' }}
        >
          <motion.polygon
            points="60,10 100,30 100,70 60,90 20,70 20,30"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-kitchen-orange-500/20"
            initial={{ pathLength: 0, opacity: 0 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, delay: delay + 0.2, ease: [0.22, 1, 0.36, 1] }}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        
        {/* Inner hexagon */}
        <svg
          className="absolute inset-0 w-24 h-24"
          viewBox="0 0 100 100"
          style={{ transform: 'translate(-50%, -50%)', left: '50%', top: '50%' }}
        >
          <motion.polygon
            points="50,15 80,30 80,60 50,75 20,60 20,30"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-kitchen-orange-500/40"
            initial={{ pathLength: 0, opacity: 0 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: delay + 0.4, ease: [0.22, 1, 0.36, 1] }}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* Center circle with icon */}
        <motion.div
          className="relative z-10 w-20 h-20 rounded-full bg-gradient-to-br from-kitchen-orange-500/20 to-kitchen-orange-600/20 border-2 border-kitchen-orange-500/40 flex items-center justify-center backdrop-blur-sm"
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ 
            delay: delay + 0.6, 
            duration: 0.6, 
            type: 'spring', 
            stiffness: 200, 
            damping: 15 
          }}
          whileHover={{ scale: 1.1, rotate: 5 }}
        >
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: delay + 0.8, duration: 0.4 }}
          >
            <Icon className="w-10 h-10 text-kitchen-orange-500" />
          </motion.div>
          
          {/* Step number badge */}
          <motion.div
            className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-kitchen-orange-500 border-2 border-[#262522] flex items-center justify-center"
            initial={{ scale: 0, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ 
              delay: delay + 0.9, 
              duration: 0.4,
              type: 'spring',
              stiffness: 300,
              damping: 20
            }}
          >
            <span className="text-sm font-bold text-white">{step}</span>
          </motion.div>
        </motion.div>

        {/* Animated connecting dots for mobile */}
        <div className="md:hidden absolute top-full left-1/2 -translate-x-1/2 mt-4">
          <motion.div
            className="w-1 h-12 bg-gradient-to-b from-kitchen-orange-500/40 to-transparent"
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: delay + 0.5 }}
            style={{ transformOrigin: 'top' }}
          />
        </div>
      </div>

      <h3 className="font-heading text-2xl font-semibold text-warm-gray-50 mb-3">
        {title}
      </h3>
      <p className="text-warm-gray-400 leading-relaxed">
        {description}
      </p>
    </motion.div>
  )
}

function StatCard({ icon: Icon, value, label, delay, isRating = false, targetValue }) {
  const [displayValue, setDisplayValue] = useState(0)
  const [hasStarted, setHasStarted] = useState(false)
  const cardRef = useRef(null)

  const formatValue = (num) => {
    if (isRating) {
      return num.toFixed(1)
    }
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M+`
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(0)}K+`
    }
    return `${Math.floor(num)}+`
  }

  useEffect(() => {
    if (hasStarted) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasStarted) {
            setHasStarted(true)

            const duration = 2500 // 2.5 seconds
            const steps = 60
            const increment = targetValue / steps
            const stepDuration = duration / steps

            let current = 0
            const timer = setInterval(() => {
              current += increment
              if (current >= targetValue) {
                setDisplayValue(targetValue)
                clearInterval(timer)
              } else {
                setDisplayValue(current)
              }
            }, stepDuration)
          }
        })
      },
      { threshold: 0.3 }
    )

    if (cardRef.current) {
      observer.observe(cardRef.current)
    }

    return () => {
      if (cardRef.current) {
        observer.unobserve(cardRef.current)
      }
    }
  }, [targetValue, hasStarted])

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="text-center group"
    >
      <motion.div
        className="inline-flex items-center justify-center w-16 h-16 rounded-xl bg-kitchen-orange-500/10 border border-kitchen-orange-500/20 mb-4 group-hover:bg-kitchen-orange-500/20 transition-colors duration-300"
        whileHover={{ scale: 1.1, rotate: 5 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        <Icon className="w-8 h-8 text-kitchen-orange-500" />
      </motion.div>
      <motion.div
        className="text-4xl font-bold text-kitchen-orange-500 mb-2 flex items-center justify-center gap-1 tabular-nums"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: delay + 0.2, duration: 0.6 }}
      >
        {isRating ? (
          <>
            <span>{displayValue.toFixed(1)}</span>
            <Star className="w-6 h-6 text-kitchen-orange-500 fill-kitchen-orange-500" />
          </>
        ) : (
          formatValue(displayValue)
        )}
      </motion.div>
      <div className="text-warm-gray-400 text-sm font-medium">{label}</div>
    </motion.div>
  )
}

function BenefitCard({ icon: Icon, title, description, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="group relative"
    >
      {/* Animated background shape */}
      <div className="absolute inset-0 overflow-hidden rounded-2xl">
        <svg
          className="absolute inset-0 w-full h-full opacity-10"
          viewBox="0 0 200 200"
          preserveAspectRatio="none"
        >
          <motion.polygon
            points="100,20 160,60 160,120 100,160 40,120 40,60"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-kitchen-orange-500"
            initial={{ pathLength: 0, opacity: 0 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.5, delay: delay + 0.2, ease: [0.22, 1, 0.36, 1] }}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <motion.div
        className="card-soft p-8 h-full rounded-2xl relative z-10 transition-all duration-300 hover:bg-warm-gray-800/80 hover:border-warm-gray-600/50"
        whileHover={{ y: -6, scale: 1.02 }}
        style={{
          boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.05)'
        }}
      >
        {/* Icon with animated background */}
        <div className="relative mb-6 inline-block">
          {/* Animated circle behind icon */}
          <motion.div
            className="absolute inset-0 rounded-full bg-kitchen-orange-500/10"
            initial={{ scale: 0, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ 
              delay: delay + 0.3, 
              duration: 0.6,
              type: 'spring',
              stiffness: 200,
              damping: 15
            }}
          />
          
          <motion.div
            className="relative flex items-center justify-center w-16 h-16 rounded-xl bg-kitchen-orange-500/10 border border-kitchen-orange-500/20 group-hover:bg-kitchen-orange-500/20 transition-colors duration-300"
            initial={{ scale: 0, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            whileHover={{ scale: 1.15, rotate: 10 }}
            transition={{ 
              delay: delay + 0.4, 
              duration: 0.5,
              type: 'spring',
              stiffness: 200,
              damping: 15
            }}
          >
            <Icon className="w-10 h-10 text-kitchen-orange-500" />
          </motion.div>
        </div>

        <motion.h3
          className="font-heading text-2xl font-semibold text-warm-gray-50 mb-3"
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: delay + 0.5, duration: 0.6 }}
        >
          {title}
        </motion.h3>
        <motion.p
          className="text-warm-gray-400 leading-relaxed"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: delay + 0.6, duration: 0.6 }}
        >
          {description}
        </motion.p>

        {/* Decorative corner accent */}
        <motion.div
          className="absolute top-0 right-0 w-20 h-20 opacity-5"
          initial={{ opacity: 0, scale: 0 }}
          whileInView={{ opacity: 0.1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: delay + 0.7, duration: 0.8 }}
        >
          <svg viewBox="0 0 100 100" className="w-full h-full text-kitchen-orange-500">
            <path
              d="M0,0 L100,0 L100,100"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
