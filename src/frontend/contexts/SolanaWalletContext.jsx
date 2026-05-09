import React, { createContext, useContext, useState, useMemo } from 'react'

const SolanaWalletContext = createContext(null)

export function SolanaWalletProvider({ children }) {
  const [walletAddress, setWalletAddress] = useState(null)
  const [isConnecting, setIsConnecting] = useState(false)

  // Check if Phantom wallet is installed
  const isPhantomInstalled = typeof window !== 'undefined' && window.solana?.isPhantom

  // Connect to Phantom wallet
  const connectWallet = async () => {
    if (!isPhantomInstalled) {
      alert('Phantom wallet is not installed. Please install it from https://phantom.app/')
      return false
    }

    setIsConnecting(true)
    try {
      const response = await window.solana.connect()
      setWalletAddress(response.publicKey.toString())
      return true
    } catch (err) {
      console.error('Error connecting wallet:', err)
      alert('Failed to connect wallet. Please try again.')
      return false
    } finally {
      setIsConnecting(false)
    }
  }

  // Disconnect wallet
  const disconnectWallet = async () => {
    if (window.solana?.isConnected) {
      await window.solana.disconnect()
    }
    setWalletAddress(null)
  }

  // Auto-connect if previously connected
  React.useEffect(() => {
    if (isPhantomInstalled && window.solana.isConnected) {
      setWalletAddress(window.solana.publicKey?.toString())
    }

    // Listen for wallet account changes
    const handleAccountChange = (publicKey) => {
      if (publicKey) {
        setWalletAddress(publicKey.toString())
      } else {
        setWalletAddress(null)
      }
    }

    window.solana?.on('accountChanged', handleAccountChange)

    return () => {
      window.solana?.removeListener('accountChanged', handleAccountChange)
    }
  }, [isPhantomInstalled])

  const value = useMemo(
    () => ({
      walletAddress,
      isConnecting,
      isPhantomInstalled,
      connectWallet,
      disconnectWallet,
      isConnected: !!walletAddress,
    }),
    [walletAddress, isConnecting, isPhantomInstalled]
  )

  return (
    <SolanaWalletContext.Provider value={value}>
      {children}
    </SolanaWalletContext.Provider>
  )
}

export function useSolanaWallet() {
  const context = useContext(SolanaWalletContext)
  if (!context) {
    throw new Error('useSolanaWallet must be used within SolanaWalletProvider')
  }
  return context
}
