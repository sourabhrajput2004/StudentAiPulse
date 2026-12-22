import React, { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, CircleHelp, Clock3, Headphones, Lightbulb, LockKeyhole, MessageSquare, Mic, Pause, Play, RotateCcw, Save, Sparkles, Square, Target, Volume2, VolumeX } from "lucide-react";
import { Button, Empty, Modal, PageHeading } from "../components/ui";
import { api } from "../lib/api";
import { formatDate } from "../lib/format";

const DEFAULT_AREA = {
  "frontend-developer": "frontend",
  "data-analyst": "database",
  "python-developer": "backend",
};

function fallbackRoleOptions(role) {
  const all = {
    "python-developer": { backend: ["python", "fastapi", "django", "flask"], database: ["sql", "sqlite", "postgresql"], git: ["git"], deployment: ["linux", "docker", "cicd", "cloud"], "system-design": ["api-design", "caching", "queues", "scalability"], networking: ["http", "tcp-ip", "tls"] },
    "data-analyst": { database: ["sql", "sqlite", "postgresql", "mongodb"], backend: ["python"], git: ["git"] },
    "frontend-developer": { frontend: ["html", "css", "javascript", "typescript", "react"], git: ["git"], deployment: ["linux", "docker", "cicd", "cloud"], networking: ["http", "tls"] },
    "backend-developer": { backend: ["python", "fastapi", "django", "flask", "nodejs"], database: ["sql", "sqlite", "postgresql", "mongodb"], git: ["git"], deployment: ["linux", "docker", "cicd", "cloud"], "system-design": ["api-design", "caching", "queues", "scalability"], networking: ["http", "tcp-ip", "tls"] },
    "nodejs-developer": { backend: ["nodejs"], database: ["sql", "postgresql", "mongodb"], git: ["git"], deployment: ["linux", "docker", "cicd", "cloud"], "system-design": ["api-design", "caching", "queues", "scalability"], networking: ["http", "tcp-ip", "tls"] },
    "full-stack-developer": { frontend: ["html", "css", "javascript", "typescript", "react"], backend: ["python", "fastapi", "django", "flask", "nodejs"], database: ["sql", "postgresql", "mongodb"], git: ["git"], deployment: ["linux", "docker", "cicd", "cloud"], "system-design": ["api-design", "caching", "queues", "scalability"], networking: ["http", "tcp-ip", "tls"] },
    "cloud-engineer": { deployment: ["linux", "docker", "cicd", "cloud"], networking: ["http", "dns", "tcp-ip", "tls"], "system-design": ["api-design", "caching", "queues", "scalability"], git: ["git"], backend: ["python"] },
    "devops-engineer": { deployment: ["linux", "docker", "cicd", "cloud"], networking: ["http", "dns", "tcp-ip", "tls"], "system-design": ["caching", "queues", "scalability"], git: ["git"], backend: ["python"] },
    "system-administrator": { deployment: ["linux", "docker", "cloud"], networking: ["http", "dns", "tcp-ip", "tls"], git: ["git"] },
    "data-scientist": { backend: ["python"], database: ["sql", "postgresql", "mongodb"], git: ["git"], deployment: ["linux", "cloud"] },
    "machine-learning-engineer": { backend: ["python"], database: ["sql", "postgresql"], deployment: ["linux", "docker", "cicd", "cloud"], "system-design": ["api-design", "queues", "scalability"], git: ["git"] },
    "deep-learning-engineer": { backend: ["python"], database: ["sql", "postgresql"], deployment: ["linux", "docker", "cloud"], "system-design": ["api-design", "queues", "scalability"], git: ["git"] },
    "nlp-engineer": { backend: ["python", "fastapi"], database: ["sql", "postgresql"], deployment: ["linux", "docker", "cloud"], "system-design": ["api-design", "queues", "scalability"], git: ["git"] },
    "android-developer": { mobile: ["kotlin", "java-android"], git: ["git"], deployment: ["linux", "cicd"] },
    "ios-developer": { mobile: ["swift"], git: ["git"], deployment: ["linux", "cicd"] },
    "cross-platform-developer": { mobile: ["flutter", "react-native"], git: ["git"], deployment: ["linux", "cicd", "cloud"], backend: ["nodejs", "python"] },
    "cybersecurity-analyst": { networking: ["http", "dns", "tcp-ip", "tls"], deployment: ["linux", "cloud"], backend: ["python"], git: ["git"] },
    "database-engineer": { database: ["sql", "sqlite", "postgresql", "mongodb"], backend: ["python"], deployment: ["linux", "docker", "cloud"], networking: ["tcp-ip", "tls"], git: ["git"] },
    "automation-engineer": { backend: ["python"], deployment: ["linux", "docker", "cicd"], git: ["git"], networking: ["http"] },
    "ethical-hacker": { networking: ["http", "dns", "tcp-ip", "tls"], deployment: ["linux"], backend: ["python"], git: ["git"] },
    "network-security-engineer": { networking: ["http", "dns", "tcp-ip", "tls"], deployment: ["linux", "cloud"], "system-design": ["api-design"], git: ["git"] },
    "web-application-security-engineer": { backend: ["python", "fastapi", "django", "flask", "nodejs"], networking: ["http", "tls"], "system-design": ["api-design"], git: ["git"] },
    "sql-developer": { database: ["sql", "sqlite", "postgresql"], backend: ["python"], git: ["git"] },
    "nosql-database-engineer": { database: ["mongodb"], backend: ["python", "nodejs"], deployment: ["linux", "docker", "cloud"], git: ["git"] },
    "shell-scripting-engineer": { deployment: ["linux"], networking: ["http", "tcp-ip"], git: ["git"] },
    "test-automation-engineer": { backend: ["python", "nodejs"], frontend: ["javascript", "typescript"], git: ["git"], deployment: ["linux", "cicd"] },
  };
  return all[role] || all["python-developer"];
}

