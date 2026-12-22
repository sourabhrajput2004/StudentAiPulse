import React, { useEffect, useRef, useState } from "react";
import { BookOpen, Check, Pencil, Plus, Trash2 } from "lucide-react";
import { Avatar, Button, Field, Modal, PageHeading } from "../components/ui";
import { api } from "../lib/api";

const ROLE_GROUPS = {
  "Web Development": ["backend-developer", "nodejs-developer", "frontend-developer", "full-stack-developer"],
  "Cloud & DevOps": ["cloud-engineer", "devops-engineer", "system-administrator"],
  "Data Science & AI": ["data-analyst", "data-scientist", "machine-learning-engineer", "deep-learning-engineer", "nlp-engineer"],
  "Mobile Development": ["android-developer", "ios-developer", "cross-platform-developer"],
  Cybersecurity: ["cybersecurity-analyst", "ethical-hacker", "network-security-engineer", "web-application-security-engineer"],
  Database: ["database-engineer", "sql-developer", "nosql-database-engineer"],
  "Automation & Scripting": ["automation-engineer", "shell-scripting-engineer", "test-automation-engineer"],
};

export default function ProfilePage({ data, refresh, toast }) {
  const nameInput = useRef(null);
  const [form, setForm] = useState(data.profile);
  const [editing, setEditing] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [academic, setAcademic] = useState({
    subject: "",
    marks: "",
    maximum: 100,
  });
  const [savingMarks, setSavingMarks] = useState(false);
  const [markError, setMarkError] = useState("");
  const [editingAcademicId, setEditingAcademicId] = useState(null);
  const [academicEditDraft, setAcademicEditDraft] = useState(null);
  const [showAcademicForm, setShowAcademicForm] = useState(false);
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  useEffect(() => {
    if (!editing) setForm(data.profile);
    if (editing) {
      nameInput.current?.focus();
      nameInput.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [data.profile, editing]);
  async function choosePhoto(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) {
      setError("Choose a JPG, PNG or WebP photo smaller than 10 MB.");
      return;
    }
    setPhotoBusy(true);
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 320;
      const context = canvas.getContext("2d");
      const size = Math.min(image.width, image.height);
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, 320, 320);
      context.drawImage(image, (image.width - size) / 2, (image.height - size) / 2, size, size, 0, 0, 320, 320);
      setForm(current => ({ ...current, photo: canvas.toDataURL("image/jpeg", 0.85) }));
    } catch {
      setError("This photo could not be opened. Please choose another image.");
    } finally {
      URL.revokeObjectURL(url);
      setPhotoBusy(false);
    }
  }
  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/profile", {
        method: "PUT",
        body: {
          ...form,
          role: form.role === "python-developer" ? "backend-developer" : form.role,
          semester: Number(form.semester),
          weekly_hours: Number(form.weekly_hours),
        },
      });
      await refresh();
      setForm({ ...form, role: form.role === "python-developer" ? "backend-developer" : form.role, semester: Number(form.semester), weekly_hours: Number(form.weekly_hours) });
      setEditing(false);
      toast("Profile saved. Your role analysis is up to date.");
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  async function addResult(event) {
    event.preventDefault();
    setSavingMarks(true);
    setMarkError("");
    try {
      await api("/academics", { method: "POST", body: { ...academic, marks: Number(academic.marks), maximum: Number(academic.maximum) } });
      await refresh();
      setAcademic({ subject: "", marks: "", maximum: 100 });
      setShowAcademicForm(false);
      toast("Academic result saved.");
    } catch (error) {
      setMarkError(error.message);
    } finally {
      setSavingMarks(false);
    }
  }
  async function removeResult(id, subject) {
    setDeleteCandidate({ id, subject });
  }
  async function confirmRemoveResult() {
    if (!deleteCandidate) return;
    setSavingMarks(true);
    setMarkError("");
    try {
      await api(`/academics/${deleteCandidate.id}`, { method: "DELETE" });
      await refresh();
      setDeleteCandidate(null);
      toast("Academic result deleted.");
    } catch (error) {
      setMarkError(error.message);
    } finally {
      setSavingMarks(false);
    }
  }
  const editingAcademic = data.academics.find((item) => item.id === editingAcademicId);
  const academicHasChanges = Boolean(editingAcademic && academicEditDraft && (
    academicEditDraft.subject !== editingAcademic.subject ||
    Number(academicEditDraft.marks) !== Number(editingAcademic.marks) ||
    Number(academicEditDraft.maximum) !== Number(editingAcademic.maximum)
  ));
  async function saveAcademicEdit() {
    if (!editingAcademic || !academicHasChanges) return;
    setSavingMarks(true);
    setMarkError("");
    try {
      await api("/academics", {
        method: "PUT",
        body: { results: data.academics.map((item) => item.id === editingAcademicId
          ? { subject: academicEditDraft.subject, marks: Number(academicEditDraft.marks), maximum: Number(academicEditDraft.maximum) }
          : { subject: item.subject, marks: Number(item.marks), maximum: Number(item.maximum) }) },
      });
      await refresh();
      setEditingAcademicId(null);
      setAcademicEditDraft(null);
      toast("Subject result updated.");
    } catch (error) {
      setMarkError(error.message);
    } finally {
      setSavingMarks(false);
    }
  }
  return (
    <>
      <PageHeading
        eyebrow="YOUR STARTING POINT"
        title="Your student profile"
        description="Your academic details, career goal and weekly study time."
      />
      <div className="profile-columns">
        <section className="panel">
          <div className="panel-heading">
            <h2>Student profile</h2>
            {!editing && <Button type="button" className="secondary nav-action" onClick={() => { setError(""); setEditing(true); }}>Edit profile</Button>}
          </div>
          <form className="form-body" onSubmit={save}>
            <div className="profile-photo-editor">
              <Avatar profile={form} className="profile-photo-preview" />
              <div>
                <strong>Profile photo</strong>
                <p>JPG, PNG or WebP up to 10 MB. Saved when you save your profile.</p>
                <div className="profile-photo-actions">
                  <label className="button secondary photo-upload">
                    {photoBusy ? "Preparing photo?" : form.photo ? "Change photo" : "Upload photo"}
                    <input aria-label="Upload profile photo" type="file" accept="image/jpeg,image/png,image/webp" disabled={!editing || photoBusy || busy} onChange={choosePhoto} />
                  </label>
                  {editing && form.photo && <Button type="button" className="secondary" disabled={photoBusy || busy} onClick={() => setForm(current => ({ ...current, photo: "" }))}>Remove photo</Button>}
                </div>
              </div>
            </div>
            <div className="form-grid">
              <Field label="Full name">
                <input
                  ref={nameInput}
                  required
                  minLength={2}
                  maxLength={80}
                  value={form.name}
                  disabled={!editing || busy}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </Field>
              <Field label="Course">
                <input
                  required
                  minLength={2}
                  maxLength={100}
                  value={form.course}
                  disabled={!editing || busy}
                  onChange={(e) => setForm({ ...form, course: e.target.value })}
                />
              </Field>
              <Field label="College">
                <input
                  maxLength={120}
                  value={form.college}
                  disabled={!editing || busy}
                  onChange={(e) =>
                    setForm({ ...form, college: e.target.value })
                  }
                />
              </Field>
              <Field label="Semester">
                <input
                  type="number"
                  required
                  min={1}
                  max={12}
                  value={form.semester}
                  disabled={!editing || busy}
                  onChange={(e) =>
                    setForm({ ...form, semester: e.target.value })
                  }
                />
              </Field>
              <Field label="Target career role">
                <select
                  value={form.role === "python-developer" ? "backend-developer" : form.role}
                  disabled={!editing || busy}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  {Object.entries(ROLE_GROUPS).flatMap(([group, roleIds]) => roleIds.filter((id) => data.roles[id]).map((id) => <option key={id} value={id}>{group} · {data.roles[id].name}</option>))}
                  {Object.entries(data.roles).filter(([id]) => id !== "python-developer" && !Object.values(ROLE_GROUPS).flat().includes(id)).map(([id, role]) => <option key={id} value={id}>Other · {role.name}</option>)}
                </select>
              </Field>
              <Field label="Study hours per week">
                <input
                  required
                  type="number"
                  min={1}
                  max={40}
                  value={form.weekly_hours}
                  disabled={!editing || busy}
                  onChange={(e) =>
                    setForm({ ...form, weekly_hours: e.target.value })
                  }
                />
              </Field>
            </div>
            <Field label="A little about your goals">
              <textarea
                rows={3}
                maxLength={500}
                value={form.bio}
              disabled={!editing || busy}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />
            </Field>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            {editing && <div className="form-actions">
              <span>Changes are saved to your account database.</span>
              <div className="profile-edit-actions">
                <Button type="button" className="secondary" disabled={busy || photoBusy} onClick={() => { setForm(data.profile); setError(""); setEditing(false); }}>Cancel</Button>
                <Button type="submit" busy={busy} disabled={photoBusy} icon={Check}>Save profile</Button>
              </div>
            </div>}
          </form>
        </section>
      </div>
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Academic performance</h2>
            <p>
              Subject percentages are calculated separately from technical
              readiness.
            </p>
          </div>
          <Button className="secondary" icon={Plus} onClick={() => { setMarkError(""); setShowAcademicForm((shown) => !shown); }}>{showAcademicForm ? "Close" : "Add marks"}</Button>
        </div>
        <div className="academic-list">
          {data.academics.map((item) => (
            <div className={`academic-row ${editingAcademicId === item.id ? "academic-row-editing" : ""}`} key={item.id}>
              <div className="academic-row-content">
                {editingAcademicId === item.id ? <>
                  <input aria-label="Subject" required minLength={2} maxLength={100} disabled={savingMarks} value={academicEditDraft.subject} onChange={(event) => setAcademicEditDraft((current) => ({ ...current, subject: event.target.value }))} />
                  <input aria-label="Marks scored" required type="number" min={0} step="any" max={academicEditDraft.maximum} disabled={savingMarks} value={academicEditDraft.marks} onChange={(event) => setAcademicEditDraft((current) => ({ ...current, marks: event.target.value }))} />
                  <span>out of</span>
                  <input aria-label="Maximum marks" required type="number" min={1} step="any" disabled={savingMarks} value={academicEditDraft.maximum} onChange={(event) => setAcademicEditDraft((current) => ({ ...current, maximum: event.target.value }))} />
                </> : <><strong>{item.subject}</strong><span>{item.marks} / {item.maximum} marks</span></>}
              </div>
              <div className="academic-score">{Number(editingAcademicId === item.id ? academicEditDraft.maximum : item.maximum) > 0 ? Math.round((Number(editingAcademicId === item.id ? academicEditDraft.marks : item.marks) / Number(editingAcademicId === item.id ? academicEditDraft.maximum : item.maximum)) * 100) : 0}%</div>
              {editingAcademicId === item.id ? <div className="academic-row-actions">
                <Button type="button" className="secondary" onClick={() => { setEditingAcademicId(null); setAcademicEditDraft(null); }}>Cancel</Button>
                <Button type="button" icon={Check} busy={savingMarks} disabled={!academicHasChanges} onClick={saveAcademicEdit}>Save</Button>
              </div> : <div className="academic-row-actions">
                <Button type="button" className="secondary" icon={Pencil} disabled={savingMarks || editingAcademicId !== null} onClick={() => { setAcademicEditDraft({ subject: item.subject, marks: item.marks, maximum: item.maximum }); setEditingAcademicId(item.id); }}>Edit</Button>
                <Button type="button" className="secondary danger-button" icon={Trash2} disabled={savingMarks || editingAcademicId !== null} onClick={() => removeResult(item.id, item.subject)}>Delete</Button>
              </div>}
            </div>
          ))}
          {!data.academics.length && <p className="academic-empty">No subject marks added yet.</p>}
        </div>
        {showAcademicForm && <form className="academic-form" onSubmit={addResult}>
          <Field label="Subject">
            <input
              required
              minLength={2}
              maxLength={100}
              placeholder="e.g. Database Management"
              value={academic.subject}
              onChange={(e) =>
                setAcademic({ ...academic, subject: e.target.value })
              }
            />
          </Field>
          <Field label="Marks">
            <input
              required
              type="number"
              min={0}
              step="any"
              max={academic.maximum}
              value={academic.marks}
              onChange={(e) =>
                setAcademic({ ...academic, marks: e.target.value })
              }
            />
          </Field>
          <Field label="Maximum">
            <input
              required
              type="number"
              min={1}
              step="any"
              value={academic.maximum}
              onChange={(e) =>
                setAcademic({ ...academic, maximum: e.target.value })
              }
            />
          </Field>
          <div className="academic-add-actions"><Button busy={savingMarks} icon={Plus} type="submit">Add marks</Button><Button type="button" className="secondary" disabled={savingMarks} onClick={() => { setAcademic({ subject: "", marks: "", maximum: 100 }); setMarkError(""); setShowAcademicForm(false); }}>Cancel</Button></div>
          {markError && (
            <p className="form-error" role="alert">
              {markError}
            </p>
          )}
        </form>}
      </section>
      {deleteCandidate && <Modal title="Confirm delete" close={() => { if (!savingMarks) setDeleteCandidate(null); }}>
        <div className="modal-form academic-delete-dialog">
          <p>Delete the marks recorded for <strong>{deleteCandidate.subject}</strong>? This action cannot be undone.</p>
          {markError && <p className="form-error" role="alert">{markError}</p>}
          <div className="modal-actions">
            <Button type="button" className="secondary" disabled={savingMarks} onClick={() => setDeleteCandidate(null)}>Cancel</Button>
            <Button type="button" className="danger-button" busy={savingMarks} onClick={confirmRemoveResult}>Delete marks</Button>
          </div>
        </div>
      </Modal>}
    </>
  );
}
