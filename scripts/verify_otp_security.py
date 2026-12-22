import sys, tempfile, time, secrets, hashlib
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from unittest.mock import patch, MagicMock
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from backend.auth import AuthStore, OTPReset
from backend.recovery_mail import deliver_otp_message
from fastapi import HTTPException

with tempfile.TemporaryDirectory() as folder:
    store = AuthStore(Path(folder)/"test.db")
    email = "otp-test@example.com"
    with store.connect() as db:
        db.execute("INSERT INTO users VALUES (?,?,?,?)", ("test-user", "OTP Test", email, store.password_hash("old-password")))
    def issue():
        with store.connect() as db: db.execute("DELETE FROM reset_limits")
        return store.request_otp(email)
    def attempt(challenge, code):
        try:
            store.reset_with_otp(OTPReset(email=email,challenge=challenge,code=code,password="new-password"))
            return True
        except HTTPException: return False
    challenge, code = issue()
    wrong = "000000" if code != "000000" else "111111"
    for _ in range(5): assert not attempt(challenge,wrong)
    assert not attempt(challenge,code)
    challenge, code = issue()
    with store.connect() as db: db.execute("UPDATE reset_otps SET expires_at=?",(time.time()-1,))
    assert not attempt(challenge,code)
    old, old_code = issue()
    challenge, code = issue()
    assert not attempt(old,old_code)
    with ThreadPoolExecutor(max_workers=4) as pool:
        outcomes=list(pool.map(lambda _: attempt(old,code),range(4)))
    assert outcomes.count(True)==1
    assert not attempt(challenge,code)
    smtp = MagicMock()
    with patch("backend.recovery_mail.smtp_connection",return_value=smtp):
        deliver_otp_message(store,email,"012345","smtp",{"SMTP_FROM":"sender@example.com"})
    message=smtp.__enter__.return_value.send_message.call_args.args[0]
    assert "012345" in message.get_content() and "reset-password#" not in message.get_content()
print("PASS: OTP attempt lockout, expiry, resend invalidation, single-use concurrent reset and mocked SMTP OTP email")
