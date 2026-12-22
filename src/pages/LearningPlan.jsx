import React, { useState } from "react";
import { AlertCircle, CheckCheck, Clock3, Sparkles, Target } from "lucide-react";
import { Button, Empty, PageHeading, TaskRow } from "../components/ui";
import { api } from "../lib/api";
import { formatDate } from "../lib/format";

function hoursLabel(minutes) {
  return Number.isInteger(minutes / 60) ? `${minutes / 60}` : `${(minutes / 60).toFixed(1)}`;
}

export default function LearningPlan({ data, refresh, toast, toggleTask, busyTask, go }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("All tasks");
  const tasks = data.plan?.tasks || [];
  const done = tasks.filter((task) => task.completed).length;
  const minutes = tasks.reduce((sum, task) => sum + task.minutes, 0);
  const budgetHours = data.plan?.hours || data.profile.weekly_hours;
  const budgetMinutes = budgetHours * 60;
  const budgetPercent = budgetMinutes ? Math.min(100, Math.round(minutes / budgetMinutes * 100)) : 0;
  const completionPercent = tasks.length ? Math.round(done / tasks.length * 100) : 0;
  const sourceIsAI = data.plan?.source?.startsWith("gemini:");
  const gapSkills = data.skills.filter((skill) => skill.score !== null && (skill.gap || 0) > 0);
  const allSkillsOnTarget = data.skills.length > 0 && gapSkills.length === 0 && data.skills.every((skill) => skill.score !== null);
  const hasUnassessedSkills = data.skills.some((skill) => skill.score === null);

  async function generate() {
    if (tasks.length && !window.confirm("Create a new current plan? Your previous plan and task history will stay saved.")) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await api("/plans", { method: "POST" });
      await refresh();
      if (result.warning) {
        setNotice(`${result.warning} This plan uses the local task catalogue.`);
        toast("Gemini was unavailable. A local catalogue plan is ready.");
      } else if (result.source?.startsWith("gemini:")) {
        toast("Your Gemini-personalized learning plan is ready.");
      } else {
        toast("Your role-based local learning plan is ready.");
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  const visible = tasks.filter((task) => filter === "All tasks" || (filter === "Completed" ? task.completed : !task.completed));
  const tabs = [
    { label: "All tasks", count: tasks.length },
    { label: "To do", count: tasks.length - done },
    { label: "Completed", count: done },
  ];

  return (
    <>
      <PageHeading eyebrow="WEEKLY PRACTICE" title="Your weekly learning plan" description="Topics selected from your skill gaps and weekly study hours.">
        <Button icon={Sparkles} busy={busy} onClick={generate}>{tasks.length ? "Create a new plan" : data.ai?.configured ? "Generate learning plan" : "Build local learning plan"}</Button>
      </PageHeading>

      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <div className="plan-fallback-notice" role="status"><AlertCircle size={18} /><p>{notice}</p><button aria-label="Dismiss fallback notice" onClick={() => setNotice("")}>×</button></div>}

      <section className="plan-overview plan-modern-overview">
        <div className="plan-overview-main">
          <div className="plan-source-line"><span className="eyebrow">{data.roles[data.profile.role]?.name?.toUpperCase() || data.profile.role}</span>{data.plan && <span className={`plan-source-badge ${sourceIsAI ? "ai" : "local"}`}><span />{sourceIsAI ? "Gemini personalized" : "Local task catalogue"}</span>}</div>
          <h2>{done === tasks.length && tasks.length ? "Every task is complete" : "Plan progress"}</h2>
          <p>{data.plan ? `Created ${formatDate(data.plan.created_at)} · ${tasks.length} focused tasks` : `Available study time: ${data.profile.weekly_hours} hours each week. Generate a plan to get started.`}</p>
          {tasks.length > 0 && <div className="plan-focus-tags">{[...new Set(tasks.map((task) => task.skill))].map((skill) => <span key={skill}><Target size={13} />{data.skill_names[skill] || skill}</span>)}</div>}
        </div>
        <div className="plan-metrics-card">
          <div className="plan-metric-main"><strong>{hoursLabel(minutes)}<small>/{budgetHours}h</small></strong><span>Scheduled / weekly budget</span></div>
          <div className="plan-budget-track" role="progressbar" aria-label="Weekly study time scheduled" aria-valuemin="0" aria-valuemax="100" aria-valuenow={budgetPercent}><i style={{ width: `${budgetPercent}%` }} /></div>
          <div className="plan-budget-caption"><span>{minutes} min scheduled</span><span>{Math.max(0, budgetMinutes - minutes)} min available</span></div>
          <div className="plan-metric-divider" />
          <div className="plan-completion-metric"><span><CheckCheck size={16} />Tasks complete</span><strong>{done}<small>/{tasks.length}</small></strong></div>
          <div className="plan-completion-track"><i style={{ width: `${completionPercent}%` }} /></div>
        </div>
      </section>

      {data.plan && data.plan.hours !== data.profile.weekly_hours && <div className="notice plan-hours-notice">Your available study time changed to {data.profile.weekly_hours} hours. Generate a new plan to use the updated schedule.</div>}

      <section className="panel plan-task-panel">
        <div className="panel-heading plan-task-heading">
          <div><span className="eyebrow">GAP-FOCUSED PRACTICE</span><h2>Topics to practise</h2><p>Every listed topic belongs to a role skill with a measured score below target.</p></div>
          <span className="plan-budget-pill"><Clock3 size={15} />{budgetHours} hours available this week</span>
        </div>
        <div className="plan-filter-row"><div className="filter-tabs">{tabs.map((tab) => <button key={tab.label} className={filter === tab.label ? "active" : ""} onClick={() => setFilter(tab.label)}>{tab.label}<span>{tab.count}</span></button>)}</div><span className="plan-task-completion">{completionPercent}% complete</span></div>
        {visible.length ? visible.map((task) => <TaskRow key={task.id} task={task} toggle={toggleTask} busy={busyTask === task.id} skillName={data.skill_names[task.skill] || task.skill} />) : <Empty icon={CheckCheck} title={filter === "Completed" ? "Completed topics will appear here" : filter === "To do" && tasks.length ? "You’re all caught up" : allSkillsOnTarget ? "No current skill gaps" : "Create your practice topics"} description={tasks.length ? "Switch filters to see the rest of your plan." : allSkillsOnTarget ? "Your assessed role skills are at target. New topics will appear if future evidence shows a gap." : hasUnassessedSkills && gapSkills.length === 0 ? "Take a role assessment or complete a project skill check to get a score. Practice topics are created when that score is below target." : "Generate a plan to see the topic names for every skill currently below target."} />}
      </section>
    </>
  );
}
