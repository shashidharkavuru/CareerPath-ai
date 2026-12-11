// controllers/indexController.js
// Handles public pages that don't need a login.

// Content for the landing page. Kept here (not hard-coded in the view)
// so the template only decides HOW things look, not WHAT they say.
const YEARS = [
  { year: 1, title: "Build foundations", text: "Programming basics, maths, HTML/CSS/JS, Git and your first projects." },
  { year: 2, title: "Core CS skills", text: "DSA, OOP, DBMS, operating systems, networks and full-stack development." },
  { year: 3, title: "Get internship-ready", text: "Advanced DSA, resume, LinkedIn, hackathons and technical interviews." },
  { year: 4, title: "Land the job", text: "Company preparation, aptitude, coding rounds and HR interviews." },
];

const FEATURES = [
  { title: "Four-Year Roadmap", text: "Year-specific tasks with progress tracking and recommended next steps." },
  { title: "Coding Practice", text: "Topic-wise DSA questions with hints, solutions and complexity analysis." },
  { title: "Aptitude Tests", text: "Timed multiple-choice tests with automatic scoring and explanations." },
  { title: "Project Ideas", text: "Beginner to advanced projects matched to your year and skills." },
  { title: "Internship Tracker", text: "Track each application from Interested to Selected." },
  { title: "Communication Lab", text: "Practise self-introductions, group discussion topics and HR questions." },
  { title: "AI Career Assistant", text: "Ask career questions and get guidance based on your profile." },
  { title: "Progress Dashboard", text: "See your roadmap, coding and test progress in one place." },
];

function showLandingPage(req, res) {
  res.render("pages/landing", {
    title: "Home",
    years: YEARS,
    features: FEATURES,
  });
}

module.exports = { showLandingPage };