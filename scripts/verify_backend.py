"""Exercise the normal HTTP routes using an isolated database and server."""

from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from unittest.mock import patch
from types import SimpleNamespace
from urllib.parse import urlsplit
import json
import os
import socket
import subprocess
import sys
import tempfile
import time
import sqlite3
import urllib.error
import urllib.request
import http.cookiejar
import re

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from backend.catalog import ROLES, questions_for_role
from backend.auth import AuthStore
from backend.workspaces import repair_legacy_import
from backend.mail_config import unprotect_windows_secret, load_mail_settings
from backend.recovery_mail import delivery_settings, deliver_reset_message


def verify_mail_configuration():
    if os.name == "nt":
        result = subprocess.run(["powershell.exe", "-NoProfile", "-Command", "$secret=ConvertTo-SecureString 'fixture-only-password' -AsPlainText -Force; ConvertFrom-SecureString $secret"], capture_output=True, text=True, check=True)
        assert unprotect_windows_secret(result.stdout.strip()) == "fixture-only-password"
    settings = {"SMTP_HOST": "smtp.example.invalid", "SMTP_PORT": "587", "SMTP_FROM": "sender@example.com", "SMTP_USERNAME": "sender@example.com", "SMTP_PASSWORD": "fixture-password", "SMTP_SECURITY": "starttls", "PUBLIC_APP_URL": "https://studentpulse.example"}
    request = SimpleNamespace(url=urlsplit("http://127.0.0.1:8000"), client=SimpleNamespace(host="127.0.0.1"))
    assert delivery_settings(request, settings) == ("smtp", "https://studentpulse.example")
    with patch("backend.recovery_mail.smtplib.SMTP") as mocked:
        smtp = mocked.return_value
        deliver_reset_message(None, "recipient@example.com", "fixture-reset-token", "smtp", "https://studentpulse.example", settings)
        smtp.starttls.assert_called_once()
        smtp.login.assert_called_once_with("sender@example.com", "fixture-password")
        email = smtp.__enter__.return_value.send_message.call_args.args[0]
        assert email["To"] == "recipient@example.com"
        assert "https://studentpulse.example/reset-password#token=fixture-reset-token" in email.get_body(preferencelist=("plain",)).get_content()


def verify_legacy_cleanup():
    with tempfile.TemporaryDirectory(dir=ROOT / "data", prefix="verify-cleanup-") as folder:
        legacy = Path(folder) / "old.db"
        auth = AuthStore(legacy)
        with closing(sqlite3.connect(legacy)) as db, db:
            db.executescript("""
                CREATE TABLE attempts (id INTEGER PRIMARY KEY,value TEXT,created_at TEXT);
                CREATE TABLE academic_results (id INTEGER PRIMARY KEY,value TEXT);
                CREATE TABLE projects (id INTEGER PRIMARY KEY,value TEXT);
                CREATE TABLE interviews (id INTEGER PRIMARY KEY,value TEXT);
                CREATE TABLE plans (id INTEGER PRIMARY KEY,value TEXT,created_at TEXT);
                CREATE TABLE tasks (id INTEGER PRIMARY KEY,plan_id INTEGER REFERENCES plans(id),value TEXT,completed INTEGER);
                INSERT INTO attempts VALUES (1,'inherited assessment','2024-01-01');
                INSERT INTO academic_results VALUES (1,'inherited marks');
                INSERT INTO projects VALUES (1,'inherited project');
                INSERT INTO plans VALUES (1,'untouched plan','2024-01-01'),(2,'plan with personal progress','2024-01-01');
                INSERT INTO tasks VALUES (1,1,'original task',0),(2,2,'worked-on task',0);
            """)
        with auth.connect() as accounts:
            accounts.execute("INSERT INTO metadata VALUES ('legacy_claimed','legacy-user')")
        account_path = auth.account_path("legacy-user")
        with closing(sqlite3.connect(legacy)) as source, closing(sqlite3.connect(account_path)) as db, db:
            source.backup(db)
            db.execute("UPDATE projects SET value='personally edited project' WHERE id=1")
            db.execute("INSERT INTO projects VALUES (2,'new personal project')")
            db.execute("INSERT INTO attempts VALUES (2,'new personal assessment','2024-03-01')")
            db.execute("UPDATE tasks SET completed=1 WHERE id=2")
            db.execute("INSERT INTO plans VALUES (3,'untouched plan','2024-02-01'),(4,'untouched plan','2024-04-01')")
            db.execute("INSERT INTO tasks VALUES (3,3,'original task',0),(4,4,'original task',0)")
        repair_legacy_import(auth, legacy)
        with closing(sqlite3.connect(account_path)) as db:
            assert db.execute("SELECT id FROM attempts").fetchall() == [(2,)]
            assert db.execute("SELECT COUNT(*) FROM academic_results").fetchone()[0] == 0
            assert db.execute("SELECT COUNT(*) FROM projects").fetchone()[0] == 2
            assert db.execute("SELECT id FROM plans").fetchall() == [(2,), (4,)]
            assert db.execute("SELECT completed FROM tasks WHERE id=2").fetchone()[0] == 1
        backups = list((Path(folder) / "backups").glob("*.db"))
        assert len(backups) == 1
        with closing(sqlite3.connect(backups[0])) as backup:
            assert backup.execute("SELECT COUNT(*) FROM attempts").fetchone()[0] == 2
        repair_legacy_import(auth, legacy)
        assert len(list((Path(folder) / "backups").glob("*.db"))) == 1


