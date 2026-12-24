// services/readinessService.js
// Placement Readiness Score: a self-check that follows the stages companies
// usually use to shortlist students. It is NOT a prediction of getting hired.
// computeReadiness() is pure (no database), so every scoring rule is easy to test.

const { AptitudeAttempt } = require("../models/AptitudeAttempt");
const { Project } = require("../models/Project");
const { InternshipApplication } = require("../models/InternshipApplication");
const { topicAccuracy } = require("./aptitudeStatsService");

const STRONG_FROM = 70; // stage % at or above = Strong
const DEVELOPING_FROM = 40; // stage % at or above = Developing, below = Needs work
const RECENT_TESTS = 5; // aptitude average uses the last 5 submitted tests
const ACTIONS_LIMIT = 3; // "What to improve next" shows the 3 biggest gaps
const RING_RADIUS = 52;

// points out of max -> { percent, level, label }
function band(points, max) {
  const percent = max > 0 ? Math.round((points / max) * 100) : 0;
  if (percent >= STRONG_FROM) return { percent, level: "strong", label: "Strong" };
  if (percent >= DEVELOPING_FROM) return { percent, level: "developing", label: "Developing" };
  return { percent, level: "needs-work", label: "Needs work" };
}

// part/whole of maxPoints, rounded, never above maxPoints
function scale(part, whole, maxPoints) {
  return whole > 0 ? Math.round(Math.min(part / whole, 1) * maxPoints) : 0;
}

function cgpaPoints(cgpa) {
  if (cgpa === null || cgpa === undefined) return 0; // not entered yet
  if (cgpa >= 8) return 12;
  if (cgpa >= 7) return 9;
  if (cgpa >= 6) return 5;
  return 2;
}

// "1 project" / "2 projects"
function plural(count, word) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

// ---- Stage 1: eligibility and resume screen (30) ----
function eligibilityItems({ user, projects }) {
  const cgpa = user.cgpa ?? null;
  const backlogs = user.activeBacklogs || 0;
  const completed = projects.filter((p) => p.status === "completed").length;
  const skills = (user.skills || []).length;

  return [
    {
      label: cgpa === null ? "CGPA (not entered)" : `CGPA ${cgpa}`,
      points: cgpaPoints(cgpa),
      max: 12,
      action:
        cgpa === null
          ? { text: "Add your CGPA in My Profile. Companies usually filter by CGPA first.", href: "/profile" }
          : { text: `Your CGPA is ${cgpa}. Many companies set a CGPA cut-off, so keep improving your semester grades.`, href: null },
    },
    {
      label: backlogs === 0 ? "No active backlogs" : `${plural(backlogs, "active backlog")}`,
      points: backlogs === 0 ? 6 : 0,
      max: 6,
      action: { text: `Clear your ${plural(backlogs, "active backlog")}. Many drives do not allow active backlogs.`, href: null },
    },
    {
      label: `${plural(completed, "completed project")}`,
      points: completed >= 2 ? 6 : completed === 1 ? 3 : 0,
      max: 6,
      action: { text: `Complete ${plural(2 - completed, "more project")} to show on your resume.`, href: "/projects" },
    },
    {
      label: `${plural(skills, "skill")} listed`,
      points: scale(skills, 5, 6),
      max: 6,
      action: { text: `List at least 5 technical skills in My Profile (you have ${skills}).`, href: "/profile" },
    },
  ];
}

// ---- Stage 2: online assessment, aptitude + coding (40) ----
function assessmentItems({ aptitude, coding }) {
  const recent = aptitude.recentPercents;
  const average = recent.length ? Math.round(recent.reduce((sum, p) => sum + p, 0) / recent.length) : null;
  const weakest = aptitude.topics
    .filter((t) => t.verdict === "weak")
    .sort((a, b) => a.accuracy - b.accuracy)[0];

  let aptitudeAction = { text: "Take your first aptitude test.", href: "/aptitude" };
  if (average !== null) {
    aptitudeAction = weakest
      ? { text: `Aptitude: ${weakest.label} is weak (${weakest.accuracy}% correct). Practise this topic.`, href: "/aptitude" }
      : { text: `Raise your aptitude average (now ${average}% over your last ${plural(recent.length, "test")}).`, href: "/aptitude" };
  }

  return [
    {
      label: average === null ? "Aptitude (no tests yet)" : `Aptitude average ${average}%`,
      points: average === null ? 0 : scale(average, 100, 22),
      max: 22,
      action: aptitudeAction,
    },
    {
      label: `Coding ${coding.solved} of ${coding.total} solved`,
      points: scale(coding.solved, coding.total, 18),
      max: 18,
      action: { text: `Solve more coding questions (${coding.solved} of ${coding.total} done).`, href: "/coding" },
    },
  ];
}

