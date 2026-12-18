# Auth and routing contract

Owner: kbarkan. Everyone builds their features on top of this. If something here must change, open a PR on this file first.

## 1. Routing

Browser → nginx (HTTPS, port 8080) → frontend or backend

| URL | Goes to |
|---|---|
| `https://localhost:8080/api/...` | backend (Express, port 4000) |
| everything else | frontend |

All backend routes start with `/api`. The backend is never reached directly from the browser.

## 2. Conventions

- Bodies are JSON (`Content-Type: application/json`).
- Errors always look like `{"error": "message"}`. Validation errors add `fields`:
  `{"error": "validation failed", "fields": {"email": "invalid email"}}`

| Status | Meaning |
|---|---|
| 200 | OK |
| 201 | Created |
| 204 | OK, no body |
| 400 | Invalid input |
| 401 | Not logged in, or wrong credentials |
| 403 | Logged in but not allowed |
| 404 | Not found |
| 409 | Conflict (email or username already used) |
| 500 | Server error (details only in the server logs) |

## 3. Session

- We use server-side sessions, not JWT. The `Session` table stores them.
- Cookie `sid` holds the `Session.id` (a random UUID).
- Cookie flags: `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, `Max-Age` = 7 days.
- The frontend never reads the cookie. It only calls the API with `credentials: "include"`.
- A session is valid if it exists and `expiresAt` is in the future. Expired sessions are deleted when found.

## 4. User object

Returned by the API. It never contains `passwordHash`.

```json
{ "id": 1, "email": "a@b.com", "username": "alice", "createdAt": "2026-12-18T10:00:00.000Z" }
```

## 5. Endpoints

### GET /api/health
`200 {"status": "ok"}`

### POST /api/auth/signup
Body: `{"email", "username", "password"}`
- `201 {"user": {...}}` and sets the `sid` cookie (the user is logged in).
- `400` invalid input. `409` email or username already used.

### POST /api/auth/login
Body: `{"email", "password"}`
- `200 {"user": {...}}` and sets the `sid` cookie.
- `401 {"error": "invalid credentials"}`. The message is the same for a wrong email and a wrong password.

### POST /api/auth/logout
- `204`. Deletes the session and clears the cookie. Works even if nobody is logged in.

### GET /api/auth/me
- `200 {"user": {...}}` if logged in.
- `200 {"user": null}` if not. It is not a 401 on purpose: a 401 would print a red error in the browser console.

### Planned (OAuth module)
- `GET /api/auth/google` starts the Google login.
- `GET /api/auth/google/callback` finishes it, then creates the session like login does.

## 6. Validation (frontend and backend, same rules)

| Field | Rule |
|---|---|
| email | valid format, max 254 chars, stored lowercase |
| username | 3 to 20 chars, letters, digits and `_` only |
| password | 8 to 64 chars |

## 7. Passwords

- Hashed with bcrypt (`bcryptjs`, cost 12). Each hash has its own salt.
- Never stored in clear. Never logged. Never returned by the API.
- `User.passwordHash` is empty for Google-only users.

## 8. For other features (what you can rely on)

- `requireAuth` middleware (`src/middleware/auth.ts`): reads the cookie, loads the session, sets `req.user`. Returns `401 {"error": "unauthorized"}` if there is no valid session.
- Protect a route with `router.get("/something", requireAuth, handler)`.
- Inside the handler, use `req.user.id` to know who is calling.

## 9. Status

| Item | Status |
|---|---|
| `/api` router and `/api/health` | done |
| User and Session tables | done |
| signup, login, logout, me | to do |
| `requireAuth` middleware | to do |
| Google OAuth | to do |
