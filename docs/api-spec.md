# API Spec

Base URL: `/api`

## Auth

### POST `/auth/send-otp`

Request:

```json
{
  "phone": "9999999999"
}
```

Response:

```json
{
  "success": true,
  "message": "OTP sent"
}
```

### POST `/auth/verify-otp`

Request:

```json
{
  "phone": "9999999999",
  "otp": "123456"
}
```

Response:

```json
{
  "token": "jwt_token",
  "user": {
    "id": "user_id",
    "phone": "9999999999"
  }
}
```

## Chat

### POST `/chat`

Request:

```json
{
  "message": "Tell me a story",
  "mode": "story",
  "childName": "Aarav"
}
```

Response:

```json
{
  "reply": "Once upon a time, Aarav..."
}
```

