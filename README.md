# StudentPulse AI

> **Student success, skill evidence, and career practice in one workspace.**

StudentPulse AI is a student readiness prototype built with **React, FastAPI, and SQLite**. It brings a student's profile, academic results, topic learning, assessments, projects, interview practice, and weekly plan into one place. Deterministic Python logic calculates assessment and skill evidence; Gemini can provide learning guidance and interview practice when configured.

StudentPulse is an educational aid. Its readiness indicator is not a hiring decision, placement prediction, or guarantee of interview questions.

## Contents

- [What it does](#what-it-does)
- [How the application fits together](#how-the-application-fits-together)
- [Main student journey](#main-student-journey)
- [How scoring works](#how-scoring-works)
- [Technology](#technology)
- [Run locally](#run-locally)
- [Configure Gemini](#configure-gemini)
- [Configure password recovery email](#configure-password-recovery-email)
- [Data and security](#data-and-security)
- [Deploy](#deploy)
- [Project structure](#project-structure)
- [Verification](#verification)
- [Known limits](#known-limits)

## What it does

| Area | What a student can do |
| --- | --- |
| Account | Register, sign in, sign out, and request a password reset using an email OTP. |
| Profile | Save course, college, semester, career role, weekly study hours, and profile photo. |
| Dashboard | Review readiness, academic average, project and task counts, and the next learning focus. |
| Assessments | Learn a selected technology topic, ask the topic tutor for help, then take a multiple-choice assessment and review the result. |
| Skill analysis | Compare measured skill scores with the selected role's target, including assessment and project-check evidence. |
| Projects | Add, edit, and remove project details; take project-specific skill checks generated from the saved project description and technology details. |
| Learning plan | Generate weekly tasks using role, skill gaps, and available hours; mark tasks to do or completed. Gemini may generate tasks; a labelled local catalogue is available as fallback. |
| Interview practice | Generate topic-based practice questions, record spoken answers, save takes, and request feedback. Gemini is optional; local practice content is labelled. |
| Workspace settings | Review AI configuration, export workspace data, and reset workspace records with confirmation. |

## How the application fits together

```mermaid
flowchart LR
    Student[Student in browser]
    UI[React interface\nVite build]
    API[FastAPI application\nvalidation and routes]
    Auth[Authentication\npassword hashes and sessions]
    Logic[Python domain logic\nassessment scoring and readiness]
    AI[Gemini API\noptional guidance and practice]
    Mail[SMTP provider\npassword-reset OTP]
    DB[(SQLite\nauth database and account workspaces)]

    Student --> UI
    UI <-->|same-origin HTTP / JSON| API
    API --> Auth
    API --> Logic
    Auth --> DB
    Logic --> DB
    API -. selected AI features .-> AI
    API -. password recovery .-> Mail
```

The production frontend is built into `dist/` and served by FastAPI from the same origin as `/api` routes. Keeping the app same-origin avoids needing a separate frontend host or cross-origin API configuration for the standard deployment.

## Main student journey

```mermaid
flowchart TD
    A[Create account or sign in] --> B[Complete profile and choose career role]
    B --> C[Learn a technology topic]
    C --> D[Take MCQ assessment]
    D --> E[Review score and explanations]
    E --> F[Skill analysis updates from saved evidence]
    F --> G[Generate a weekly learning plan]
    B --> H[Add a project]
    H --> I[Take a project skill check]
    I --> F
    B --> J[Practise an interview answer]
    J --> K[Review feedback and practice history]
    F --> L[Dashboard shows readiness and next focus]
    G --> L
```

## How scoring works

### Assessment score

Assessment answers are checked by a **server-side answer key**. The score is calculated from correct answers divided by submitted questions. Assessment questions, answer keys, and numeric scores do not depend on Gemini.

### Skill score and gap

For a skill with assessment and project-check evidence, the current skill score is the simple average of the available scores. If only one source exists, that source supplies the current score. Interview feedback, academic marks, and completed plan tasks are tracked separately and do not silently change skill scores.

```text
skill gap = role target - current skill score
```

A positive gap is the number of points to the target. The current role's target is an educational benchmark, not a placement cutoff.

### Readiness indicator

For each skill mapped to the selected career role, the score is capped at that skill's target for readiness calculation. Unassessed skills contribute zero measured readiness.

```text
readiness = average of (min(skill score / skill target, 1)) across role skills * 100
```

The dashboard's supporting counts and academic average provide context. They are not all added into the readiness formula.

## Technology

| Part | Technology | Responsibility |
| --- | --- | --- |
| Frontend | React 19, Vite, lucide-react | Pages, forms, navigation, learning interactions, and API calls. |
| Backend | Python, FastAPI, Pydantic, Uvicorn | API routes, input validation, account boundaries, scoring, and serving the built frontend. |
| Storage | SQLite | Authentication records and separate student workspaces. |
| Password storage | PBKDF2-SHA256 | Salted password hashes; passwords are not stored as plain text. |
| Optional AI | Google Gemini API | Selected lesson, learning-plan, question-generation, and feedback features. |
| Email | SMTP | Deliver password-recovery OTPs when configured. |

## Run locally

Use PowerShell from the project directory.

```powershell
npm.cmd install
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
npm.cmd run build
.venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Open:

- App: `http://127.0.0.1:8000`
- Sign up: `http://127.0.0.1:8000/signup`
- Sign in: `http://127.0.0.1:8000/login`
- API docs: `http://127.0.0.1:8000/docs`
- Health endpoint: `http://127.0.0.1:8000/api/health`

The app can also be started on this Windows setup with `.\Start-StudentPulse.ps1` after dependencies are installed and the frontend has been built.

For frontend development with hot reload, run the backend above and use another terminal:

```powershell
npm.cmd run dev
```

Vite proxies API calls to the local FastAPI server.

## Configure Gemini

Gemini is optional. Without a working key or when the provider is unavailable, supported features use their labelled local fallback where one exists.

For local use, put the key in the ignored project-root `.env.local` file:

```dotenv
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
```

`GEMINI_MODEL` is optional; the application has a default. Do not put the key in React/Vite variables such as `VITE_*`, commit it to Git, or paste it into screenshots. In deployment, add it through the host's secret environment-variable settings.

Gemini may assist with generated lessons, learning plans, interview question sets, and answer feedback. It is not used as the assessment answer key or as the deterministic skill-score calculator. Generated content can be incorrect and should be reviewed.

## Configure password recovery email

For real OTP delivery, configure these backend environment variables:

```dotenv
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_FROM=StudentPulse <no-reply@example.com>
SMTP_USERNAME=your_smtp_username
SMTP_PASSWORD=your_smtp_password_or_app_password
SMTP_SECURITY=starttls
PUBLIC_APP_URL=https://your-live-app.example.com
```

Use the SMTP provider's host, port, and credentials. Keep `SMTP_PASSWORD` secret. The default security mode is `starttls`; `ssl` is also supported. The local Windows `Configure-Email.ps1` helper stores its credential using Windows DPAPI, so that local setting does not automatically transfer to a hosting provider. On a host, configure SMTP variables in its dashboard.

Recovery OTPs expire after 10 minutes, are single use, and allow at most five failed attempts. Resending invalidates the previous code and is rate-limited. Local development without SMTP writes a message file under `data/mail/` for local testing rather than delivering a real email.

## Data and security

- Account passwords are stored as salted PBKDF2-SHA256 hashes.
- Authentication uses an HTTP-only session cookie. Logout and password reset revoke server-side sessions.
- Each registered account has a separate SQLite workspace; one account's student records should not appear in another account's workspace.
- Profile, assessments, projects, project checks, interview history, and learning plans are stored by the backend.
- `GET /api/export` provides the signed-in account's workspace export. Workspace reset is an explicit action.
- AI keys stay in backend configuration. Requests are scoped to the feature's needs; Gemini is not sent account passwords. Interview answer text is scrubbed for known personal patterns before an AI review, but students should still avoid entering private information.
- Use HTTPS for a public deployment. Keep the database on persistent storage and make backups.

### Local database files

The default base path is `data/studentpulse.db`. Authentication and account workspaces use related files/paths managed by the backend. Set `STUDENTPULSE_DB` to change the base location:

```dotenv
STUDENTPULSE_DB=/var/data/studentpulse.db
```

That example is appropriate only when `/var/data` is a persistent mounted volume on the host.

## Deploy

The app can be deployed as one Python web service if the build environment can run Node.js to build the React frontend. For example, on Render:

```text
Root directory: Desktop/StudentPulseAi
Build command:  npm ci && npm run build && pip install -r requirements.txt
Start command:  uvicorn backend.main:app --host 0.0.0.0 --port $PORT
```

Configure `GEMINI_API_KEY`, SMTP variables, and `PUBLIC_APP_URL` in the service's environment settings. Do not commit secrets. Set `STUDENTPULSE_DB` to a path on persistent storage.

**SQLite needs durable storage in production.** A host's default filesystem may be temporary. A free web service can restart or redeploy and lose its local SQLite files; use a persistent disk or migrate storage to a managed database before relying on it for real student accounts. See the hosting provider's current filesystem and pricing limits before deployment.

## Project structure

```text
StudentPulseAi/
├── backend/
│   ├── main.py                 # FastAPI routes, validation, database operations
│   ├── auth.py                 # Registration, password hashing, sessions, OTP logic
│   ├── catalog.py              # Career roles, skill maps, question/task banks
│   ├── assessment_catalog.py   # Assessment domains and question selection
│   ├── live_ai.py              # Gemini client, prompts, response handling and fallbacks
│   ├── recovery_mail.py        # OTP email delivery
│   └── workspaces.py           # Per-account workspace storage and repair
├── src/
│   ├── App.jsx                 # Authenticated shell and navigation
│   ├── AuthGate.jsx            # Public landing, signup and login
│   ├── pages/                  # Dashboard, profile, assessment, skills, projects, etc.
│   ├── components/             # Shared UI components
│   └── styles.css              # Main interface styles
├── scripts/                    # Verification and maintenance scripts
├── public/                     # Static public assets
├── output/                     # Project document drafts
├── README.md
├── EVALUATION-GUIDE.md
├── package.json
├── requirements.txt
└── vite.config.js
```

## Verification

Build the frontend and run the backend checks from the project folder:

```powershell
npm.cmd run build
.venv\Scripts\python.exe scripts\verify_backend.py
```

The backend verification script is designed to use an isolated temporary database rather than the student's saved workspace.

## Known limits

- This is a learning and demonstration prototype, not a validated hiring or placement assessment.
- Gemini availability, model access, request limits, and charges depend on the Google AI account and its current terms.
- AI-generated lessons, questions, and feedback can contain errors. Local fallback content is not a live feed of verified employer interview questions.
- Project skill checks use the project information entered by the student; the app does not inspect a repository or prove authorship.
- Readiness only summarizes the app's defined role skills and evidence. It does not represent all skills needed for a job.
- SQLite is suitable for a small prototype, but a public multi-user deployment needs persistent storage, backups, and operational monitoring.

## Evaluation guide

See [EVALUATION-GUIDE.md](EVALUATION-GUIDE.md) for the demonstration flow, evaluation evidence, manual edge-case checklist, API overview, and known limitations.

## License

No license is currently declared. Contact the repository owner before redistributing or reusing the project.
