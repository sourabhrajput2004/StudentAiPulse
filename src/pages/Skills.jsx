import React from "react";
import { CircleHelp, ClipboardCheck, FolderGit2, ListChecks, Target } from "lucide-react";
import { Button, PageHeading, SkillIcon } from "../components/ui";
import { formatDate } from "../lib/format";

export default function Skills({ data, go, showInfo }) {
  const skills = data.skills || [];
  const assessed = skills.filter((skill) => skill.score !== null);
  const strong = assessed.filter((skill) => skill.score >= 100).length;
  const focus = assessed.filter((skill) => skill.gap > 0).length;
  const unassessed = skills.length - assessed.length;
  const roleName = data.roles[data.profile.role]?.name || data.profile.role;

  return <>
    <PageHeading title="Skill analysis" description={`${roleName} skill scores, evidence and points remaining.`}>
      <Button icon={ListChecks} onClick={() => go("assessments")}>Check your skills</Button>
    </PageHeading>

    <section className="skill-analysis-intro skill-analysis-intro-compact">
      <div className="skill-analysis-intro-main"><span className="skill-analysis-intro-icon"><Target size={22} /></span><div><span className="eyebrow">CAREER ROLE</span><h2>{roleName}</h2><p>Skills are measured against a 100% target.</p></div></div>
      <div className="skill-analysis-readiness"><strong>{data.readiness}<small>%</small></strong><span>Readiness</span><button onClick={showInfo}>Score details <CircleHelp size={14} /></button></div>
    </section>

    <section className="skill-analysis-summary" aria-label="Skill summary">
      <div><span className="skill-summary-dot assessed" /><strong>{assessed.length}</strong><span>assessed</span></div>
      <div><span className="skill-summary-dot strong" /><strong>{strong}</strong><span>at target</span></div>
      <div><span className="skill-summary-dot focus" /><strong>{focus}</strong><span>below target</span></div>
      <div><span className="skill-summary-dot unknown" /><strong>{unassessed}</strong><span>not assessed</span></div>
    </section>

    <div className="skill-detail-grid skill-analysis-grid">
      {skills.map((skill) => {
        const evidence = skill.evidence || {};
        const assessedSkill = skill.score !== null;
        const met = assessedSkill && skill.gap <= 0;
        const scoreWidth = Math.max(0, Math.min(100, skill.score || 0));
        return <article className={`panel skill-analysis-card skill-analysis-card-compact ${!assessedSkill ? "unassessed" : met ? "on-target" : "needs-practice"}`} key={skill.id}>
          <div className="skill-analysis-card-heading"><span className="skill-analysis-icon"><SkillIcon skill={skill.id} /></span><div><h2>{skill.name}</h2></div><span className={`skill-analysis-status ${!assessedSkill ? "pending" : met ? "success" : "focus"}`}>{!assessedSkill ? "Unassessed" : met ? "At target" : "Practice"}</span></div>
          <div className="skill-analysis-metrics">
            <div className="metric-current"><span>Current</span><strong>{assessedSkill ? <>{skill.score}<small>%</small></> : "—"}</strong></div>
            <div className="metric-target"><span>Target</span><strong>{skill.target}<small>%</small></strong></div>
            <div className={`metric-gap ${!assessedSkill ? "empty" : met ? "met" : "gap"}`}><span>Gap</span><strong>{assessedSkill ? Math.max(0, skill.gap) : "—"}<small>{assessedSkill ? " pts" : ""}</small></strong></div>
          </div>
          <div className="skill-analysis-meter-wrap"><div className="skill-analysis-meter-labels"><span>0</span><span>{assessedSkill ? `${skill.score}%` : "No score"}</span><span>100</span></div><div className="skill-analysis-meter" role="img" aria-label={`${skill.name}: ${assessedSkill ? `${skill.score} percent current score` : "not assessed"}, target ${skill.target} percent`}><i style={{ width: `${scoreWidth}%` }} /><b style={{ left: `${skill.target}%` }} /></div></div>
          <div className="skill-analysis-sources"><div><span><ClipboardCheck size={14} />Assessment</span><strong>{skill.assessment_score === null ? "—" : `${skill.assessment_score}%`}</strong>{skill.date && <small>{formatDate(skill.date)}</small>}</div><div><span><Target size={14} />Project check</span><strong>{skill.project_check_score === null ? "—" : `${skill.project_check_score}%`}</strong>{evidence.project_check_count > 0 && <small>{evidence.project_check_count} saved</small>}</div></div>
          {evidence.project_titles?.length > 0 && <button className="skill-linked-projects-compact" onClick={() => go("projects")}><FolderGit2 size={14} />Linked: {evidence.project_titles.join(", ")}</button>}
          <div className="skill-analysis-card-actions"><Button className="secondary" onClick={() => go(assessedSkill ? "plan" : "assessments")}>{assessedSkill ? "Practise" : "Assess skill"}</Button></div>
        </article>;
      })}
    </div>
  </>;
}
