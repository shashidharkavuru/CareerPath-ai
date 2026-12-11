// scripts/testUserModel.js
// Manual check for models/User.js.
// Run from the project root:  node --env-file=.env scripts/testUserModel.js

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const { User } = require("../models/User");

const TEST_EMAIL = "test.student@example.com";

async function run() {
  await connectDB();
  await User.init(); // wait until indexes (unique email) are built in Atlas

  // Remove the test user left from an earlier run
  await User.deleteOne({ email: TEST_EMAIL });

  // 1. Valid user: name is trimmed, email is lowercased
  const passwordHash = await User.hashPassword("Test@1234");
  const created = await User.create({
    name: "  Test Student  ",
    email: "Test.Student@Example.com",
    passwordHash,
    year: 2,
    branch: "cse",
    languages: ["C++", "JavaScript"],
    skills: ["HTML", "Node.js"],
    careerGoal: "full-stack-developer",
  });
  console.log(`\n1. Created: "${created.name}" | ${created.email}`);

  // 2. A normal query hides passwordHash
  const normal = await User.findById(created._id);
  console.log("2. passwordHash in a normal query:", normal.passwordHash);

  // 3. Explicitly select the hash, then compare passwords
  const withHash = await User.findById(created._id).select("+passwordHash");
  console.log("3. Hash starts with:", withHash.passwordHash.slice(0, 7));
  console.log("   Correct password matches:", await withHash.comparePassword("Test@1234"));
  console.log("   Wrong password matches:  ", await withHash.comparePassword("wrong-pass"));

  // 4. Invalid data is rejected with our messages
  try {
    await User.create({ name: "A", email: "not-an-email", passwordHash: "x", year: 7, branch: "xyz" });
  } catch (error) {
    console.log("4. Validation errors:");
    for (const field in error.errors) {
      console.log(`   - ${field}: ${error.errors[field].message}`);
    }
  }

  // 5. Same email again is rejected by the unique index
  try {
    await User.create({ name: "Copy", email: TEST_EMAIL, passwordHash, year: 1 });
  } catch (error) {
    console.log("5. Duplicate email → error code:", error.code);
  }
}

run()
  .catch((error) => console.error("Test failed:", error.message))
  .finally(() => mongoose.disconnect());