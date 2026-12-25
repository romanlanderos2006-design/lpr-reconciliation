const PAYMENT_URL = "https://example.com/REPLACE_WITH_PAYMENT_LINK";

document.querySelectorAll("#buy-button, #buy-button-hero, #buy-button-foot").forEach((el) => {
  el.setAttribute("href", PAYMENT_URL);
});
