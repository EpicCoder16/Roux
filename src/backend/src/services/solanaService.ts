import { Connection, Keypair, PublicKey, SystemProgram, Transaction, sendAndConfirmTransaction } from '@solana/web3.js'
import bs58 from 'bs58'

// Get configuration from environment variables
const RPC_URL = process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com'
const WALLET_PRIVATE_KEY = process.env.SOLANA_WALLET_PRIVATE_KEY || ''
const EXCHANGE_RATE = parseFloat(process.env.SOLANA_COIN_EXCHANGE_RATE || '10000')

// Connection to Solana network
const connection = new Connection(RPC_URL, 'confirmed')

/**
 * Validates a Solana wallet address
 * @param address The wallet address to validate
 * @returns true if valid, false otherwise
 */
export function validateWalletAddress(address: string): boolean {
  if (!address || address.length < 32 || address.length > 44) {
    return false
  }

  // Solana addresses are base58 encoded, 32-44 characters
  // Check if it matches base58 pattern
  const base58Pattern = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/
  if (!base58Pattern.test(address)) {
    return false
  }

  // Try to parse as PublicKey to verify it's valid
  try {
    new PublicKey(address)
    return true
  } catch {
    return false
  }
}

/**
 * Gets the current SOL balance of a wallet
 * @param address The wallet address
 * @returns The balance in SOL
 */
export async function getBalance(address: string): Promise<number> {
  try {
    const publicKey = new PublicKey(address)
    const balance = await connection.getBalance(publicKey)
    return balance / 1_000_000_000 // Convert lamports to SOL
  } catch (error: any) {
    throw new Error(`Failed to get balance: ${error.message}`)
  }
}

/**
 * Converts coins to SOL using exchange rate
 * @param coins Number of coins
 * @returns Amount in SOL
 */
export function convertCoinsToSol(coins: number): number {
  return coins / EXCHANGE_RATE
}

/**
 * Gets the exchange rate (coins per SOL)
 * @returns Exchange rate
 */
export function getExchangeRate(): number {
  return EXCHANGE_RATE
}

/**
 * Sends SOL to a wallet address
 * @param recipientAddress The recipient wallet address
 * @param solAmount Amount of SOL to send
 * @returns Transaction signature
 */
export async function sendSol(recipientAddress: string, solAmount: number): Promise<string> {
  try {
    // Validate recipient address
    if (!validateWalletAddress(recipientAddress)) {
      throw new Error('Invalid recipient wallet address')
    }

    // Validate sender wallet private key exists
    if (!WALLET_PRIVATE_KEY) {
      throw new Error('SOLANA_WALLET_PRIVATE_KEY environment variable is not set')
    }

    // Parse the sender's private key (base58 or byte array)
    let senderKeypair: Keypair
    try {
      // Try to decode as base58 string
      const privateKeyBytes = bs58.decode(WALLET_PRIVATE_KEY)
      senderKeypair = Keypair.fromSecretKey(privateKeyBytes)
    } catch {
      // If not base58, try as JSON array string
      try {
        const privateKeyArray = JSON.parse(WALLET_PRIVATE_KEY)
        senderKeypair = Keypair.fromSecretKey(Uint8Array.from(privateKeyArray))
      } catch {
        throw new Error('Invalid wallet private key format. Use base58 string or JSON array.')
      }
    }

    // Get sender balance
    const senderBalance = await connection.getBalance(senderKeypair.publicKey)
    const senderBalanceSol = senderBalance / 1_000_000_000

    // Check if sender has enough SOL
    const lamportsToSend = Math.floor(solAmount * 1_000_000_000)
    const estimatedFee = 5000 // ~0.000005 SOL for transaction fee
    const requiredBalance = lamportsToSend + estimatedFee

    if (senderBalance < requiredBalance) {
      throw new Error(`Insufficient SOL balance. Required: ${(requiredBalance / 1_000_000_000).toFixed(6)} SOL, Available: ${senderBalanceSol.toFixed(6)} SOL`)
    }

    // Create recipient public key
    const recipientPublicKey = new PublicKey(recipientAddress)

    // Create transaction
    const transaction = new Transaction().add(
      SystemProgram.transfer({
        fromPubkey: senderKeypair.publicKey,
        toPubkey: recipientPublicKey,
        lamports: lamportsToSend
      })
    )

    // Get recent blockhash
    const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash('confirmed')
    transaction.recentBlockhash = blockhash
    transaction.lastValidBlockHeight = lastValidBlockHeight
    transaction.feePayer = senderKeypair.publicKey

    // Sign and send transaction
    const signature = await sendAndConfirmTransaction(
      connection,
      transaction,
      [senderKeypair],
      {
        commitment: 'confirmed',
        maxRetries: 3
      }
    )

    return signature
  } catch (error: any) {
    throw new Error(`Failed to send SOL: ${error.message}`)
  }
}

/**
 * Confirms a transaction by signature
 * @param signature Transaction signature
 * @returns Transaction confirmation status
 */
export async function confirmTransaction(signature: string): Promise<boolean> {
  try {
    const status = await connection.getSignatureStatus(signature)
    return status.value?.confirmationStatus === 'confirmed' || status.value?.confirmationStatus === 'finalized'
  } catch {
    return false
  }
}
