"""Password hashing and server-side cookie sessions for local accounts."""

from contextlib import contextmanager
from pathlib import Path
import hashlib
import hmac
import re
import secrets
import sqlite3
import time

from fastapi import HTTPException
from pydantic import BaseModel, Field, field_validator

COOKIE_NAME = "studentpulse_session"


class RecoveryRequest(BaseModel):
    email: str = Field(max_length=254)

    @field_validator("email")
    @classmethod
    def validate_email(cls, value):
        value = value.strip().lower()
        if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", value):
            raise ValueError("Enter a valid email address")
        return value


class Credentials(RecoveryRequest):
    password: str = Field(min_length=8, max_length=128)
    remember: bool = False


class PasswordReset(BaseModel):
    token: str = Field(min_length=32, max_length=200)
    password: str = Field(min_length=8, max_length=128)


class OTPReset(RecoveryRequest):
    challenge: str = Field(min_length=32, max_length=200)
    code: str = Field(pattern=r"^\d{6}$")
    password: str = Field(min_length=8, max_length=128)


class OTPVerification(RecoveryRequest):
    challenge: str = Field(min_length=32, max_length=200)
    code: str = Field(pattern=r"^\d{6}$")


class Registration(Credentials):
    name: str = Field(min_length=2, max_length=80)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value):
        value = value.strip()
        if len(value) < 2:
            raise ValueError("Enter your full name")
        return value


