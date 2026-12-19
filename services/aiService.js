// services/aiService.js
// The ONLY file that talks to Google Gemini. Everything else calls askGemini().
// The API key is read from .env on the server and never sent to the browser.

const { GoogleGenAI, ApiError } = require("@google/genai");

const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS) || 20000; // give up after 20 seconds

// A known problem, with a code the controller turns into a friendly message
class AiError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "AiError";
    this.code = code; // "not-configured" | "rate-limited" | "timeout" | "unavailable" | "empty"
  }
}

let client = null; // created once, on first use

function getModel() {
  return process.env.GEMINI_MODEL || DEFAULT_MODEL;
}

function getClient() {
  if (!process.env.GEMINI_API_KEY) {
    throw new AiError("not-configured", "GEMINI_API_KEY is not set");
  }
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

// Turns any failure from the SDK into one of our AiError codes
function toAiError(error) {
  if (error instanceof AiError) return error;
  // Check name + status, not only instanceof: works even if two copies of the SDK are loaded
  const isApiError = error instanceof ApiError || error.name === "ApiError";
  if (isApiError && error.status === 429) {
    return new AiError("rate-limited", "Gemini free-tier limit reached");
  }
  const text = `${error.name} ${error.message}`.toLowerCase();
  if (text.includes("timeout") || text.includes("abort")) {
    return new AiError("timeout", "Gemini took too long to answer");
  }
  console.error("[Gemini] request failed:", error.status || "", error.message); // server log only, never shown to students
  return new AiError("unavailable", `Gemini request failed: ${error.message}`);
}

// Sends one prompt to Gemini and returns its text answer
async function askGemini({ systemInstruction, prompt, maxOutputTokens = 700 }) {
  try {
    const response = await getClient().models.generateContent({
      model: getModel(),
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.5, // fairly focused answers, still natural
        maxOutputTokens,
        httpOptions: {
          timeout: TIMEOUT_MS,
          retryOptions: { attempts: 1 }, // no automatic retries: each retry would use free quota
        },
      },
    });
    const text = (response.text || "").trim();
    if (!text) throw new AiError("empty", "Gemini returned an empty answer");
    return { text, model: getModel() };
  } catch (error) {
    throw toAiError(error);
  }
}

// Lets tests replace the real client with a fake one
function setClientForTests(fake) {
  client = fake;
}

module.exports = { AiError, askGemini, getModel, setClientForTests };
