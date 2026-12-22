import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  AlertCircle,
  BookOpenCheck,
  Check,
  CheckCircle2,
  Clock3,
  FileText,
  ListChecks,
  Lightbulb,
  MessageCircle,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { Button, Empty, Modal, PageHeading, SkillIcon } from "../components/ui";
import { api } from "../lib/api";
import { formatDate } from "../lib/format";

function average(scores = {}) {
  const values = Object.values(scores).filter(Number.isFinite);
  return values.length ? Math.round(values.reduce((sum, n) => sum + n, 0) / values.length) : 0;
}

const ROLE_ASSESSMENT_DEFAULTS = {
  "python-developer": ["web-development", "backend", "python"],
  "backend-developer": ["web-development", "backend", "python"],
  "nodejs-developer": ["web-development", "backend", "nodejs"],
  "frontend-developer": ["web-development", "frontend", "react"],
  "full-stack-developer": ["web-development", "full-stack", "mern"],
  "cloud-engineer": ["cloud-devops", "cloud-computing", "aws"],
  "devops-engineer": ["cloud-devops", "devops", "docker"],
  "system-administrator": ["cloud-devops", "system-administration", "linux-admin"],
  "data-analyst": ["data-science-ai", "data-science", "pandas"],
  "data-scientist": ["data-science-ai", "data-science", "pandas"],
  "machine-learning-engineer": ["data-science-ai", "machine-learning", "scikit-learn"],
  "deep-learning-engineer": ["data-science-ai", "deep-learning", "pytorch"],
  "nlp-engineer": ["data-science-ai", "nlp", "nlp-core"],
  "android-developer": ["mobile-development", "android", "kotlin"],
  "ios-developer": ["mobile-development", "ios", "swift"],
  "cross-platform-developer": ["mobile-development", "cross-platform", "flutter"],
  "cybersecurity-analyst": ["cybersecurity", "network-security", "network-defense"],
  "ethical-hacker": ["cybersecurity", "ethical-hacking", "ethical-hacking"],
  "network-security-engineer": ["cybersecurity", "network-security", "network-defense"],
  "web-application-security-engineer": ["cybersecurity", "web-app-security", "web-security"],
  "database-engineer": ["database", "sql", "postgresql"],
  "sql-developer": ["database", "sql", "mysql"],
  "nosql-database-engineer": ["database", "nosql", "mongodb"],
  "automation-engineer": ["automation-scripting", "python-automation", "python-automation"],
  "shell-scripting-engineer": ["automation-scripting", "shell-scripting", "bash"],
  "test-automation-engineer": ["automation-scripting", "test-automation", "playwright"],
};

const PUZZLE_KIND_LABELS = ["Sequence builder", "Predict the output", "Fill the missing idea", "Debug the line", "Match the pairs", "Classify the examples", "Trace the steps", "Choose a design move"];
const PUZZLE_KINDS = ["sequence", "predict_output", "fill_blank", "debug_line", "match_pairs", "classify", "trace_steps", "decision"];
const PUZZLE_INSTRUCTIONS = {
  sequence: "Arrange the items in the correct order.",
  predict_output: "Choose the result produced by the example.",
  fill_blank: "Choose the term that completes the example.",
  debug_line: "Select the line that causes the issue.",
  match_pairs: "Match each item with its description.",
  classify: "Choose a category for each example.",
  trace_steps: "Choose the result at each point.",
  decision: "Choose the best action for this scenario.",
};

function normalizeAssessmentLessonPack(pack) {
  const lesson = pack?.lesson;
  if (!Array.isArray(lesson?.steps) || lesson.steps.length === 0) throw new Error("The lesson response was incomplete. Restart the backend and generate the lesson again.");
  const steps = lesson.steps.map((step) => {
    const diagramNodes = Array.isArray(step.diagram_nodes) && step.diagram_nodes.length >= 2 ? step.diagram_nodes : ["Understand the input", `Apply ${pack.focus_topic_label || "the topic"}`, "Check the result"];
    const diagramTitle = step.diagram_title || "Concept flow";
    let puzzle = step.puzzle;
    if (!puzzle && step.checkpoint?.options?.length >= 2) {
      puzzle = { kind: "predict_output", puzzle_index: 1, prompt: step.checkpoint.question || "Choose the best answer.", items: [], choices: step.checkpoint.options, correct_answer: [step.checkpoint.correct ?? 0], hint: "Review the concept and example above, then try again.", feedback: step.checkpoint.feedback || "Compare your choice with the explanation above." };
    }
    if (!puzzle) {
      const items = [...diagramNodes].reverse();
      puzzle = { kind: "sequence", puzzle_index: 0, prompt: "Arrange the steps to match the diagram flow.", items, choices: [], correct_answer: items.map((_, index) => items.length - index - 1), hint: "Use the order shown in the diagram as a clue.", feedback: "The steps now follow the concept flow shown above." };
    }
    const inferredKind = puzzle.kind || (Array.isArray(puzzle.pieces) ? "sequence" : "predict_output");
    const kindIndex = PUZZLE_KINDS.indexOf(inferredKind);
    const puzzleIndex = kindIndex >= 0 ? kindIndex : 0;
    const items = Array.isArray(puzzle.items) ? puzzle.items : Array.isArray(puzzle.pieces) ? puzzle.pieces : [];
    const choices = Array.isArray(puzzle.choices) ? puzzle.choices : [];
    let correctAnswer = Array.isArray(puzzle.correct_answer) ? puzzle.correct_answer : Array.isArray(puzzle.correct_order) ? puzzle.correct_order : [];
    if (!correctAnswer.length && puzzle.kind === "sequence") correctAnswer = items.map((_, index) => index);
    if (!correctAnswer.length && choices.length) correctAnswer = [0];
    return { ...step, concept: step.concept || `This lesson focuses on ${pack.focus_topic_label || "the selected topic"}. Review the key idea and use the example to understand it.`, example: step.example || `Try a small example of ${pack.focus_topic_label || "the selected topic"} in ${pack.technology_label || "the selected technology"}.`, example_output: step.example_output || "Follow the example and check the result shown by the program.", example_explanation: step.example_explanation || "Read the input, follow the operation, then compare the displayed result with what you expected.", key_takeaways: Array.isArray(step.key_takeaways) && step.key_takeaways.length ? step.key_takeaways : [`The selected topic is ${pack.focus_topic_label || "the lesson focus"}.`, "Trace the example input through each step.", "Check the result against the expected behavior."], diagram_title: diagramTitle, diagram_nodes: diagramNodes, puzzle: { ...puzzle, kind: inferredKind, puzzle_index: puzzleIndex, prompt: puzzle.prompt || "Try the activity using the visual guide.", items, choices, correct_answer: correctAnswer, hint: puzzle.hint || "Use the lesson diagram and example as a clue.", feedback: puzzle.feedback || "Compare this answer with the visual explanation above." } };
  });
  return { ...pack, lesson: { ...lesson, steps } };
}

