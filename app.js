// app.js
// Entry point of CareerPath AI: creates the Express app and starts the server.

const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

// Temporary test route — will be replaced by the real landing page in Task 7.
app.get("/", (req, res) => {
  res.send("CareerPath AI server is running");
});

app.listen(PORT, () => {
  console.log(`CareerPath AI server running at http://localhost:${PORT}`);
});