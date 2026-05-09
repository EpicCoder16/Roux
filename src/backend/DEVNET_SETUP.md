# Quick Guide: Getting Devnet SOL

## Option 1: Using the Setup Script (Easiest) ⭐

### Step 1: Install Dependencies (if not already done)
```bash
cd backend
npm install
```

### Step 2: Run the Wallet Setup Script
```bash
node scripts/setup-devnet-wallet.js
```

This will:
- ✅ Create a new wallet for you
- ✅ Request 1 SOL from devnet faucet
- ✅ Show you the wallet address and private key
- ✅ Display the exact `.env` configuration to add

### Step 3: Update Your `.env` File
Copy the output from the script into your `backend/.env` file:
```env
SOLANA_RPC_URL=https://api.devnet.solana.com
SOLANA_WALLET_PRIVATE_KEY=your_private_key_here
SOLANA_COIN_EXCHANGE_RATE=10000
```

---

## Option 2: If You Already Have a Wallet

### Get Devnet SOL for Existing Wallet
```bash
# If you have the wallet address:
node scripts/get-devnet-sol.js YOUR_WALLET_ADDRESS

# OR if you have the private key:
node scripts/get-devnet-sol.js YOUR_PRIVATE_KEY_BASE58
```

---

## Option 3: Using Solana CLI (If Installed)

### Install Solana CLI (macOS/Linux)
```bash
sh -c "$(curl -sSfL https://release.solana.com/v1.18.0/install)"
```

### Configure for Devnet
```bash
solana config set --url devnet
```

### Request Airdrop
```bash
solana airdrop 1 YOUR_WALLET_ADDRESS
```

---

## Option 4: Manual Web Request

1. Visit: https://faucet.solana.com/
2. Enter your wallet address
3. Select amount (e.g., 1 SOL)
4. Click "Request Airdrop"

Or use direct URL:
```
https://faucet.solana.com/?address=YOUR_WALLET_ADDRESS&amount=1
```

---

## Verify Your Wallet Balance

### Using Node.js Script
```bash
# After installing dependencies
node -e "
const { Connection, PublicKey } = require('@solana/web3.js');
const connection = new Connection('https://api.devnet.solana.com', 'confirmed');
const publicKey = new PublicKey('YOUR_WALLET_ADDRESS');
connection.getBalance(publicKey).then(balance => {
  console.log('Balance:', balance / 1_000_000_000, 'SOL');
});
"
```

### Using Solana CLI
```bash
solana balance YOUR_WALLET_ADDRESS --url devnet
```

---

## Quick Test Checklist

1. ✅ Dependencies installed: `npm install`
2. ✅ Wallet created or private key available
3. ✅ `.env` file configured with devnet RPC and private key
4. ✅ Wallet has devnet SOL (check balance)
5. ✅ Backend server running: `npm run dev`

---

## Troubleshooting

### "Cannot find module '@solana/web3.js'"
```bash
cd backend
npm install
```

### "Insufficient SOL balance"
- Request more from faucet (limit: 2 SOL per request)
- Use multiple requests if needed
- Check balance first

### "Faucet rate limited"
- Wait a few minutes between requests
- Try the web interface: https://faucet.solana.com/

### Script Permission Denied
```bash
chmod +x scripts/setup-devnet-wallet.js
chmod +x scripts/get-devnet-sol.js
```

---

## Next Steps

Once you have devnet SOL:

1. **Start your backend server:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Test withdrawal endpoint:**
   ```bash
   # Login first to get sessionId
   curl -X POST http://localhost:8080/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"authToken": "test-token"}'
   
   # Request withdrawal (replace SESSION_ID and WALLET_ADDRESS)
   curl -X POST http://localhost:8080/api/withdrawals/request \
     -H "X-Session-Id: SESSION_ID" \
     -H "Content-Type: application/json" \
     -d '{
       "walletAddress": "YOUR_TEST_WALLET_ADDRESS",
       "coinAmount": 10000
     }'
   ```

3. **Process withdrawal** (small amounts on devnet for testing):
   ```bash
   curl -X POST http://localhost:8080/api/withdrawals/WITHDRAWAL_ID/process
   ```

---

## Production vs Devnet

**Devnet (Testing):**
- Free SOL from faucet
- No real value
- URL: `https://api.devnet.solana.com`

**Mainnet (Production):**
- Real SOL (costs money)
- Real transactions
- URL: `https://api.mainnet-beta.solana.com`
- ⚠️ Use only after thorough testing on devnet!
