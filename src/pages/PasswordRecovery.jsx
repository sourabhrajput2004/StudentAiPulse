import React, { useEffect, useState } from "react";
import { Activity, CheckCircle2, Eye, EyeOff, GraduationCap, LockKeyhole, Mail } from "lucide-react";
import { Button, Field } from "../components/ui";
import { api } from "../lib/api";

function RecoveryBrand({ navigate }) {
  return <button className="brand public-brand" onClick={() => navigate("/")} aria-label="StudentPulse home">
    <span className="brand-symbol"><Activity size={24} /></span>
    <span>StudentPulse<span className="brand-ai">AI</span></span>
  </button>;
}

export default function PasswordRecovery({ navigate, onReset }) {
  const [email, setEmail] = useState("");
  const [challenge, setChallenge] = useState("");
  const [code, setCode] = useState("");
  const [verified, setVerified] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [success, setSuccess] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => setCooldown(value => Math.max(0, value - 1)), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function sendOTP(event) {
    event?.preventDefault();
    setError(""); setNotice(""); setBusy(true);
    try {
      const response = await api("/auth/request-otp", { method: "POST", body: { email } });
      setChallenge(response.challenge); setCode(""); setVerified(false); setPassword(""); setConfirmation(""); setCooldown(60);
      setNotice(response.delivery === "local" ? "Local delivery is active. Find the OTP in the newest password-otp HTML message in data/mail on this computer." : "We sent a one-time code if this email has an account. Check your inbox and spam folder.");
    } catch (error) { setError(error.message); }
    finally { setBusy(false); }
  }

  async function verifyOTP(event) {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      await api("/auth/verify-otp", { method: "POST", body: { email, challenge, code } });
      setVerified(true); setNotice("Email OTP verified. You can now choose a new password.");
    } catch (error) { setError(error.message); }
    finally { setBusy(false); }
  }

  async function changePassword(event) {
    event.preventDefault(); setError("");
    if (password !== confirmation) { setError("Your passwords do not match."); return; }
    setBusy(true);
    try {
      await api("/auth/reset-with-otp", { method: "POST", body: { email, challenge, code, password } });
      setSuccess(true); setCode(""); setPassword(""); setConfirmation(""); setChallenge(""); setVerified(false);
      onReset();
    } catch (error) { setError(error.message); }
    finally { setBusy(false); }
  }

  const submit = !challenge ? sendOTP : !verified ? verifyOTP : changePassword;
  const stepTitle = !challenge ? "Forgot your password?" : !verified ? "Verify your email" : "Choose a new password";

  return <div className="public-page recovery-page recovery-public-page">
    <header className="public-nav">
      <RecoveryBrand navigate={navigate} />
      <nav aria-label="Website navigation">
        {[ ["/", "Home"], ["/features", "Features"], ["/how-it-works", "How it works"] ].map(([href, label]) => <a key={href} href={href} onClick={event => { if (!event.metaKey && !event.ctrlKey && !event.shiftKey && event.button === 0) { event.preventDefault(); navigate(href); } }}>{label}</a>)}
      </nav>
      <div className="public-nav-actions">
        <button className="button secondary nav-action public-login" onClick={() => navigate("/login")}>Log in</button>
        <Button onClick={() => navigate("/signup")}><GraduationCap size={17} />Sign up</Button>
      </div>
    </header>

    <main className="recovery-main">
      <section className="recovery-card" aria-labelledby="recovery-title">
        <span className="auth-form-icon">{success ? <CheckCircle2 size={28} /> : verified ? <LockKeyhole size={28} /> : challenge ? <Mail size={28} /> : <LockKeyhole size={28} />}</span>
        <h1 id="recovery-title">{success ? "Password updated" : stepTitle}</h1>
        {success ? <>
          <p>Your password has been changed. Sign in with your new password.</p>
          <Button className="full recovery-primary" onClick={() => navigate("/login", true)}>Back to login</Button>
        </> : <>
          <p>{!challenge ? "Enter your account email. We will send a 6-digit OTP so you can change your password here." : verified ? `OTP verified for ${email}. Create and confirm your new password below.` : `Enter the 6-digit code sent to ${email}. You must verify it before setting a new password.`}</p>
          {notice && <p className="recovery-delivery" role="status">{notice}</p>}
          <form className="auth-form recovery-form" onSubmit={submit}>
            {!challenge && <Field label="Email address"><input type="email" required maxLength={254} autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" /></Field>}
            {challenge && !verified && <>
              <Field label="Email address"><input type="email" value={email} disabled /></Field>
              <Field label="Email OTP"><input required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" minLength={6} maxLength={6} placeholder="6-digit code" value={code} onChange={event => setCode(event.target.value.replace(/\D/g, ""))} /></Field>
            </>}
            {verified && <>
              <div className="otp-verified"><CheckCircle2 size={18} />Email code verified</div>
              <Field label="New password"><div className="password-input"><input required type={visible ? "text" : "password"} minLength={8} maxLength={128} autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 8 characters" /><button type="button" aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></Field>
              <Field label="Confirm new password"><input required type={visible ? "text" : "password"} minLength={8} maxLength={128} autoComplete="new-password" value={confirmation} onChange={event => setConfirmation(event.target.value)} placeholder="Enter the new password again" /></Field>
              <p className="recovery-hint">Use at least 8 characters. Changing your password signs out existing sessions.</p>
            </>}
            {error && <p className="form-error" role="alert">{error}</p>}
            <Button type="submit" className="full recovery-primary" busy={busy}>{!challenge ? "Send OTP" : !verified ? "Verify OTP" : "Change password"}</Button>
            {challenge && !verified && <Button type="button" className="secondary full" disabled={busy || cooldown > 0} onClick={sendOTP}>{cooldown ? `Resend OTP in ${cooldown}s` : "Resend OTP"}</Button>}
            {challenge && <button type="button" className="recovery-text-button" disabled={busy} onClick={() => { setChallenge(""); setCode(""); setVerified(false); setNotice(""); setError(""); setPassword(""); setConfirmation(""); }}>Use a different email</button>}
          </form>
        </>}
      </section>
    </main>

    <footer className="public-footer recovery-footer recovery-public-footer">
      <RecoveryBrand navigate={navigate} />
      <span>Student readiness and career practice.</span>
      <span className="recovery-security"><LockKeyhole size={14} /> OTP expires in 10 minutes, works once, and locks after 5 incorrect attempts.</span>
    </footer>
  </div>;
}
