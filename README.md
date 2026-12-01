# Mantyra AI

Mantyra AI is an AI chat application with a React/Vite client and an Express/MongoDB API, including registration, login, refresh-token rotation, logout, and a protected profile endpoint.

The interface automatically follows the operating system's light or dark appearance preference.

## Requirements

- Node.js 20+
- MongoDB (local or hosted)

## Configure and run

```powershell
Copy-Item backend/.env.example backend/.env
npm install
npm run dev
```

Set `MONGODB_URI` and two distinct random token secrets (at least 32 characters) in `backend/.env`. The backend listens on port `5000`; Vite serves the frontend on port `5173` and proxies `/api` requests to the backend. The Vite proxy avoids the need for CORS configuration.

For production, build the client with `npm run build`. Start the API with `npm run start:backend`.

## Frontend structure

Authentication is separated into four feature layers under `frontend/src/features/auth/`:

- `Hooks/` — React state and authentication orchestration
- `UI/` — authentication form and signed-in page components
- `State/` — Redux Toolkit auth slice
- `API/` — Axios calls to the auth API

## API

All routes are prefixed with `/api/v1/auth`. Success and failure bodies use consistent envelopes. Details and example payloads are in [backend/README.md](./backend/README.md).

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/register` | Create an account and start a session |
| `POST` | `/login` | Authenticate and start a session |
| `POST` | `/refresh` | Rotate the HTTP-only refresh cookie |
| `POST` | `/logout` | Invalidate the refresh session |
| `GET` | `/me` | Get the bearer-token-authenticated profile |
