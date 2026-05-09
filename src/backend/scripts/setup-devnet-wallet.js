#!/usr/bin/env node

/**
 * Script to create a wallet and get devnet SOL
 * 
 * Usage:
 *   node scripts/setup-devnet-wallet.js
 * 
 * This will:
 *   1. Generate a new wallet keypair
 *   2. Get devnet SOL from faucet
 *   3. Display wallet address and private key (base58)
 *   4. Show wallet balance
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
          // Sometimes faucet returns plain text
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

async function main() {
  console.log('🔑 Generating new Solana wallet...\n')
  
  // Generate new keypair
  const keypair = Keypair.generate()
  const publicKey = keypair.publicKey.toString()
  const privateKeyBase58 = bs58.encode(keypair.secretKey)
  
  console.log('✅ Wallet created!\n')
  console.log('📋 Wallet Details:')
  console.log('─────────────────────────────────────────────────────────────')
  console.log(`Public Address:  ${publicKey}`)
  console.log(`Private Key:     ${privateKeyBase58}`)
  console.log('─────────────────────────────────────────────────────────────\n')
  
  // Save to .env format
  console.log('💾 Add this to your backend/.env file:')
  console.log('─────────────────────────────────────────────────────────────')
  console.log(`SOLANA_RPC_URL=https://api.devnet.solana.com`)
  console.log(`SOLANA_WALLET_PRIVATE_KEY=${privateKeyBase58}`)
  console.log(`SOLANA_COIN_EXCHANGE_RATE=10000`)
  console.log('─────────────────────────────────────────────────────────────\n')
  
  // Request devnet SOL
  console.log('💰 Requesting 1 SOL from devnet faucet...\n')
  
  try {
    await requestAirdrop(keypair.publicKey, 1)
    console.log('✅ Airdrop requested! Waiting for confirmation...\n')
    
    // Wait a bit for transaction to process
    await new Promise(resolve => setTimeout(resolve, 5000))
    
    // Check balance
    const connection = new Connection(DEVNET_RPC, 'confirmed')
    const balance = await connection.getBalance(keypair.publicKey)
    const balanceSOL = balance / 1_000_000_000
    
    console.log('📊 Wallet Balance:')
    console.log('─────────────────────────────────────────────────────────────')
    console.log(`Balance: ${balanceSOL} SOL (${balance} lamports)`)
    console.log('─────────────────────────────────────────────────────────────\n')
    
    if (balanceSOL > 0) {
      console.log('🎉 Success! Your wallet is funded and ready to use.')
      console.log('⚠️  IMPORTANT: Keep your private key secret!')
    } else {
      console.log('⏳ Airdrop is still processing. Check balance in a few moments:')
      console.log(`   solana balance ${publicKey} --url devnet`)
    }
    
  } catch (error) {
    console.error('❌ Error requesting airdrop:', error.message)
    console.log('\n💡 Alternative: Request SOL manually at:')
    console.log(`   https://faucet.solana.com/?address=${publicKey}&amount=1`)
    console.log('\n   Or via CLI (if installed):')
    console.log(`   solana airdrop 1 ${publicKey} --url devnet`)
  }
}

main().catch(console.error)
