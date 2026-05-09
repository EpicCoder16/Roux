import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import './firebase/config' // Initialize Firebase
import { SolanaWalletProvider } from './contexts/SolanaWalletContext'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SolanaWalletProvider>
      <App />
    </SolanaWalletProvider>
  </React.StrictMode>,
)

if ('scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual'
}
