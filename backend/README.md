# VoxaBuddy Backend

Express API for auth, profile, modes, and AI chat.

## Run

```bash
npm install
npm run dev
```

## Environment

Copy `.env` and set:

- `MONGODB_URI`
- `JWT_SECRET`
- `OPENAI_API_KEY`

With `OTP_PROVIDER=mock`, OTP is always `123456`.

