const fileInput = document.querySelector("#local-pdf");
const reader = document.querySelector("#book-reader");
const openPdf = document.querySelector("#open-pdf");
const statusMessage = document.querySelector("#book-status");
const fileLabel = document.querySelector("#local-label");
let localUrl;

fileInput.addEventListener("change", () => {
  const [file] = fileInput.files;
  if (!file) return;

  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) {
    statusMessage.textContent = "Choose a PDF file to use the reader.";
    return;
  }

  if (localUrl) URL.revokeObjectURL(localUrl);
  localUrl = URL.createObjectURL(file);
  reader.src = localUrl;
  reader.hidden = false;
  openPdf.href = localUrl;
  openPdf.hidden = false;
  statusMessage.textContent = file.name + " is open in your browser.";
  fileLabel.textContent = "Open another PDF";
});

// Keep the unit selected on Study when opening textbook or audio resources.
(() => {
  const n = new URLSearchParams(location.search).get("unit");
  if (!/^[0-9]$/.test(n)) return;
  const row = document.querySelectorAll(".unit-index li")[Number(n)];
  if (row) {
    document.getElementById("current-book-page").textContent =
      "Unit " + n + " · " + row.querySelector("strong").textContent +
      " · Printed " + row.querySelector(".print-page").textContent;
  }
  if (location.hash !== "#audio") return;
  const dest = Array.from(document.querySelectorAll(".audio-unit"))
    .find(section => section.querySelector("summary").textContent.trim() === "Unit " + n);
  if (dest) {
    dest.open = true;
    window.addEventListener("load", () => requestAnimationFrame(() => dest.scrollIntoView({block:"start"})));
  }
})();
