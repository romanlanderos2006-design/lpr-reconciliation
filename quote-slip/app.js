const STORAGE_KEY = "quote-slip-draft";

const form = document.getElementById("quote-form");
const lineItemsEl = document.getElementById("line-items");
const previewEl = document.getElementById("quote-preview");
const saveStatusEl = document.getElementById("save-status");
const template = document.getElementById("line-item-template");

function money(value) {
  const amount = Number.isFinite(value) ? value : 0;
  return amount.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function numberOrZero(value) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function emptyItem() {
  return { description: "", qty: "", rate: "" };
}

function defaultDraft() {
  return {
    businessName: "",
    clientName: "",
    jobTitle: "",
    taxPercent: "",
    notes: "",
    validUntil: "",
    items: [emptyItem()],
  };
}

function readForm() {
  const items = [...lineItemsEl.querySelectorAll(".item-row")].map((row) => ({
    description: row.querySelector(".item-desc").value,
    qty: row.querySelector(".item-qty").value,
    rate: row.querySelector(".item-rate").value,
  }));

  return {
    businessName: document.getElementById("business-name").value,
    clientName: document.getElementById("client-name").value,
    jobTitle: document.getElementById("job-title").value,
    taxPercent: document.getElementById("tax-percent").value,
    notes: document.getElementById("notes").value,
    validUntil: document.getElementById("valid-until").value,
    items: items.length ? items : [emptyItem()],
  };
}

function writeForm(draft) {
  document.getElementById("business-name").value = draft.businessName || "";
  document.getElementById("client-name").value = draft.clientName || "";
  document.getElementById("job-title").value = draft.jobTitle || "";
  document.getElementById("tax-percent").value = draft.taxPercent || "";
  document.getElementById("notes").value = draft.notes || "";
  document.getElementById("valid-until").value = draft.validUntil || "";

  lineItemsEl.innerHTML = "";
  const items = Array.isArray(draft.items) && draft.items.length ? draft.items : [emptyItem()];
  items.forEach((item) => addItemRow(item, false));
}

function addItemRow(item = emptyItem(), shouldSave = true) {
  const node = template.content.firstElementChild.cloneNode(true);
  node.querySelector(".item-desc").value = item.description || "";
  node.querySelector(".item-qty").value = item.qty || "";
  node.querySelector(".item-rate").value = item.rate || "";
  lineItemsEl.appendChild(node);
  if (shouldSave) persistAndRender();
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

function renderPreview(draft) {
  const rows = draft.items
    .map((item) => {
      const qty = numberOrZero(item.qty);
      const rate = numberOrZero(item.rate);
      const amount = qty * rate;
      const hasContent = item.description || item.qty || item.rate;
      if (!hasContent) return "";
      return `<tr>
        <td>${escapeHtml(item.description || "Untitled item")}</td>
        <td class="num">${escapeHtml(item.qty || "0")}</td>
        <td class="num">${money(rate)}</td>
        <td class="num">${money(amount)}</td>
      </tr>`;
    })
    .filter(Boolean)
    .join("");

  const subtotal = draft.items.reduce((sum, item) => sum + numberOrZero(item.qty) * numberOrZero(item.rate), 0);
  const taxPercent = numberOrZero(draft.taxPercent);
  const tax = subtotal * (taxPercent / 100);
  const total = subtotal + tax;

  previewEl.innerHTML = `
    <div class="quote-kicker">
      <div>
        <p class="eyebrow">Quote</p>
        <h2>${escapeHtml(draft.businessName || "Your business")}</h2>
      </div>
      <div class="quote-meta">
        <div>Valid until</div>
        <strong>${escapeHtml(formatDate(draft.validUntil))}</strong>
      </div>
    </div>
    <div class="quote-parties">
      <div>
        <h3>Prepared for</h3>
        <p>${escapeHtml(draft.clientName || "Client name")}</p>
      </div>
      <div>
        <h3>From</h3>
        <p>${escapeHtml(draft.businessName || "Business name")}</p>
      </div>
    </div>
    <p class="job-title">${escapeHtml(draft.jobTitle || "Job title")}</p>
    <table class="quote-table">
      <thead>
        <tr>
          <th>Description</th>
          <th class="num">Qty</th>
          <th class="num">Rate</th>
          <th class="num">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${rows || `<tr><td class="empty-preview" colspan="4">Add a line item to see it here.</td></tr>`}
      </tbody>
    </table>
    <div class="totals">
      <div><span>Subtotal</span><span>${money(subtotal)}</span></div>
      <div><span>Tax (${taxPercent || 0}%)</span><span>${money(tax)}</span></div>
      <div class="grand"><span>Total</span><span>${money(total)}</span></div>
    </div>
    ${draft.notes ? `<p class="quote-notes"><strong>Notes.</strong> ${escapeHtml(draft.notes)}</p>` : ""}
    <p class="quote-valid">This quote is valid until ${escapeHtml(formatDate(draft.validUntil))}.</p>
  `;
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
    return { ...defaultDraft(), ...parsed, items: parsed.items || [emptyItem()] };
  } catch (error) {
    return defaultDraft();
  }
}

function clearDraft() {
  localStorage.removeItem(STORAGE_KEY);
  writeForm(defaultDraft());
  persistAndRender();
  saveStatusEl.textContent = "Draft cleared.";
}

document.getElementById("add-item").addEventListener("click", () => addItemRow());
document.getElementById("clear-draft").addEventListener("click", clearDraft);
document.getElementById("print-button").addEventListener("click", () => window.print());

form.addEventListener("input", persistAndRender);
lineItemsEl.addEventListener("click", (event) => {
  const button = event.target.closest(".remove-item");
  if (!button) return;
  const rows = lineItemsEl.querySelectorAll(".item-row");
  if (rows.length === 1) {
    const row = rows[0];
    row.querySelector(".item-desc").value = "";
    row.querySelector(".item-qty").value = "";
    row.querySelector(".item-rate").value = "";
  } else {
    button.closest(".item-row").remove();
  }
  persistAndRender();
});

writeForm(loadDraft());
persistAndRender();