def verify():
    with tempfile.TemporaryDirectory(dir=ROOT / "data", prefix="verify-") as folder:
        with socket.socket() as listener:
            listener.bind(("127.0.0.1", 0))
            port = listener.getsockname()[1]
        env = {**os.environ, "STUDENTPULSE_AI_DISABLED": "1", "STUDENTPULSE_DB": str(Path(folder) / "test.db"), "SMTP_HOST": "", "PUBLIC_APP_URL": ""}
        # An old workspace must never be assigned to a newly registered account.
        with closing(sqlite3.connect(env["STUDENTPULSE_DB"])) as legacy, legacy:
            legacy.execute("CREATE TABLE projects(id INTEGER PRIMARY KEY, content TEXT)")
            legacy.execute("INSERT INTO projects VALUES (1,'old unrelated workspace data')")
        process = subprocess.Popen([sys.executable, "-m", "uvicorn", "backend.main:app", "--host", "127.0.0.1", "--port", str(port)], cwd=ROOT, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        cookies = http.cookiejar.CookieJar()
        client = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cookies))
        other_client = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
        anonymous = urllib.request.build_opener()

        def request(path, method="GET", payload=None, expected=200, browser=None):
            body = json.dumps(payload).encode() if payload is not None else None
            req = urllib.request.Request(f"http://127.0.0.1:{port}/api{path}", data=body, method=method, headers={"Content-Type": "application/json"})
            try:
                with (browser or client).open(req, timeout=5) as response:
                    status = response.status
                    result = json.load(response)
            except urllib.error.HTTPError as error:
                status = error.code
                result = json.load(error)
            assert status == expected, (path, status, result)
            return result

        try:
            for _ in range(80):
                try:
                    request("/health")
                    break
                except (urllib.error.URLError, ConnectionError):
                    if process.poll() is not None:
                        raise RuntimeError("Test API server exited")
                    time.sleep(0.1)
            else:
                raise RuntimeError("API startup timed out")

            request("/workspace", expected=401)
            assert request("/auth/me")["user"] is None
            account = {"name": "First Owner", "email": "owner@example.com", "password": "test-password-123"}
            request("/auth/register", "POST", account, 201)
            assert request("/auth/me")["user"]["email"] == account["email"]
            assert any(cookie.name == "studentpulse_session" and "HttpOnly" in cookie._rest for cookie in cookies)
            request("/auth/register", "POST", account, 409)
            request("/auth/login", "POST", {**account, "password": "incorrect-pass"}, 401, anonymous)
            initial = request("/workspace")
            assert initial["profile"]["name"] == "First Owner"
            assert initial["readiness"] == 0
            assert initial["plan"] is None
            assert not any(initial[key] for key in ["projects", "attempts", "academics", "interviews"])
            assert all(skill["score"] is None for skill in initial["skills"])
            assert len(initial["skills"]) == 4 and initial["ai"]["connected"] is False
            for role in ROLES:
                public_questions = request(f"/questions/{role}")
                assert len(public_questions) == 20
                assert all("correct" not in question and "explanation" not in question for question in public_questions)

            answers = {q["id"]: q["correct"] for q in questions_for_role("python-developer")}
            payload = {"role": "python-developer", "answers": answers, "submission_id": "verified-complete-attempt"}
            first = request("/assessment-attempts", "POST", payload, 201)
            repeated = request("/assessment-attempts", "POST", payload, 201)
            assert first["id"] == repeated["id"]
            assert all(score == 100 for score in first["scores"].values())
            assert len(first["review"]) == 20
            with ThreadPoolExecutor(max_workers=4) as pool:
                concurrent = list(pool.map(lambda _: request("/assessment-attempts", "POST", payload, 201), range(4)))
            assert all(item["id"] == first["id"] for item in concurrent)
            request("/assessment-attempts", "POST", {**payload, "answers": {}}, 422)
            changed = {**answers, "python-0": 0}
            request("/assessment-attempts", "POST", {**payload, "answers": changed}, 409)
            assert request("/workspace")["readiness"] == 100

            profile = {**initial["profile"], "name": "Test Student", "role": "frontend-developer", "weekly_hours": 1}
            request("/profile", "PUT", profile)
            switched = request("/workspace")
            assert switched["profile"]["name"] == "Test Student"
            assert switched["skills"][0]["score"] is None
            assert switched["plan"] is None
            plan = request("/plans", "POST", expected=201)
            assert sum(task["minutes"] for task in plan["tasks"]) <= 60
            task_id = plan["tasks"][0]["id"]
            request(f"/tasks/{task_id}", "PATCH", {"completed": True})
            request(f"/tasks/{task_id}", "PATCH", {"completed": True})
            assert request("/workspace")["plan"]["tasks"][0]["completed"] == 1
            new_plan = request("/plans", "POST", expected=201)
            assert new_plan["id"] != plan["id"]
            request(f"/tasks/{task_id}", "PATCH", {"completed": False}, 404)
            request("/profile", "PUT", {**profile, "weekly_hours": 0}, 422)

            project = {"title": "Verified project", "description": "A project with enough detail.", "contribution": "Implemented and reviewed the frontend.", "url": "https://example.com", "skills": ["react"], "status": "In progress"}
            project_id = request("/projects", "POST", project, 201)["id"]
            request(f"/projects/{project_id}", "PUT", {**project, "status": "Completed"})
            request("/projects", "POST", {**project, "url": "javascript:alert(1)"}, 422)
            assert any(s["id"] == "react" and s["projects"] == 1 for s in request("/workspace")["skills"])
            request(f"/projects/{project_id}", "DELETE")

            result_id = request("/academics", "POST", {"subject": "Test subject", "marks": 45, "maximum": 50}, 201)["id"]
            request("/academics", "POST", {"subject": "Invalid", "marks": 51, "maximum": 50}, 422)
            request("/academics", "POST", {"subject": "Invalid", "marks": 0, "maximum": 0}, 422)
            request(f"/academics/{result_id}", "DELETE")
            interview = {"role": "frontend-developer", "question_index": 0, "answer": "Use loading, empty and error state, with cleanup for old requests.", "submission_id": "verified-interview-attempt"}
            feedback = request("/interviews", "POST", interview, 201)
            assert feedback["source"] == "practice_checklist" and "cleanup" in feedback["covered"]
            request("/interviews", "POST", interview, 201)
            assert len(request("/workspace")["interviews"]) == 1
            assert request("/export")["profile"]["name"] == "Test Student"

            # A separate account gets a new isolated workspace, including ID lookups.
            request("/auth/register", "POST", {"name": "Second Student", "email": "second@example.com", "password": "test-password-456"}, 201, other_client)
            isolated = request("/workspace", browser=other_client)
            assert isolated["profile"]["name"] == "Second Student"
            assert not isolated["projects"] and not isolated["attempts"] and not isolated["academics"]
            request("/projects/1", "PUT", project, 404, other_client)
            request(f"/tasks/{new_plan['tasks'][0]['id']}", "PATCH", {"completed": True}, 404, other_client)
            request("/workspace/reset", "POST", {"confirmation": "START FRESH"}, browser=other_client)
            assert request("/workspace")["attempts"]

            request("/workspace/reset", "POST", {"confirmation": "wrong"}, 422)
            request("/workspace/reset", "POST", {"confirmation": "START FRESH"})
            clean = request("/workspace")
            assert not clean["attempts"] and not clean["projects"] and not clean["academics"] and not clean["interviews"]
            assert clean["readiness"] == 0 and clean["profile"]["name"] == "Test Student"
            old_token = next(cookie.value for cookie in cookies if cookie.name == "studentpulse_session")
            request("/auth/logout", "POST")
            request("/workspace", expected=401)
            assert request("/auth/me")["user"] is None
            stale_request = urllib.request.Request(f"http://127.0.0.1:{port}/api/workspace", headers={"Cookie": f"studentpulse_session={old_token}"})
            try:
                anonymous.open(stale_request)
                raise AssertionError("Logged-out session was accepted")
            except urllib.error.HTTPError as error:
                assert error.code == 401
            request("/auth/login", "POST", {"email": "OWNER@EXAMPLE.COM", "password": account["password"]})
            assert request("/workspace")["profile"]["name"] == "Test Student"
            assert request("/auth/me", browser=other_client)["user"]["name"] == "Second Student"

            reset_message = request("/auth/forgot-password", "POST", {"email": account["email"]}, browser=anonymous)
            unknown_message = request("/auth/forgot-password", "POST", {"email": "unknown@example.com"}, browser=anonymous)
            assert reset_message == unknown_message and "token" not in reset_message
            request("/auth/forgot-password", "POST", {"email": account["email"]}, 429, anonymous)
            messages = list((Path(folder) / "mail").glob("*.html"))
            assert len(messages) == 1
            reset_token = re.search(r"#token=([A-Za-z0-9_-]+)", messages[0].read_text(encoding="utf-8")).group(1)
            request("/auth/reset-password", "POST", {"token": "invalid-token-" * 4, "password": "new-test-password"}, 400, anonymous)
            request("/auth/reset-password", "POST", {"token": reset_token, "password": "new-test-password"}, browser=anonymous)
            request("/workspace", expected=401)
            request("/auth/reset-password", "POST", {"token": reset_token, "password": "another-password"}, 400, anonymous)
            request("/auth/login", "POST", {"email": account["email"], "password": account["password"]}, 401, anonymous)
            request("/auth/login", "POST", {"email": account["email"], "password": "new-test-password"})
            assert request("/workspace")["profile"]["name"] == "Test Student"
            assert request("/auth/me", browser=other_client)["user"]["name"] == "Second Student"

            # Expired links must be rejected on the server.
            with closing(sqlite3.connect(Path(folder) / "test.auth.db")) as db, db:
                db.execute("DELETE FROM reset_limits")
            request("/auth/forgot-password", "POST", {"email": account["email"]}, browser=anonymous)
            latest = sorted((Path(folder) / "mail").glob("*.html"))[-1]
            expired_token = re.search(r"#token=([A-Za-z0-9_-]+)", latest.read_text(encoding="utf-8")).group(1)
            with closing(sqlite3.connect(Path(folder) / "test.auth.db")) as db, db:
                db.execute("UPDATE password_resets SET expires_at=0")
            request("/auth/reset-password", "POST", {"token": expired_token, "password": "expired-password"}, 400, anonymous)
            with closing(sqlite3.connect(Path(folder) / "test.auth.db")) as db, db:
                db.execute("DELETE FROM reset_limits")
            request("/auth/forgot-password", "POST", {"email": account["email"]}, browser=anonymous)
            latest = sorted((Path(folder) / "mail").glob("*.html"))[-1]
            concurrent_token = re.search(r"#token=([A-Za-z0-9_-]+)", latest.read_text(encoding="utf-8")).group(1)
            def concurrent_reset(_):
                body = json.dumps({"token": concurrent_token, "password": "concurrent-new-password"}).encode()
                req = urllib.request.Request(f"http://127.0.0.1:{port}/api/auth/reset-password", data=body, headers={"Content-Type": "application/json"})
                try:
                    with urllib.request.urlopen(req, timeout=10) as response:
                        return response.status
                except urllib.error.HTTPError as error:
                    return error.code
            with ThreadPoolExecutor(max_workers=4) as pool:
                statuses = list(pool.map(concurrent_reset, range(4)))
            assert sorted(statuses) == [200, 400, 400, 400]
            request("/auth/login", "POST", {"email": account["email"], "password": "concurrent-new-password"})
            print("PASS: empty first/new accounts, account isolation, sessions, scoring, concurrent retries, plans, project CRUD, marks, interviews, export and reset")
            print("PASS: password recovery delivery, generic response, cooldown, single-use links, expiry, session revocation and login with the new password")
        finally:
            process.terminate()
            process.wait(timeout=10)


if __name__ == "__main__":
    verify_mail_configuration()
    verify_legacy_cleanup()
    verify()
