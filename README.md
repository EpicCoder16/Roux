# Roux - Cooking Quest Platform

A gamified cooking platform where users complete recipes, earn coins, maintain streaks, and participate in a community.

## Project Structure

```
roux/
├── backend/          # Node.js/Express/TypeScript backend API
├── src/frontend/     # React/Vite frontend
└── _old_backend/     # Legacy Java/Spring Boot backend (archived)
```

## Development Setup

### Prerequisites

- Node.js 18+ and npm
- TypeScript (installed as dev dependency)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The backend will run on `http://localhost:8080` by default.

The backend uses SQLite for the database (auto-created at `backend/roux.db`). Tables are automatically initialized on first run.

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd src/frontend
```

2. Install dependencies (if not already installed):
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173` by default (Vite).

## Running Both Services

Open two terminals:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd src/frontend
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login with authToken, returns sessionId
- `POST /api/auth/logout` - Logout (requires session)
- `GET /api/auth/check` - Check if session is valid

### Users
- `POST /api/users` - Create user (from authToken or active session)
- `GET /api/users/me` - Get current user (requires session)
- `DELETE /api/users/me` - Delete current user (requires session)
- `GET /api/users/:uuid` - Get user by UUID

### Recipes
- `POST /api/recipes` - Create recipe (requires session)
- `GET /api/recipes/:uuid` - Get recipe by UUID
- `POST /api/recipes/:uuid/like` - Like/unlike recipe (requires session)
- `GET /api/recipes/:uuid/check-allergens` - Check if recipe is safe for user (requires session)

### Search
- `GET /api/search?q=query` - Basic search
- `GET /api/search/enhanced?q=query` - Enhanced search with weighted ranking

### Shop
- `POST /api/shop/buy` - Buy item from shop (requires session)
  - Body: `{ "item": "STREAK_SAVER" | "L1_TIP" | "L2_TIP" | "L3_TIP" }`

### Health Check
- `GET /health` - Server health check

## Authentication

The API uses session-based authentication. After login, include the `sessionId` in requests:

**Header:**
```
X-Session-Id: <sessionId>
```

**Query Parameter (alternative):**
```
?sessionId=<sessionId>
```

## Data Models

### User
- `uuid`, `name`, `profilePicture`
- `coins`, `inventory`, `streak`
- `likedRecipes`, `createdRecipes`
- `dietaryPreference`, `allergies`
- `followers`, `following`

### Recipe
- `recipeUUID`, `name`, `authorUUID`, `cookTime`
- `images`, `tags`, `ingredients`
- `allergens`, `dietaryTags`
- `steps`, `createdAt`

## Notes
- The old Java/Spring Boot backend has been moved to `_old_backend/`
- Database is SQLite, stored at `backend/roux.db`
- Images are stored as URLs/paths in the database
- Frontend API calls may need to be updated to use the new endpoint structure

### AI Disclaimer
Disclaimer: AI/LLMs (Claude Sonnet, GitHub Copilot, Perplexity) were used to aid in the development of this project.
- Claude Sonnet: used to enhance UI/UX using React animations and effects
- GitHub Copilot: used for troubleshooting and error tracing
- Perplexity: used to guide research in refining the problem statement