class AuthStore:
    def __init__(self, workspace_path):
        self.path = workspace_path.with_suffix(".auth.db")
        self.directory = workspace_path.parent / f"{workspace_path.stem}-accounts"
        self.directory.mkdir(parents=True, exist_ok=True)
        self.dummy_password_hash = self.password_hash(secrets.token_urlsafe(32))
        with self.connect() as db:
            db.executescript("""
                CREATE TABLE IF NOT EXISTS users (
                    id TEXT PRIMARY KEY, name TEXT NOT NULL,
                    email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS sessions (
                    token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
                    expires_at REAL NOT NULL
                );
                CREATE TABLE IF NOT EXISTS metadata (key TEXT PRIMARY KEY, value TEXT NOT NULL);
                CREATE TABLE IF NOT EXISTS login_limits (email TEXT PRIMARY KEY, failures INTEGER NOT NULL, until_time REAL NOT NULL);
                CREATE TABLE IF NOT EXISTS password_resets (
                    token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
                    expires_at REAL NOT NULL
                );
                CREATE TABLE IF NOT EXISTS reset_otps (
                    challenge_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
                    code_hash TEXT NOT NULL, expires_at REAL NOT NULL, attempts INTEGER NOT NULL DEFAULT 0,
                    verified_at REAL
                );
                CREATE TABLE IF NOT EXISTS reset_limits (
                    email_hash TEXT PRIMARY KEY, first_at REAL NOT NULL,
                    last_at REAL NOT NULL, requests INTEGER NOT NULL
                );
            """)
            otp_columns = {row["name"] for row in db.execute("PRAGMA table_info(reset_otps)")}
            if "verified_at" not in otp_columns:
                db.execute("ALTER TABLE reset_otps ADD COLUMN verified_at REAL")

    @contextmanager
    def connect(self):
        db = sqlite3.connect(self.path, timeout=15)
        db.row_factory = sqlite3.Row
        db.execute("PRAGMA foreign_keys=ON")
        try:
            with db:
                yield db
        finally:
            db.close()

    def account_path(self, user_id):
        return self.directory / f"{user_id}.db"

    def update_user_name(self, user_id, name):
        with self.connect() as db:
            db.execute("UPDATE users SET name=? WHERE id=?", (name, user_id))

    @staticmethod
    def password_hash(password, salt=None):
        salt = salt or secrets.token_hex(16)
        digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 600_000).hex()
        return f"pbkdf2_sha256$600000${salt}${digest}"

    def login(self, credentials):
        with self.connect() as db:
            limit = db.execute("SELECT * FROM login_limits WHERE email=?", (credentials.email,)).fetchone()
            if limit and limit["failures"] >= 8 and limit["until_time"] > time.time():
                raise HTTPException(429, "Too many attempts. Try again in a few minutes.")
            user = db.execute("SELECT * FROM users WHERE email=?", (credentials.email,)).fetchone()
            stored = user["password_hash"] if user else self.dummy_password_hash
            salt = stored.split("$")[2]
            valid = hmac.compare_digest(self.password_hash(credentials.password, salt), stored)
            if not user or not valid:
                db.execute("INSERT INTO login_limits VALUES (?,1,?) ON CONFLICT(email) DO UPDATE SET failures=CASE WHEN until_time<? THEN 1 ELSE failures+1 END,until_time=excluded.until_time", (credentials.email, time.time()+300, time.time()))
                # Commit the failed-attempt counter before returning an HTTP error.
                db.commit()
                raise HTTPException(401, "Email or password is incorrect")
            db.execute("DELETE FROM login_limits WHERE email=?", (credentials.email,))
            return {key: user[key] for key in ["id", "name", "email"]}

    def create_session(self, user_id, remember=False):
        token = secrets.token_urlsafe(32)
        lifetime = (30 if remember else 1) * 86400
        with self.connect() as db:
            db.execute("DELETE FROM sessions WHERE expires_at<?", (time.time(),))
            db.execute("INSERT INTO sessions VALUES (?,?,?)", (hashlib.sha256(token.encode()).hexdigest(), user_id, time.time()+lifetime))
        return token, lifetime

    def current_user(self, token):
        if not token or len(token) > 200:
            return None
        with self.connect() as db:
            user = db.execute("SELECT u.id,u.name,u.email FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?", (hashlib.sha256(token.encode()).hexdigest(), time.time())).fetchone()
            return dict(user) if user else None

    def logout(self, token):
        with self.connect() as db:
            db.execute("DELETE FROM sessions WHERE token_hash=?", (hashlib.sha256((token or "").encode()).hexdigest(),))

    def account_exists(self, email):
        with self.connect() as db:
            return db.execute("SELECT 1 FROM users WHERE email=?", (email,)).fetchone() is not None

    def request_password_reset(self, email):
        timestamp = time.time()
        email_hash = hashlib.sha256(email.encode()).hexdigest()
        with self.connect() as db:
            db.execute("BEGIN IMMEDIATE")
            user = db.execute("SELECT id,email FROM users WHERE email=?", (email,)).fetchone()
            if not user:
                return None
            limit = db.execute("SELECT * FROM reset_limits WHERE email_hash=?", (email_hash,)).fetchone()
            if limit and (timestamp - limit["last_at"] < 60 or (timestamp - limit["first_at"] < 3600 and limit["requests"] >= 5)):
                raise HTTPException(429, "Please wait before requesting another recovery email.")
            first_at = limit["first_at"] if limit and timestamp - limit["first_at"] < 3600 else timestamp
            requests = limit["requests"] + 1 if limit and first_at == limit["first_at"] else 1
            db.execute("INSERT INTO reset_limits VALUES (?,?,?,?) ON CONFLICT(email_hash) DO UPDATE SET first_at=excluded.first_at,last_at=excluded.last_at,requests=excluded.requests", (email_hash, first_at, timestamp, requests))
            db.execute("DELETE FROM password_resets WHERE expires_at<?", (timestamp,))
            token = secrets.token_urlsafe(32)
            db.execute("INSERT INTO password_resets VALUES (?,?,?)", (hashlib.sha256(token.encode()).hexdigest(), user["id"], timestamp + 900))
            return {"email": user["email"], "token": token}

    def cancel_password_reset(self, token):
        with self.connect() as db:
            db.execute("DELETE FROM password_resets WHERE token_hash=?", (hashlib.sha256(token.encode()).hexdigest(),))

    def reset_password(self, token, password):
        with self.connect() as db:
            db.execute("BEGIN IMMEDIATE")
            reset = db.execute("SELECT user_id FROM password_resets WHERE token_hash=? AND expires_at>?", (hashlib.sha256(token.encode()).hexdigest(), time.time())).fetchone()
            if not reset:
                raise HTTPException(400, "This reset link is invalid or expired. Request a new link.")
            user = db.execute("SELECT email FROM users WHERE id=?", (reset["user_id"],)).fetchone()
            db.execute("UPDATE users SET password_hash=? WHERE id=?", (self.password_hash(password), reset["user_id"]))
            db.execute("DELETE FROM password_resets WHERE user_id=?", (reset["user_id"],))
            db.execute("DELETE FROM reset_otps WHERE user_id=?", (reset["user_id"],))
            db.execute("DELETE FROM sessions WHERE user_id=?", (reset["user_id"],))
            db.execute("DELETE FROM login_limits WHERE email=?", (user["email"],))

    def request_otp(self, email):
        recovery = self.request_password_reset(email)
        challenge = secrets.token_urlsafe(32)
        if not recovery:
            raise HTTPException(404, "No account exists with this email address. Check the email and try again.")
        self.cancel_password_reset(recovery["token"])
        code = f"{secrets.randbelow(1000000):06d}"
        with self.connect() as db:
            db.execute("BEGIN IMMEDIATE")
            user = db.execute("SELECT id FROM users WHERE email=?", (email,)).fetchone()
            db.execute("DELETE FROM reset_otps WHERE user_id=? OR expires_at<?", (user["id"], time.time()))
            db.execute("INSERT INTO reset_otps (challenge_hash,user_id,code_hash,expires_at,attempts,verified_at) VALUES (?,?,?,?,0,NULL)", (hashlib.sha256(challenge.encode()).hexdigest(), user["id"], self.password_hash(code), time.time()+600))
        return challenge, code

    def cancel_otp(self, challenge):
        with self.connect() as db:
            db.execute("DELETE FROM reset_otps WHERE challenge_hash=?", (hashlib.sha256(challenge.encode()).hexdigest(),))

    def verify_otp(self, details):
        with self.connect() as db:
            db.execute("BEGIN IMMEDIATE")
            entry = db.execute("SELECT o.*,u.email FROM reset_otps o JOIN users u ON u.id=o.user_id WHERE u.email=? ORDER BY o.expires_at DESC LIMIT 1", (details.email,)).fetchone()
            valid = entry and entry["expires_at"] > time.time() and entry["attempts"] < 5
            if valid:
                stored = entry["code_hash"]
                valid = hmac.compare_digest(self.password_hash(details.code, stored.split("$")[2]), stored)
            if not valid:
                if entry:
                    db.execute("UPDATE reset_otps SET attempts=attempts+1 WHERE challenge_hash=?", (entry["challenge_hash"],))
                    db.commit()
                raise HTTPException(400, "OTP is incorrect, expired or locked after 5 attempts. Request a new OTP if needed.")
            db.execute("UPDATE reset_otps SET verified_at=? WHERE challenge_hash=?", (time.time(), entry["challenge_hash"]))
            return {"verified": True}

    def reset_with_otp(self, details):
        with self.connect() as db:
            db.execute("BEGIN IMMEDIATE")
            # Verify the latest code for this email, including from an already-open tab.
            # The per-code attempt counter is shared across all recovery pages.
            entry = db.execute("SELECT o.*,u.email FROM reset_otps o JOIN users u ON u.id=o.user_id WHERE u.email=? ORDER BY o.expires_at DESC LIMIT 1", (details.email,)).fetchone()
            valid = entry and entry["expires_at"] > time.time() and entry["attempts"] < 5 and entry["email"] == details.email
            if valid:
                stored = entry["code_hash"]
                valid = hmac.compare_digest(self.password_hash(details.code, stored.split("$")[2]), stored)
            if not valid:
                if entry:
                    db.execute("UPDATE reset_otps SET attempts=attempts+1 WHERE challenge_hash=?", (entry["challenge_hash"],))
                    db.commit()
                raise HTTPException(400, "OTP is incorrect, expired or locked after 5 attempts. Request a new OTP if needed.")
            if not entry["verified_at"]:
                raise HTTPException(400, "Verify the email OTP before changing your password.")
            db.execute("UPDATE users SET password_hash=? WHERE id=?", (self.password_hash(details.password), entry["user_id"]))
            db.execute("DELETE FROM reset_otps WHERE user_id=?", (entry["user_id"],))
            db.execute("DELETE FROM password_resets WHERE user_id=?", (entry["user_id"],))
            db.execute("DELETE FROM sessions WHERE user_id=?", (entry["user_id"],))
            db.execute("DELETE FROM login_limits WHERE email=?", (details.email,))
