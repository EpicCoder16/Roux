import { useState, useRef, useEffect } from 'react'
import { X, Send, Bot, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { sendChatMessage } from '../services/chatService'

export default function CookingChatbot({ recipe, isOpen, onClose }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: recipe
        ? `Hi! I'm here to help you cook "${recipe.title}". Ask me anything about the recipe, ingredients, or cooking techniques! 👨‍🍳`
        : "Hi! I'm your cooking assistant. Ask me anything about cooking! 👨‍🍳"
    }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (isOpen && inputRef.current) {
      // Focus input when chatbot opens
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [isOpen])

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage = input.trim()
    setInput('')
    
    // Add user message
    const newMessages = [...messages, { role: 'user', content: userMessage }]
    setMessages(newMessages)
    setIsLoading(true)

    try {
      // Send to chat API
      const response = await sendChatMessage(newMessages, recipe)
      
      if (response.error) {
        setMessages([
          ...newMessages,
          {
            role: 'assistant',
            content: "Sorry, I'm having trouble responding right now. Please try again!"
          }
        ])
      } else {
        setMessages([
          ...newMessages,
          {
            role: 'assistant',
            content: response.content || "I'm not sure how to help with that. Can you rephrase?"
          }
        ])
      }
    } catch (error) {
      console.error('Chat error:', error)
      setMessages([
        ...newMessages,
        {
          role: 'assistant',
          content: "Sorry, something went wrong. Please try again!"
        }
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="fixed bottom-20 right-4 w-96 h-[600px] bg-warm-gray-800 rounded-lg shadow-2xl border border-warm-gray-700 flex flex-col z-50"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-warm-gray-700 bg-warm-gray-900/50 rounded-t-lg">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-kitchen-orange-400" />
            <h3 className="font-heading font-semibold text-warm-gray-50">
              Cooking Assistant
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-warm-gray-400 hover:text-warm-gray-50 transition-colors p-1 hover:bg-warm-gray-700 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg px-4 py-2 ${
                  msg.role === 'user'
                    ? 'bg-kitchen-orange-500 text-white'
                    : 'bg-warm-gray-700 text-warm-gray-100'
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              </div>
            </motion.div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-warm-gray-700 rounded-lg px-4 py-2">
                <Loader2 className="w-4 h-4 text-warm-gray-400 animate-spin" />
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-warm-gray-700">
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask a question about cooking..."
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-warm-gray-700 border border-warm-gray-600 rounded-lg text-warm-gray-50 placeholder-warm-gray-400 focus:outline-none focus:ring-2 focus:ring-kitchen-orange-500 disabled:opacity-50"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="px-4 py-2 bg-kitchen-orange-500 hover:bg-kitchen-orange-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
