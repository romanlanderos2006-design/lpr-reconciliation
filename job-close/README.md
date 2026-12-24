# Job Close

A browser-only close-out tool for local service businesses. After a job, fill a short form, preview a printable receipt, and copy a review-request note. There are no accounts, no backend, and no database. The current draft stays in `localStorage` on the same browser.

This folder is a separate product from Quote Slip and from the LPR reconciliation app in the repo root.

## Open it locally

From the repo root:

```bash
cd job-close
python3 -m http.server 8081
```

Then open:

- Sales page: [http://localhost:8081/](http://localhost:8081/)
- Job Close tool: [http://localhost:8081/app.html](http://localhost:8081/app.html)

You can also open `job-close/index.html` directly in a browser. A local server is more reliable for print, clipboard copy, and `localStorage`.

## The $9 offer

Job Close is sold as a **one-time $9** download/use of this small site. The sales page is `index.html`. The Buy button is wired to this placeholder:

```text
https://example.com/REPLACE_WITH_PAYMENT_LINK
```

That constant lives at the top of `sales.js` as `PAYMENT_URL`. Roman pastes his own Payment Link there before charging anyone. Do not take payments while the placeholder is still in place.

## First-buyer plan

Shipping the page does not deposit money. A first sale happens only if a real person pays.

1. **Who to message.** People you can already reach: a cleaner, handyman, tutor, or photographer you know, plus 5–10 local operators in Facebook groups, Nextdoor, or Instagram who currently send receipts as texts or skip asking for a review.
2. **What to say.** Keep it short and honest:

   > I made a tiny after-job tool called Job Close. You type the job, it makes a printable receipt, and you get a short review-request note you can copy. No account. It's $9 once. Want to try it? If it saves you from writing receipts by hand, you can buy it here: [your payment link].

3. **What to do after they reply.** Send the local files or a link you host yourself, watch them close one real job, and only then ask them to pay. If they will not pay $9, the offer is not working yet. Change the message or the audience. Do not add features first.

A first extra ~$50/month is about six $9 sales. That takes outreach, not just putting the files in this repo.
