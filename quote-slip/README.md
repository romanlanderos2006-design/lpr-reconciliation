# Quote Slip

A browser-only quote tool for freelancers and local service businesses. Fill a form, preview a professional quote, then print or save it as a PDF. There are no accounts, no backend, and no database. The current draft stays in `localStorage` on the same browser.

This folder is a separate product from the LPR reconciliation app in the repo root.

## Open it locally

From the repo root:

```bash
cd quote-slip
python3 -m http.server 8080
```

Then open:

- Sales page: [http://localhost:8080/](http://localhost:8080/)
- Quote tool: [http://localhost:8080/app.html](http://localhost:8080/app.html)

You can also open `quote-slip/index.html` directly in a browser. A local server is more reliable for print and `localStorage`.

## The $9 offer

Quote Slip is sold as a **one-time $9** download/use of this small site. The sales page is `index.html`. The Buy button is wired to this placeholder:

```text
https://example.com/REPLACE_WITH_PAYMENT_LINK
```

That constant lives at the top of `sales.js` as `PAYMENT_URL`. Before charging anyone, replace it with your own Gumroad, Lemon Squeezy, or Stripe Payment Link. Do not take payments while the placeholder is still in place.

## First-buyer plan

Shipping the app does not deposit money. A first sale happens only if a real person pays.

1. **Who to message.** People you can already reach: a cleaner, handyman, tutor, or photographer you know, plus 5–10 local operators in Facebook groups, Nextdoor, or Instagram who currently send quotes as texts or Word docs.
2. **What to say.** Keep it short and honest:

   > I made a tiny quote tool called Quote Slip. You type the job, it makes a printable quote, and you can save it as a PDF. No account. It's $9 once. Want to try it? If it saves you from rewriting quotes by hand, you can buy it here: [your payment link].

3. **What to do after they reply.** Send the local files or a link you host yourself, watch them fill one real quote, and only then ask them to pay. If they will not pay $9, the offer is not working yet. Change the message or the audience. Do not add features first.

A first extra ~$50/month is about six $9 sales. That takes outreach, not just putting the files in this repo.