// ---- Stage 3: technical interview readiness (30) ----
function technicalItems({ user, roadmapYears, projects, applications }) {
  const upToNow = roadmapYears.filter((y) => y.year <= user.year);
  const done = upToNow.reduce((sum, y) => sum + y.completed, 0);
  const total = upToNow.reduce((sum, y) => sum + y.total, 0);
  const withProof = projects.filter((p) => p.githubUrl && (p.techStack || []).length > 0).length;
  const applied = applications.filter((a) => a.status !== "wishlist").length;
  const reachedInterview = applications.some((a) => ["interview", "offer"].includes(a.status));

  return [
    {
      label: `Roadmap up to Year ${user.year}: ${done} of ${total}`,
      points: scale(done, total, 14),
      max: 14,
      action: { text: `Finish your roadmap tasks up to Year ${user.year} (${done} of ${total} done).`, href: "/roadmap" },
    },
    {
      label: `${plural(withProof, "project")} with GitHub link and tech stack`,
      points: withProof >= 2 ? 10 : withProof === 1 ? 6 : 0,
      max: 10,
      action: {
        text: `Add a GitHub link and tech stack to ${plural(2 - withProof, "more project")}. Interviewers ask you to explain your code.`,
        href: "/projects",
      },
    },
    {
      label: reachedInterview ? "Reached an interview round" : `${plural(applied, "internship application")}`,
      points: reachedInterview ? 6 : applied > 0 ? 2 : 0,
      max: 6,
      action:
        applied === 0
          ? { text: "Apply to an internship and track it here. Real interview experience counts.", href: "/internships" }
          : { text: "Keep applying: reaching an interview round is the next step.", href: "/internships" },
    },
  ];
}

// All the numbers for the dashboard card
function computeReadiness(input) {
  const stages = [
    { key: "eligibility", title: "Eligibility and resume screen", items: eligibilityItems(input) },
    { key: "assessment", title: "Online assessment (aptitude + coding)", items: assessmentItems(input) },
    { key: "technical", title: "Technical interview readiness", items: technicalItems(input) },
  ].map((stage) => {
    const points = stage.items.reduce((sum, item) => sum + item.points, 0);
    const max = stage.items.reduce((sum, item) => sum + item.max, 0);
    return { ...stage, points, max, band: band(points, max) };
  });

  const total = stages.reduce((sum, s) => sum + s.points, 0);
  const max = stages.reduce((sum, s) => sum + s.max, 0); // 100

  // Biggest missing points first = the change that helps the score most
  const actions = stages
    .flatMap((s) => s.items.map((item) => ({ ...item, stage: s.title, missing: item.max - item.points })))
    .filter((item) => item.missing > 0 && item.action)
    .sort((a, b) => b.missing - a.missing)
    .slice(0, ACTIONS_LIMIT)
    .map((item) => ({ ...item.action, stage: item.stage, missing: item.missing }));

  const circumference = 2 * Math.PI * RING_RADIUS;
  return {
    total,
    max,
    band: band(total, max),
    stages,
    actions,
    ring: {
      radius: RING_RADIUS,
      circumference: circumference.toFixed(1),
      dash: ((total / max) * circumference).toFixed(1),
    },
  };
}

// ---- Database reads ----

// roadmap and coding are the summaries the dashboard already loaded (no second query)
async function getReadiness(user, { roadmap, coding }) {
  const [attempts, projects, applications] = await Promise.all([
    AptitudeAttempt.find({ user: user._id, status: "submitted" })
      .select("status score total submittedAt answers.topic answers.selectedIndex answers.isCorrect")
      .sort({ submittedAt: -1 })
      .lean(),
    Project.find({ user: user._id }).select("status githubUrl techStack").lean(),
    InternshipApplication.find({ user: user._id }).select("status").lean(),
  ]);

  return computeReadiness({
    user,
    roadmapYears: roadmap.years,
    coding,
    aptitude: {
      recentPercents: attempts.slice(0, RECENT_TESTS).map((a) => Math.round((a.score / a.total) * 100)),
      topics: topicAccuracy(attempts),
    },
    projects,
    applications,
  });
}

module.exports = { band, scale, cgpaPoints, computeReadiness, getReadiness };
