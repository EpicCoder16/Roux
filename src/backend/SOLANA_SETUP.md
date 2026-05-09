# Solana Withdrawal Setup Guide

## Overview

The Solana withdrawal system allows users to convert their cooking coins to SOL (Solana) and withdraw to their wallet. This implementation uses the `@solana/web3.js` library.

## Prerequisites

1. **Node.js 18+** installed
2. **Solana Wallet** - You need a Solana wallet with private key for sending SOL
3. **Solana RPC Endpoint** - For connecting to Solana network

## Installation

```bash
cd backend
npm install
```

This will install:
- `@solana/web3.js` - Solana JavaScript SDK
- `bs58` - Base58 encoding library

## Configuration

### 1. Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# Solana Configuration
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
# For devnet (testing): https://api.devnet.solana.com

SOLANA_WALLET_PRIVATE_KEY=your_base58_private_key_here
# OR as JSON array: [1,2,3,4,...]
# IMPORTANT: Keep this secret! Never commit to git.

SOLANA_COIN_EXCHANGE_RATE=10000
# Exchange rate: 10000 coins = 1 SOL
```

### 2. Getting Your Wallet Private Key

#### Option A: From Phantom Wallet (Export Private Key)

**⚠️ WARNING: This is sensitive. Use a dedicated wallet for your application!**

1. Open Phantom wallet
2. Go to Settings → Security & Privacy → Export Private Key
3. Enter your password
4. Copy the private key (base58 string)

#### Option B: Generate New Wallet (Recommended for Production)

```bash
# Using Solana CLI
solana-keygen new --outfile ./wallet.json
# This creates a JSON file with the keypair

# Extract base58 private key
node -e "
const fs = require('fs');
const bs58 = require('bs58');
const keypair = JSON.parse(fs.readFileSync('./wallet.json'));
console.log('Public Key:', keypair.pubkey);
console.log('Private Key (base58):', bs58.encode(Buffer.from(keypair.secretKey)));
"
```

#### Option C: Use JSON Array Format

You can also use the secret key as a JSON array in `.env`:

```env
SOLANA_WALLET_PRIVATE_KEY=[1,2,3,4,...] # Full secret key array
```

### 3. Network Selection

#### Mainnet (Production - Real SOL)
```env
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
```

#### Devnet (Testing - Free SOL from faucet)
```env
SOLANA_RPC_URL=https://api.devnet.solana.com
```

Get devnet SOL:
```bash
solana airdrop 1 YOUR_WALLET_ADDRESS --url devnet
```

## API Endpoints

### Request Withdrawal
```http
POST /api/withdrawals/request
Headers: X-Session-Id: <sessionId>
Content-Type: application/json

{
  "walletAddress": "YourSolanaWalletAddress...",
  "coinAmount": 10000
}
```

**Requirements:**
- User must be authenticated (session)
- User must have phone verified
- User must have enough coins

**Response:**
```json
{
  "success": true,
  "withdrawalId": "uuid-here",
  "message": "Withdrawal request created. Processing will begin shortly."
}
```

### Get User's Withdrawals
```http
GET /api/withdrawals
Headers: X-Session-Id: <sessionId>
```

### Get Specific Withdrawal
```http
GET /api/withdrawals/:withdrawalId
Headers: X-Session-Id: <sessionId>
```

### Process Withdrawal (Admin/Background Job)
```http
POST /api/withdrawals/:withdrawalId/process
```

**Note:** In production, use a background job queue (Bull, Agenda) to process withdrawals automatically.

## Testing

### 1. Test Wallet Validation

```bash
curl -X POST http://localhost:8080/api/withdrawals/request \
  -H "Content-Type: application/json" \
  -H "X-Session-Id: your-session-id" \
  -d '{
    "walletAddress": "11111111111111111111111111111111",
    "coinAmount": 10000
  }'
```

### 2. Test on Devnet (Recommended)

1. Set `SOLANA_RPC_URL` to devnet
2. Get devnet SOL for your wallet:
   ```bash
   solana airdrop 1 YOUR_WALLET_ADDRESS --url devnet
   ```
3. Test withdrawal with small amounts

## Production Considerations

### 1. **Security**
- ⚠️ **NEVER commit `.env` file to git**
- Store private key in environment variables or secrets manager (AWS Secrets Manager, Vault, etc.)
- Use a dedicated wallet for the application (not your personal wallet)
- Monitor wallet balance regularly

### 2. **Background Job Processing**
Currently, withdrawals are processed via API call. For production:

**Option A: Bull Queue (Recommended)**
```typescript
import Queue from 'bull'
const withdrawalQueue = new Queue('withdrawals', {
  redis: { host: 'localhost', port: 6379 }
})

// Add withdrawal to queue
withdrawalQueue.add({ withdrawalId })

// Process queue
withdrawalQueue.process(async (job) => {
  await processWithdrawal(job.data.withdrawalId)
})
```

**Option B: Cron Job**
```typescript
// Run every 5 minutes
setInterval(async () => {
  const pending = await withdrawalDB.getPending() // Add this method
  for (const withdrawal of pending) {
    await processWithdrawal(withdrawal.withdrawalId)
  }
}, 5 * 60 * 1000)
```

### 3. **Error Handling**
- Transaction failures should update withdrawal status to `FAILED`
- Log all withdrawal attempts
- Send notifications to users on completion/failure

### 4. **Rate Limiting**
- Limit withdrawal frequency per user
- Set maximum withdrawal amount
- Implement daily/weekly withdrawal limits

### 5. **Monitoring**
- Monitor wallet balance (alert when low)
- Track failed transactions
- Monitor RPC endpoint health

## Troubleshooting

### "Invalid wallet private key format"
- Ensure private key is base58 string OR JSON array
- Check for extra spaces/quotes in `.env`

### "Insufficient SOL balance"
- Fund your wallet with SOL
- On devnet: Use faucet `solana airdrop 1 ADDRESS --url devnet`
- Check wallet balance: `solana balance YOUR_ADDRESS`

### "RPC Error"
- Check `SOLANA_RPC_URL` is correct
- Try a different RPC endpoint (e.g., QuickNode, Alchemy)
- Check network connectivity

### Transaction Takes Too Long
- Solana transactions usually confirm in ~400ms
- If slow, try a different RPC endpoint
- Check network congestion on https://solscan.io/

## Alternative RPC Providers

For better performance in production:

1. **QuickNode**: https://www.quicknode.com/
2. **Alchemy**: https://www.alchemy.com/solana
3. **Helius**: https://www.helius.dev/
4. **Triton**: https://triton.one/

Update `SOLANA_RPC_URL` to your provider's endpoint.

## Example: Full Withdrawal Flow

1. User requests withdrawal:
   ```bash
   POST /api/withdrawals/request
   { "walletAddress": "...", "coinAmount": 50000 }
   ```

2. System creates withdrawal record (status: `PENDING`)

3. Background job processes withdrawal:
   ```bash
   POST /api/withdrawals/{id}/process
   ```
   - Sends SOL via `sendSol()`
   - Updates withdrawal status to `PROCESSING`
   - Deducts coins from user
   - Records transaction
   - Updates status to `COMPLETED`

4. User checks status:
   ```bash
   GET /api/withdrawals/{id}
   ```

## Support

For Solana-specific issues:
- Solana Docs: https://docs.solana.com/
- @solana/web3.js Docs: https://solana-labs.github.io/solana-web3.js/
- Solana Discord: https://discord.gg/solana