function resolveRoleAssessmentSelection(role, domains) {
  const preferred = ROLE_ASSESSMENT_DEFAULTS[role];
  const area = domains[preferred?.[0]] ? preferred[0] : Object.keys(domains)[0];
  const tracks = domains[area]?.tracks || [];
  const track = tracks.find((item) => item.id === preferred?.[1]) || tracks[0];
  const technologies = track?.technologies || [];
  const technology = technologies.find((item) => item.id === preferred?.[2]) || technologies[0];
  return { area, track: track?.id || "", technology: technology?.id || "", focusTopic: technology?.topics?.[0]?.id || "" };
}

export default function Assessments({ data, refresh, toast }) {
  const [questions, setQuestions] = useState(null);
  const [answers, setAnswers] = useState({});
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [lessonPack, setLessonPack] = useState(null);
  const [lessonMode, setLessonMode] = useState("study");
  const [lessonStepIndex, setLessonStepIndex] = useState(0);
  const [lessonPuzzleOrders, setLessonPuzzleOrders] = useState({});
  const [lessonPuzzleSelections, setLessonPuzzleSelections] = useState({});
  const [lessonPuzzleResults, setLessonPuzzleResults] = useState({});
  const [tutorMessages, setTutorMessages] = useState([]);
  const [tutorInput, setTutorInput] = useState("");
  const [tutorBusy, setTutorBusy] = useState(false);
  const [tutorError, setTutorError] = useState("");
  const tutorEndRef = useRef(null);
  const [reviewDialog, setReviewDialog] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [submissionId, setSubmissionId] = useState("");
  const role = data.profile.role;
  const roleName = data.roles[role]?.name || role;
  const assessmentDomains = data.assessment_domains || {};
  const initialSelection = resolveRoleAssessmentSelection(role, assessmentDomains);
  const [area, setArea] = useState(initialSelection.area);
  const tracks = assessmentDomains[area]?.tracks || [];
  const [track, setTrack] = useState(initialSelection.track);
  const technologies = tracks.find((item) => item.id === track)?.technologies || [];
  const [technology, setTechnology] = useState(initialSelection.technology);
  const topics = technologies.find((item) => item.id === technology)?.topics || [];
  const [focusTopic, setFocusTopic] = useState(initialSelection.focusTopic);
  const [questionCount, setQuestionCount] = useState(10);
  const [questionSetId, setQuestionSetId] = useState("");
  const [questionSource, setQuestionSource] = useState("");
  const [questionWarning, setQuestionWarning] = useState("");
  const previousRole = useRef(role);
  useEffect(() => {
    if (previousRole.current === role) return;
    previousRole.current = role;
    const next = resolveRoleAssessmentSelection(role, assessmentDomains);
    setArea(next.area);
    setTrack(next.track);
    setTechnology(next.technology);
    setFocusTopic(next.focusTopic);
    setQuestions(null);
    setAnswers({});
    setQuestionSetId("");
    setQuestionSource("");
    setQuestionWarning("");
    setResult(null);
    resetLessonState();
  }, [role]);
  const attempts = data.attempts || [];
  const sortedAttempts = useMemo(() => [...attempts].sort((a, b) => new Date(a.created_at) - new Date(b.created_at)), [attempts]);
  const previousAttempt = sortedAttempts.filter((attempt) => attempt.role === role && attempt.id !== result?.id && (!result?.question_set_id || (attempt.assessment?.area === result.area && attempt.assessment?.track === result.track && attempt.assessment?.technology === result.technology && attempt.assessment?.focus_topic === result.focus_topic))).at(-1);
  const areaName = assessmentDomains[area]?.label || area;
  const trackName = tracks.find((item) => item.id === track)?.label || track;
  const technologyName = technologies.find((item) => item.id === technology)?.label || technology;
  const focusTopicName = topics.find((item) => item.id === focusTopic)?.label || focusTopic;

  function resetLessonState() {
    setLessonPack(null); setLessonMode("study"); setLessonStepIndex(0); setLessonPuzzleOrders({}); setLessonPuzzleSelections({}); setLessonPuzzleResults({});
    setTutorMessages([]); setTutorInput(""); setTutorError("");
  }

  function changeArea(nextArea) {
    const nextTrack = assessmentDomains[nextArea]?.tracks?.[0];
    const nextTechnology = nextTrack?.technologies?.[0];
    setArea(nextArea);
    setTrack(nextTrack?.id || "");
    setTechnology(nextTechnology?.id || "");
    setFocusTopic(nextTechnology?.topics?.[0]?.id || "");
    resetLessonState();
    setResult(null);
  }

  function changeTrack(nextTrackId) {
    const nextTechnology = tracks.find((item) => item.id === nextTrackId)?.technologies?.[0];
    setTrack(nextTrackId);
    setTechnology(nextTechnology?.id || "");
    setFocusTopic(nextTechnology?.topics?.[0]?.id || "");
    resetLessonState();
    setResult(null);
  }

  function changeTechnology(nextId) {
    const nextTechnology = technologies.find((item) => item.id === nextId);
    setTechnology(nextId);
    setFocusTopic(nextTechnology?.topics?.[0]?.id || "");
    resetLessonState();
    setResult(null);
  }

  function changeFocusTopic(nextTopicId) {
    setFocusTopic(nextTopicId);
    resetLessonState();
    setResult(null);
  }

  async function startLearning() {
    setBusy(true);
    setError("");
    setQuestionWarning("");
    try {
      const response = await api(`/assessment-lessons/${role}`, {
        method: "POST",
        body: { area, track, technology, focus_topic: focusTopic },
      });
      const pack = normalizeAssessmentLessonPack(response);
      setLessonMode("study");
      setLessonPack(pack);
      setLessonStepIndex(0);
      setLessonPuzzleOrders(Object.fromEntries(pack.lesson.steps.map((item, stepIndex) => [stepIndex, item.puzzle.kind === "sequence" ? item.puzzle.items.map((_, pieceIndex) => pieceIndex) : []])));
      setLessonPuzzleSelections(Object.fromEntries(pack.lesson.steps.map((item, stepIndex) => [stepIndex, item.puzzle.items.map(() => null)])));
      setLessonPuzzleResults({});
      setTutorMessages([]);
      setTutorInput("");
      setTutorError("");
      setQuestions(null);
      setResult(null);
      if (pack.warning) toast(pack.source?.startsWith("gemini:") ? "A local lesson is ready because Gemini was unavailable." : "Local guided lesson ready.");
      else toast("Your interactive Gemini lesson is ready.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function startQuiz() {
    setBusy(true);
    setError("");
    setQuestionWarning("");
    try {
      const set = await api(`/questions/${role}`, {
        method: "POST",
        body: { area, track, technology, focus_topic: focusTopic, count: questionCount },
      });
      setQuestions(set.questions);
      setQuestionSetId(set.question_set_id);
      setQuestionSource(set.source);
      setQuestionWarning(set.warning || "");
      setAnswers({});
      setIndex(0);
      setResult(null);
      setSubmissionId(crypto.randomUUID());
      resetLessonState();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const response = await api("/assessment-attempts", {
        method: "POST",
        body: { role, answers, submission_id: submissionId, question_set_id: questionSetId },
      });
      setResult(response);
      setQuestions(null);
      await refresh();
      toast("Assessment saved. Skill analysis and your progress have been updated.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function viewAssessment(attemptId) {
    setReviewDialog({ loading: true, data: null, error: "" });
    try {
      const detail = await api(`/assessment-attempts/${attemptId}`);
      setReviewDialog({ loading: false, data: detail, error: "" });
    } catch (requestError) {
      setReviewDialog({ loading: false, data: null, error: requestError.message });
    }
  }

  async function deleteAssessment() {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    try {
      await api(`/assessment-attempts/${deleteTarget.id}`, { method: "DELETE" });
      if (result?.id === deleteTarget.id) setResult(null);
      if (reviewDialog?.data?.id === deleteTarget.id) setReviewDialog(null);
      setDeleteTarget(null);
      await refresh();
      toast("Assessment attempt deleted. Skill analysis has been updated.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDeleteBusy(false);
    }
  }

  function movePuzzlePiece(stepIndex, currentOrder, position, direction) {
    const target = position + direction;
    if (target < 0 || target >= currentOrder.length) return;
    const next = [...currentOrder];
    [next[position], next[target]] = [next[target], next[position]];
    setLessonPuzzleOrders((current) => ({ ...current, [stepIndex]: next }));
    setLessonPuzzleResults((current) => ({ ...current, [stepIndex]: null }));
  }

  function checkLessonPuzzle(stepIndex, puzzle) {
    let correct = false;
    const answerKey = Array.isArray(puzzle.correct_answer) ? puzzle.correct_answer : [];
    if (puzzle.kind === "sequence") {
      const order = lessonPuzzleOrders[stepIndex] || [];
      correct = answerKey.length > 0 && order.length === answerKey.length && order.every((value, index) => value === answerKey[index]);
    } else if (puzzle.kind === "debug_line") {
      correct = answerKey.length > 0 && lessonPuzzleSelections[stepIndex]?.[0] === answerKey[0];
    } else if (["match_pairs", "classify", "trace_steps"].includes(puzzle.kind)) {
      const selections = lessonPuzzleSelections[stepIndex] || [];
      correct = answerKey.length > 0 && selections.length === answerKey.length && selections.every((value, index) => value === answerKey[index]);
    } else {
      correct = answerKey.length > 0 && lessonPuzzleSelections[stepIndex]?.[0] === answerKey[0];
    }
    setLessonPuzzleResults((current) => ({ ...current, [stepIndex]: correct }));
  }

  function selectPuzzleAnswer(stepIndex, itemIndex, answerIndex) {
    setLessonPuzzleSelections((current) => {
      const selections = [...(current[stepIndex] || [])];
      selections[itemIndex] = Number(answerIndex);
      return { ...current, [stepIndex]: selections };
    });
    setLessonPuzzleResults((current) => ({ ...current, [stepIndex]: null }));
  }

  async function askTopicTutor(event) {
    event?.preventDefault();
    const question = tutorInput.trim();
    if (!question || tutorBusy) return;
    const nextMessages = [...tutorMessages, { role: "user", content: question }].slice(-8);
    setTutorMessages(nextMessages);
    setTutorInput("");
    setTutorBusy(true);
    setTutorError("");
    try {
      const lessonContext = JSON.stringify({ title: lessonPack.lesson.title, opening: lessonPack.lesson.opening, steps: lessonPack.lesson.steps.map(({ title, concept, example, example_output, example_explanation, key_takeaways, diagram_title, diagram_nodes }) => ({ title, concept, example, example_output, example_explanation, key_takeaways, diagram_title, diagram_nodes })) }).slice(0, 5800);
      const response = await api(`/assessment-tutor/${role}`, { method: "POST", body: { area, track, technology, focus_topic: focusTopic, lesson_context: lessonContext, messages: nextMessages } });
      setTutorMessages((current) => [...current, { role: "assistant", content: response.answer, source: response.source, warning: response.warning }].slice(-10));
    } catch (requestError) {
      setTutorError(requestError.message);
    } finally {
      setTutorBusy(false);
    }
  }

  useEffect(() => { tutorEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [tutorMessages, tutorBusy]);

  if (lessonPack) {
    const lesson = lessonPack.lesson;
    const step = lesson.steps[lessonStepIndex];
    const puzzle = step.puzzle;
    const pieceOrder = lessonPuzzleOrders[lessonStepIndex] || puzzle.items.map((_, itemIndex) => itemIndex);
    const puzzleResult = lessonPuzzleResults[lessonStepIndex];
    const puzzlePassed = puzzleResult === true;
    const puzzleSelections = lessonPuzzleSelections[lessonStepIndex] || [];
    const correctAnswer = Array.isArray(puzzle.correct_answer) ? puzzle.correct_answer : [];
    const puzzleInstruction = PUZZLE_INSTRUCTIONS[puzzle.kind] || "Complete the activity using the lesson example.";
    const puzzleReady = puzzle.kind === "sequence" || (puzzle.kind === "debug_line" ? puzzleSelections[0] !== null && puzzleSelections[0] !== undefined : puzzleSelections.length === correctAnswer.length && correctAnswer.length > 0 && puzzleSelections.every((answer) => answer !== null && answer !== undefined));
    const lessonProgress = Math.round(((lessonStepIndex + 1) / lesson.steps.length) * 100);
    const lastLessonStep = lessonStepIndex === lesson.steps.length - 1;
    const studying = lessonMode === "study";
    return (
      <>
        <PageHeading eyebrow={studying ? "LEARN THE TOPIC FIRST" : "NOW TRY THE PUZZLE QUIZ"} title={studying ? lesson.title : `${focusTopicName} · Puzzle quiz`} description={`${areaName} · ${trackName} · ${technologyName} · ${focusTopicName}`}>
          <Button className="secondary" onClick={() => { resetLessonState(); setError(""); }}>Change topic</Button>
        </PageHeading>
        <div className="assessment-lesson-workspace">
          <section className="panel assessment-lesson-panel">
            <div className="assessment-lesson-topline"><span className={`interview-source-chip ${lessonPack.source?.startsWith("gemini:") ? "ai" : "local"}`}><span />{lessonPack.source?.startsWith("gemini:") ? `Gemini lesson · ${lessonPack.source.slice(7)}` : "Local topic guide"}</span><span>{studying ? "Lesson" : "Puzzle"} {lessonStepIndex + 1} of {lesson.steps.length}</span></div>
            <div className="assessment-lesson-progress"><i style={{ width: `${lessonProgress}%` }} /></div>
            {lessonPack.warning && <div className="assessment-warning" role="status"><AlertCircle size={18} /><span>{lessonPack.warning}</span></div>}
            {studying && lessonStepIndex === 0 && <div className="assessment-lesson-opening"><span className="eyebrow">WHAT YOU WILL LEARN</span><p>{lesson.opening}</p></div>}
            <article className="assessment-lesson-step">
              {studying ? <>
              <span className="assessment-lesson-step-number">LESSON {String(lessonStepIndex + 1).padStart(2, "0")}</span>
              <h2>{step.title}</h2>
              <div className="assessment-lesson-concept"><span className="eyebrow">TOPIC THEORY · {focusTopicName}</span><p>{step.concept}</p></div>
              <div className="assessment-lesson-example"><span className="eyebrow">WORKED EXAMPLE</span><pre>{step.example}</pre><div className="assessment-example-output"><span className="eyebrow">EXPECTED OUTPUT / RESULT</span><pre>{step.example_output}</pre></div><span className="eyebrow">LINE-BY-LINE EXPLANATION</span><p className="assessment-example-explanation">{step.example_explanation}</p></div>
              <section className="assessment-key-takeaways"><span className="eyebrow">REMEMBER THESE</span><ul>{step.key_takeaways.map((item, takeawayIndex) => <li key={takeawayIndex}><CheckCircle2 size={16} />{item}</li>)}</ul></section>
              <figure className="assessment-lesson-diagram" aria-label={step.diagram_title}>
                <span className="eyebrow">VISUAL GUIDE</span><figcaption>{step.diagram_title}</figcaption>
                <div className="assessment-diagram-flow" role="img" aria-label={step.diagram_nodes.join(" then ")}>
                  <svg className="assessment-diagram-svg" viewBox="0 0 800 92" role="presentation" aria-hidden="true"><defs><linearGradient id={`lesson-gradient-${lessonStepIndex}`} x1="0" x2="1"><stop offset="0%" stopColor="#6385e5" /><stop offset="100%" stopColor="#8d78df" /></linearGradient></defs><line x1="60" y1="46" x2="740" y2="46" stroke="#b9c7e5" strokeWidth="3" />{step.diagram_nodes.map((node, nodeIndex) => { const x = 70 + nodeIndex * (660 / Math.max(1, step.diagram_nodes.length - 1)); return <g key={`visual-node-${nodeIndex}`}><circle cx={x} cy="46" r="25" fill={`url(#lesson-gradient-${lessonStepIndex})`} stroke="#fff" strokeWidth="5" /><text x={x} y="51" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="800">{nodeIndex + 1}</text></g>; })}</svg>
                  <div className="assessment-diagram-labels">{step.diagram_nodes.map((node, nodeIndex) => <div className="assessment-diagram-node" key={`diagram-label-${nodeIndex}`}><span>{String(nodeIndex + 1).padStart(2, "0")}</span><strong>{node}</strong></div>)}</div>
                </div>
              </figure>
              </> : <>
                <span className="assessment-lesson-step-number">PUZZLE {String(lessonStepIndex + 1).padStart(2, "0")}</span>
                <h2>{step.title} · Apply what you learned</h2>
                <div className="assessment-lesson-concept"><span className="eyebrow">QUICK THEORY RECAP</span><p>{step.concept}</p></div>
              <section className="assessment-puzzle-card">
                <div className="assessment-puzzle-heading"><span className="assessment-puzzle-icon"><Lightbulb size={19} /></span><div><span className="eyebrow">RANDOM PUZZLE #{puzzle.puzzle_index + 1} OF 8 · {PUZZLE_KIND_LABELS[puzzle.puzzle_index]}</span><h3>{puzzle.prompt}</h3></div></div>
                <p className="assessment-puzzle-instruction">{puzzleInstruction}</p>
                {puzzle.kind === "sequence" && <ol className="assessment-puzzle-tiles">{pieceOrder.map((itemIndex, position) => <li className="assessment-puzzle-tile" key={`${lessonStepIndex}-${itemIndex}`}><span className="assessment-puzzle-position">{position + 1}</span><strong>{puzzle.items[itemIndex]}</strong><div className="assessment-puzzle-move"><button type="button" aria-label={`Move ${puzzle.items[itemIndex]} up`} disabled={position === 0} onClick={() => movePuzzlePiece(lessonStepIndex, pieceOrder, position, -1)}>Up</button><button type="button" aria-label={`Move ${puzzle.items[itemIndex]} down`} disabled={position === pieceOrder.length - 1} onClick={() => movePuzzlePiece(lessonStepIndex, pieceOrder, position, 1)}>Down</button></div></li>)}</ol>}
                {["predict_output", "fill_blank", "decision"].includes(puzzle.kind) && <div className="assessment-puzzle-choice-list">{(puzzle.choices || []).map((choice, choiceIndex) => <button type="button" className={puzzleSelections[0] === choiceIndex ? "selected" : ""} key={choiceIndex} onClick={() => selectPuzzleAnswer(lessonStepIndex, 0, choiceIndex)}><span>{String.fromCharCode(65 + choiceIndex)}</span>{choice}</button>)}</div>}
                {puzzle.kind === "debug_line" && <div className="assessment-puzzle-code-lines">{(puzzle.items || []).map((line, lineIndex) => <button type="button" className={puzzleSelections[0] === lineIndex ? "selected" : ""} key={lineIndex} onClick={() => selectPuzzleAnswer(lessonStepIndex, 0, lineIndex)}><span>{String(lineIndex + 1).padStart(2, "0")}</span><code>{line}</code></button>)}</div>}
                {["match_pairs", "classify", "trace_steps"].includes(puzzle.kind) && <div className="assessment-puzzle-match-list">{(puzzle.items || []).map((item, itemIndex) => <label key={itemIndex}><span>{item}</span><select value={puzzleSelections[itemIndex] ?? ""} onChange={(event) => selectPuzzleAnswer(lessonStepIndex, itemIndex, event.target.value)}><option value="" disabled>Choose a match</option>{(puzzle.choices || []).map((choice, choiceIndex) => <option value={choiceIndex} key={choiceIndex}>{choice}</option>)}</select></label>)}</div>}
                <div className="assessment-puzzle-actions"><Button icon={CheckCircle2} disabled={!puzzleReady || puzzlePassed} onClick={() => checkLessonPuzzle(lessonStepIndex, puzzle)}>{puzzlePassed ? "Puzzle solved" : "Check my answer"}</Button>{!puzzlePassed && <button type="button" className="assessment-puzzle-hint" onClick={() => setLessonPuzzleResults((current) => ({ ...current, [lessonStepIndex]: "hint" }))}><Lightbulb size={15} /> Show a hint</button>}</div>
                {puzzleResult === "hint" && <p className="assessment-lesson-feedback">Hint: {puzzle.hint}</p>}
                {typeof puzzleResult === "boolean" && <p className={`assessment-lesson-feedback ${puzzlePassed ? "correct" : "wrong"}`}>{puzzlePassed ? puzzle.feedback : `Not quite yet. ${puzzle.hint}`}</p>}
              </section>
              </>}
            </article>
            {!studying && lastLessonStep && puzzlePassed && <div className="assessment-lesson-victory"><CheckCircle2 size={20} /><p>{lesson.victory}</p></div>}
            {!studying && lastLessonStep && puzzlePassed && <section className="assessment-count-after-lesson"><div><span className="eyebrow">READY FOR A KNOWLEDGE CHECK?</span><h3>Choose how many questions to practise</h3><p>Your answer key will be scored locally in Python.</p></div><label className="field"><span>Number of questions (5–20)</span><input type="number" min="5" max="20" value={questionCount} onChange={(event) => setQuestionCount(Math.max(5, Math.min(20, Number(event.target.value) || 5)))} disabled={busy} /></label><span className="assessment-count-time"><Clock3 size={16} />About {Math.max(5, Math.round(questionCount * 0.75))} minutes</span></section>}
            <div className="assessment-lesson-actions">
              <Button className="secondary" disabled={lessonStepIndex === 0 || busy} onClick={() => { setLessonPuzzleResults((current) => ({ ...current, [lessonStepIndex]: null })); setLessonStepIndex((current) => current - 1); }}>{studying ? "Previous lesson" : "Previous puzzle"}</Button>
              {studying ? (!lastLessonStep ? <Button disabled={busy} onClick={() => setLessonStepIndex((current) => current + 1)}>Next lesson</Button> : <Button icon={Lightbulb} disabled={busy} onClick={() => { setLessonMode("puzzle"); setLessonStepIndex(0); }}>Start puzzle quiz</Button>) : (!lastLessonStep ? <Button disabled={!puzzlePassed || busy} onClick={() => setLessonStepIndex((current) => current + 1)}>Next puzzle</Button> : <Button icon={ListChecks} busy={busy} disabled={!puzzlePassed} onClick={startQuiz}>Get assessment</Button>)}
            </div>
          </section>
          <aside className="panel assessment-topic-tutor">
            <div className="assessment-tutor-heading"><span className="assessment-tutor-icon"><MessageCircle size={19} /></span><div><span className="eyebrow">TOPIC STUDY BUDDY</span><h2>Ask about {technologyName}</h2></div></div>
            <p className="assessment-tutor-scope">This tutor focuses on <strong>{focusTopicName}</strong> in {technologyName}. Ask for another explanation, a simple example, or help with a lesson step.</p>
            <div className="assessment-tutor-thread" aria-live="polite">
              {!tutorMessages.length && <div className="assessment-tutor-welcome"><Sparkles size={18} /><p>Stuck on something? Ask a question about this topic and I’ll explain it in simpler steps.</p></div>}
              {tutorMessages.map((message, messageIndex) => <article className={`assessment-tutor-message ${message.role}`} key={`${message.role}-${messageIndex}`}><span className="assessment-tutor-sender">{message.role === "user" ? "You" : message.source?.startsWith("gemini:") ? `Gemini · ${message.source.slice(7)}` : "Local study hint"}</span><p>{message.content}</p>{message.warning && <small>{message.warning}</small>}</article>)}
              {tutorBusy && <div className="assessment-tutor-thinking"><span /><span /><span /> Tutor is thinking…</div>}
              <div ref={tutorEndRef} />
            </div>
            {tutorError && <p role="alert" className="form-error">{tutorError}</p>}
            <form className="assessment-tutor-form" onSubmit={askTopicTutor}><textarea value={tutorInput} onChange={(event) => setTutorInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); askTopicTutor(); } }} placeholder={`Ask about ${focusTopicName}…`} maxLength={1500} aria-label="Ask a question about this topic" /><Button icon={Send} busy={tutorBusy} disabled={!tutorInput.trim()}>Ask tutor</Button></form>
            <small className="assessment-tutor-privacy">Your question is sent to Gemini only when configured. Personal details are filtered before sending; a local hint appears if Gemini is unavailable.</small>
          </aside>
        </div>
      </>
    );
  }
  if (questions) {
    const current = questions[index];
    const answered = Object.keys(answers).length;
    const progress = Math.round((answered / questions.length) * 100);
    return (
      <>
        <PageHeading eyebrow="SKILL CHECK Â· IN PROGRESS" title={roleName} description={`${areaName} Â· ${trackName} Â· ${technologyName} Â· ${focusTopicName}. Choose the best answer and review each explanation when you finish.`} />
        <div className={`assessment-source-notice ${questionSource.startsWith("gemini:") ? "ai" : "local"}`}><span className="assessment-source-dot" />{questionSource.startsWith("gemini:") ? `Gemini generated Â· ${questionSource.slice(7)}. AI answer keys can be imperfect; review the explanations.` : "Local question bank. Questions may cover the broader skill, not every selected subtopic."}</div>
        {questionWarning && <div className="assessment-warning" role="status"><AlertCircle size={18} /><span>{questionWarning}</span></div>}
        <div className="assessment-layout assessment-live-layout">
          <section className="panel question-panel assessment-live-card">
            <div className="question-top">
              <span className="pill assessment-skill-pill"><SkillIcon skill={current.skill} />{data.skill_names[current.skill]}</span>
              <span className="assessment-question-count">Question <strong>{index + 1}</strong> of {questions.length} Â· {focusTopicName}</span>
            </div>
            <div className="assessment-progress-meta"><span>Assessment progress</span><strong>{progress}%</strong></div>
            <div className="progress-track"><i style={{ width: `${progress}%` }} /></div>
            <div className="assessment-question-body">
              <span className="assessment-q-number">Q{String(index + 1).padStart(2, "0")}</span>
              <h2>{current.question}</h2>
            </div>
            <div className="answer-options">
              {current.options.map((option, choice) => (
                <label key={choice} className={`answer-option ${answers[current.id] === choice ? "selected" : ""}`}>
                  <input type="radio" name={current.id} checked={answers[current.id] === choice} onChange={() => setAnswers({ ...answers, [current.id]: choice })} />
                  <span className="choice-letter">{String.fromCharCode(65 + choice)}</span>
                  <span>{option}</span>
                  {answers[current.id] === choice && <Check size={18} />}
                </label>
              ))}
            </div>
            {error && <p role="alert" className="form-error">{error}</p>}
            <div className="question-actions">
              <Button className="secondary" disabled={index === 0 || busy} onClick={() => setIndex(index - 1)}>Previous</Button>
              {index < questions.length - 1 ? (
                <Button disabled={busy} onClick={() => setIndex(index + 1)}>Next question</Button>
              ) : (
                <Button busy={busy} disabled={answered !== questions.length} onClick={submit}>Submit assessment</Button>
              )}
            </div>
          </section>
          <aside className="panel question-map assessment-map-card">
            <span className="assessment-side-icon"><ListChecks size={19} /></span>
            <h3>Question map</h3>
            <p>{answered} of {questions.length} answered</p>
            <div className="assessment-question-map">
              {questions.map((question, n) => (
                <button aria-label={`Question ${n + 1}${answers[question.id] !== undefined ? ", answered" : ""}`} key={question.id} onClick={() => setIndex(n)} className={`${answers[question.id] !== undefined ? "answered" : ""} ${n === index ? "current" : ""}`}>
                  {answers[question.id] !== undefined ? <Check size={13} /> : n + 1}
                </button>
              ))}
            </div>
            <div className="assessment-map-note"><ShieldCheck size={16} /><span>Your result is saved to your account and updates your skill analysis.</span></div>
            <Button className="secondary full" onClick={() => { if (window.confirm("Leave this assessment? Your unsubmitted answers will be lost.")) setQuestions(null); }}>Leave assessment</Button>
          </aside>
        </div>
      </>
    );
  }

  const resultAverage = result ? average(result.scores) : 0;
  const weakestSkill = result ? Object.entries(result.scores).sort((a, b) => a[1] - b[1])[0] : null;
  const trend = previousAttempt && result ? resultAverage - average(previousAttempt.scores) : null;
  const correctCount = result?.review?.filter((question) => question.selected === question.correct).length || 0;

  return (
    <>
      <PageHeading eyebrow="KNOW YOUR STARTING POINT" title="Assess your technical skills" description="Choose a study domain, practise focused topics, and track your scores and progress over time." />
      {error && <p role="alert" className="form-error">{error}</p>}

      {result && (
        <section className="panel assessment-result-panel" aria-live="polite">
          <div className="assessment-result-heading">
            <span className="assessment-result-icon"><Award size={23} /></span>
            <div><span className="eyebrow">YOUR LATEST RESULT</span><h2>Assessment complete</h2><p>{areaName} Â· {trackName} Â· {technologyName} Â· {focusTopicName} Â· {correctCount} of {result.review.length} correct</p></div>
            <div className="assessment-overall-score"><strong>{resultAverage}<small>%</small></strong><span>overall score</span></div>
          </div>
          {trend !== null && <div className={`assessment-trend ${trend >= 0 ? "positive" : "negative"}`}><TrendingUp size={16} />{trend >= 0 ? `Up ${trend}%` : `Down ${Math.abs(trend)}%`} from your previous {roleName} attempt</div>}
          <div className="assessment-result-skills">
            {Object.entries(result.scores).map(([skill, score]) => (
              <div className={`assessment-result-skill ${weakestSkill?.[0] === skill ? "focus" : ""}`} key={skill}>
                <div className="assessment-result-skill-top"><SkillIcon skill={skill} /><span>{data.skill_names[skill]}</span><strong>{score}%</strong></div>
                <div className="assessment-mini-track"><i style={{ width: `${score}%` }} /></div>
                <small>{score >= 75 ? "On track" : score >= 50 ? "Keep practising" : "Priority focus"}</small>
              </div>
            ))}
          </div>
          {weakestSkill && <div className="assessment-focus-callout"><Target size={18} /><p><strong>Recommended focus: {data.skill_names[weakestSkill[0]]}.</strong> {weakestSkill[1]}% score. Open your answer review to see which concepts to practise next.</p></div>}
          <div className="assessment-result-actions"><Button icon={BookOpenCheck} onClick={() => viewAssessment(result.id)}>View assessment</Button><span>Your selected answers, correct answers and explanations open in a private overlay.</span></div>
        </section>
      )}

      <section className="assessment-hero panel assessment-configure-panel">
        <div className="assessment-hero-art"><div className="assessment-art-orbit orbit-one" /><div className="assessment-art-orbit orbit-two" /><div className="assessment-art-center"><ListChecks size={35} /></div><span className="assessment-art-chip chip-top"><CheckCircle2 size={15} /> Skill mapped</span><span className="assessment-art-chip chip-bottom"><TrendingUp size={15} /> Progress saved</span></div>
        <div className="assessment-description">
          <span className="eyebrow">ROLE-BASED MCQ ASSESSMENT</span>
          <h2>{roleName}</h2>
          <div className="assessment-selection-grid">
            <label className="field"><span>Domain / field</span><select value={area} onChange={(event) => changeArea(event.target.value)} disabled={busy}>{Object.entries(assessmentDomains).map(([id, item]) => <option key={id} value={id}>{item.label}</option>)}</select></label>
            <label className="field"><span>Specialization</span><select value={track} onChange={(event) => changeTrack(event.target.value)} disabled={busy}>{tracks.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
            <label className="field"><span>Language / framework / tool</span><select value={technology} onChange={(event) => changeTechnology(event.target.value)} disabled={busy}>{technologies.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
            <label className="field"><span>Focus topic</span><select value={focusTopic} onChange={(event) => changeFocusTopic(event.target.value)} disabled={busy}>{topics.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
          </div>
          <div className="assessment-meta"><span><BookOpenCheck size={16} />Learn the topic first</span><span><ShieldCheck size={16} />Answer key scored in Python</span></div>
          <div className="assessment-ai-note"><Sparkles size={16} /><span>{data.ai?.configured ? "Gemini creates a detailed visual lesson, puzzles and a focused topic tutor for " + areaName + " · " + trackName + " · " + technologyName + " · " + focusTopicName + ". Choose the MCQ count after learning." : "Gemini is not connected right now. A clearly labelled local study guide and local MCQ bank are available; local questions may cover the broader skill and can be fewer than requested."} Python scores the answer key.</span></div>
          {error && <p role="alert" className="form-error">{error}</p>}
          <Button icon={result ? RotateCcw : BookOpenCheck} busy={busy} onClick={startLearning}>{result ? "Learn topic and try again" : "Start interactive lesson"}</Button>
        </div>
      </section>

      <section className="panel assessment-history-panel">
        <div className="panel-heading"><div><span className="eyebrow">YOUR PROGRESS</span><h2>Assessment history</h2><p>Saved attempts show how your career-role readiness changes over time.</p></div>{attempts.length > 0 && <span className="assessment-history-count">{attempts.length} {attempts.length === 1 ? "attempt" : "attempts"}</span>}</div>
        {sortedAttempts.length ? <>
          {sortedAttempts.filter((attempt) => attempt.role === role).length > 1 && <div className="assessment-history-chart" aria-label="Average score by attempt">
            <div className="assessment-chart-title"><span>Score trend Â· {roleName}</span><span>Higher is better</span></div>
            <div className="assessment-chart-bars">{sortedAttempts.filter((attempt) => attempt.role === role).slice(-8).map((attempt, i) => { const score = average(attempt.scores); return <div className="assessment-chart-column" key={attempt.id} title={`${formatDate(attempt.created_at)}: ${score}%`}><span>{score}%</span><i style={{ height: `${Math.max(score, 8)}%` }} /><small>{i + 1}</small></div>; })}</div>
          </div>}
          <div className="history-list assessment-history-list">{[...sortedAttempts].reverse().map((attempt) => {
            const score = average(attempt.scores);
            return <div className="history-row assessment-history-row" key={attempt.id}>
              <span className="history-icon"><FileText size={20} /></span>
              <div className="assessment-history-main"><strong>{data.roles[attempt.role]?.name || attempt.role}{attempt.assessment ? ` Â· ${attempt.assessment.area_label} Â· ${attempt.assessment.track_label} Â· ${attempt.assessment.technology_label}` : ""}</strong><span>{formatDate(attempt.created_at)}{attempt.assessment ? ` Â· ${attempt.assessment.focus_topic_label} Â· ${attempt.assessment.count} questions` : attempt.source === "demo" ? " Â· Sample result" : " Â· Submitted assessment"}</span><div className="assessment-history-skills">{Object.entries(attempt.scores).map(([skill, value]) => <span key={skill}>{data.skill_names[skill] || skill} <b>{value}%</b></span>)}</div></div>
              <div className="history-score"><strong>{score}%</strong><span>Average score</span></div>
              <div className="assessment-history-actions"><Button className="secondary assessment-history-view" icon={BookOpenCheck} onClick={() => viewAssessment(attempt.id)}>View assessment</Button><Button className="secondary assessment-history-delete" icon={Trash2} onClick={() => setDeleteTarget(attempt)}>Delete</Button></div>
            </div>;
          })}</div>
        </> : <Empty title="Your first attempt starts here" description="Complete the role-specific assessment to see skill scores and progress here." />}
      </section>
      {deleteTarget && <Modal title="Delete assessment attempt?" close={() => !deleteBusy && setDeleteTarget(null)}>
        <div className="assessment-delete-confirm"><p>This removes the {average(deleteTarget.scores)}% attempt, its saved answers and its contribution to skill evidence.</p><div className="modal-actions"><Button className="secondary" type="button" disabled={deleteBusy} onClick={() => setDeleteTarget(null)}>Cancel</Button><Button className="danger-button" icon={Trash2} busy={deleteBusy} onClick={deleteAssessment}>Delete assessment</Button></div></div>
      </Modal>}
      {reviewDialog && <Modal title="Assessment answer review" close={() => setReviewDialog(null)} wide>
        {reviewDialog.loading ? <p className="assessment-review-state">Loading your saved assessmentâ€¦</p> : reviewDialog.error ? <p className="form-error" role="alert">{reviewDialog.error}</p> : <div className="assessment-review-modal-body">
          <div className="assessment-review-modal-summary"><span>{data.roles[reviewDialog.data.role]?.name || reviewDialog.data.role} Â· {reviewDialog.data.review.length} questions</span><strong>{average(reviewDialog.data.scores)}% score</strong></div>
          <div className="assessment-review-list">
            {reviewDialog.data.review.map((question, n) => {
              const correct = question.selected === question.correct;
              return <article className={`review-question assessment-review-question ${correct ? "is-correct" : "is-wrong"}`} key={question.id}>
                <div className="assessment-review-top"><span className="assessment-review-index">Q{String(n + 1).padStart(2, "0")}</span><span className="pill assessment-skill-pill"><SkillIcon skill={question.skill} />{data.skill_names[question.skill] || question.skill}</span><span className={`assessment-review-status ${correct ? "correct" : "wrong"}`}>{correct ? <CheckCircle2 size={15} /> : <XCircle size={15} />}{correct ? "Correct" : "Review this"}</span></div>
                <h3>{question.question}</h3>
                <p className={`assessment-answer-line ${correct ? "right-answer" : "wrong-answer"}`}><strong>Your answer</strong> {question.options[question.selected] ?? "No answer recorded"}</p>
                <p className="assessment-answer-line right-answer"><strong>Correct answer</strong> {question.options[question.correct]}</p>
                <p className="assessment-explanation">{question.explanation}</p>
              </article>;
            })}
          </div>
        </div>}
      </Modal>}
    </>
  );
}
