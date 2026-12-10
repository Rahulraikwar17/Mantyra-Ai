# Mantyra AI

Mantyra AI is a full-stack AI chat application built with React, Vite, Express, MongoDB, and LangChain. It includes account authentication, refresh-token rotation, streaming chat responses, conversation history, conversation renaming and deletion, and pinning.

The interface supports automatic system light/dark appearance.

## Requirements

- Node.js 20+
- MongoDB (local or hosted)
- Groq API key
- Cohere API key
- Tavily API key

## Quick start

From the repository root:

```powershell
npm install
Copy-Item backend/.env.example backend/.env
npm run dev
```

Before starting the app, replace the placeholder values in `backend/.env`:

| Variable | Purpose |
| --- | --- |
| `PORT` | Backend port (default: `3000`) |
| `NODE_ENV` | `development`, `test`, or `production` |
| `MONGODB_URI` | MongoDB connection string |
| `ACCESS_TOKEN_SECRET` | Random secret of at least 32 characters |
| `REFRESH_TOKEN_SECRET` | Different random secret of at least 32 characters |
| `GROQ_API_KEY` | Groq API key used for AI titles |
| `COHERE_API_KEY` | Cohere API key used for chat responses |
| `TAVILY_API_KEY` | Tavily API key used by the search tool |
| `FRONTEND_URL` | Optional comma-separated additional frontend origins |

The frontend runs on `http://localhost:5173`. Vite proxies `/api` requests to `http://localhost:3000`, so no local CORS configuration is normally needed.

For a production frontend build:

```powershell
npm run build
```

Start the API separately with:

```powershell
npm run start:backend
```

Never commit `backend/.env`. Rotate any API keys or database credentials that have already been exposed.

## Frontend structure

Authentication is separated into four feature layers under `frontend/src/features/auth/`:

- `Hooks/` — React state and authentication orchestration
- `UI/` — authentication form and signed-in page components
- `State/` — Redux Toolkit auth slice
- `API/` — Axios calls to the auth API

## API

API routes are mounted below `/api/v1`. Authentication routes use `/api/v1/auth`; chat and conversation routes use `/api/v1/conversation`. Success and failure bodies use consistent response envelopes. Full details are in [backend/README.md](./backend/README.md).

### Authentication

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Create an account and start a session |
| `POST` | `/api/v1/auth/login` | Authenticate and start a session |
| `POST` | `/api/v1/auth/refresh` | Rotate the HTTP-only refresh cookie |
| `POST` | `/api/v1/auth/logout` | Invalidate the refresh session |
| `GET` | `/api/v1/auth/me` | Get the bearer-token-authenticated profile |

### Conversations

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/v1/conversation` | Send a message and stream an AI response |
| `GET` | `/api/v1/conversation` | List the user's conversations |
| `GET` | `/api/v1/conversation/messages/:conversationId` | Get messages in a conversation |
| `PATCH` | `/api/v1/conversation/:conversationId/title` | Rename a conversation |
| `PATCH` | `/api/v1/conversation/:conversationId/pin` | Pin or unpin a conversation |
| `DELETE` | `/api/v1/conversation/:conversationId` | Delete a conversation |
