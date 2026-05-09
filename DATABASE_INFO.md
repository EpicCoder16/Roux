# Database Information

## Database Type: SQLite

**Technology:** `better-sqlite3` (Node.js SQLite driver)  
**Database File:** `backend/roux.db`  
**Size:** Currently ~118KB (includes all tables and data)

---

## Database Location

- **Default:** `backend/roux.db`
- **Custom:** Set `DATABASE_PATH` environment variable

---

## Tables Stored in Database

All data is **persisted** in SQLite:

1. **users** - All user profiles (email, password hash, name, coins, etc.)
2. **sessions** - Active user sessions
3. **recipes** - All recipes created by users
4. **recipe_completions** - Recipe completion records
5. **daily_challenges** - Daily challenge assignments
6. **user_progression** - User level and progression data
7. **coin_transactions** - All coin transactions (earned, spent)
8. **withdrawals** - Solana withdrawal requests
9. **auth_tokens** - (Legacy - not used with password auth)
10. **phone_verifications** - Phone verification codes (if used)
11. **subscriptions** - User subscription data

---

## How Profiles Are Stored

### Signup Flow:
1. User signs up with email, password, name
2. Password is hashed with bcrypt
3. `userDB.create(user)` is called
4. **INSERT INTO users** - User is stored in database
5. Database is persisted to disk immediately

### Storage Location:
```sql
-- All users are stored in:
SELECT * FROM users;

-- Each user has:
- uuid (unique identifier)
- email (unique)
- passwordHash (bcrypt hash)
- name
- coins, streak, etc.
- All profile data
```

---

## Database Persistence

✅ **All data persists to disk** - SQLite writes to `roux.db` file  
✅ **Survives server restarts** - Data remains in database  
✅ **No data loss** - Database file is on disk, not in memory

---

## Verify Database

### Check if users exist:
```bash
cd backend
sqlite3 roux.db "SELECT COUNT(*) FROM users;"
```

### List all users (emails):
```bash
sqlite3 roux.db "SELECT uuid, email, name FROM users;"
```

### View database structure:
```bash
sqlite3 roux.db ".tables"
sqlite3 roux.db ".schema users"
```

---

## Database Initialization

- **Automatic:** Database is initialized on server start
- **Migrations:** New columns are added automatically if missing
- **File Creation:** `roux.db` is created on first run if it doesn't exist

---

## Important Notes

✅ **Everything is stored in database** - No in-memory storage for user data  
✅ **Persistent storage** - Data survives server restarts  
✅ **SQLite is a file database** - `roux.db` file contains all data  
✅ **Backup:** Simply copy `roux.db` to backup all data

---

## Production Note

SQLite works great for:
- Development/testing
- Small to medium apps (< 100k users)
- Single-server deployments

For larger scale, consider migrating to PostgreSQL (database schema is already compatible).
