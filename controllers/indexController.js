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
  { title: "Placement Readiness Score", text: "See how you would score at each shortlisting stage, and the 3 changes that help most." },
  { title: "Coding Practice", text: "Topic-wise DSA questions with hints, approach and complexity analysis." },
  { title: "Aptitude Tests", text: "Timed tests scored on the server, with explanations and topic-wise strengths." },
  { title: "Drive Experiences", text: "Learn from seniors: real drive rounds, eligibility and the topics asked." },
  { title: "AI Career Assistant", text: "Ask career questions anytime. Answers use your year, branch, goal and skills." },
  { title: "Projects and Internships", text: "Track projects from idea to completed, and applications from wishlist to offer." },
  { title: "Progress Dashboard", text: "Roadmap, coding, aptitude and readiness, all in one place." },
];

function showLandingPage(req, res) {
  res.render("pages/landing", {
    title: "Home",
    years: YEARS,
    features: FEATURES,
  });
}

module.exports = { showLandingPage };