function fallbackInterviewAreas(tracks = {}) {
  const topics = (track) => tracks[track]?.topics || [];
  return {
    backend: { label: "Backend", technologies: [
      { id: "python", label: "Python", topics: topics("python") },
      { id: "fastapi", label: "FastAPI", topics: topics("backend") },
      { id: "django", label: "Django", topics: topics("backend") },
      { id: "flask", label: "Flask", topics: topics("backend") },
      { id: "nodejs", label: "Node.js", topics: topics("backend") },
    ] },
    frontend: { label: "Frontend", technologies: [
      { id: "html", label: "HTML", topics: [{ id: "html-document", label: "Semantic elements & document structure" }, { id: "html-forms", label: "Forms, inputs & validation" }, { id: "html-accessibility", label: "Accessibility & keyboard use" }, { id: "html-media", label: "Links, images, tables & media" }] },
      { id: "css", label: "CSS", topics: [{ id: "css-cascade", label: "Selectors, cascade & specificity" }, { id: "css-box", label: "Box model, sizing & positioning" }, { id: "css-layout", label: "Flexbox, Grid & layout" }, { id: "css-responsive", label: "Responsive design & media queries" }, { id: "css-visual", label: "Typography, colors & animation" }, { id: "css-accessibility", label: "Responsive accessibility & reduced motion" }] },
      { id: "javascript", label: "JavaScript", topics: [{ id: "js-types", label: "Variables, types & coercion" }, { id: "js-functions", label: "Functions, scope & closures" }, { id: "js-arrays", label: "Arrays, objects & collection methods" }, { id: "js-dom", label: "DOM, events & browser APIs" }, { id: "js-async", label: "Promises, async/await & fetch" }, { id: "js-errors", label: "Exceptions, debugging & errors" }, { id: "js-modules", label: "Modules, packages & browser storage" }] },
      { id: "typescript", label: "TypeScript", topics: [{ id: "ts-types", label: "Primitive, object & literal types" }, { id: "ts-unions", label: "Unions, narrowing & type guards" }, { id: "ts-interfaces", label: "Interfaces & structural typing" }, { id: "ts-generics", label: "Generics & reusable types" }, { id: "ts-react", label: "Typed React props, events & hooks" }, { id: "ts-config", label: "Strict mode & compiler configuration" }] },
      { id: "react", label: "React", topics: [{ id: "react-components", label: "Components, JSX & props" }, { id: "react-state", label: "State, events & rendering" }, { id: "react-hooks", label: "Hooks, effects & cleanup" }, { id: "react-forms", label: "Forms, validation & controlled inputs" }, { id: "react-lists", label: "Lists, keys & conditional rendering" }, { id: "react-routing", label: "Routing & navigation" }, { id: "react-context", label: "Context & shared state" }, { id: "react-performance", label: "Performance, accessibility & testing" }] },
    ] },
    mobile: { label: "Mobile development", technologies: [
      ...["kotlin", "java-android", "swift", "flutter", "react-native"].map((id, index) => ({ id, label: ["Kotlin / Android", "Java / Android", "Swift / iOS", "Flutter", "React Native"][index], topics: [
        { id: "mobile-components", label: "Screens, components & UI lifecycle" }, { id: "mobile-state", label: "UI state & background work" }, { id: "mobile-networking", label: "API calls, connectivity & offline handling" }, { id: "mobile-storage", label: "Local storage & data persistence" }, { id: "mobile-testing", label: "Device testing, accessibility & release readiness" },
      ] })),
    ] },
    database: { label: "Database", technologies: [
      { id: "sql", label: "SQL", topics: topics("database") },
      { id: "sqlite", label: "SQLite", topics: topics("database") },
      { id: "postgresql", label: "PostgreSQL", topics: topics("database") },
      { id: "mongodb", label: "MongoDB", topics: [{ id: "mongodb", label: "MongoDB and document data" }] },
    ] },
    deployment: { label: "Deployment & operations", technologies: [
      { id: "linux", label: "Linux & environment setup", topics: topics("deployment").filter((item) => item.id === "deployment-config") },
      { id: "docker", label: "Docker", topics: topics("deployment").filter((item) => item.id === "docker") },
      { id: "cicd", label: "CI/CD", topics: topics("deployment").filter((item) => item.id === "ci-cd") },
      { id: "cloud", label: "AWS / cloud basics", topics: topics("deployment") },
    ] },
    "system-design": { label: "System design", technologies: [
      { id: "api-design", label: "API design", topics: [{ id: "system-design", label: "System design fundamentals" }] },
      { id: "caching", label: "Caching", topics: [{ id: "system-design", label: "System design fundamentals" }] },
      { id: "queues", label: "Queues & background jobs", topics: [{ id: "system-design", label: "System design fundamentals" }] },
      { id: "scalability", label: "Scalability & reliability", topics: [{ id: "system-design", label: "System design fundamentals" }] },
    ] },
    networking: { label: "Networking", technologies: [
      { id: "http", label: "HTTP / HTTPS", topics: [{ id: "networking", label: "Networking fundamentals" }] },
      { id: "dns", label: "DNS & routing", topics: [{ id: "networking", label: "Networking fundamentals" }] },
      { id: "tcp-ip", label: "TCP/IP", topics: [{ id: "networking", label: "Networking fundamentals" }] },
      { id: "tls", label: "TLS & certificates", topics: [{ id: "networking", label: "Networking fundamentals" }] },
    ] },
    git: { label: "Version control (Git)", technologies: [{ id: "git", label: "Git", topics: topics("git") }] },
  };
}

