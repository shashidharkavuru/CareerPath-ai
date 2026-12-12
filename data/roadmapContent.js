// data/roadmapContent.js
// Four-year roadmap content. General guidance written for CareerPath AI,
// not an official university syllabus. Edit here, then run the seed script again.
// Task order inside each year comes from the position in the list.

const ROADMAPS = [
  {
    year: 1,
    title: "Build strong foundations",
    summary: "Learn to program, start web basics, and build good habits early.",
    tasks: [
      {
        slug: "y1-programming-fundamentals",
        title: "Learn programming fundamentals",
        category: "programming",
        description:
          "Pick one language (C, C++, Python or Java) and learn variables, conditions, loops, functions and arrays. Solve 30 to 50 simple problems to build logic.",
      },
      {
        slug: "y1-math-for-cs",
        title: "Basic mathematics for CS",
        category: "cs-fundamentals",
        description:
          "Revise logic, sets, functions, number systems and basic probability. These appear in DSA, aptitude tests and later CS subjects.",
      },
      {
        slug: "y1-communication",
        title: "Start improving communication",
        category: "communication",
        description:
          "Practise speaking in English daily, read articles, and learn to introduce yourself clearly in under two minutes.",
      },
      {
        slug: "y1-html-css",
        title: "Learn HTML and CSS",
        category: "web-development",
        description:
          "Build simple static pages: structure with HTML, layout with Flexbox and Grid, and make them responsive on phones.",
      },
      {
        slug: "y1-javascript-basics",
        title: "Learn JavaScript basics",
        category: "web-development",
        description:
          "Learn variables, functions, arrays, objects and DOM events, and add interactivity to your HTML pages.",
      },
      {
        slug: "y1-git-github",
        title: "Learn Git and GitHub",
        category: "programming",
        description:
          "Learn init, add, commit, branch and push. Put every project you build on GitHub from now on.",
      },
      {
        slug: "y1-beginner-project",
        title: "Build your first project",
        category: "projects",
        description:
          "Build and publish a small project such as a portfolio, calculator or to-do list, with a short README explaining it.",
      },
    ],
  },
  {
    year: 2,
    title: "Master core computer science",
    summary: "Build DSA skills, learn the core CS subjects, and start full-stack development.",
    tasks: [
      {
        slug: "y2-dsa-foundations",
        title: "Learn DSA foundations",
        category: "dsa",
        description:
          "Learn arrays, strings, linked lists, stacks, queues, recursion, sorting and searching, with time and space complexity. Practise problems regularly.",
      },
      {
        slug: "y2-oop",
        title: "Object-oriented programming",
        category: "cs-fundamentals",
        description:
          "Understand classes, objects, encapsulation, inheritance, polymorphism and abstraction, and apply them in C++ or Java.",
      },
      {
        slug: "y2-dbms-sql",
        title: "Learn DBMS and SQL",
        category: "cs-fundamentals",
        description:
          "Learn the relational model, keys, normalisation, joins, indexing and transactions. Write SQL queries on a sample database.",
      },
      {
        slug: "y2-operating-systems",
        title: "Study operating systems",
        category: "cs-fundamentals",
        description:
          "Study processes, threads, CPU scheduling, deadlocks, memory management and paging. These are common interview topics.",
      },
      {
        slug: "y2-computer-networks",
        title: "Study computer networks",
        category: "cs-fundamentals",
        description:
          "Learn the OSI and TCP/IP models, HTTP, DNS, TCP vs UDP, and how a request travels from the browser to a server.",
      },
      {
        slug: "y2-full-stack-basics",
        title: "Learn full-stack development basics",
        category: "web-development",
        description:
          "Learn a backend such as Node.js with Express, connect a database, and build simple create, read, update and delete features with login.",
      },
      {
        slug: "y2-intermediate-project",
        title: "Build an intermediate project",
        category: "projects",
        description:
          "Build a full-stack project with a database and login, deploy it online, and document how it works.",
      },
    ],
  },
  {
    year: 3,
    title: "Get internship-ready",
    summary: "Go deeper in DSA, build a strong profile, and start applying for internships.",
    tasks: [
      {
        slug: "y3-advanced-dsa",
        title: "Practise advanced DSA",
        category: "dsa",
        description:
          "Practise trees, graphs, heaps, hashing, greedy algorithms and dynamic programming, with steady practice on coding platforms.",
      },
      {
        slug: "y3-internship-prep",
        title: "Prepare for internships",
        category: "career",
        description:
          "Shortlist companies and roles, track application deadlines, and prepare for online assessments and interviews.",
      },
      {
        slug: "y3-resume",
        title: "Build your resume",
        category: "career",
        description:
          "Create a one-page resume with your projects, skills and achievements, using clear bullet points with results where possible.",
      },
      {
        slug: "y3-linkedin-github",
        title: "Improve your LinkedIn and GitHub",
        category: "career",
        description:
          "Complete your LinkedIn profile, pin your best GitHub repositories, and add clear README files with screenshots.",
      },
      {
        slug: "y3-hackathons",
        title: "Take part in hackathons",
        category: "projects",
        description:
          "Join at least one hackathon or coding contest to practise teamwork, working under time pressure and quick prototyping.",
      },
      {
        slug: "y3-technical-interview-practice",
        title: "Practise technical interviews",
        category: "career",
        description:
          "Practise explaining your projects and solving problems out loud through mock interviews with friends or seniors.",
      },
      {
        slug: "y3-advanced-project",
        title: "Build an advanced project",
        category: "projects",
        description:
          "Build a project that solves a real problem, using technologies relevant to your career goal, and deploy it.",
      },
    ],
  },
  {
    year: 4,
    title: "Crack placements",
    summary: "Prepare for company processes, interviews and applications.",
    tasks: [
      {
        slug: "y4-company-specific-prep",
        title: "Company-specific preparation",
        category: "career",
        description:
          "Research each target company's hiring process, eligibility and interview pattern using its official careers page and other verified sources.",
      },
      {
        slug: "y4-aptitude-reasoning",
        title: "Aptitude and reasoning",
        category: "aptitude",
        description:
          "Practise quantitative aptitude, logical reasoning and verbal ability with timed tests.",
      },
      {
        slug: "y4-coding-interviews",
        title: "Coding interview practice",
        category: "dsa",
        description:
          "Solve medium-level problems under time limits and practise writing clean code with test cases.",
      },
      {
        slug: "y4-technical-revision",
        title: "Revise technical subjects",
        category: "cs-fundamentals",
        description:
          "Revise OOP, DBMS, operating systems and computer networks, and be ready to explain your projects in depth.",
      },
      {
        slug: "y4-hr-interview",
        title: "Prepare for HR interviews",
        category: "communication",
        description:
          "Prepare answers about yourself, your strengths, weaknesses, teamwork and career goals, and practise them out loud.",
      },
      {
        slug: "y4-placement-applications",
        title: "Apply for placements",
        category: "career",
        description:
          "Register for campus placements, apply off-campus, and track every application and its status.",
      },
    ],
  },
];

module.exports = { ROADMAPS };