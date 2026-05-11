# Architecture

## High-Level Flow

Mobile app -> Express API -> Auth/User/Chat services -> OpenAI -> MongoDB -> response to mobile.

## Voice MVP Pipeline

1. Mobile records child voice.
2. Mobile sends text or audio to backend.
3. Backend validates request and user session.
4. Backend builds a kid-safe prompt.
5. Backend calls AI service.
6. Backend stores optional conversation record.
7. Mobile speaks the reply.

## JavaScript Decision

This project uses `.js` and `.jsx` files only. No `.ts` or `.tsx` files are part of the scaffold.

