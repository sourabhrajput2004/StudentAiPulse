import React, { useEffect } from "react";
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Clock3,
  Code2,
  LoaderCircle,
  X,
} from "lucide-react";
import { initials } from "../lib/format";
import { ICONS } from "../lib/catalog";

export function Button({
  children,
  icon: Icon,
  className = "",
  busy = false,
  ...props
}) {
  return (
    <button
      className={`button ${className}`}
      disabled={busy || props.disabled}
      {...props}
    >
      {busy ? (
        <LoaderCircle size={17} className="spin" />
      ) : Icon ? (
        <Icon size={17} />
      ) : null}
      {children}
    </button>
  );
}

export function Modal({ title, children, close, wide = false, className = "" }) {
  useEffect(() => {
    const previous = document.activeElement;
    const handler = (event) => {
      if (event.key === "Escape") close();
      if (event.key === "Tab") {
        const controls = Array.from(
          document.querySelectorAll(
            ".modal button:not(:disabled), .modal input, .modal select, .modal textarea, .modal a[href]",
          ),
        );
        const first = controls[0];
        const last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        }
        if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", handler);
    document.querySelector(".modal button")?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = previousOverflow;
      previous?.focus();
    };
  }, []);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && close()}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`modal ${wide ? "wide" : ""} ${className}`}
      >
        <div className="modal-heading">
          <h2>{title}</h2>
          <button
            className="icon-button"
            aria-label="Close dialog"
            onClick={close}
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

export function Empty({ icon: Icon = BookOpen, title, description, children }) {
  return (
    <div className="empty">
      <span className="empty-icon">
        <Icon size={28} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {children}
    </div>
  );
}

export function PageHeading({ title, children }) {
  return (
    <div className="page-heading">
      <div>
        <h1 tabIndex={-1}>{title}</h1>
      </div>
      {children}
    </div>
  );
}

export function SkillIcon({ skill, small = false }) {
  const Icon = ICONS[skill] || Code2;
  return (
    <span className={`skill-icon ${skill} ${small ? "small" : ""}`}>
      <Icon size={small ? 17 : 21} />
    </span>
  );
}

export function SkillTable({ skills, go }) {
  return (
    <div className="table-scroll">
      <table className="skill-table">
        <thead>
          <tr>
            <th>Skill</th>
            <th>Your level</th>
            <th>Role target</th>
            <th>Next step</th>
          </tr>
        </thead>
        <tbody>
          {skills.map((skill) => (
            <tr key={skill.id}>
              <td>
                <span className="skill-name">
                  <SkillIcon skill={skill.id} small />
                  {skill.name}
                </span>
              </td>
              <td>
                <div className="score-line">
                  <span>
                    {skill.score === null ? "Unassessed" : `${skill.score}%`}
                  </span>
                  <div className="mini-track">
                    <i style={{ width: `${skill.score || 0}%` }} />
                  </div>
                </div>
              </td>
              <td className="muted">{skill.target}%</td>
              <td>
                <button
                  className={`status-link ${skill.score === null || skill.gap > 0 ? "amber" : "green"}`}
                  onClick={() =>
                    go(skill.score === null ? "assessments" : "plan")
                  }
                >
                  {skill.score === null
                    ? "Take assessment"
                    : skill.gap > 0
                      ? `${skill.gap} pts to target`
                      : "On track"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TaskRow({ task, toggle, busy, skillName }) {
  return (
    <div className={`task-row ${task.completed ? "is-complete" : ""}`}>
      <button
        className="task-check"
        aria-label={`${task.completed ? "Mark incomplete" : "Complete"}: ${task.title}`}
        disabled={busy}
        onClick={() => toggle(task)}
      >
        {task.completed ? <CheckCircle2 size={22} /> : <Circle size={22} />}
      </button>
      <div className="task-content">
        <div className="plan-task-meta">
          {skillName && <span className="task-skill-label">{skillName}</span>}
          <span className="plan-task-state">{task.completed ? "Completed" : "To do"}</span>
        </div>
        <h3 className="plan-task-topic">{task.title}</h3>
      </div>
      <span className="duration">
        <Clock3 size={14} />
        {task.minutes} min
      </span>
    </div>
  );
}

export function Stat({ icon: Icon, color, label, value, suffix, foot }) {
  return (
    <section className="stat">
      <div className="stat-top">
        <span>{label}</span>
        <span className={`stat-icon ${color}`}>
          <Icon size={19} />
        </span>
      </div>
      <div className="stat-value">
        {value}
        <span>{suffix}</span>
      </div>
      <p>{foot}</p>
    </section>
  );
}

export function Field({ label, children, help }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {help && <small>{help}</small>}
    </label>
  );
}

export function Avatar({ profile, className = "" }) {
  return <span className={`avatar ${className}`}>{profile.photo ? <img src={profile.photo} alt={`${profile.name}'s profile`} /> : initials(profile.name)}</span>;
}
