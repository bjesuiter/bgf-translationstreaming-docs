CREATE TABLE pin_attempts (ip TEXT PRIMARY KEY, expires INTEGER NOT NULL, attempts INTEGER NOT NULL);
CREATE INDEX pin_expiry ON pin_attempts(expires);
