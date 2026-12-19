// public/js/assistant.js
// Small helpers for the assistant page: character count, example buttons,
// and a "Thinking..." state so the student does not click Ask twice.

(function () {
  const form = document.getElementById("asst-form");
  if (!form) return;

  const textarea = document.getElementById("question");
  const count = document.getElementById("asst-count");
  const submit = document.getElementById("asst-submit");
  form.classList.add("is-enhanced"); // shows the example buttons

  function updateCount() {
    count.textContent = textarea.value.length;
  }

  form.querySelectorAll(".asst-example").forEach((button) => {
    button.addEventListener("click", () => {
      textarea.value = button.dataset.question;
      updateCount();
      textarea.focus();
    });
  });

  textarea.addEventListener("input", updateCount);
  form.addEventListener("submit", () => {
    submit.disabled = true; // stops a double submit while Gemini is answering
    submit.querySelector("span").textContent = "Thinking...";
  });
  updateCount();
})();
