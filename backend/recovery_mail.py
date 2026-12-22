"""SMTP delivery or private local development recovery messages."""

from datetime import datetime, timezone
from email.message import EmailMessage
from html import escape
from urllib.parse import urlsplit
import os
import secrets
import smtplib
import ssl

from fastapi import HTTPException


def delivery_settings(request, settings=None):
    settings = os.environ if settings is None else settings
    mode = "smtp" if settings.get("SMTP_HOST") else "local"
    base_url = settings.get("PUBLIC_APP_URL", "").rstrip("/")
    if not base_url and request.url.hostname in {"127.0.0.1", "localhost", "::1"}:
        base_url = f"{request.url.scheme}://{request.url.netloc}"
    parsed = urlsplit(base_url)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc or parsed.query or parsed.fragment:
        raise HTTPException(503, "Password recovery needs a configured application URL.")
    if mode == "local" and request.client.host not in {"127.0.0.1", "::1", "localhost"}:
        raise HTTPException(503, "Email delivery must be configured for password recovery.")
    if mode == "smtp" and not settings.get("SMTP_FROM"):
        raise HTTPException(503, "The recovery email sender is not configured.")
    return mode, base_url


def smtp_connection(settings):
    security = settings.get("SMTP_SECURITY", "starttls")
    if security not in {"starttls", "ssl"}:
        raise ValueError("SMTP_SECURITY must be starttls or ssl")
    port = int(settings.get("SMTP_PORT", "465" if security == "ssl" else "587"))
    client = smtplib.SMTP_SSL if security == "ssl" else smtplib.SMTP
    kwargs = {"context": ssl.create_default_context()} if security == "ssl" else {}
    smtp = client(settings["SMTP_HOST"], port, timeout=15, **kwargs)
    try:
        if security == "starttls":
            smtp.starttls(context=ssl.create_default_context())
        if settings.get("SMTP_USERNAME"):
            smtp.login(settings["SMTP_USERNAME"], settings.get("SMTP_PASSWORD", ""))
        return smtp
    except Exception:
        smtp.close()
        raise


def deliver_reset_message(auth, email, token, mode, base_url, settings=None):
    settings = os.environ if settings is None else settings
    reset_url = f"{base_url}/reset-password#token={token}"
    text = f"A password reset was requested for your StudentPulse account.\n\nOpen this link within 15 minutes to choose a new password.\n{reset_url}\n\nIf you did not request this, you can ignore this message."
    html = f"""<!doctype html><html lang="en"><meta charset="utf-8"><title>StudentPulse password recovery</title>
<body style="font-family:Arial,sans-serif;max-width:600px;margin:60px auto;padding:25px;color:#234b3b;line-height:1.8">
<h1>Reset your StudentPulse password</h1><p>A recovery request was made for {escape(email)}.</p>
<p><a href="{escape(reset_url, quote=True)}" style="display:inline-block;background:#235f4f;color:white;padding:12px 20px;border-radius:7px;text-decoration:none">Choose a new password</a></p>
<p>This link expires in 15 minutes and can be used once. If you did not request a reset, ignore this message.</p></body></html>"""
    if mode == "local":
        outbox = auth.path.parent / "mail"
        outbox.mkdir(exist_ok=True)
        timestamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S%fZ")
        target = outbox / f"password-reset-{timestamp}-{secrets.token_hex(4)}.html"
        with open(target, "x", encoding="utf-8") as message:
            message.write(html)
        return
    message = EmailMessage()
    message["Subject"] = "Reset your StudentPulse password"
    message["From"] = settings["SMTP_FROM"]
    message["To"] = email
    message.set_content(text)
    message.add_alternative(html, subtype="html")
    with smtp_connection(settings) as smtp:
        smtp.send_message(message)


def deliver_otp_message(auth, email, code, mode, settings):
    text = f"Your StudentPulse password reset OTP is: {code}\n\nEnter this code on the same password recovery page. It expires in 10 minutes and works once. Never share this code. If you did not request it, ignore this message."
    if mode == "local":
        outbox = auth.path.parent / "mail"
        outbox.mkdir(exist_ok=True)
        target = outbox / f"password-otp-{secrets.token_hex(12)}.html"
        target.write_text(f"<!doctype html><html><meta charset='utf-8'><title>Password reset OTP</title><body><pre>{escape(text)}</pre></body></html>", encoding="utf-8")
        return
    message = EmailMessage()
    message["Subject"] = "StudentPulse password reset OTP"
    message["From"] = settings["SMTP_FROM"]
    message["To"] = email
    message.set_content(text)
    with smtp_connection(settings) as smtp:
        smtp.send_message(message)


if __name__ == "__main__":
    import argparse
    from backend.mail_config import load_mail_settings

    parser = argparse.ArgumentParser()
    parser.add_argument("--check-config", required=True)
    args = parser.parse_args()
    try:
        with smtp_connection(load_mail_settings(config_path=args.check_config)) as smtp:
            smtp.noop()
        print("Email server connection and authentication verified.")
    except smtplib.SMTPAuthenticationError:
        print("Email authentication failed. Check your sender address and App Password.")
        raise SystemExit(1)
    except Exception:
        print("Email connection failed. Check the server, port, TLS mode and credentials.")
        raise SystemExit(1)
