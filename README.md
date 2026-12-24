# CareerPath AI – From First Year to First Job

A full-stack web app that guides B.Tech students from their **first year to their first job**. It combines a year-by-year career roadmap, coding and aptitude practice, project and internship tracking, an AI career mentor, a **Placement Readiness Score** and **real placement-drive experiences** in a single dashboard.

**Live demo:** https://careerpath-ai-jdsu.onrender.com
> Hosted on Render's free plan: after 15 minutes without visitors the app sleeps, so the first visit can take about a minute to load.

---

## Why CareerPath AI?

Students prepare for placements across many separate sites: roadmaps on one, coding on another, aptitude on a third, internships in a spreadsheet and career questions in a general chatbot. None of them are connected, and juniors rarely learn how real placement drives work until their own final year.

CareerPath AI does not replace platforms like LeetCode or Internshala. It is the **planning and tracking layer on top of them**:

- **Organised by year of B.Tech**, not by job title: it answers "I'm in 2nd year – what should I do now?"
- **Everything connected in one dashboard**: roadmap, coding, aptitude, projects and internships feed one readiness score.
- **AI that already knows the student**: answers use their year, branch, goal and skills (never their name or email).
- **Knowledge passed from seniors to juniors**: students share how real drives worked, round by round.
- **Honest by design**: no invented job openings, company claims or deadlines; AI answers and shared experiences are clearly labelled.
- **₹0 to run**: only free tiers (MongoDB Atlas, Render, Gemini API free tier).

---

## Features

### Placement Readiness Score
A self-check that follows the stages companies usually use to shortlist students, scored out of 100 from the student's real data:

| Stage | Points | Based on |
|---|---|---|
| 1. Eligibility and resume screen | 30 | CGPA, active backlogs, completed projects, skills listed |
| 2. Online assessment | 40 | Average of the last 5 aptitude tests, coding questions solved |
| 3. Technical interview readiness | 30 | Roadmap progress up to the current year, projects with GitHub link and tech stack, internship progress |
| 4. HR interview | – | Shown as **"Not assessed"**: communication can't be measured honestly from this data |

Each stage is rated *Strong* (70%+), *Developing* (40–69%) or *Needs work*. The card also lists **the 3 changes that would raise the score the most**, with links to the right page. The scoring is a pure, rule-based function (no AI), so it is instant, explainable and gives the same result every time. It is a preparation guide, not a hiring prediction.

### Placement Drive Experiences
Students who attended a drive share it so juniors can prepare years earlier:
- company, role, year and drive type (campus / off-campus / internship)
- announced eligibility (minimum CGPA, backlog rule)
- up to 5 rounds **in order** (aptitude, coding, technical, group discussion, HR), with the topics asked and notes
- result and tips for juniors

Topics link straight into practice: **"Arrays"** opens the Arrays coding questions, **"Time and Work"** opens aptitude tests, and every round has a *Practise this* button. Posts are **anonymous by default**, only the author can edit or delete, each student can post at most 5 per day, and every page says *"Shared by a student, not verified by the company."* Nothing is seeded: all posts come from real students.

### AI Career Assistant (Google Gemini)
- A **floating chat widget** on every page (bottom-right), plus a history page with past answers.
- Answers are personalised with the student's year, branch, career goal, skills and languages.
- 20 questions per student per day, a 10-second gap between questions, and a 20-second timeout.
- The API key stays on the server; the AI never sees the student's name or email.
- The system prompt keeps answers on career topics and forbids invented openings, salaries or links.

### Four-Year Career Roadmap
27 tasks across 4 years (programming, CS fundamentals, DSA, web development, projects, aptitude, communication, career). Students tick tasks off, see progress per year, and get recommended next steps.

### Coding Practice
20 curated DSA questions across core topics, with examples, hints, an approach explanation and time/space complexity. Filter by topic, difficulty and solved status.

### Aptitude Tests
40 questions across 10 topics (Percentages, Profit and Loss, Time and Work, Probability, Logical Reasoning and more).
- Topic tests (4 questions) and mixed tests (10 questions), 60 seconds per question.
- **The server is the referee**: it picks the questions, shuffles the options, keeps the answers hidden until submission, scores the test and enforces the timer.
- Results page with a score ring and answer review; history page with a score trend chart and strong/weak topics.

### Project and Internship Trackers
- **My Projects:** idea → building → completed, with tech stack, GitHub and live links.
- **Internship Tracker:** wishlist → applied → online test → interview → offer / rejected, with source, applied date, deadline badges and notes.

### Dashboard
Overall and current-year roadmap progress, coding, aptitude, tracker and profile summaries, recommended next steps, and the Placement Readiness card.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 22+ |
| Server | Express 5 |
| Views | EJS (server-rendered pages), HTML, CSS, vanilla JavaScript |
| Database | MongoDB Atlas with Mongoose 9 |
| Authentication | express-session + connect-mongo (sessions stored in MongoDB), bcrypt password hashing |
| AI | Google Gemini API (free tier) via `@google/genai` |
| Hosting | Render (free web service) |

No frontend framework is used: pages are rendered on the server and work even with JavaScript turned off. JavaScript only adds extras such as the live test timer and the chat widget.

---

## Architecture

The app follows **MVC with a services layer**: routes map URLs, controllers handle the request and response, services hold the business rules, and models define and validate the data.

