// config/db.js
// Connects Mongoose to MongoDB using the MONGO_URI environment variable.

const mongoose = require("mongoose");

async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error("MONGO_URI is not set. Add it to your .env file.");
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000, // give up after 10 seconds instead of 30
  });

  console.log(
    `MongoDB connected → host: ${mongoose.connection.host}, database: ${mongoose.connection.name}`
  );
}

module.exports = connectDB;