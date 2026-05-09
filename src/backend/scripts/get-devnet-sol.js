#!/usr/bin/env node

/**
 * Script to request devnet SOL for an existing wallet
 * 
 * Usage:
 *   node scripts/get-devnet-sol.js <wallet-address>
 *   OR
 *   node scripts/get-devnet-sol.js <private-key-base58>
 * 
 * Examples:
 *   node scripts/get-devnet-sol.js 7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU
 *   node scripts/get-devnet-sol.js 3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy2XZ8a8kLfG...
 */

const { Keypair, Connection, PublicKey } = require('@solana/web3.js')
const bs58 = require('bs58')
const https = require('https')

const DEVNET_RPC = 'https://api.devnet.solana.com'
const FAUCET_URL = 'https://faucet.solana.com'

async function requestAirdrop(publicKey, amount = 1) {
  return new Promise((resolve, reject) => {
    const url = `${FAUCET_URL}?address=${publicKey.toString()}&amount=${amount}`
    
    https.get(url, (res) => {
      let data = ''
      
      res.on('data', (chunk) => {
        data += chunk
      })
      
      res.on('end', () => {
        try {
          const response = JSON.parse(data)
          if (response.error) {
            reject(new Error(response.error.message || 'Faucet error'))
          } else {
            resolve(response)
          }
        } catch (err) {
          if (res.statusCode === 200) {
            resolve({ success: true, message: data })
          } else {
            reject(new Error(`Faucet returned status ${res.statusCode}: ${data}`))
          }
        }
      })
    }).on('error', (err) => {
      reject(err)
    })
  })
}

async function getPublicKey(input) {
  // If it looks like a private key (base58, 88+ chars), derive public key
  if (input.length > 60) {
    try {
      const privateKeyBytes = bs58.decode(input)
      const keypair = Keypair.fromSecretKey(privateKeyBytes)
      return keypair.publicKey
    } catch (err) {
      throw new Error('Invalid private key format')
    }
  }
  
  // Otherwise, assume it's a public key
  try {
    return new PublicKey(input)
  } catch (err) {
    throw new Error('Invalid public key format')
  }
}

async function main() {
  const input = process.argv[2]
  
  if (!input) {
    console.error('❌ Error: Please provide a wallet address or private key')
    console.log('\nUsage:')
    console.log('  node scripts/get-devnet-sol.js <wallet-address>')
    console.log('  OR')
    console.log('  node scripts/get-devnet-sol.js <private-key-base58>')
    console.log('\nExamples:')
    console.log('  node scripts/get-devnet-sol.js 7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU')
    process.exit(1)
  }
  
  try {
    const publicKey = await getPublicKey(input)
    const address = publicKey.toString()
    
    console.log(`💰 Requesting 1 SOL from devnet faucet for:`)
    console.log(`   ${address}\n`)
    
    await requestAirdrop(publicKey, 1)
    console.log('✅ Airdrop requested! Waiting for confirmation...\n')
    
    // Wait for transaction to process
    await new Promise(resolve => setTimeout(resolve, 5000))
    
    // Check balance
    const connection = new Connection(DEVNET_RPC, 'confirmed')
    const balance = await connection.getBalance(publicKey)
    const balanceSOL = balance / 1_000_000_000
    
    console.log('📊 Current Balance:')
    console.log(`   ${balanceSOL} SOL (${balance} lamports)\n`)
    
    if (balanceSOL > 0) {
      console.log('🎉 Success! Your wallet is funded.')
    } else {
      console.log('⏳ Airdrop is still processing. Check again in a few moments.')
      console.log(`   Or visit: https://faucet.solana.com/?address=${address}&amount=1`)
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message)
    process.exit(1)
  }
}

main()
