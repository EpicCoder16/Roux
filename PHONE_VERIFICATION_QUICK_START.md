# Phone Verification - Quick Start Guide

## ✅ Already Implemented & Ready!

**No setup needed for dev mode!** It works right now.

---

## How It Works (Dev Mode - Default)

### Current Behavior:
1. **Request Code** → Code appears in **backend console** (not sent via SMS)
2. **Check Console** → See 6-digit code
3. **Enter Code** → Verification succeeds

**No API needed!** Just check your backend terminal.

---

## Test It Now

### Step 1: Get a Session ID

Sign up or login first:
```bash
# Signup
curl -X POST http://localhost:8080/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"authToken":"test-123","name":"Test User"}'

# Save the sessionId from response
```

### Step 2: Request Verification Code

```bash
curl -X POST http://localhost:8080/api/auth/verify-phone \
  -H "Authorization: Bearer YOUR_SESSION_ID" \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber":"+1234567890"}'
```

**Response:**
```json
{
  "success": true,
  "message": "Verification code sent (check console in dev mode)"
}
```

### Step 3: Check Backend Console

Look at your backend terminal, you'll see:
```
============================================================
📱 PHONE VERIFICATION (DEV MODE)
============================================================
Phone Number: +1234567890
Verification Code: 123456
============================================================
```

### Step 4: Verify Code

```bash
curl -X POST http://localhost:8080/api/auth/verify-code \
  -H "Authorization: Bearer YOUR_SESSION_ID" \
  -H "Content-Type: application/json" \
  -d '{"code":"123456"}'
```

**Response:**
```json
{
  "success": true,
  "message": "Phone verified successfully"
}
```

---

## For Production (Real SMS) - Optional

If you want to send **real SMS**, you need **Twilio**:

### What You Need:
1. **Twilio Account** (free trial available)
   - Sign up: https://www.twilio.com/try-twilio
   - Free $15.50 credit (enough for testing)

2. **Get Credentials:**
   - Account SID (starts with `AC...`)
   - Auth Token
   - Phone Number (provided free)

3. **Set Environment Variables:**

Create `backend/.env`:
```bash
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
```

4. **Restart Backend:**
```bash
cd backend
npm run dev
```

Now codes will be sent via **real SMS** instead of console logging!

---

## API Summary

### Endpoints:

**POST /api/auth/verify-phone**
- Headers: `Authorization: Bearer <sessionId>`
- Body: `{ "phoneNumber": "+1234567890" }`
- Response: `{ "success": true, "message": "..." }`

**POST /api/auth/verify-code**
- Headers: `Authorization: Bearer <sessionId>`
- Body: `{ "code": "123456" }`
- Response: `{ "success": true, "message": "Phone verified successfully" }`

---

## Recommendation

**For Now (Testing):**
- ✅ Use **dev mode** (console logging)
- ✅ Works immediately
- ✅ No setup needed

**For Production:**
- 📱 Get **Twilio** account (free trial works)
- 📝 Add credentials to `.env`
- ✅ Switch to real SMS

---

## That's It!

**Phone verification is ready to use right now in dev mode!** 🎉

Just call the endpoints and check your backend console for codes.
