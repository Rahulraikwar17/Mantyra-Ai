# Mantyra AI authentication API

## Setup

Use Node.js 20 or newer and a running MongoDB instance.

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Set distinct, random secrets of at least 32 characters in `.env`.

## Frontend connection

Set `FRONTEND_URL` in the backend environment to any additional frontend origin. The API always allows the default `http://localhost:5173` in development or `https://mantyra-e11mavj30-rahul-raikwars-projects.vercel.app` in production, plus the configured origin. Credentialed requests are allowed only from these exact origins. Production refresh cookies use `SameSite=None; Secure` for cross-site requests.

The Vite development proxy avoids CORS locally:

```js
server: {
  proxy: {
    "/api": {
      target: "http://localhost:5000",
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
