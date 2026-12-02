const form = document.querySelector("#student-message");
const email = document.querySelector("#contact-email");
const message = form.elements.namedItem("message");

message.addEventListener("input", () => message.setCustomValidity(""));

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const body = message.value.trim();
  if (!body) {
    message.setCustomValidity("Please write a message.");
    message.reportValidity();
    return;
  }

  const topic = form.elements.namedItem("topic").value;
  const subject = encodeURIComponent(`Spanish class — ${topic}`);
  const draft = encodeURIComponent(body.replace(/\r?\n/g, "\r\n"));
  window.location.href = `${email.getAttribute("href")}?subject=${subject}&body=${draft}`;
});

// Consume a student-approved Akito inquiry once, within this browser tab.
try {
  const raw = sessionStorage.getItem("akito-contact-draft");
  if (raw) {
    sessionStorage.removeItem("akito-contact-draft");
    const draft = JSON.parse(raw);
    if (typeof draft.inquiry === "string" && Number.isFinite(draft.created) && Date.now()-draft.created>=0 && Date.now()-draft.created<600000) {
      form.elements.namedItem("topic").value = "Question";
      message.value = draft.inquiry.slice(0,500);
      const help = document.querySelector("#message-help");
      if (help) help.textContent = "Akito copied your inquiry here. Edit it and add any context before opening your email draft. Nothing has been sent.";
    }
  }
} catch (error) { /* Browser storage may be unavailable; the manual form still works. */ }
form.hidden = false;
