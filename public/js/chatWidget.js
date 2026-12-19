// public/js/chatWidget.js
// Floating AI chat: open/close the panel, send the question with fetch(),
// and show the answer as a chat bubble without reloading the page.
// The server does all the real work (limits, Gemini call, saving).

(function () {
  const fab = document.getElementById("chat-fab");
  const panel = document.getElementById("chat-panel");
  if (!fab || !panel) return;

  const closeButton = document.getElementById("chat-close");
  const form = document.getElementById("chat-form");
  const input = document.getElementById("chat-input");
  const send = document.getElementById("chat-send");
  const body = document.getElementById("chat-body");
  const left = document.getElementById("chat-left");
  let usageLoaded = false;
  let busy = false;

  function setOpen(open) {
    panel.hidden = !open;
    fab.setAttribute("aria-expanded", String(open));
    fab.setAttribute("aria-label", open ? "Close AI Career Assistant" : "Open AI Career Assistant");
    fab.classList.toggle("is-open", open);
    if (open) {
      input.focus();
      if (!usageLoaded) loadUsage();
    }
  }

  // Adds one bubble. textContent (not innerHTML) so AI text can never run as HTML.
  function addBubble(text, kind) {
    const bubble = document.createElement("div");
    bubble.className = "chat-msg chat-" + kind;
    bubble.textContent = text;
    body.appendChild(bubble);
    body.scrollTop = body.scrollHeight;
    return bubble;
  }

  function showLeft(data) {
    left.textContent = ` \u00b7 ${data.remaining} of ${data.limit} left today`;
  }

  // If the session ended, the server redirects to the login page (HTML, not JSON)
  async function readJson(response) {
    const type = response.headers.get("content-type") || "";
    if (!type.includes("application/json")) throw new Error("Your session has ended. Please refresh the page and log in again.");
    return response.json();
  }

  async function loadUsage() {
    try {
      const response = await fetch("/assistant/usage.json", { headers: { Accept: "application/json" } });
      const data = await readJson(response);
      if (response.ok) {
        showLeft(data);
        usageLoaded = true;
      }
    } catch (error) {
      // The counter is only extra information; the chat still works without it
    }
  }

  async function ask(question) {
    busy = true;
    send.disabled = true;
    addBubble(question, "user");
    input.value = "";
    const reply = addBubble("Thinking...", "ai");
    reply.classList.add("is-thinking");

    try {
      const response = await fetch("/assistant/ask.json", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
        body: new URLSearchParams({ question }),
      });
      const data = await readJson(response);
      if (!response.ok) throw new Error(data.error || "Something went wrong. Please try again.");

      reply.textContent = data.answer;
      reply.classList.remove("is-thinking");
      body.scrollTop = reply.offsetTop - 8; // show the start of the answer
      showLeft(data);
    } catch (error) {
      reply.remove();
      const message = error instanceof TypeError ? "Could not reach the server. Check your internet connection." : error.message;
      addBubble(message, "error");
      input.value = question; // keep the question so the student can try again
    } finally {
      busy = false;
      send.disabled = false;
      input.focus();
    }
  }

  fab.addEventListener("click", (event) => {
    event.preventDefault(); // with JavaScript, open the panel instead of going to /assistant
    setOpen(panel.hidden);
  });

  closeButton.addEventListener("click", () => {
    setOpen(false);
    fab.focus();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      setOpen(false);
      fab.focus();
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (busy) return; // stops a double send while Gemini is answering
    const question = input.value.trim();
    if (question.length < 5) {
      addBubble("Please type at least 5 characters.", "error");
      return;
    }
    ask(question);
  });

  // Enter sends; Shift+Enter makes a new line
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
})();