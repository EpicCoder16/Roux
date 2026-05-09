# Roux Backend API

TypeScript/Express backend for the Roux cooking platform.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

The server runs on `http://localhost:8080` by default.

## Database

The backend uses SQLite (`roux.db` in the backend directory). Tables are automatically created on first run.

## API Documentation

See main README.md for API endpoint documentation.

## Notes

- Session authentication uses `X-Session-Id` header
- Frontend component `RedeemCoinsCard.jsx` calls `/api/redeem/sol` which is not implemented in this backend (was part of old Java backend)
- If needed, add the redeem endpoint later or remove the frontend feature