```mermaid
flowchart LR
  B[Browser] --> R[Routes]
  R --> M[Middleware: session, requireLogin]
  M --> C[Controllers]
  C --> S[Services: business rules]
  S --> D[(MongoDB Atlas)]
  S --> G[Gemini API]
  C --> V[EJS views]
  V --> B
```

```
careerpath-ai/
├── app.js                 # Express setup, middleware, route mounting, server start
├── config/                # Database connection, session settings
├── middleware/            # requireLogin, current user, error handler
├── models/                # Mongoose schemas (User, Roadmap*, Coding*, Aptitude*, Project, InternshipApplication, AssistantMessage, PlacementExperience)
├── services/              # Business rules: scoring, readiness, AI, trackers, experiences
├── controllers/           # Request handlers
├── routes/                # URL → controller mapping
├── views/                 # EJS pages and partials
├── public/                # CSS and browser JavaScript
├── data/                  # Seed content (roadmap, coding and aptitude questions)
├── scripts/               # Seed scripts
└── utils/                 # Form validators
```

### Main routes
| Path | Feature |
|---|---|
| `/` | Landing page |
| `/register`, `/login`, `/logout` | Authentication |
| `/dashboard` | Dashboard and readiness score |
| `/profile` | Profile (year, branch, skills, career goal, CGPA, backlogs) |
| `/roadmap/:year` | Four-year roadmap |
| `/coding` | Coding practice |
| `/aptitude` | Aptitude tests, results and history |
| `/projects`, `/internships` | Trackers |
| `/experiences` | Placement drive experiences |
| `/assistant` | AI assistant history (chat widget uses `/assistant/ask.json`) |

---

## Security and Data Decisions

- **Passwords** are hashed with bcrypt (12 salt rounds); the hash is never loaded unless explicitly requested.
- **Sessions** are regenerated at login (prevents session fixation), stored in MongoDB, and use secure cookies in production.
- **Owner-scoped queries:** every read, update and delete of personal data includes the logged-in user's ID, so students can't access each other's records (prevents IDOR).
- **No mass assignment:** form fields are copied one by one; request bodies are never saved directly.
- **Input validation** in Mongoose schemas plus allow-lists for every filter and query parameter.
- **XSS protection:** EJS escapes all user content; links must start with `https://`; AI answers are shown as plain text, never as HTML.
- **Aptitude integrity:** correct answers are excluded from queries until results; submissions are atomic (a double-click can't submit twice); the timer is enforced on the server.
- **Secrets** live in environment variables only. `.env` is git-ignored; `.env.example` lists the names.
- **AI privacy and cost:** only study-related profile fields are sent to Gemini; daily limits protect the free quota; failed AI calls don't count against the student's limit.

---

## Getting Started

### Prerequisites
- Node.js 22 or later
- A MongoDB Atlas database (the free tier is enough)
- A Gemini API key from Google AI Studio (free tier; no billing required)

### Setup
```bash
git clone https://github.com/shashidharkavuru/CareerPath-ai.git
cd CareerPath-ai
npm install
```

Create a `.env` file in the project root (see `.env.example`):

| Variable | Required | Purpose |
|---|---|---|
| `MONGO_URI` | Yes | MongoDB Atlas connection string |
| `SESSION_SECRET` | Yes | Long random string used to sign session cookies |
| `GEMINI_API_KEY` | For the AI assistant | Gemini API key |
| `GEMINI_MODEL` | No | Defaults to `gemini-3.5-flash-lite` |
| `NODE_ENV` | In production | Set to `production` to enable secure cookies |
| `PORT` | No | Defaults to `3000` (hosting platforms set it automatically) |

Load the seed content (safe to run again: it updates by slug and never duplicates):
```bash
node --env-file=.env scripts/seedRoadmap.js
node --env-file=.env scripts/seedCodingQuestions.js
node --env-file=.env scripts/seedAptitudeQuestions.js
```

Run the app:
```bash
npm run dev     # development, restarts on file changes
npm start       # production
```
Then open http://localhost:3000.

### Deployment (Render)
Build command `npm ci`, start command `npm start`, and the environment variables above set in the Render dashboard (with `NODE_ENV=production`).

---

## Future Enhancements

- **Placement cell dashboard:** readiness by batch for the college (for example, "60% of 3rd-years are weak in aptitude").
- **Report and moderation** for shared drive experiences.
- **AI mock interview** based on the student's own projects, and an assessed HR stage.
- **Communication Lab:** self-introduction, group discussion and HR answer practice.
- **AI resume bullets** generated from tracked projects.
- **Internship deadline calendar export** (`.ics`) so phones send reminders.
- **Fake internship red-flag checklist** (fees, personal email only, no company website).
- **Answers in Telugu or Hindi** from the AI mentor.
- **Online code execution** for coding practice, more questions, streaks and a Kanban view for trackers.
- **Alumni mentorship** and referrals.

---

## Author

**Kavuru Shashidhar** – B.Tech CSE, Malla Reddy Engineering College (2024–2028)
[LinkedIn](https://www.linkedin.com/in/kavuru-shashidhar-820439337) · [GitHub](https://github.com/dharshashi641-web)

Built as an academic mini project: designed, developed, tested and deployed end to end.
