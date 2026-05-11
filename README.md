# VoxaBuddy

Voice-first AI companion app for kids aged 6-12.

This repository is a clean JavaScript monorepo:

- `mobile/` Expo React Native app
- `backend/` Express API
- `docs/` product and architecture notes

## Local Setup

1. Copy `.env.example` values into `mobile/.env` and `backend/.env`.
2. Install mobile dependencies:

   ```bash
   cd mobile
   npm install
   npm run start
   ```

3. Install backend dependencies:

   ```bash
   cd backend
   npm install
   npm run dev
   ```

## MVP Flow

Splash -> Onboarding -> Login -> OTP -> Permissions -> Setup -> Home -> Voice chat.

