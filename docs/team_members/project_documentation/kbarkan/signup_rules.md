# Signup rules

The backend checks these rules in `core/backend/src/lib/validation.ts`.
The signup page checks the same rules in the browser.

| Field    | Rules |
| :------- | :---- |
| Email    | valid email, trimmed and lowercased before saving, must be unique |
| Username | 3 to 20 characters, letters, digits and `_` only, must be unique |
| Password | 8 to 64 characters, at least one letter and one number, never trimmed |

## Password storage

The password is hashed with argon2id before it is saved. The random salt is
stored inside the hash. The plain password is never saved or logged.

## Answers of `POST /api/auth/signup`

- `201` account created, returns `id`, `email` and `username`
- `400` invalid input, with one message per field
- `409` email or username already used
