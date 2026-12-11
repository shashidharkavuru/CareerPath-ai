// config/session.js
// Creates the session middleware. Sessions are stored in MongoDB so logins survive server restarts.

const session = require("express-session");
const connectMongo = require("connect-mongo");

// connect-mongo changed its export style between versions; this line works with both.
const MongoStore = connectMongo.MongoStore || connectMongo.default || connectMongo;

const SEVEN_DAYS_IN_SECONDS = 7 * 24 * 60 * 60;

function createSessionMiddleware() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET is not set. Add it to your .env file.");
  }

  return session({
    name: "careerpath.sid",
    secret,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,
      collectionName: "sessions",
      ttl: SEVEN_DAYS_IN_SECONDS,
    }),
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: SEVEN_DAYS_IN_SECONDS * 1000,
    },
  });
}

module.exports = createSessionMiddleware;