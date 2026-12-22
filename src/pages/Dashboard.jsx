import React from "react";
import { Award, BookOpen, CalendarDays, CheckCheck, ClipboardCheck, Clock3, Download, FolderGit2, MessageSquare, Plus, Target } from "lucide-react";
import { Button, PageHeading, Stat } from "../components/ui";
import { formatDate } from "../lib/format";

function scoreAverage(scores = {}) {
  const values = Object.values(scores).filter(Number.isFinite);
  return values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null;
}

export default function Dashboard({ data, go, showInfo, exportData }) {
  const tasks = data.plan?.tasks || [];
  const completed = tasks.filter(task => task.completed).length;
  const taskProgress = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  const assessed = data.skills.filter(skill => skill.score !== null).length;
  const average = data.academics.length ? Math.round(data.academics.reduce((sum, result) => sum + result.marks / result.maximum * 100, 0) / data.academics.length) : null;
  const completedProjects = data.projects.filter(project => project.status === "Completed").length;
  const inProgressProjects = data.projects.length - completedProjects;
  const recentAttempts = (data.attempts || []).slice(0, 3);
  const latestInterview = data.interviews?.[0]?.feedback;
  const latestInterviewRows = latestInterview?.assessment_id
    ? data.interviews.filter((row) => row.feedback?.assessment_id === latestInterview.assessment_id)
    : data.interviews?.slice(0, 1) || [];
  const interviewTopics = [...new Set(latestInterviewRows.flatMap((row) => row.feedback?.missing || []))];
  const skillFocus = [...data.skills].sort((a, b) => {
    const aUnassessed = a.score === null;
    const bUnassessed = b.score === null;
    if (aUnassessed !== bUnassessed) return aUnassessed ? -1 : 1;
    return (b.gap || 0) - (a.gap || 0);
  }).slice(0, 3);
  const nextTask = tasks.find(task => !task.completed);
  const unassessedSkill = data.skills.find(skill => skill.score === null);
  const biggestGap = [...data.skills].filter(skill => skill.score !== null && skill.gap > 0).sort((a, b) => b.gap - a.gap)[0];
  const nextStep = nextTask
    ? { title: nextTask.title, detail: `${tasks.length - completed} tasks remain in your current plan.`, page: "plan", action: "Open learning plan" }
    : unassessedSkill
      ? { title: `Assess your ${unassessedSkill.name} skills`, detail: "Get a starting score for this role skill.", page: "assessments", action: "Take an assessment" }
      : biggestGap
        ? { title: `Practise ${biggestGap.name}`, detail: `Your current score is ${biggestGap.score}% against a ${biggestGap.target}% role target.`, page: "plan", action: "Open learning plan" }
        : data.projects.length === 0
          ? { title: "Add a project to your portfolio", detail: "Connect a project to the skills you used and add evidence of your work.", page: "projects", action: "Add a project" }
          : { title: "Keep your progress moving", detail: "Review your skill evidence and choose the next goal that fits your schedule.", page: "skills", action: "Review skill analysis" };

  const areas = [
    { id: "assessments", icon: Award, color: "blue", title: "Assess your skills", text: "Discover your strengths with a focused skill check.", meta: `${assessed} of ${data.skills.length} skills assessed`, action: "Open assessments" },
    { id: "skills", icon: Target, color: "violet", title: "Understand your gaps", text: "See how your evidence compares with your career targets.", meta: biggestGap ? `${biggestGap.name}: ${biggestGap.gap} points below target` : unassessedSkill ? "Take an assessment to reveal your gaps" : "Your assessed skills are on target", action: "View skill analysis" },
    { id: "projects", icon: FolderGit2, color: "teal", title: "Build your portfolio", text: "Bring your projects and contributions together.", meta: `${data.projects.length} total · ${completedProjects} completed · ${inProgressProjects} in progress`, action: "Manage projects" },
    { id: "interviews", icon: MessageSquare, color: "orange", title: "Prepare for interviews", text: "Practise technical answers and get helpful feedback.", meta: `${data.interviews.length} practice answers saved`, action: "Start interview practice" },
  ];

  return <>
    <PageHeading eyebrow="YOUR LEARNING WORKSPACE" title={`Welcome back, ${data.profile.name.split(" ")[0]}.`} description="Your assessments, projects, skill gaps and practice progress.">
      <div className="dashboard-heading-actions">
        <Button className="secondary" icon={Download} onClick={exportData}>Download my data</Button>
        <Button icon={Plus} onClick={() => go("assessments")}>Take an assessment</Button>
      </div>
    </PageHeading>
    <section className="overview-hero">
      <div className="overview-hero-copy">
        <span className="hero-label"><Target size={17} /> YOUR CAREER PATH</span>
        <h2>{data.roles[data.profile.role].name}</h2>
        <p>Track your skill scores against your selected career role.</p>
        <div className="hero-actions"><Button onClick={() => go("plan")}>Explore your learning plan</Button><span><CalendarDays size={16} /> {data.profile.weekly_hours} hrs / week</span></div>
      </div>
      <div className="overview-readiness">
        <div className="readiness-ring" style={{ "--readiness": `${data.readiness * 3.6}deg` }}><div><strong>{data.readiness}<small>%</small></strong><span>Career readiness</span></div></div>
        <button className="readiness-help" onClick={showInfo}>How is this calculated?</button>
      </div>
    </section>
    <div className="stat-grid">
      <Stat icon={Award} color="sage" label="Skills assessed" value={assessed} suffix={`/ ${data.skills.length}`} foot="Evidence from your assessments" />
      <Stat icon={FolderGit2} color="lavender" label="Portfolio projects" value={data.projects.length} foot={`${completedProjects} completed · ${inProgressProjects} in progress`} />
      <Stat icon={CheckCheck} color="peach" label="Tasks completed" value={completed} suffix={`/ ${tasks.length}`} foot={tasks.length ? `${taskProgress}% of your current plan` : "Create a learning plan to begin"} />
      <Stat icon={BookOpen} color="blue" label="Academic average" value={average ?? "—"} suffix={average !== null ? "%" : ""} foot={data.academics.length ? `${data.academics.length} subject results recorded` : "Add your subject results in Profile"} />
    </div>

    <section className="dashboard-detail-grid" aria-label="Progress details">
      <section className="panel dashboard-detail-card">
        <div className="dashboard-card-heading"><span className="area-icon"><ClipboardCheck size={21} /></span><div><h2>Recent assessment results</h2><p>Your latest submitted skill checks</p></div></div>
        {recentAttempts.length ? <div className="recent-attempt-list">{recentAttempts.map(attempt => {
          const result = scoreAverage(attempt.scores);
          const roleName = data.roles[attempt.role]?.name || attempt.role;
          return <article className="recent-attempt" key={attempt.id}>
            <div><strong>{roleName}</strong><span>{formatDate(attempt.created_at)} · {Object.keys(attempt.scores || {}).length} skills checked</span></div>
            <span className="assessment-score">{result === null ? "—" : `${result}%`}</span>
          </article>;
        })}</div> : <div className="dashboard-empty"><p>No assessment results yet. Take your first skill check to see your starting point here.</p><Button className="secondary" onClick={() => go("assessments")}>Take an assessment</Button></div>}
        {recentAttempts.length > 0 && <button className="dashboard-inline-link" onClick={() => go("assessments")}>View assessment history</button>}
      </section>

      <section className="panel dashboard-detail-card">
        <div className="dashboard-card-heading"><span className="area-icon area-icon-violet"><Target size={21} /></span><div><h2>Skills to focus on</h2><p>Based on your target career role</p></div></div>
        <div className="skill-focus-list">{skillFocus.map(skill => <article className="skill-focus-row" key={skill.id}>
          <div><strong>{skill.name}</strong><span>{skill.score === null ? "Not assessed yet" : `${skill.score}% current · ${skill.target}% target`}</span></div>
          <button className={`status-link ${skill.score === null ? "amber" : skill.gap > 0 ? "amber" : "green"}`} onClick={() => go(skill.score === null ? "assessments" : "skills")}>
            {skill.score === null ? "Assess" : skill.gap > 0 ? `${skill.gap} pt gap` : "On target"}
          </button>
        </article>)}</div>
        <details className="dashboard-all-skills"><summary>All {data.skills.length} skills for {data.roles[data.profile.role]?.name || "your role"}</summary><div>{data.skills.map((skill) => <span className={skill.score !== null ? "assessed" : ""} key={skill.id}><i>{skill.score !== null ? "✓" : "—"}</i>{skill.name}{skill.score !== null && <b>{skill.score}%</b>}</span>)}</div></details>
      </section>

      <section className="panel dashboard-detail-card weekly-plan-card">
        <div className="dashboard-card-heading"><span className="area-icon area-icon-teal"><Clock3 size={21} /></span><div><h2>Weekly learning plan</h2><p>{data.plan ? `${data.plan.hours} hours planned` : `${data.profile.weekly_hours} hours available`}</p></div></div>
        {tasks.length ? <>
          <div className="weekly-plan-summary"><strong>{completed} of {tasks.length} tasks complete</strong><span>{taskProgress}%</span></div>
          <div className="dashboard-progress-track" role="progressbar" aria-label="Weekly learning tasks completed" aria-valuemin="0" aria-valuemax="100" aria-valuenow={taskProgress}><i style={{ width: `${taskProgress}%` }} /></div>
          <p className="weekly-plan-next">{nextTask ? `Next: ${nextTask.title}` : "All tasks in this plan are complete."}</p>
        </> : <div className="dashboard-empty"><p>No learning plan yet. Generate tasks based on your skills and weekly schedule.</p></div>}
        <Button className="secondary dashboard-card-action" onClick={() => go("plan")}>{tasks.length ? "Open learning plan" : "Create a learning plan"}</Button>
      </section>
    </section>

    <section className="panel dashboard-interview-focus">
      <div className="dashboard-interview-focus-copy">
        <span className="area-icon area-icon-violet"><MessageSquare size={21} /></span>
        <div><span className="eyebrow">INTERVIEW PRACTICE</span><h2>{latestInterview ? "Your interview practice" : "Build interview confidence"}</h2>
          <p>{latestInterview ? "Your saved questions and answers are in interview history." : "Practise interview questions and save your feedback."}</p>
        </div>
      </div>
      <Button className="secondary" onClick={() => go("interviews")}>{latestInterview ? "View interview history" : "Start interview practice"}</Button>
    </section>

    <div className="section-intro"><h2>Your workspace</h2></div>
    <div className="workspace-area-grid">{areas.map(({ id, icon: Icon, color, title, text, meta, action }) => <section className={`workspace-area area-${color}`} key={id}>
      <span className="area-icon"><Icon size={23} /></span><h3>{title}</h3><p>{text}</p><span className="area-meta">{meta}</span><Button className="secondary" onClick={() => go(id)}>{action}</Button>
    </section>)}</div>
    <section className="next-step-panel"><div className="next-step-icon"><Target size={25} /></div><div><span className="eyebrow">RECOMMENDED ACTION</span><h2>{nextStep.title}</h2><p>{nextStep.detail}</p></div><Button onClick={() => go(nextStep.page)}>{nextStep.action}</Button></section>
  </>;
}