const areaLabel = (areas, area) => areas?.[area]?.label || area;
const sourceLabel = (source) => source?.startsWith("gemini:") ? `Gemini Â· ${source.slice(7)}` : "Local practice checklist";

const interviewError = (error) => /track.*field required/i.test(error.message) || /topic.*field required/i.test(error.message)
  ? "The app is connected to an older Python server. Stop Uvicorn with Ctrl+C, restart it from the StudentPulseAi folder, then refresh this page with Ctrl+F5."
  : error.message;

function SavedVoiceClip({ take, url, loading, onLoad }) {
  return <div className="interview-saved-clip"><span>Take {take.take_number}</span>{url ? <VoiceAudioPlayer src={url} durationHint={take.duration_seconds} /> : <Button type="button" className="secondary" icon={Play} busy={loading} onClick={() => onLoad(take.id)}>Play recording</Button>}</div>;
}

function VoiceAudioPlayer({ src, durationHint = 0 }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(durationHint || 0);
  const [muted, setMuted] = useState(false);
  const time = (seconds) => `${Math.floor((seconds || 0) / 60)}:${String(Math.floor((seconds || 0) % 60)).padStart(2, "0")}`;
  const updateDuration = (value) => {
    if (Number.isFinite(value) && value > 0) setDuration(value);
    else if (durationHint > 0) setDuration(durationHint);
  };
  async function togglePlayback() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try { await audio.play(); setPlaying(true); } catch { setPlaying(false); }
    } else {
      audio.pause();
      setPlaying(false);
    }
  }
  function toggleMute() {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setMuted(audio.muted);
  }
  return <div className="interview-audio-player">
    <audio ref={audioRef} src={src} preload="metadata" onLoadedMetadata={(event) => updateDuration(event.currentTarget.duration)} onDurationChange={(event) => updateDuration(event.currentTarget.duration)} onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
    <button type="button" className="interview-audio-play" aria-label={playing ? "Pause recording" : "Play recording"} onClick={togglePlayback}>{playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}</button>
    <input className="interview-audio-seek" type="range" min="0" max={duration || 0} step="0.05" value={Math.min(current, duration || 0)} style={{ "--audio-progress": `${duration ? (current / duration) * 100 : 0}%` }} aria-label="Seek recording" onChange={(event) => { const value = Number(event.target.value); if (audioRef.current) audioRef.current.currentTime = value; setCurrent(value); }} />
    <span className="interview-audio-time">{time(current)} / {time(duration)}</span>
    <button type="button" className="interview-audio-volume" aria-label={muted ? "Unmute recording" : "Mute recording"} onClick={toggleMute}>{muted ? <VolumeX size={18} /> : <Volume2 size={18} />}</button>
  </div>;
}

