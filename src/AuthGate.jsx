import React, { useEffect, useState } from "react";
import {
  Activity,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  ListChecks,
  LoaderCircle,
  LockKeyhole,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import App from "./App";
import { api } from "./lib/api";
import { Button, Field } from "./components/ui";
import "./auth.css";
import PasswordRecovery from "./pages/PasswordRecovery";

function Brand({ navigate, light = false }) {
  return (
    <button
      className={`brand public-brand ${light ? "brand-light" : ""}`}
      onClick={() => navigate("/")}
      aria-label="StudentPulse home"
    >
      <span className="brand-symbol">
        <Activity size={24} />
      </span>
      <span>
        StudentPulse<span className="brand-ai">AI</span>
      </span>
    </button>
  );
}

const FEATURES = [
  [
    ListChecks,
    "Know where you stand",
    "Check your foundations with role-specific assessments and transparent skill scores.",
  ],
  [
    FolderGit2,
    "Connect your experience",
    "Bring your academic results and project contributions into one personal workspace.",
  ],
  [
    Target,
    "Know what to practise next",
    "Turn skill gaps into a weekly learning plan that fits your available study time.",
  ],
  [
    MessageSquare,
    "Prepare for the conversation",
    "Practise technical interview answers and get personalised AI feedback.",
  ],
];

function Landing({ user, navigate, onLogout, section = "home" }) {
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  async function signOut() {
    setSigningOut(true);
    setLogoutError("");
    try {
      await onLogout();
    } catch (error) {
      setLogoutError(error.message);
    } finally {
      setSigningOut(false);
    }
  }
  return (
    <div className="public-page">
      {logoutError && (
        <p className="public-service-error" role="alert">
          {logoutError}
        </p>
      )}
      <header className="public-nav">
        <Brand navigate={navigate} />
        <nav aria-label="Website navigation">
          {[["/", "Home", "home"], ["/features", "Features", "features"], ["/how-it-works", "How it works", "how"]].map(([href, label, id]) => <a key={href} href={href} aria-current={section === id ? "page" : undefined} onClick={event => { if (!event.metaKey && !event.ctrlKey && !event.shiftKey && event.button === 0) { event.preventDefault(); navigate(href); } }}>{label}</a>)}
        </nav>
        <div className="public-nav-actions">
          {user ? (
            <>
              <button
                className="button secondary nav-action public-login"
                onClick={signOut}
                disabled={signingOut}
              >
                {signingOut ? "Signing out…" : "Log out"}
              </button>
              <Button
                onClick={() => navigate("/dashboard")}
                icon={LayoutDashboard}
              >
                Open dashboard
              </Button>
            </>
          ) : (
            <>
              <button
                className="button secondary nav-action public-login"
                onClick={() => navigate("/login")}
              >
                Log in
              </button>
              <Button onClick={() => navigate("/signup")}>Sign up</Button>
            </>
          )}
        </div>
      </header>
      <main>
        {section === "home" && <>
        <section className="landing-hero">
          <div className="landing-hero-copy">
            <div className="landing-kicker">
              <GraduationCap size={18} />
              YOUR STUDENT SUCCESS WORKSPACE
            </div>
            <h1>
              Understand your skills.
              <br />
              <span>Plan what to practise.</span>
            </h1>
            <p>
              Bring academic results, projects and career goals together. See
              your skill gaps and choose what to practise.
            </p>
            <div className="hero-actions">
              <Button onClick={() => navigate(user ? "/dashboard" : "/signup")}>
                {user ? "Go to my dashboard" : "Get started"}
              </Button>
            </div>
            <div className="hero-support">
              <ShieldCheck size={16} />
              <span>Your own account. Your learning progress.</span>
            </div>
          </div>
          <div className="platform-illustration" aria-label="StudentPulse dashboard overview">
            <div className="visual-topline"><span className="visual-symbol"><Activity size={21} /></span><strong>Your student workspace</strong><span className="visual-badge">StudentPulse</span></div>
            <div className="visual-orbit"><span className="orbit-icon"><GraduationCap size={36} /></span><div><span className="landing-kicker">STUDENT SUCCESS</span><h2>Skills and career readiness</h2><p>Assessments, projects and practice.</p></div></div>
            <div className="visual-journey-cards">
              <div className="journey-card"><span className="journey-icon blue"><ListChecks size={23} /></span><div><strong>Assess your skills</strong><span>Role-based quizzes and results</span></div><div className="visual-bars"><i /><i /><i /><i /></div></div>
              <div className="journey-card"><span className="journey-icon violet"><Sparkles size={23} /></span><div><strong>Practise priority topics</strong><span>Personalised weekly plan</span></div><span className="visual-chip">Gemini AI</span></div>
              <div className="journey-card"><span className="journey-icon teal"><FolderGit2 size={23} /></span><div><strong>Record project evidence</strong><span>Projects and interview practice</span></div><span className="visual-check"><CheckCircle2 size={22} /></span></div>
            </div>
            <div className="visual-bottom"><ShieldCheck size={16} /><span>Your goals. Your workspace.</span><span>Platform overview</span></div>
          </div>
        </section>
        <section className="landing-benefits">
          <div>
            <ListChecks size={20} />
            <span>Role-specific assessments</span>
          </div>
          <div>
            <FolderGit2 size={20} />
            <span>Evidence from your projects</span>
          </div>
          <div>
            <Target size={20} />
            <span>Plans around your study time</span>
          </div>
          <div>
            <MessageSquare size={20} />
            <span>Technical interview practice</span>
          </div>
        </section>
        </>}
        {section === "features" && <>
        <section id="features" className="landing-section">
          <div className="landing-section-heading">
            <span className="landing-kicker">
              HOW STUDENTPULSE HELPS
            </span>
            <h1>Keep your preparation connected.</h1>
            <p>
              Track your skills, projects and interview practice in one place.
            </p>
          </div>
          <div className="landing-feature-grid">
            {FEATURES.map(([Icon, title, description], index) => (
              <article key={title}>
                <div className={`feature-illustration feature-visual-${index}`} aria-hidden="true">
                  <span className="feature-visual-icon"><Icon size={28} /></span>
                  {index === 0 ? <div className="visual-answer-lines"><i /><i /><i /></div> : index === 1 ? <div className="visual-project-tiles"><i /><i /><i /><i /></div> : index === 2 ? <div className="visual-calendar-grid">{Array.from({length:12}, (_,i)=><i key={i} />)}</div> : <div className="visual-chat-lines"><i /><i /></div>}
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>
        </>}
        {section === "how" && <>
        <section id="how-it-works" className="landing-how">
          <div>
            <span className="landing-kicker">HOW IT WORKS</span>
            <h1>
              Start with a goal.
              <br />
              Build from there.
            </h1>
            <p>
              Set a career goal, check your skills and practise areas that need work.
            </p>
            <Button onClick={() => navigate(user ? "/dashboard" : "/signup")}>
              {user ? "Open your workspace" : "Start your journey"}
            </Button>
          </div>
          <ol>
            <li>
              <span>1</span>
              <div>
                <h3>Set your career goal</h3>
                <p>
                  Set up your student profile, select a career role and choose
                  your weekly study time.
                </p>
              </div>
            </li>
            <li>
              <span>2</span>
              <div>
                <h3>Check your skills</h3>
                <p>
                  Take an assessment and connect your projects to the skills you
                  are developing.
                </p>
              </div>
            </li>
            <li>
              <span>3</span>
              <div>
                <h3>Practise skill gaps</h3>
                <p>
                  Work through your learning plan, practise interview answers
                  and review your progress.
                </p>
              </div>
            </li>
          </ol>
        </section>
        </>}
        <section className="landing-cta">
          <span className="cta-icon">
            <Sparkles size={29} />
          </span>
          <h2>Give your career preparation a place to grow.</h2>
          <p>Keep your goals, skill evidence and practice in one workspace.</p>
          <Button onClick={() => navigate(user ? "/dashboard" : "/signup")}>
            {user ? "Go to dashboard" : "Get started"}
          </Button>
        </section>
      </main>
      <footer className="public-footer">
        <Brand navigate={navigate} />
        <span>Student readiness and career practice.</span>
      </footer>
    </div>
  );
}

function AuthForm({ mode, navigate, onSuccess }) {
  const signup = mode === "signup";
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
    remember: false,
  });
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const change = (key) => (event) =>
    setForm({ ...form, [key]: event.target.value });
  async function submit(event) {
    event.preventDefault();
    setError("");
    if (signup && form.password !== form.confirm) {
      setError("Your passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const payload = {
        email: form.email,
        password: form.password,
        remember: form.remember,
      };
      if (signup) payload.name = form.name;
      const response = await api(`/auth/${signup ? "register" : "login"}`, {
        method: "POST",
        body: payload,
      });
      onSuccess(response.user);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="public-page auth-public-page">
      <header className="public-nav">
        <Brand navigate={navigate} />
        <nav aria-label="Website navigation">
          {[["/", "Home"], ["/features", "Features"], ["/how-it-works", "How it works"]].map(([href, label]) => <a key={href} href={href} onClick={event => { if (!event.metaKey && !event.ctrlKey && !event.shiftKey && event.button === 0) { event.preventDefault(); navigate(href); } }}>{label}</a>)}
        </nav>
        <div className="public-nav-actions">
          <button className="button secondary nav-action public-login" onClick={() => navigate("/login")}>Log in</button>
          <Button onClick={() => navigate("/signup")}>Sign up</Button>
        </div>
      </header>
      <main className="auth-form-side">
        <div className="auth-form-container">
          <div className="auth-form-heading">
            <span className="auth-form-icon">
              {signup ? <GraduationCap size={28} /> : <Activity size={28} />}
            </span>
            <div>
              <h1>{signup ? "Create your account" : "Welcome back"}</h1>
              <p>
                {signup
                  ? "Create your student workspace."
                  : "Sign in to your StudentPulse workspace."}
              </p>
            </div>
          </div>
          <form onSubmit={submit} className="auth-form">
            {signup && (
              <Field label="Full name">
                <input
                  required
                  autoComplete="name"
                  minLength={2}
                  maxLength={80}
                  value={form.name}
                  onChange={change("name")}
                  placeholder="Your full name"
                />
              </Field>
            )}
            <Field label="Email address">
              <input
                type="email"
                required
                autoComplete="email"
                maxLength={254}
                value={form.email}
                onChange={change("email")}
                placeholder="you@example.com"
              />
            </Field>
            <Field
              label="Password"
              help={signup ? "Use at least 8 characters." : undefined}
            >
              <div className="password-input">
                <input
                  type={visible ? "text" : "password"}
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete={signup ? "new-password" : "current-password"}
                  value={form.password}
                  onChange={change("password")}
                  placeholder={
                    signup ? "Create a password" : "Enter your password"
                  }
                />
                <button
                  type="button"
                  onClick={() => setVisible(!visible)}
                  aria-label={visible ? "Hide password" : "Show password"}
                >
                  {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </Field>
            {!signup && (
              <button
                type="button"
                className="button secondary nav-action forgot-password-link"
                onClick={() => navigate("/forgot-password")}
              >
                Forgot password?
              </button>
            )}
            {signup && (
              <Field label="Confirm password">
                <input
                  type={visible ? "text" : "password"}
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  value={form.confirm}
                  onChange={change("confirm")}
                  placeholder="Enter your password again"
                />
              </Field>
            )}
            <label className="remember-check">
              <input
                type="checkbox"
                checked={form.remember}
                onChange={(event) =>
                  setForm({ ...form, remember: event.target.checked })
                }
              />
              Keep me signed in for 30 days
            </label>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <Button type="submit" busy={busy} className="full">
              {signup ? "Create account" : "Log in"}
            </Button>
          </form>
          <p className="auth-switch">
            {signup ? "Already have an account?" : "New to StudentPulse?"}
            <button
              className="button secondary nav-action"
              onClick={() => navigate(signup ? "/login" : "/signup")}
            >
              {signup ? "Log in" : "Create an account"}
            </button>
          </p>
        </div>
      </main>
      <footer className="public-footer auth-public-footer">
        <Brand navigate={navigate} />
        <span>Student readiness and career practice.</span>
        <span className="auth-footer"><LockKeyhole size={14} /> Passwords are hashed. Sign-in sessions are managed securely.</span>
      </footer>
    </div>
  );
}

export default function AuthGate() {
  const [route, setRoute] = useState(window.location.pathname);
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");
  function navigate(path, replace = false) {
    window.history[replace ? "replaceState" : "pushState"]({}, "", path);
    setRoute(path);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    api("/auth/me")
      .then((result) => setUser(result.user))
      .catch((error) => setError(error.message))
      .finally(() => setChecking(false));
    const pop = () => setRoute(window.location.pathname);
    const expired = () => {
      setUser(null);
      navigate("/login", true);
    };
    window.addEventListener("popstate", pop);
    window.addEventListener("studentpulse:unauthorized", expired);
    return () => {
      window.removeEventListener("popstate", pop);
      window.removeEventListener("studentpulse:unauthorized", expired);
    };
  }, []);
  useEffect(() => {
    if (checking) return;
    if ((route === "/dashboard" || route.startsWith("/dashboard/")) && !user) navigate("/login", true);
    if ((route === "/login" || route === "/signup") && user)
      navigate("/dashboard", true);
  }, [route, user, checking]);
  async function logout() {
    await api("/auth/logout", { method: "POST" });
    setUser(null);
    navigate("/", true);
  }
  if (checking)
    return (
      <div className="loading-screen">
        <span className="brand-symbol">
          <Activity size={25} />
        </span>
        <LoaderCircle size={22} className="spin" />
        <p>Opening StudentPulse…</p>
      </div>
    );
  if ((route === "/dashboard" || route.startsWith("/dashboard/")) && user)
    return <App key={user.id} onLogout={logout} />;
  if (route === "/forgot-password" || route === "/reset-password")
    return (
      <PasswordRecovery
        key={route}
        reset={route === "/reset-password"}
        navigate={navigate}
        onReset={() => setUser(null)}
      />
    );
  if (route === "/login" || route === "/signup" || route === "/dashboard" || route.startsWith("/dashboard/"))
    return (
      <AuthForm
        key={route}
        mode={route === "/signup" ? "signup" : "login"}
        navigate={navigate}
        onSuccess={(user) => {
          setUser(user);
          navigate("/dashboard", true);
        }}
      />
    );
  return (
    <>
      {error && (
        <div className="public-service-error" role="alert">
          {error} · Check that the backend is running.
        </div>
      )}
      <Landing user={user} navigate={navigate} onLogout={logout} section={route === "/features" ? "features" : route === "/how-it-works" ? "how" : "home"} />
    </>
  );
}
