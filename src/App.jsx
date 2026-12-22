import React, { useEffect, useState } from "react";
import {
  Activity,
  CalendarDays,
  Check,
  CheckCircle2,
  GraduationCap,
  LoaderCircle,
  Menu,
  Search,
  Settings2,
  X,
} from "lucide-react";
import { Avatar, Button, Modal } from "./components/ui";
import { NAV } from "./lib/catalog";
import { api } from "./lib/api";
import Dashboard from "./pages/Dashboard";
import ProfilePage from "./pages/Profile";
import Assessments from "./pages/Assessments";
import Skills from "./pages/Skills";
import Projects from "./pages/Projects";
import LearningPlan from "./pages/LearningPlan";
import Interviews from "./pages/Interviews";
import Settings from "./pages/Settings";

export default function App({ onLogout }) {
  const [data, setData] = useState(null);
  const readPage = () => {
    const candidate = window.location.pathname.split("/")[2] || window.location.hash.slice(1);
    return [...NAV.map(([id]) => id), "settings"].includes(candidate) ? candidate : "dashboard";
  };
  const [page, setPage] = useState(readPage);
  const [collapsed, setCollapsed] = useState(false);
  const [compact, setCompact] = useState(() => window.matchMedia("(max-width: 1000px)").matches);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 1000px)");
    const update = () => { setCompact(media.matches); setMobileMenu(false); };
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const [error, setError] = useState("");
  const [notification, setNotification] = useState("");
  const [scoreInfo, setScoreInfo] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [busyTask, setBusyTask] = useState(null);
  const [search, setSearch] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  useEffect(() => {
    const sync = () => { setPage(readPage()); setMobileMenu(false); setSearch(""); };
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => { window.removeEventListener("popstate", sync); window.removeEventListener("hashchange", sync); };
  }, []);
  useEffect(() => {
    if (!mobileMenu) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = event => {
      if (event.key === "Escape") { setMobileMenu(false); document.querySelector(".navigation-toggle")?.focus(); }
      if (event.key === "Tab") {
        const controls = [...document.querySelectorAll("#workspace-navigation button")].filter(el => el.getClientRects().length && !el.disabled);
        const first = controls[0], last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    document.querySelector(".sidebar-close")?.focus();
    window.addEventListener("keydown", close);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", close); };
  }, [mobileMenu]);
  async function signOut() {
    setSigningOut(true);
    try {
      await onLogout();
    } catch (error) {
      setNotification(error.message);
      setSigningOut(false);
    }
  }
  async function refresh() {
    const result = await api("/workspace");
    setData(result);
    setError("");
  }
  useEffect(() => {
    refresh().catch((e) => setError(e.message));
  }, []);
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(""), 4500);
      return () => clearTimeout(timer);
    }
  }, [notification]);
  function go(next) {
    if (next !== page) window.history.pushState({}, "", next === "dashboard" ? "/dashboard" : `/dashboard/${next}`);
    setPage(next);
    setMobileMenu(false);
    setSearch("");
    window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() => document.querySelector(".page-heading h1")?.focus({ preventScroll: true }));
  }
  async function toggleTask(task) {
    if (busyTask !== null) return;
    setBusyTask(task.id);
    try {
      await api(`/tasks/${task.id}`, {
        method: "PATCH",
        body: { completed: !task.completed },
      });
      await refresh();
      setNotification(
        task.completed
          ? "Task marked as incomplete."
          : "One more step forward. Task completed!",
      );
    } catch (e) {
      setNotification(e.message);
    } finally {
      setBusyTask(null);
    }
  }
  async function exportData() {
    try {
      const result = await api("/export");
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(result, null, 2)], {
          type: "application/json",
        }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = "studentpulse-workspace.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNotification("Workspace data exported.");
    } catch (e) {
      setNotification(e.message);
    }
  }
  if (!data)
    return (
      <div className="loading-screen">
        <div className="brand-symbol">
          <Activity size={28} />
        </div>
        <h1>
          StudentPulse<span>AI</span>
        </h1>
        {error ? (
          <>
            <p className="form-error" role="alert">
              {error}
            </p>
            <p>Check that the Python backend is running on port 8000.</p>
            <Button onClick={() => refresh().catch((e) => setError(e.message))}>
              Try again
            </Button>
          </>
        ) : (
          <>
            <LoaderCircle className="spin" size={24} />
            <p>Opening your growth spaceâ€¦</p>
          </>
        )}
      </div>
    );
  const readinessSkillPoints = data.skills.reduce((total, skill) => total + (skill.score ?? 0), 0);
  const roleAssessmentCount = (data.attempts || []).filter((attempt) => attempt.role === data.profile.role).length;
  const projectCheckCount = (data.projects || []).reduce((total, project) => total + (project.skill_checks?.length || 0), 0);
  const interviewSetCount = new Set((data.interviews || []).filter((row) => row.role === data.profile.role).map((row) => row.feedback?.assessment_id || `legacy-${row.id}`)).size;
  const academicAverage = data.academics.length ? Math.round(data.academics.reduce((sum, row) => sum + row.marks / row.maximum * 100, 0) / data.academics.length) : null;
  const common = {
    data,
    refresh,
    toast: setNotification,
    go,
    showInfo: () => setScoreInfo(true),
    toggleTask,
    busyTask,
    exportData,
  };
  const Page = {
    dashboard: Dashboard,
    profile: ProfilePage,
    assessments: Assessments,
    skills: Skills,
    projects: Projects,
    plan: LearningPlan,
    interviews: Interviews,
    settings: Settings,
  }[page];
  const searchResults = NAV.filter(([, label]) =>
    label.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <div className={`app-shell ${collapsed ? "navigation-collapsed" : ""}`}>
      {mobileMenu && (
        <div className="sidebar-shade" onClick={() => setMobileMenu(false)} aria-hidden="true" />
      )}
      <aside id="workspace-navigation" inert={compact && !mobileMenu ? true : undefined} className={`sidebar ${mobileMenu ? "open" : ""}`}>
        <button className="sidebar-close icon-button" aria-label="Close navigation" onClick={() => setMobileMenu(false)}><X size={21} /></button>
        <div className="sidebar-brand-row">
          <button
            className="brand sidebar-brand-toggle"
            aria-label={compact ? "Close navigation" : collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-controls="workspace-navigation"
            aria-expanded={compact ? mobileMenu : !collapsed}
            onClick={() => compact ? setMobileMenu(false) : setCollapsed(!collapsed)}
          >
            <span className="brand-symbol"><Menu size={23} /></span>
            <span>StudentPulse<span className="brand-ai">AI</span></span>
          </button>
        </div>
        <div className="workspace-label">STUDENT WORKSPACE</div>
        <nav aria-label="Main navigation">
          {NAV.map(([id, label, Icon]) => (
            <button
              key={id}
              aria-label={label}
              title={label}
              aria-current={page === id ? "page" : undefined}
              className={`nav-item ${page === id ? "active" : ""}`}
              onClick={() => go(id)}
            >
              <Icon size={19} />
              <span>{label}</span>
              {id === "plan" && data.plan && (
                <span className="nav-count">
                  {data.plan.tasks.filter((t) => !t.completed).length}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span>
              <GraduationCap size={21} />
            </span>
            <h3>Your future is a work in progress.</h3>
            <p>Give yourself space to grow.</p>
            <button
              className="button secondary nav-action"
              onClick={() => go("plan")}
            >
              Keep learning
            </button>
          </div>
          <button
            className={`nav-item ${page === "settings" ? "active" : ""}`}
            title="Workspace settings"
            aria-label="Workspace settings"
            aria-current={page === "settings" ? "page" : undefined}
            onClick={() => go("settings")}
          >
            <Settings2 size={19} />
            <span>Workspace settings</span>
          </button>
          <button className="sidebar-profile sidebar-profile-button" type="button" aria-label="Open your profile" onClick={() => go("profile")}>
            <Avatar profile={data.profile} />
            <div>
              <strong>{data.profile.name}</strong>
              <span>Semester {data.profile.semester} Â· Student</span>
            </div>
          </button>
        </div>
      </aside>
      <div className="workspace-main" inert={mobileMenu ? true : undefined}>
        <header className="topbar">
          <div className="mobile-navigation-slot">
            <button
              className="icon-button navigation-toggle mobile-navigation-toggle"
              aria-label="Open navigation"
              aria-controls="workspace-navigation"
              aria-expanded={mobileMenu}
              onClick={() => setMobileMenu(!mobileMenu)}
            >
              <Menu size={22} />
            </button>
          </div>
          <span className="topbar-current-page" aria-live="polite">
            {NAV.find(([id]) => id === page)?.[1] || (page === "settings" ? "Workspace settings" : "Overview")}
          </span>
          <div className="topbar-actions">
            <div className="search-box">
              <Search size={16} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Find a page..."
                aria-label="Find a page"
              />
              {search && (
                <div className="search-results">
                  {searchResults.length ? (
                    searchResults.map(([id, label, Icon]) => (
                      <button key={id} onClick={() => go(id)}>
                        <Icon size={16} />
                        {label}
                      </button>
                    ))
                  ) : (
                    <p>No matching pages.</p>
                  )}
                </div>
              )}
            </div>
            <button
              className={`button secondary export-icon ${page === "dashboard" ? "export-in-dashboard" : ""}`}
              title="Export workspace"
              aria-label="Export workspace"
              onClick={exportData}
            >
              Export
            </button>
            <Button
              className="secondary header-logout"
              onClick={signOut}
              busy={signingOut}
            >
              Log out
            </Button>
            <button
              className="avatar top-avatar"
              aria-label="Open your profile"
              title="Open your profile"
              onClick={() => go("profile")}
            >
              <Avatar profile={data.profile} />
            </button>
          </div>
        </header>
        <main id="main" className="page-content">
          <div className="date-line">
            <span>
              <CalendarDays size={14} />
              {new Date().toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
          <Page key={page} {...common} />
          <footer className="footer"><span>StudentPulse AI</span></footer>
        </main>
      </div>
      {notification && (
        <div className="toast" role="status">
          <CheckCircle2 size={18} />
          <span>{notification}</span>
          <button
            aria-label="Dismiss notification"
            onClick={() => setNotification("")}
          >
            <X size={16} />
          </button>
        </div>
      )}
      {scoreInfo && (
        <Modal title="Readiness score breakdown" close={() => setScoreInfo(false)} wide className="readiness-breakdown-modal">
          <div className="readiness-breakdown">
            <div className="readiness-breakdown-summary"><div><span>Career role</span><strong>{data.roles[data.profile.role]?.name || data.profile.role}</strong></div><div><span>Readiness</span><strong>{data.readiness}%</strong></div><div><span>Skills assessed</span><strong>{data.skills.filter((skill) => skill.score !== null).length} / {data.skills.length}</strong></div><div><span>Score total</span><strong>{readinessSkillPoints} / {data.skills.length * 100}</strong></div></div>
            <div className="readiness-breakdown-formula"><strong>Calculation</strong><span>{readinessSkillPoints} points ÷ {data.skills.length} role skills = {data.readiness}% readiness</span><small>Each skill score averages its available assessment score and project skill-check score. Unassessed skills contribute 0 until measured.</small></div>
            <div className="readiness-breakdown-table-wrap"><table className="readiness-breakdown-table"><thead><tr><th>Role skill</th><th>Assessment</th><th>Project check</th><th>Current score</th><th>Target</th><th>Gap</th></tr></thead><tbody>{data.skills.map((skill) => <tr key={skill.id}><th scope="row">{skill.name}</th><td>{skill.assessment_score === null ? "—" : `${skill.assessment_score}%`}</td><td>{skill.project_check_score === null ? "—" : `${skill.project_check_score}%`}</td><td><strong>{skill.score === null ? "Unassessed" : `${skill.score}%`}</strong></td><td>{skill.target}%</td><td>{skill.gap === null ? "—" : `${skill.gap} pts`}</td></tr>)}</tbody></table></div>
            <div className="readiness-evidence-grid"><div><span>Role assessment attempts</span><strong>{roleAssessmentCount}</strong><small>Scores map to related skills</small></div><div><span>Project skill checks</span><strong>{projectCheckCount}</strong><small>Can affect the related skill score</small></div><div><span>Interview practice sets</span><strong>{interviewSetCount}</strong><small>Practice feedback is separate</small></div><div><span>Academic average</span><strong>{academicAverage === null ? "—" : `${academicAverage}%`}</strong><small>Shown separately from readiness</small></div></div>
            <div className="readiness-breakdown-actions"><Button onClick={() => setScoreInfo(false)}>Close</Button></div>
          </div>
        </Modal>
      )}
    </div>
  );
}
