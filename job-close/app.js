const STORAGE_KEY = "job-close-draft";

const form = document.getElementById("job-form");
const previewEl = document.getElementById("receipt-preview");
const reviewEl = document.getElementById("review-message");
const saveStatusEl = document.getElementById("save-status");
const copyStatusEl = document.getElementById("copy-status");

function money(value) {
  const amount = Number.isFinite(value) ? value : 0;
  return amount.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function numberOrZero(value) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function defaultDraft() {
  return {
    businessName: "",
    clientName: "",
    jobTitle: "",
    amountPaid: "",
    paymentMethod: "",
    date: "",
    notes: "",
    reviewLink: "",
  };
}

function readForm() {
  return {
    businessName: document.getElementById("business-name").value,
    clientName: document.getElementById("client-name").value,
    jobTitle: document.getElementById("job-title").value,
    amountPaid: document.getElementById("amount-paid").value,
    paymentMethod: document.getElementById("payment-method").value,
    date: document.getElementById("job-date").value,
    notes: document.getElementById("notes").value,
    reviewLink: document.getElementById("review-link").value,
  };
}

function writeForm(draft) {
  document.getElementById("business-name").value = draft.businessName || "";
  document.getElementById("client-name").value = draft.clientName || "";
  document.getElementById("job-title").value = draft.jobTitle || "";
  document.getElementById("amount-paid").value = draft.amountPaid || "";
  document.getElementById("payment-method").value = draft.paymentMethod || "";
  document.getElementById("job-date").value = draft.date || "";
  document.getElementById("notes").value = draft.notes || "";
  document.getElementById("review-link").value = draft.reviewLink || "";
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildReviewMessage(draft) {
  const client = draft.clientName.trim() || "there";
  const job = draft.jobTitle.trim() || "the job";
  const business = draft.businessName.trim();
  const link = draft.reviewLink.trim();

  let message = `Hi ${client}, thank you for choosing us for ${job}.`;
  if (link) {
    message += ` If you have a moment, a short review would help a lot: ${link}`;
  } else {
    message += " If you have a moment, a short review would help a lot.";
  }
  if (business) {
    message += ` — ${business}`;
  }
  return message;
}

function renderPreview(draft) {
  const amount = numberOrZero(draft.amountPaid);
  previewEl.innerHTML = `
    <div class="receipt-kicker">
      <div>
        <p class="eyebrow">Receipt</p>
        <h2>${escapeHtml(draft.businessName || "Your business")}</h2>
      </div>
      <div class="receipt-meta">
        <div>Date</div>
        <strong>${escapeHtml(formatDate(draft.date))}</strong>
      </div>
    </div>
    <div class="receipt-parties">
      <div>
        <h3>Paid by</h3>
        <p>${escapeHtml(draft.clientName || "Client name")}</p>
      </div>
      <div>
        <h3>Received by</h3>
        <p>${escapeHtml(draft.businessName || "Business name")}</p>
      </div>
    </div>
    <p class="job-title">${escapeHtml(draft.jobTitle || "Job title")}</p>
    <div class="receipt-lines">
      <div>
        <span>Amount paid</span>
        <strong>${money(amount)}</strong>
      </div>
      <div>
        <span>Payment method</span>
        <strong>${escapeHtml(draft.paymentMethod || "—")}</strong>
      </div>
      <div class="grand">
        <span>Status</span>
        <strong>Paid</strong>
      </div>
    </div>
    ${draft.notes ? `<p class="receipt-notes"><strong>Notes.</strong> ${escapeHtml(draft.notes)}</p>` : ""}
    <p class="receipt-thanks">Thank you for your business.</p>
  `;
  reviewEl.value = buildReviewMessage(draft);
}

function persistAndRender() {
  const draft = readForm();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  renderPreview(draft);
  saveStatusEl.textContent = "Draft saved in this browser.";
}

function loadDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultDraft();
    const parsed = JSON.parse(raw);
    return { ...defaultDraft(), ...parsed };
  } catch (error) {
    return defaultDraft();
  }
}

function clearDraft() {
  localStorage.removeItem(STORAGE_KEY);
  writeForm(defaultDraft());
  persistAndRender();
  saveStatusEl.textContent = "Draft cleared.";
  copyStatusEl.textContent = "";
}

async function copyReviewMessage() {
  const text = reviewEl.value;
  try {
    await navigator.clipboard.writeText(text);
    copyStatusEl.textContent = "Review request copied.";
  } catch (error) {
    reviewEl.focus();
    reviewEl.select();
    const copied = document.execCommand("copy");
    copyStatusEl.textContent = copied ? "Review request copied." : "Select the message and copy it.";
  }
}

document.getElementById("clear-draft").addEventListener("click", clearDraft);
document.getElementById("print-button").addEventListener("click", () => window.print());
document.getElementById("copy-review").addEventListener("click", copyReviewMessage);

form.addEventListener("input", persistAndRender);
form.addEventListener("change", persistAndRender);

writeForm(loadDraft());
persistAndRender();
