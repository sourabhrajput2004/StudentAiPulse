import React, { useState } from "react";
import {
  AlertCircle,
  Database,
  Download,
  KeyRound,
  LockKeyhole,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Button, Modal, PageHeading, Field } from "../components/ui";
import { api } from "../lib/api";

export default function Settings({ data, exportData, refresh, toast, go }) {
  const [confirming, setConfirming] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const aiConnected = Boolean(data.ai?.connected);
  const aiConfigured = Boolean(data.ai?.configured);

  async function startFresh(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/workspace/reset", { method: "POST", body: { confirmation } });
      await refresh();
      setConfirming(false);
      setConfirmation("");
      toast("Workspace cleared. Your profile is ready for your own work.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeading eyebrow="ACCOUNT" title="Workspace settings" />
      <div className="settings-grid settings-modern-grid">
        <section className="panel settings-card settings-ai-card">
          <span className="settings-icon"><Sparkles size={20} /></span>
          <div className="settings-card-title"><h2>Gemini AI</h2><span className={`pill ${aiConnected ? "green" : "amber"}`}>{aiConnected ? "Connected" : aiConfigured ? "Configured" : "Not configured"}</span></div>
          <div className="settings-model-row"><KeyRound size={15} /><span>Model</span><strong>{data.ai?.model || "Not configured"}</strong></div>
          <p className="settings-compact-note">Used for learning-plan suggestions and interview practice. Assessments and skill gaps use Python. Gemini may receive role/skill summaries and interview text; passwords and profile photos stay private.</p>
          <p className="settings-compact-note settings-key-note"><LockKeyhole size={14} />API key stays in backend configuration.</p>
        </section>

        <section className="panel settings-card">
          <span className="settings-icon"><Database size={20} /></span>
          <h2>My data</h2>
          <p>Your profile, assessments, projects and practice history are saved to your account workspace.</p>
          <Button className="secondary" icon={Download} onClick={exportData}>Export my data</Button>
        </section>

        <section className="panel settings-card">
          <span className="settings-icon"><UserRound size={20} /></span>
          <h2>Student profile</h2>
          <p>{data.profile.name} · {data.roles[data.profile.role]?.name || data.profile.role}</p>
          <Button className="secondary" onClick={() => go("profile")}>Open profile</Button>
        </section>

        <section className="panel settings-card settings-reset-card">
          <span className="settings-icon"><AlertCircle size={20} /></span>
          <h2>Clear workspace records</h2>
          <p>Remove saved projects, marks, assessments, plans, interviews and voice recordings. Your account and profile stay.</p>
          <Button className="secondary" onClick={() => setConfirming(true)}>Clear records</Button>
        </section>
      </div>
      {confirming && <Modal title="Clear workspace records?" close={() => setConfirming(false)}><form className="modal-form" onSubmit={startFresh}><p>This permanently removes saved assessments, marks, projects, plans, interviews and voice recordings. Your account and profile stay.</p><Field label="Type START FRESH to confirm"><input required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="off" /></Field>{error && <p className="form-error" role="alert">{error}</p>}<div className="modal-actions"><Button className="secondary" type="button" onClick={() => setConfirming(false)}>Cancel</Button><Button busy={busy} disabled={confirmation !== "START FRESH"} type="submit">Clear records</Button></div></form></Modal>}
    </>
  );
}
