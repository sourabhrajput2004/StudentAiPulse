"""Read email settings without exposing credentials to logs or browser responses."""

from pathlib import Path
import ctypes
from ctypes import wintypes
import json
import os

from fastapi import HTTPException

FIELDS = ("SMTP_HOST", "SMTP_PORT", "SMTP_FROM", "SMTP_USERNAME", "SMTP_PASSWORD", "SMTP_SECURITY", "PUBLIC_APP_URL")


def unprotect_windows_secret(value):
    if os.name != "nt":
        raise ValueError("Windows-protected email settings require the same Windows user")

    class DataBlob(ctypes.Structure):
        _fields_ = [("size", wintypes.DWORD), ("data", ctypes.POINTER(ctypes.c_ubyte))]

    encrypted = bytes.fromhex(value)
    buffer = ctypes.create_string_buffer(encrypted)
    source = DataBlob(len(encrypted), ctypes.cast(buffer, ctypes.POINTER(ctypes.c_ubyte)))
    output = DataBlob()
    unprotect = ctypes.windll.crypt32.CryptUnprotectData
    unprotect.argtypes = [ctypes.POINTER(DataBlob), ctypes.c_void_p, ctypes.c_void_p, ctypes.c_void_p, ctypes.c_void_p, wintypes.DWORD, ctypes.POINTER(DataBlob)]
    unprotect.restype = wintypes.BOOL
    if not unprotect(ctypes.byref(source), None, None, None, None, 0, ctypes.byref(output)):
        raise ValueError("Email credentials could not be unlocked by this Windows user")
    try:
        return ctypes.string_at(output.data, output.size).decode("utf-16-le")
    finally:
        ctypes.windll.kernel32.LocalFree.argtypes = [ctypes.c_void_p]
        ctypes.windll.kernel32.LocalFree(output.data)


def load_mail_settings(auth=None, config_path=None):
    path = Path(config_path) if config_path else auth.path.parent / "mail-settings.json"
    try:
        settings = json.loads(path.read_text(encoding="utf-8-sig")) if path.exists() else {}
        if not isinstance(settings, dict):
            raise ValueError("Email settings must be an object")
        settings = {key: str(value) for key, value in settings.items()}
        for key in FIELDS:
            if os.environ.get(key):
                settings[key] = os.environ[key]
        if not settings.get("SMTP_PASSWORD") and settings.get("SMTP_PASSWORD_DPAPI"):
            settings["SMTP_PASSWORD"] = unprotect_windows_secret(settings["SMTP_PASSWORD_DPAPI"])
        if settings.get("SMTP_HOST") == "smtp.gmail.com" and settings.get("SMTP_PASSWORD"):
            settings["SMTP_PASSWORD"] = settings["SMTP_PASSWORD"].replace(" ", "")
        return settings
    except (ValueError, OSError, TypeError):
        raise HTTPException(503, "Email settings need attention. Run Configure-Email.ps1 on the server computer.") from None
