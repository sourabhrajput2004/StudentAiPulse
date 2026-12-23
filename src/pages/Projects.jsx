import React, { useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  FolderGit2,
  Layers3,
  Pencil,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button, Modal, Empty, PageHeading, Field, SkillIcon } from "../components/ui";
import { api } from "../lib/api";

const PROJECT_TECHNOLOGIES = {
  Frontend: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Vue", "Angular", "Tailwind CSS", "Bootstrap"],
  Backend: ["Python", "FastAPI", "Django", "Flask", "Node.js", "Express", "Java", "Spring Boot", "C#", ".NET", "PHP", "Laravel", "Go", "Ruby on Rails"],
  Database: ["SQLite", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Firebase", "Oracle"],
  "Deployment & cloud": ["Docker", "Kubernetes", "AWS", "Azure", "Google Cloud", "Vercel", "Netlify", "Render", "Railway", "CI/CD"],
  "Git & version control": ["Git", "GitHub", "GitLab", "Bitbucket"],
  Tools: ["VS Code", "Postman", "Figma", "Jupyter Notebook", "TensorFlow", "PyTorch", "Jest", "Pytest"],
};
const KNOWN_PROJECT_TECHNOLOGIES = new Set(Object.values(PROJECT_TECHNOLOGIES).flat());

function ProjectForm({ data, project, close, refresh, toast }) {
  const [form, setForm] = useState(project ? {
    ...project,
    skill_evidence: project.skill_evidence || project.contribution || "",
    technologies: project.technologies || [],
  } : {
    title: "", description: "", contribution: "", skill_evidence: "",
    technologies: [], url: "", skills: [], status: "In progress",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [openTechnologyGroups, setOpenTechnologyGroups] = useState(() => {
    const groups = Object.entries(PROJECT_TECHNOLOGIES)
      .filter(([, options]) => options.some((item) => (project?.technologies || []).includes(item)))
      .map(([category]) => category);
    return new Set(groups.length ? groups : ["Frontend"]);
  });
  const change = (key) => (event) => setForm({ ...form, [key]: event.target.value });
  const toggleTechnology = (technology) => setForm({ ...form, technologies: form.technologies.includes(technology) ? form.technologies.filter((item) => item !== technology) : [...form.technologies, technology] });

  async function save(event) {
    event.preventDefault();
    const requiredFields = [
      ["Project name", form.title, 2],
      ["Project description", form.description, 10],
      ["Your contribution", form.contribution, 10],
      ["Skill evidence", form.skill_evidence, 10],
    ];
    const invalidField = requiredFields.find(([, value, minimum]) => value.trim().length < minimum);
    if (invalidField) {
      setError(`${invalidField[0]} must be at least ${invalidField[2]} characters.`);
      return;
    }
    if (form.url.trim()) {
      try {
        new URL(form.url);
      } catch {
        setError("Enter a valid project link, or leave the field blank.");
        return;
      }
    }
    if (!form.skills.length) {
      setError("Select at least one skill demonstrated by this project.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api(project ? `/projects/${project.id}` : "/projects", {
        method: project ? "PUT" : "POST",
        body: form,
      });
      await refresh();
      toast(project ? "Project updated." : "Project added to your portfolio.");
      close();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={project ? "Edit project" : "Add to your portfolio"} close={close} wide className="project-form-modal">
      <form noValidate onSubmit={save} className="modal-form project-form">
        <Field label="Project name"><input required minLength={2} maxLength={100} value={form.title} onChange={change("title")} placeholder="e.g. Campus Expense Tracker" /></Field>
        <div className="project-form-row project-copy-row">
          <Field label="Project description"><textarea required minLength={10} maxLength={1500} rows={3} value={form.description} onChange={change("description")} placeholder="A short overview of the project and its purpose" /></Field>
          <Field label="Your contribution"><textarea required minLength={10} maxLength={1000} rows={3} value={form.contribution} onChange={change("contribution")} placeholder="What you designed, built or contributed" /></Field>
        </div>
        <Field label="Skill evidence"><textarea required minLength={10} maxLength={1000} rows={3} value={form.skill_evidence} onChange={change("skill_evidence")} placeholder="I used SQL joins to combine records and Python to validate the imported dataâ€¦" /></Field>
        <fieldset className="project-technology-picker">
          <legend>Technology stack <span>{form.technologies.length} selected</span></legend>
          <div className="project-tech-groups">
            {Object.entries(PROJECT_TECHNOLOGIES).map(([category, options]) => {
              const expanded = openTechnologyGroups.has(category);
              const selectedCount = options.filter((item) => form.technologies.includes(item)).length;
              const groupId = `project-tech-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
              return <section className={`project-tech-category ${expanded ? "expanded" : ""}`} key={category}>
                <button type="button" className="project-tech-category-toggle" aria-expanded={expanded} aria-controls={groupId} onClick={() => setOpenTechnologyGroups((current) => { const next = new Set(current); if (next.has(category)) next.delete(category); else next.add(category); return next; })}>
                  <span>{category}</span><span className={`project-tech-count ${selectedCount ? "has-selection" : ""}`}>{selectedCount} selected</span>
                </button>
                {expanded && <div id={groupId} className="project-skill-options project-tech-options" role="group" aria-label={category}>{options.map((technology) => <label key={technology} className={form.technologies.includes(technology) ? "selected" : ""}><input type="checkbox" checked={form.technologies.includes(technology)} onChange={() => toggleTechnology(technology)} />{technology}</label>)}</div>}
              </section>;
            })}
            {form.technologies.some((technology) => !KNOWN_PROJECT_TECHNOLOGIES.has(technology)) && <section className="project-tech-category"><strong>Other saved technologies</strong><div className="project-skill-options project-tech-options">{form.technologies.filter((technology) => !KNOWN_PROJECT_TECHNOLOGIES.has(technology)).map((technology) => <label key={technology} className="selected"><input type="checkbox" checked onChange={() => toggleTechnology(technology)} />{technology}</label>)}</div></section>}
          </div>
        </fieldset>
        <div className="project-form-row">
          <Field label="Project status"><select value={form.status} onChange={change("status")}><option>In progress</option><option>Completed</option></select></Field>
          <Field label="Repository or demo link (optional)"><input type="url" maxLength={500} value={form.url} onChange={change("url")} placeholder="https://github.com/â€¦" /></Field>
        </div>
        <fieldset className="skill-checkboxes project-skill-picker">
          <legend>Skills demonstrated</legend>
          <div className="project-skill-options project-skill-options-grid">{Object.entries(data.skill_names).map(([id, name]) => <label key={id} className={form.skills.includes(id) ? "selected" : ""}>
            <input type="checkbox" checked={form.skills.includes(id)} onChange={(event) => setForm({ ...form, skills: event.target.checked ? [...form.skills, id] : form.skills.filter((skill) => skill !== id) })} />
            <SkillIcon skill={id} />{name}
          </label>)}</div>
        </fieldset>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="modal-actions"><Button type="button" className="secondary" onClick={close}>Cancel</Button><Button type="submit" busy={busy} disabled={!form.skills.length} icon={Check}>Save project</Button></div>
      </form>
    </Modal>
  );
}

function ProjectSkillCheck({ project, skillNames, close, refresh, toast }) {
  const [session, setSession] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function generate() {
    setBusy(true); setError("");
    try { setSession(await api(`/projects/${project.id}/skill-check`, { method: "POST" })); }
    catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const saved = await api(`/projects/${project.id}/skill-check/submit`, { method: "POST", body: { question_set_id: session.question_set_id, answers } });
      setResult(saved); await refresh(); toast("Project skill check saved to your skill evidence.");
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }

  return <Modal title={`Check skills in ${project.title}`} close={close}>
    <div className="modal-form project-check-modal">
      <p className="project-check-intro">Questions are based on the project details you saved and the skills linked to your career role. A project URL is not opened or inspected.</p>
      {!session && !result && <Button icon={Sparkles} busy={busy} onClick={generate}>Generate project questions</Button>}
      {session && !result && <>
        <div className="project-check-source"><Sparkles size={16} /><span>{session.source.startsWith("gemini:") ? "Gemini questions based on your saved project details" : "Local role questions Â· not project-specific"}</span></div>
        {session.warning && <p className="project-check-warning">{session.warning}</p>}
        <form onSubmit={submit}>
          {session.questions.map((question, index) => <fieldset className="project-check-question" key={question.id}>
            <legend><span>{skillNames[question.skill] || question.skill}</span><strong>Question {index + 1}</strong></legend>
            <p>{question.question}</p>
            <div>{question.options.map((option, choice) => <label key={`${question.id}-${choice}`} className={answers[question.id] === choice ? "selected" : ""}><input type="radio" name={question.id} checked={answers[question.id] === choice} onChange={() => setAnswers({ ...answers, [question.id]: choice })} />{option}</label>)}</div>
          </fieldset>)}
          <div className="project-check-actions"><span>{Object.keys(answers).length}/{session.questions.length} answered</span><Button icon={ClipboardCheck} busy={busy} disabled={Object.keys(answers).length !== session.questions.length}>Submit project check</Button></div>
        </form>
      </>}
      {result && <>
        <div className="project-check-results"><CheckCircle2 size={21} /><div><strong>Project check saved</strong><span>Its score is included alongside assessment evidence in Skill analysis.</span></div></div>
        <div className="project-check-score-list">{Object.entries(result.scores).map(([skill, score]) => <div key={skill}><span>{skillNames[skill] || skill}</span><strong>{score}%</strong></div>)}</div>
        {result.warning && <p className="project-check-warning">{result.warning}</p>}
        <details className="project-check-review"><summary>Review answers and explanations</summary>{result.review.map((question) => <div key={question.id}><strong>{skillNames[question.skill] || question.skill}: {question.selected === question.correct ? "Correct" : "Review this answer"}</strong><p>{question.explanation}</p></div>)}</details>
      </>}
      {error && <p className="form-error" role="alert">{error}</p>}
    </div>
  </Modal>;
}

export default function Projects({ data, refresh, toast }) {
  const [editing, setEditing] = useState(null);
  const [checking, setChecking] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All projects");
  const projects = data.projects || [];
  const completed = projects.filter((project) => project.status === "Completed");
  const inProgress = projects.filter((project) => project.status !== "Completed");
  const visibleProjects = useMemo(() => filter === "Completed" ? completed : filter === "In progress" ? inProgress : projects, [filter, projects]);

  async function remove(project) {
    if (!window.confirm(`Delete â€œ${project.title}â€ from your portfolio?`)) return;
    try {
      await api(`/projects/${project.id}`, { method: "DELETE" });
      await refresh();
      if (viewing?.id === project.id) setViewing(null);
      toast("Project removed.");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <>
      <PageHeading eyebrow="PROJECT PORTFOLIO" title="Your project portfolio" description="Save projects and connect them to skills you used.">
        <Button icon={Plus} onClick={() => setEditing({})}>Add project</Button>
      </PageHeading>
      {error && <p className="form-error" role="alert">{error}</p>}

      <section className="project-portfolio-summary">
        <div className="project-summary-copy"><span className="project-summary-icon"><FolderGit2 size={21} /></span><div><h2>Project evidence</h2><p>Link each project to skills shown by your contribution.</p></div></div>
        <div className="project-summary-counts"><div><strong>{projects.length}</strong><span>Total projects</span></div><div><strong>{inProgress.length}</strong><span>In progress</span></div><div><strong>{completed.length}</strong><span>Completed</span></div></div>
      </section>

      <section className="project-list-section">
        <div className="project-list-heading"><div><span className="eyebrow">PORTFOLIO</span><h2>Your projects</h2></div><div className="project-filters" role="group" aria-label="Filter projects">
          {["All projects", "In progress", "Completed"].map((item) => <button key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item}<span>{item === "All projects" ? projects.length : item === "Completed" ? completed.length : inProgress.length}</span></button>)}
        </div></div>
        {visibleProjects.length ? <div className="projects-grid project-portfolio-grid">
          {visibleProjects.map((project) => {
            const projectNumber = projects.findIndex((item) => item.id === project.id) + 1;
            return <article className={`panel project-card project-portfolio-card project-compact-card ${project.status === "Completed" ? "project-complete" : "project-active"}`} key={project.id}>
              <div className="project-card-top"><span className="project-number">Project {projectNumber}</span><span className={`pill ${project.status === "Completed" ? "green" : "amber"}`}>{project.status === "Completed" ? <><CheckCircle2 size={13} />Completed</> : <><Layers3 size={13} />In progress</>}</span></div>
              <h2>{project.title}</h2>
              <p className="project-portfolio-description">{project.description}</p>
              <div className="project-card-skill-tags">{(project.skills || []).slice(0, 3).map((skill) => <span key={skill}>{data.skill_names[skill] || skill}</span>)}{(project.skills || []).length > 3 && <span>+{project.skills.length - 3} more skills</span>}</div>
              <div className="project-card-footer"><span>{project.technologies?.length || 0} technologies · {project.skill_checks?.length || 0} skill checks</span><Button className="secondary" onClick={() => setViewing(project)}>View details</Button></div>
            </article>;
          })}
        </div> : <section className="panel project-filter-empty"><Empty icon={FolderGit2} title={filter === "All projects" ? "Your portfolio starts with one project" : `No ${filter.toLowerCase()} projects yet`} description={filter === "All projects" ? "Add something you built and explain what your contribution demonstrates." : "Add a project or change the filter to see other portfolio work."}>{filter === "All projects" && <Button icon={Plus} onClick={() => setEditing({})}>Add your first project</Button>}</Empty></section>}      </section>

      {viewing && <Modal title={`Project ${projects.findIndex((item) => item.id === viewing.id) + 1} details`} close={() => setViewing(null)} wide className="project-details-modal">
        <div className="project-details-body">
          <div className="project-details-title-row"><div><span className="eyebrow">PROJECT {projects.findIndex((item) => item.id === viewing.id) + 1}</span><h2>{viewing.title}</h2></div><span className={`pill ${viewing.status === "Completed" ? "green" : "amber"}`}>{viewing.status}</span></div>
          <section className="project-detail-section"><h3>Description</h3><p>{viewing.description}</p></section>
          <section className="project-detail-section"><h3>Technologies</h3><div className="project-details-tags">{viewing.technologies?.length ? viewing.technologies.map((technology) => <span key={technology}>{technology}</span>) : <span>No technologies listed</span>}</div></section>
          <section className="project-detail-section"><h3>Skills linked to this project</h3><div className="project-linked-skills">{(viewing.skills || []).map((skill) => <span key={skill}><SkillIcon skill={skill} />{data.skill_names[skill] || skill}</span>)}</div></section>
          <section className="project-detail-section"><h3>Skill evidence</h3><p>{viewing.skill_evidence || "No skill evidence description saved."}</p></section>
          <section className="project-detail-section"><h3>My contribution</h3><p>{viewing.contribution || "No contribution description saved."}</p></section>
          {viewing.url && <a className="button secondary project-detail-link" href={viewing.url} target="_blank" rel="noreferrer">Open repository or demo</a>}
          <section className="project-detail-section"><h3>Project skill check scores</h3>{viewing.skill_checks?.length ? <div className="project-check-history">{viewing.skill_checks.map((check, index) => <div key={`${check.created_at}-${index}`}><span>{new Date(check.created_at).toLocaleDateString()}</span>{Object.entries(check.scores).map(([skill, score]) => <span className="project-check-history-score" key={skill}>{data.skill_names[skill] || skill} <b>{score}%</b></span>)}</div>)}</div> : <p>No project skill checks saved yet.</p>}</section>
          <div className="modal-actions project-detail-actions"><Button icon={ClipboardCheck} onClick={() => { setChecking(viewing); setViewing(null); }}>Check project skills</Button><Button className="secondary" icon={Pencil} onClick={() => { setEditing(viewing); setViewing(null); }}>Edit project</Button><Button className="danger-button" icon={Trash2} onClick={() => remove(viewing)}>Delete project</Button></div>
        </div>
      </Modal>}
      {editing && <ProjectForm data={data} project={editing.id ? editing : null} refresh={refresh} toast={toast} close={() => setEditing(null)} />}
      {checking && <ProjectSkillCheck project={checking} skillNames={data.skill_names} refresh={refresh} toast={toast} close={() => setChecking(null)} />}
    </>
  );
}
