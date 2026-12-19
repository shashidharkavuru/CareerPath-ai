// public/js/aptitudeTest.js
// Upgrades the test page: one question at a time, timer, palette, confirm dialog.
// The SERVER still decides everything: this file only helps the student.

(function () {
  const form = document.getElementById("exam-form");
  if (!form) return;

  const questions = Array.from(form.querySelectorAll(".exam-question"));
  const dots = Array.from(form.querySelectorAll(".exam-dot[data-goto]"));
  const prevButton = document.getElementById("exam-prev");
  const nextButton = document.getElementById("exam-next");
  const answeredCount = document.getElementById("exam-answered-count");
  const progressBar = document.getElementById("exam-progress-bar");
  const announcer = document.getElementById("exam-announcer");
  const storageKey = "aptitude-answers-" + form.dataset.attemptId;
  let current = 0;
  let submitting = false;

  form.classList.add("is-enhanced"); // CSS now shows one question at a time

  // ---- Saving answers in this tab, so a refresh does not lose them ----
  function readSaved() {
    try {
      return JSON.parse(sessionStorage.getItem(storageKey)) || {};
    } catch (error) {
      return {}; // storage blocked or broken: just start empty
    }
  }

  function saveAnswers() {
    const answers = {};
    new FormData(form).forEach((value, name) => (answers[name] = value));
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(answers));
    } catch (error) {
      // Not saved; the test still works
    }
  }

  function restoreAnswers() {
    const saved = readSaved();
    Object.keys(saved).forEach((name) => {
      const input = form.querySelector(`input[name="${CSS.escape(name)}"][value="${CSS.escape(saved[name])}"]`);
      if (input) input.checked = true;
    });
  }

  // ---- Answered state ----
  function isAnswered(index) {
    return questions[index].querySelector("input:checked") !== null;
  }

  function countAnswered() {
    return questions.filter((_, i) => isAnswered(i)).length;
  }

  function refreshStatus() {
    const answered = countAnswered();
    answeredCount.textContent = answered;
    progressBar.style.width = (answered / questions.length) * 100 + "%";
    dots.forEach((dot, i) => {
      dot.classList.toggle("is-answered", isAnswered(i));
      dot.classList.toggle("is-current", i === current);
      if (i === current) dot.setAttribute("aria-current", "step");
      else dot.removeAttribute("aria-current");
    });
  }

  // ---- Moving between questions ----
  function showQuestion(index, moveFocus) {
    current = Math.max(0, Math.min(index, questions.length - 1));
    questions.forEach((q, i) => q.classList.toggle("is-current", i === current));
    prevButton.disabled = current === 0;
    nextButton.disabled = current === questions.length - 1;
    refreshStatus();
    if (moveFocus) {
      const target = questions[current].querySelector("input:checked") || questions[current].querySelector("input");
      if (target) target.focus({ preventScroll: true });
      questions[current].scrollIntoView({ block: "nearest" });
    }
  }

  prevButton.addEventListener("click", () => showQuestion(current - 1, true));
  nextButton.addEventListener("click", () => showQuestion(current + 1, true));
  dots.forEach((dot) => dot.addEventListener("click", () => showQuestion(Number(dot.dataset.goto), true)));

  form.addEventListener("change", () => {
    saveAnswers();
    refreshStatus();
  });

  // ---- Submitting ----
  const dialog = document.getElementById("exam-confirm");
  const dialogText = document.getElementById("exam-confirm-text");

  function finalSubmit() {
    if (submitting) return; // never send twice
    submitting = true;
    try {
      sessionStorage.removeItem(storageKey);
    } catch (error) {
      // ignore
    }
    form.submit(); // submits without firing the "submit" event again
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (submitting) return;
    const left = questions.length - countAnswered();
    dialogText.textContent = left > 0
      ? `You have ${left} unanswered question${left === 1 ? "" : "s"}. You cannot change answers after submitting.`
      : "All questions answered. You cannot change answers after submitting.";
    if (typeof dialog.showModal === "function") dialog.showModal();
    else if (window.confirm(dialogText.textContent)) finalSubmit(); // very old browsers
  });

  document.getElementById("exam-cancel").addEventListener("click", () => dialog.close());
  document.getElementById("exam-confirm-submit").addEventListener("click", finalSubmit);

  // ---- Timer (display only; the server checks the real deadline) ----
  const timer = document.getElementById("exam-timer");
  const timerText = document.getElementById("exam-timer-text");
  // Seconds left came from the SERVER clock. Counting from now avoids wrong PC clocks.
  const deadline = Date.now() + Number(timer.dataset.secondsLeft) * 1000;
  let warned = false;

  function formatTime(seconds) {
    return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  }

  function tick() {
    const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    timerText.textContent = formatTime(left);
    if (left <= 60 && !warned) {
      warned = true;
      timer.classList.add("is-warning");
      announcer.textContent = "Less than one minute left.";
    }
    if (left === 0) {
      clearInterval(intervalId);
      if (dialog.open) dialog.close();
      document.getElementById("exam-overlay").hidden = false;
      finalSubmit(); // auto-submit; the server allows a short grace period
    }
  }

  const intervalId = setInterval(tick, 250);
  restoreAnswers();
  showQuestion(0, false);
  tick();
})();
