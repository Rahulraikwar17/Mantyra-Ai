# Mantyra AI authentication API

## Setup

Use Node.js 20 or newer and a running MongoDB instance.

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Set every required value in `.env`. `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET` must be distinct random strings of at least 32 characters.

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | Backend port; defaults to `5000` in code, but the project environment and Vite proxy use `3000` |
| `NODE_ENV` | No | `development`, `test`, or `production`; defaults to `development` |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `ACCESS_TOKEN_SECRET` | Yes | JWT access-token signing secret |
| `REFRESH_TOKEN_SECRET` | Yes | JWT refresh-token signing secret |
| `GROQ_API_KEY` | Yes | Groq API key |
| `COHERE_API_KEY` | Yes | Cohere API key |
| `TAVILY_API_KEY` | Yes | Tavily API key; `TAVILY_URL` is accepted as a legacy alternative |
| `FRONTEND_URL` | No | Additional comma-separated frontend origins |

The server reads environment variables from `backend/.env` when started from the repository root. Do not commit this file or real API keys.

## Frontend connection

Set `FRONTEND_URL` in the backend environment to any additional frontend origin. The API always allows the default `http://localhost:5173` in development or `https://mantyra-e11mavj30-rahul-raikwars-projects.vercel.app` in production, plus the configured origin. Credentialed requests are allowed only from these exact origins. Production refresh cookies use `SameSite=None; Secure` for cross-site requests.

The Vite development proxy avoids CORS locally:

```js
server: {
  proxy: {
    "/api": {
      target: "http://localhost:3000",
      changeOrigin: true
    }
  }
}
```

## API

Every response uses `{ "success": true, "message": "...", "data": {} }` or `{ "success": false, "message": "...", "errors": [] }`. The refresh token is an HTTP-only cookie; keep the returned access token in the frontend state.

### `POST /api/v1/auth/register`

Request: `{ "name": "Ada Lovelace", "email": "ada@example.com", "password": "securepass1" }`

Success (`201`): `{ "success": true, "message": "Account created successfully", "data": { "user": { "id": "...", "name": "Ada Lovelace", "email": "ada@example.com" }, "accessToken": "..." } }`

### `POST /api/v1/auth/login`

Request: `{ "email": "ada@example.com", "password": "securepass1" }`

Success (`200`): `{ "success": true, "message": "Login successful", "data": { "user": { "id": "...", "name": "Ada Lovelace", "email": "ada@example.com" }, "accessToken": "..." } }`

### `POST /api/v1/auth/refresh`

Send the `downbot_refresh` cookie. This legacy cookie name remains unchanged to preserve existing sessions. Success (`200`) returns a new access token and rotates the cookie with the same data shape as login.

### `POST /api/v1/auth/logout`

Clears the refresh cookie and stored token. Success: `{ "success": true, "message": "Logged out successfully", "data": {} }`

### `GET /api/v1/auth/me`

Send `Authorization: Bearer <accessToken>`. Success: `{ "success": true, "message": "Profile retrieved successfully", "data": { "id": "...", "name": "Ada Lovelace", "email": "ada@example.com" } }`

Validation errors return `422`, for example `{ "success": false, "message": "Validation failed", "errors": [{ "field": "email", "message": "Enter a valid email address" }] }`. Invalid login credentials return `401` with the same `"Invalid credentials"` message regardless of which credential is wrong.

## Conversation API

Every conversation route requires `Authorization: Bearer <accessToken>`.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/v1/conversation` | Send a message and receive a server-sent event stream |
| `GET` | `/api/v1/conversation` | List conversations |
| `GET` | `/api/v1/conversation/messages/:conversationId` | Get messages for a conversation |
| `PATCH` | `/api/v1/conversation/:conversationId/title` | Rename a conversation |
| `PATCH` | `/api/v1/conversation/:conversationId/pin` | Set `pinned` to `true` or `false` |
| `DELETE` | `/api/v1/conversation/:conversationId` | Delete a conversation |

Create a conversation or send a message:

```json
{
  "content": "Summarize the latest Express documentation",
  "conversation": "optional-existing-conversation-id"
}
```