export default function Interviews({ data, refresh, toast, go }) {
  const role = data.profile.role;
  const roleName = data.roles[role]?.name || role;
  const serverAreas = data.interview_areas || {};
  const serverHasTopicOptions = Object.keys(serverAreas).length > 0 && Object.values(serverAreas).every((area) =>
    Array.isArray(area.technologies) && area.technologies.length > 0 && area.technologies.every((technology) => Array.isArray(technology.topics) && technology.topics.length > 0),
  );
  const usingFallbackAreas = !serverHasTopicOptions;
  const areas = usingFallbackAreas ? fallbackInterviewAreas(data.interview_tracks) : data.interview_areas;
  const roleOptions = data.interview_role_options?.[role] || fallbackRoleOptions(role);
  const visibleAreas = Object.fromEntries(Object.entries(roleOptions).map(([areaId, technologyIds]) => {
    const definition = areas[areaId];
    const technologies = (definition?.technologies || []).filter((technology) => technologyIds.includes(technology.id));
    return [areaId, { ...definition, technologies }];
  }).filter(([, definition]) => definition.technologies.length > 0));
  const preferredArea = visibleAreas[DEFAULT_AREA[role]] ? DEFAULT_AREA[role] : Object.keys(visibleAreas)[0];
  const [area, setArea] = useState(preferredArea);
  const technologies = visibleAreas[area]?.technologies || [];
  const [technology, setTechnology] = useState(technologies[0]?.id || "");
  const topicOptions = technologies.find((item) => item.id === technology)?.topics || [];
  const [focusTopic, setFocusTopic] = useState(topicOptions[0]?.id || "");
  const [count, setCount] = useState(8);
  const [difficulty, setDifficulty] = useState("intermediate");
  const [questionSet, setQuestionSet] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const [recordingIndex, setRecordingIndex] = useState(null);
  const [voiceDrafts, setVoiceDrafts] = useState({});
  const [transcriptDrafts, setTranscriptDrafts] = useState({});
  const [savedTakes, setSavedTakes] = useState({});
  const [savingTakeIndex, setSavingTakeIndex] = useState(null);
  const [audioUrls, setAudioUrls] = useState({});
  const [loadingRecordingId, setLoadingRecordingId] = useState(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [selectedHistoryId, setSelectedHistoryId] = useState(null);
  const recorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const transcriptRef = useRef("");
  const stopRequestedRef = useRef(false);
  const objectUrlsRef = useRef(new Set());

  useEffect(() => {
    if (!visibleAreas[area]) {
      const nextArea = preferredArea;
      const nextTechnology = visibleAreas[nextArea]?.technologies?.[0];
      setArea(nextArea);
      setTechnology(nextTechnology?.id || "");
      setFocusTopic(nextTechnology?.topics?.[0]?.id || "");
      setQuestionSet([]);
      setAnswers({});
      setResult(null);
    }
  }, [area, preferredArea, role]);

  const answeredCount = questionSet.filter((_, index) => answers[index]?.trim().length >= 20).length;
  const historyGroups = useMemo(() => {
    const groups = new Map();
    for (const row of data.interviews || []) {
      const feedback = row.feedback || {};
      const id = feedback.assessment_id || `legacy-${row.id}`;
      if (!groups.has(id)) groups.set(id, { id, date: row.created_at, feedback, rows: [] });
      groups.get(id).rows.push(row);
    }
    return [...groups.values()];
  }, [data.interviews]);

  useEffect(() => () => {
    try {
      if (recorderRef.current?.state === "recording") {
        recorderRef.current.onstop = null;
        recorderRef.current.stop();
      }
    } catch {}
    try { recognitionRef.current?.stop(); } catch {}
    streamRef.current?.getTracks().forEach((track) => track.stop());
    objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function stopRecording() {
    stopRequestedRef.current = true;
    setVoiceError("");
    try { recognitionRef.current?.stop(); } catch {}
    try {
      if (recorderRef.current?.state === "recording") recorderRef.current.stop();
      else {
        streamRef.current?.getTracks().forEach((track) => track.stop());
        setRecordingIndex(null);
      }
    } catch {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      setRecordingIndex(null);
    }
  }

  async function startRecording(index) {
    setVoiceError("");
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setVoiceError("This browser cannot record audio. Use an up-to-date Chrome or Edge browser on localhost or HTTPS.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      transcriptRef.current = "";
      stopRequestedRef.current = false;
      setTranscriptDrafts((current) => ({ ...current, [index]: "" }));
      setVoiceDrafts((current) => ({ ...current, [index]: null }));
      const recordingStartedAt = Date.now();
      const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      recorderRef.current = recorder;
      stream.getAudioTracks().forEach((track) => track.addEventListener("ended", () => {
        if (!stopRequestedRef.current && recorder.state === "recording") {
          setVoiceError("The microphone connection ended, so audio capture stopped. Check the selected input and record again.");
          try { recorder.stop(); } catch {}
        }
      }));
      recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data); };
      recorder.onpause = () => {
        if (!stopRequestedRef.current && recorder.state === "paused") {
          try {
            recorder.resume();
            setVoiceError("The browser briefly paused audio capture; recording has resumed.");
          } catch {
            setVoiceError("The browser paused audio capture. Click Stop recording and record that answer again.");
          }
        }
      };
      recorder.onerror = () => setVoiceError("The browser stopped capturing audio unexpectedly. Check microphone access and record that answer again.");
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        const durationSeconds = Math.round(((Date.now() - recordingStartedAt) / 1000) * 100) / 100;
        if (!blob.size) setVoiceError("No audio was captured. Check microphone access and try again.");
        const url = URL.createObjectURL(blob);
        objectUrlsRef.current.add(url);
        setVoiceDrafts((current) => ({ ...current, [index]: { blob, url, mimeType: blob.type || recorder.mimeType || "audio/webm", durationSeconds } }));
        setRecordingIndex(null);
        stream.getTracks().forEach((track) => track.stop());
        if (streamRef.current === stream) streamRef.current = null;
      };
      recorder.start(500);
      setRecordingIndex(index);
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        let transcriptionFailed = false;
        recognition.lang = "en-US";
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.onresult = (event) => {
          const finalText = Array.from(event.results).slice(event.resultIndex).filter((item) => item.isFinal).map((item) => item[0].transcript.trim()).filter(Boolean).join(" ");
          if (finalText) {
            transcriptRef.current = `${transcriptRef.current} ${finalText}`.trim();
            setTranscriptDrafts((current) => ({ ...current, [index]: transcriptRef.current }));
          }
        };
        recognition.onerror = (event) => {
          if (event.error !== "no-speech" && event.error !== "aborted") {
            transcriptionFailed = true;
            setVoiceError(`Live transcription paused (${event.error}), but audio recording is still running. Stop when you finish, then enter or correct the transcript below.`);
          }
        };
        recognition.onend = () => {
          if (!transcriptionFailed && !stopRequestedRef.current && recorder.state === "recording") {
            window.setTimeout(() => {
              if (!transcriptionFailed && !stopRequestedRef.current && recorder.state === "recording") {
                try { recognition.start(); } catch {}
              }
            }, 250);
          }
        };
        recognitionRef.current = recognition;
        try { recognition.start(); } catch {
          transcriptionFailed = true;
          setVoiceError("Live transcription could not start, but audio recording is still running. Stop when you finish, then enter your transcript below.");
        }
      } else {
        setVoiceError("Live English transcription is not available in this browser. Audio is recording; enter your transcript after you stop.");
      }
    } catch (recordError) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setVoiceError(recordError.name === "NotAllowedError" ? "Microphone permission was denied. Allow microphone access in your browser and try again." : "Could not start recording. Check your microphone and try again.");
    }
  }

  async function saveVoiceTake(index) {
    const draft = voiceDrafts[index];
    const transcript = (transcriptDrafts[index] || "").trim();
    if (!draft) return setVoiceError("Record an answer before saving this take.");
    if (transcript.length < 20) return setVoiceError("The transcript needs at least 20 characters. Correct it above or record a longer answer.");
    if (draft.blob.size > 2 * 1024 * 1024) return setVoiceError("This recording is over 2 MB. Record a shorter answer and save again.");
    setSavingTakeIndex(index);
    setVoiceError("");
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
        reader.onerror = () => reject(new Error("Could not read this recording."));
        reader.readAsDataURL(draft.blob);
      });
      const saved = await api("/interview-recordings", {
        method: "POST",
        body: { role, question_set_id: questionSet[0].set_id, question_index: index, question_text: questionSet[index].question, transcript, mime_type: draft.mimeType, duration_seconds: draft.durationSeconds, audio_base64: dataUrl },
      });
      const take = { ...saved, duration_seconds: draft.durationSeconds, audioUrl: draft.url };
      setSavedTakes((current) => ({ ...current, [index]: [...(current[index] || []), take] }));
      setAnswers((current) => ({ ...current, [index]: transcript }));
      setVoiceDrafts((current) => ({ ...current, [index]: null }));
      setTranscriptDrafts((current) => ({ ...current, [index]: "" }));
      toast(`Voice take ${saved.take_number} saved for question ${index + 1}.`);
    } catch (saveError) {
      setVoiceError(saveError.message);
    } finally {
      setSavingTakeIndex(null);
    }
  }

  async function loadSavedAudio(recordingId) {
    if (audioUrls[recordingId]) return;
    setLoadingRecordingId(recordingId);
    setVoiceError("");
    try {
      const response = await fetch(`/api/interview-recordings/${recordingId}/audio`, { credentials: "same-origin" });
      if (!response.ok) throw new Error("Could not load this saved voice recording.");
      const url = URL.createObjectURL(await response.blob());
      objectUrlsRef.current.add(url);
      setAudioUrls((current) => ({ ...current, [recordingId]: url }));
    } catch (loadError) {
      setVoiceError(loadError.message);
    } finally {
      setLoadingRecordingId(null);
    }
  }

  function updateArea(event) {
    const nextArea = event.target.value;
    setArea(nextArea);
    setTechnology(visibleAreas[nextArea]?.technologies?.[0]?.id || "");
    setFocusTopic(visibleAreas[nextArea]?.technologies?.[0]?.topics?.[0]?.id || "");
    setQuestionSet([]);
    setAnswers({});
    setResult(null);
    setError("");
  }

  async function generateQuestions(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const generated = await api(`/interview-questions/${role}`, {
        method: "POST",
        body: { area, technology, focus_topic: focusTopic, count: Number(count), difficulty },
      });
      setQuestionSet(generated);
      setAnswers(Object.fromEntries(generated.map((_, index) => [index, ""])));
      setSavedTakes({});
      setVoiceDrafts({});
      setTranscriptDrafts({});
      if (generated[0]?.warning) toast("Gemini unavailable; the local practice question bank is ready.");
      else if (generated[0]?.source?.startsWith("gemini:")) toast("Fresh Gemini practice questions are ready.");
      else toast("Local practice questions are ready.");
    } catch (requestError) {
      setError(interviewError(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function submitAssessment(event) {
    event.preventDefault();
    if (!questionSet.length || answeredCount !== questionSet.length) {
      setError("Save an English voice take for every question before submitting the set.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const reviewed = await api("/interview-assessments", {
        method: "POST",
        body: {
          role,
          area,
          technology,
          focus_topic: focusTopic,
          difficulty,
          question_set_id: questionSet[0].set_id,
          assessment_id: crypto.randomUUID(),
          responses: questionSet.map((_, index) => ({ question_index: index, answer: answers[index].trim() })),
        },
      });
      setResult(reviewed);
      await refresh();
      toast(reviewed.source?.startsWith("gemini:") ? "Gemini reviewed your answers and saved your practice focus." : "Local checklist review saved to your dashboard.");
    } catch (requestError) {
      setError(interviewError(requestError));
    } finally {
      setBusy(false);
    }
  }

  const selectedTechnology = technologies.find((item) => item.id === technology)?.label || technology;

  return <>
    <PageHeading eyebrow="CAREER-READY PRACTICE" title="Interview practice" description="Answer each question by speaking in English. Save multiple voice takes, then review your transcripts and practice feedback.">
      <Button className="secondary" onClick={() => go("settings")}>AI settings</Button>
    </PageHeading>

    {voiceError && <p className="form-error interview-voice-error" role="alert">{voiceError}</p>}

    {usingFallbackAreas && <div className="notice interview-backend-notice" role="status"><AlertCircle size={17} /> Dropdown options are available, but the Python server needs a restart before question generation uses the new role and topic flow.</div>}

    <div className="interview-modern-layout interview-batch-layout">
      <section className="panel interview-room-card">
        <div className="interview-room-header">
          <div className="interview-room-heading"><span className="interview-room-icon"><MessageSquare size={20} /></span><div><span className="eyebrow">YOUR PRACTICE ROOM</span><h2>{roleName}</h2></div></div>
          <span className={`interview-source-chip ${data.ai?.configured ? "ai" : "local"}`}><span />{data.ai?.configured ? `Gemini ready Â· ${data.ai.model}` : "Local practice available"}</span>
        </div>

        <form className="interview-modern-form" onSubmit={questionSet.length ? submitAssessment : generateQuestions}>
          <div className="interview-role-source"><Target size={17} /><div><span>Career role from your profile</span><strong>{roleName}</strong></div><button type="button" onClick={() => go("profile")}>Edit profile</button></div>

          <div className="interview-batch-controls">
            <label className="field"><span>Development area</span><select value={area} onChange={updateArea} required disabled={questionSet.length > 0}>{Object.entries(visibleAreas).map(([id, item]) => <option key={id} value={id}>{item.label}</option>)}</select></label>
            <label className="field"><span>Language or technology</span><select value={technology} onChange={(event) => { const next = technologies.find((item) => item.id === event.target.value); setTechnology(event.target.value); setFocusTopic(next?.topics?.[0]?.id || ""); setQuestionSet([]); setAnswers({}); setResult(null); }} required disabled={questionSet.length > 0}>{technologies.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
            <label className="field"><span>Focus topic</span><select value={focusTopic} onChange={(event) => { setFocusTopic(event.target.value); setQuestionSet([]); setAnswers({}); setResult(null); }} required disabled={questionSet.length > 0}>{topicOptions.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
            <label className="field"><span>Difficulty level</span><select value={difficulty} onChange={(event) => setDifficulty(event.target.value)} disabled={questionSet.length > 0}><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label>
            <label className="field"><span>Number of questions (5â€“20)</span><input type="number" min="5" max="20" value={count} onChange={(event) => setCount(Math.max(5, Math.min(20, Number(event.target.value) || 5)))} disabled={questionSet.length > 0} /></label>
            {questionSet.length > 0 && <button type="button" className="button secondary interview-regenerate" disabled={recordingIndex !== null || savingTakeIndex !== null} onClick={() => { setQuestionSet([]); setAnswers({}); setSavedTakes({}); setVoiceDrafts({}); setTranscriptDrafts({}); setResult(null); setVoiceError(""); }}>Change set</button>}
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}
          {questionSet[0]?.warning && <div className="interview-fallback-notice" role="status"><AlertCircle size={17} /><p>{questionSet[0].warning}</p></div>}

          {!questionSet.length ? <div className="interview-generate-row"><Button icon={Sparkles} busy={busy} type="submit">Generate {count} questions</Button></div> : <>
            <div className="interview-set-summary"><div><span className="eyebrow">QUESTION SET Â· {difficulty.toUpperCase()}</span><strong>{areaLabel(areas, area)} Â· {selectedTechnology} Â· {topicOptions.find((item) => item.id === focusTopic)?.label}</strong></div><span>{questionSet.length} questions in this set</span></div>
            <div className="interview-generated-list">{questionSet.map((item, index) => <article className="interview-question-entry" key={`${item.set_id}-${item.index}`}>
              <div className="interview-question-entry-heading"><span>Question {index + 1}</span><span className={`interview-source-chip ${item.source?.startsWith("gemini:") ? "ai" : "local"}`}><span />{item.source?.startsWith("gemini:") ? "Gemini question" : "Local question"}</span></div>
              <h3>{item.question}</h3>
              <div className="interview-voice-module">
                <span className="eyebrow"><Headphones size={14} /> ENGLISH VOICE ANSWER</span>
                <div className="interview-voice-controls">
                  {recordingIndex === index ? <Button type="button" className="danger-button" icon={Square} onClick={stopRecording}>Stop recording</Button> : <Button type="button" className="secondary" icon={savedTakes[index]?.length || voiceDrafts[index] ? RotateCcw : Mic} disabled={recordingIndex !== null || savingTakeIndex !== null || busy} onClick={() => startRecording(index)}>{savedTakes[index]?.length || voiceDrafts[index] ? "Record again" : "Start recording"}</Button>}
                  {voiceDrafts[index] && <><VoiceAudioPlayer src={voiceDrafts[index].url} durationHint={voiceDrafts[index].durationSeconds} /><Button type="button" icon={Save} busy={savingTakeIndex === index} disabled={recordingIndex !== null || savingTakeIndex !== null} onClick={() => saveVoiceTake(index)}>Save this take</Button></>}
                </div>
                {recordingIndex === index && <p className="interview-recording-status"><span /> Recording audio. Click Stop recording when you finish; English transcription runs separately.</p>}
                {recordingIndex === index && transcriptDrafts[index] && <div className="interview-transcript-preview"><strong>Live English transcript</strong><p>{transcriptDrafts[index]}</p></div>}
                {voiceDrafts[index] && <label className="interview-transcript-edit"><span>Review or correct the transcript before saving</span><textarea rows={4} maxLength={5000} value={transcriptDrafts[index] || ""} onChange={(event) => { transcriptRef.current = event.target.value; setTranscriptDrafts((current) => ({ ...current, [index]: event.target.value })); }} placeholder="Type what you said if live transcription did not work." /></label>}
                {savedTakes[index]?.length > 0 ? <details className="interview-saved-takes" open><summary>{savedTakes[index].length} saved voice {savedTakes[index].length === 1 ? "take" : "takes"} Â· latest saved take will be reviewed</summary>{savedTakes[index].map((take) => <div className="interview-saved-take" key={take.id}><div><strong>Take {take.take_number}</strong><p>{take.transcript}</p></div><VoiceAudioPlayer src={take.audioUrl} durationHint={take.duration_seconds} /></div>)}</details> : <p className="interview-answer-counter">Record your answer, review its transcript, then save the take. You can save multiple takes for every question.</p>}
              </div>
            </article>)}</div>
            <div className="interview-privacy-hint"><LockKeyhole size={15} /><span>Saved voice clips stay in your account workspace. English transcripts are sent for Gemini feedback only after known name, email and phone patterns are removed. Browser speech recognition may process audio according to its provider; do not include personal details.</span></div>
            <div className="interview-submit-row"><span>{answeredCount} of {questionSet.length} voice answers saved Â· AI feedback is guidance, not a verified exam grade.</span><Button icon={CheckCircle2} busy={busy} disabled={answeredCount !== questionSet.length} type="submit">Submit all answers for review</Button></div>
          </>}
        </form>
      </section>

    </div>

    {result && <section className="panel interview-feedback-modern interview-batch-result" aria-live="polite">
      <div className="panel-heading"><div><span className="eyebrow">YOUR PRACTICE REVIEW</span><h2>What to strengthen next</h2><p>{result.difficulty || difficulty} Â· {sourceLabel(result.source)} Â· {result.area} Â· {result.technology} Â· {result.focus_topic}</p></div><span className={`interview-source-chip ${result.source?.startsWith("gemini:") ? "ai" : "local"}`}><span />{result.source?.startsWith("gemini:") ? "AI-guided review" : "Local checklist"}</span></div>
      <div className="interview-feedback-body">
        {result.warning && <div className="interview-fallback-notice"><AlertCircle size={17} /><p>{result.warning}</p></div>}
        <div className="interview-overall-focus"><Sparkles size={19} /><div><strong>Overall practice focus</strong><p>{result.overall_focus}</p></div></div>
        <div className="interview-batch-review-list">{result.reviews.map((review) => <article className="interview-batch-review" key={review.question_index}>
          <span className="eyebrow">QUESTION {review.question_index + 1}</span><h3>{review.question}</h3>
          {review.recordings?.length > 0 && <div className="interview-review-recordings"><strong><Volume2 size={15} /> Saved voice takes</strong>{review.recordings.map((take) => <SavedVoiceClip key={take.id} take={take} url={audioUrls[take.id]} loading={loadingRecordingId === take.id} onLoad={loadSavedAudio} />)}</div>}
          <div className="interview-feedback-grid"><section className="interview-feedback-section"><h4><CheckCircle2 size={15} /> Concepts covered</h4><div className="tags">{review.covered?.length ? review.covered.map((tag) => <span key={tag}>{tag}</span>) : <p>No clear concepts identified yet; compare your answer with the reference.</p>}</div></section>
            <section className="interview-feedback-section missing"><h4><Target size={15} /> Topics to practise</h4><div className="tags">{review.missing?.length ? review.missing.map((tag) => <span key={tag}>{tag}</span>) : <p>No major missing topic was flagged. Keep practising clear explanations.</p>}</div></section></div>
          {review.note && <div className="interview-improvement-tip"><Lightbulb size={16} /><div><strong>How to improve</strong><p>{review.note}</p></div></div>}
          {review.reference && <details className="interview-reference-answer"><summary>View reference answer</summary><p>{review.reference}</p></details>}
        </article>)}</div>
        <p className="interview-disclosure"><CircleHelp size={15} />This review highlights practice areas. It does not change the Python-calculated skill score; use assessments and evidence for that.</p>
        <Button className="secondary" onClick={() => go("dashboard")}>View dashboard practice focus</Button>
      </div>
    </section>}

    <section className="interview-history-launch"><div><strong>Interview history</strong><span>{historyGroups.length} saved {historyGroups.length === 1 ? "set" : "sets"}</span></div><Button className="secondary" onClick={() => { setSelectedHistoryId(null); setHistoryOpen(true); }}>View interview history</Button></section>
    {historyOpen && <Modal title="Interview history" close={() => { setHistoryOpen(false); setSelectedHistoryId(null); }} wide className="interview-history-modal">
      <div className="interview-history-modal-body">
        {!historyGroups.length ? <Empty icon={Clock3} title="No saved interview sets" description="Generate a question set, save your answers and submit them for review." /> : <div className="interview-history-set-list">{historyGroups.map((group) => {
          const focusedTopics = [...new Set(group.rows.flatMap((row) => row.feedback?.missing || []))];
          const coveredTopics = [...new Set(group.rows.flatMap((row) => row.feedback?.covered || []))];
          return <article className="interview-history-set" key={group.id}>
            <span className="interview-history-set-main"><strong>{group.feedback.area || group.feedback.track || "Interview practice"} · {group.feedback.technology || group.feedback.topic || "General"}</strong><span>{group.feedback.focus_topic || "General topic"} · {(group.feedback.difficulty || "intermediate").replace(/^./, (letter) => letter.toUpperCase())} · {group.rows.length} questions</span><span className="interview-history-set-focus"><b>Topics covered:</b> {coveredTopics.length ? coveredTopics.slice(0, 4).join(", ") : group.feedback.focus_topic || "See questions"}</span><span className="interview-history-set-focus"><b>Practise:</b> {focusedTopics.length ? focusedTopics.slice(0, 4).join(", ") : "Review your answers"}{focusedTopics.length > 4 ? `, +${focusedTopics.length - 4} more` : ""}</span></span>
            <div className="interview-history-set-meta"><span>{sourceLabel(group.feedback.source)}<br />{formatDate(group.date)}</span><Button className="secondary" onClick={() => setSelectedHistoryId(group.id)}>View questions</Button></div>
          </article>;
        })}</div>}
      </div>
    </Modal>}
    {selectedHistoryId && <Modal title="Interview questions" close={() => setSelectedHistoryId(null)} wide className="interview-history-modal interview-question-overlay">
      <div className="interview-history-modal-body">
        {(() => {
          const group = historyGroups.find((item) => item.id === selectedHistoryId);
          if (!group) return <Empty title="Interview set not found" description="Close this overlay and reopen the set from history." />;
          const coveredTopics = [...new Set(group.rows.flatMap((row) => row.feedback?.covered || []))];
          const focusedTopics = [...new Set(group.rows.flatMap((row) => row.feedback?.missing || []))];
          return <div className="interview-history-detail">
            <div className="interview-history-detail-heading"><span>{group.feedback.area || group.feedback.track || "Interview practice"} · {group.feedback.technology || group.feedback.topic || "General"}</span><h2>{group.feedback.focus_topic || "Interview question set"}</h2><p>{(group.feedback.difficulty || "intermediate").replace(/^./, (letter) => letter.toUpperCase())} level · {group.rows.length} questions · {formatDate(group.date)} · {sourceLabel(group.feedback.source)}</p></div>
            <div className="interview-history-topic-summary"><section><strong>Topics covered</strong><div>{coveredTopics.length ? coveredTopics.map((topic) => <span key={topic}>{topic}</span>) : <span>{group.feedback.focus_topic || "Topic-specific questions"}</span>}</div></section><section><strong>Topics to practise</strong><div>{focusedTopics.length ? focusedTopics.map((topic) => <span key={topic}>{topic}</span>) : <span>No missing topics recorded</span>}</div></section></div>
            <div className="interview-history-detail-questions">{[...group.rows].sort((a, b) => a.question_index - b.question_index).map((row, index) => <article key={row.id}><span className="eyebrow">QUESTION {index + 1}</span><h3>{row.feedback.question || `Question ${index + 1}`}</h3><section><strong>Your answer</strong><p>{row.answer || "No transcript was saved for this answer."}</p></section>{row.feedback.recordings?.length > 0 && <div className="interview-history-recordings"><strong>Saved voice takes</strong>{row.feedback.recordings.map((take) => <SavedVoiceClip key={take.id} take={take} url={audioUrls[take.id]} loading={loadingRecordingId === take.id} onLoad={loadSavedAudio} />)}</div>}<div className="interview-history-topic-summary per-question"><section><strong>Covered</strong><div>{row.feedback.covered?.length ? row.feedback.covered.map((topic) => <span key={topic}>{topic}</span>) : <span>Not recorded</span>}</div></section><section><strong>Practise</strong><div>{row.feedback.missing?.length ? row.feedback.missing.map((topic) => <span key={topic}>{topic}</span>) : <span>No missing topic flagged</span>}</div></section></div>{row.feedback.note && <p className="interview-history-note">{row.feedback.note}</p>}{row.feedback.reference && <details className="interview-reference-answer"><summary>Reference answer</summary><p>{row.feedback.reference}</p></details>}</article>)}</div>
          </div>;
        })()}
      </div>
    </Modal>}
  </>;
}
