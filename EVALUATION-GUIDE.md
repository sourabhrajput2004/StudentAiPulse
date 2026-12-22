# StudentPulse AI – Demo and Evaluation Guide

This guide is a walkthrough and a place to record evidence during the MSE-2 demonstration. Build verification is automated; the manual scenarios below should be performed with the running app before presenting. Record actual outcomes instead of treating this checklist as a completed test report.

## Demo setup

1. In the project folder, build and start the app:

   ```powershell
   npm.cmd run build
   .venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
   ```

2. Open `http://127.0.0.1:8000`, create or sign in to a demo account, and use a non-personal demo answer during interview practice.
3. For the Gemini path, configure `GEMINI_API_KEY` in the backend-only `.env.local`, then generate a plan or request AI interview feedback. Never show the key on screen or put it in presentation screenshots.
4. To demonstrate the local path without a Gemini request, use an account with no key configured. The local role question bank, keyword checklist, assessment logic, and catalogue plan remain usable. A controlled failure can also be shown with `STUDENTPULSE_AI_DISABLED=1` set for the backend process.

## Suggested live walkthrough

| Step | Page | Show | Evidence to capture |
| --- | --- | --- | --- |
| 1 | Profile | Career role and weekly study hours | Selected role and available weekly hours |
| 2 | Assessments | Submit a role-specific quiz | Overall result, skill scores, answer review, explanations, saved attempt |
| 3 | Skill analysis | Inspect one skill | Current assessment score, role target, signed gap, and assessment source |
| 4 | Projects | Add a project | Technologies, personal contribution, linked skills, and the explanation of how the work demonstrates them |
| 5 | Learning plan | Generate and complete a task | Source badge, skill label, instructions, estimate, “Done when” criterion, weekly time budget and saved completion |
| 6 | Interview practice | Confirm the profile role, select area, language/tool, topic and question count, answer the full set, then submit it for review | Role from profile, cascading area/technology/topic options, generated question source, covered/missing topics, reference answers, practice summary and dashboard focus |
| 7 | Settings | Explain implementation boundaries | Gemini model/status, AI-vs-local list, privacy notice, SQLite account isolation and export option |
| 8 | Workspace navigation | Export and sign out | Downloaded JSON file and navbar logout |

### Example skill-gap explanation

Use a real score from the demo account. Explain the deterministic rule:

```text
gap = role target − latest assessment score
```

For example, if the actual SQL assessment score is 60 and the selected role target is 70, the displayed gap is `+10` points. The score comes from the reviewed quiz answer key in Python. Project links, practice activity and interview feedback provide context; they do not silently increase that assessment score. Do not present sample numbers as a live student result.

### AI and local behavior to explain

- **Gemini:** optional learning-plan suggestions, optional generated interview questions, and semantic feedback on an interview answer.
- Interview-question generation asks Gemini for a fresh set for the profile role and selected area/technology/topic, and avoids recent generated question text when possible. This is model generation, not a live search of current company interviews; no exact interview question is guaranteed.
- A submitted answer set receives qualitative Gemini review for each answer and an overall practice focus. This guidance is saved on the account dashboard; it does not change Python-calculated assessment scores. Without Gemini, a local keyword checklist is clearly labelled and may return fewer questions than requested.
- **Local Python:** assessment scoring, role targets and gap arithmetic, readiness summary, validation, task-budget checks, account data access and fallback catalogue/checklist logic.
- **Privacy:** the backend sends only role/skill summaries for a plan. For interview review it sends the question and a scrubbed copy of the answer. The account name/email, email patterns, phone-like strings and password/OTP-like values are redacted before that request. The original answer stays in the student's account workspace. Avoid including other personal details.
- **Output limits:** Gemini guidance may be wrong. It is labelled as a suggestion and is not an assessment score or hiring decision.

## Manual edge-case checklist

Check the items you actually demonstrate and add notes below.

| Scenario | Expected behavior | Observed / evidence |
| --- | --- | --- |
| New account with no assessment attempts or projects | Empty states appear; there is no fabricated skill score or project. Assessment, project and plan actions are available. |  |
| Profile changed to another supported career role | Skill targets update for that role; shared assessment evidence is retained where the same skill exists. |  |
| No project matches the selected portfolio filter | A clear empty state appears and other filters remain available. |  |
| Invalid project form (missing title, contribution, skill link, or malformed URL) | Inline/API validation message; invalid project is not saved. |  |
| AI key missing or AI disabled | The question bank and local checklist work; a learning plan uses the local catalogue and displays its source. |  |
| Gemini quota/network/model error | Plan uses local tasks; interview answer uses local checklist. A useful fallback reason is shown where available. |  |
| Interview answer includes the signed-in account name/email, a phone-like string, or `password is …` / `OTP: …` | These known personal-data patterns are scrubbed from the Gemini request; answer is kept in the private account workspace. |  |
| Wrong OTP | Password remains unchanged; clear retry/error feedback appears and the attempt limit is enforced. |  |
| Expired OTP | Password reset is rejected; student requests a fresh OTP. |  |
| Two accounts sign in separately | Profile, quiz attempts, projects, tasks and interview history stay within each account workspace. |  |
| Export and logout | Export downloads the signed-in workspace JSON; logout revokes the signed-in session. |  |

Wrong/expired OTP behavior can be checked through the recovery page. OTPs expire after ten minutes; do not use a real student's password or OTP in presentation material.

## Feedback and test notes

Complete this after a real walkthrough with a student or evaluator.

| Date | Participant role (no personal details) | Page / task | What worked | Issue or confusion | Change to make |
| --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |

## Architecture and API flow

- **Frontend:** React and Vite; pages call the same-origin `/api` routes.
- **Backend:** FastAPI validates requests, applies deterministic analysis, calls Gemini only for optional guidance, and returns structured responses.
- **Storage:** SQLite auth database stores accounts/sessions; each account has an individual SQLite workspace file for profile and learning records.
- **Key API routes:** `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/request-otp`, `/api/auth/verify-otp`, `/api/auth/reset-with-otp`, `/api/workspace`, `/api/questions/{role}`, `/api/assessment-attempts`, `/api/projects`, `/api/plans`, `/api/tasks/{id}`, `/api/interview-questions/{role}`, `/api/interview-assessments`, `/api/interviews` (legacy single-answer compatibility), and `/api/export`.
- **Prompt approach:** send a narrow role/skill summary for planning and the question plus answer text for interview review; validate model output against Pydantic schemas, allowed skill IDs and plan time budget. Student answer text is treated as untrusted data, not instructions.

## Known prototype limitations

- Role targets and question banks are small classroom examples, not industry certification benchmarks.
- Project skill links and task completion are student-reported; this prototype does not inspect source code or grade project quality.
- Local interview feedback is a keyword checklist and cannot determine whether the answer's reasoning is correct.
- Redaction covers the account name/email and common email, phone, password and OTP patterns, but it cannot guarantee detection of every possible personal detail. Students should avoid adding private information to answer text.
- Gemini availability and quota depend on the configured provider account and network. AI output requires human review.
- This is a local prototype. Before public hosting, configure HTTPS, production email/secrets management, backups, monitoring and an appropriate privacy notice.
