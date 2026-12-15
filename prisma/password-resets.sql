CREATE TABLE IF NOT EXISTS "password_resets" (
    "user_id" TEXT PRIMARY KEY REFERENCES "users"("id") ON DELETE CASCADE,
    "token_hash" TEXT NOT NULL UNIQUE,
    "credential" TEXT NOT NULL,
    "requested_at" TIMESTAMP(3) NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL
);
