// Paste your Gumroad, Lemon Squeezy, or Stripe Payment Link here before charging anyone.
const PAYMENT_URL = "https://example.com/REPLACE_WITH_PAYMENT_LINK";

const PLACEHOLDER = "https://example.com/REPLACE_WITH_PAYMENT_LINK";

function wireBuyButtons() {
  const buttons = document.querySelectorAll("#buy-button, #buy-button-hero, #buy-button-card");
  buttons.forEach((button) => {
    button.setAttribute("href", PAYMENT_URL);
  });

  const note = document.getElementById("payment-placeholder-note");
  if (!note) return;
  if (PAYMENT_URL === PLACEHOLDER) {
    note.hidden = false;
  } else {
    note.hidden = true;
  }
}

wireBuyButtons();
