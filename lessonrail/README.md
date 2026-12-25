# Lessonrail

A browser-only studio board for independent music teachers. Open today’s rail, read the last-lesson line, flag makeups and unpaid lessons, and write the next one-liner before the following student sits down. There are no accounts, no backend, and no database. The board stays in `localStorage` on the same browser.

This folder is a separate product from Quote Slip and from the LPR reconciliation app in the repo root.

## Open it locally

From the repo root:

```bash
cd lessonrail
python3 -m http.server 8081
```

Then open:

- Sales page: [http://localhost:8081/](http://localhost:8081/)
- Studio board: [http://localhost:8081/app.html](http://localhost:8081/app.html)

You can also open `lessonrail/index.html` directly in a browser. A local server is more reliable for `localStorage`.

The sample studio loads on first open. Use **Load sample** on the board if you want that demo back.

## The $19 offer

Lessonrail is sold as a **one-time $19** download/use of this small site. The sales page is `index.html`. The Buy button is wired to this placeholder:

```text
https://example.com/REPLACE_WITH_PAYMENT_LINK
```

That constant lives at the top of `sales.js` as `PAYMENT_URL`. Before charging anyone, replace it with your own Gumroad, Lemon Squeezy, or Stripe Payment Link. Do not take payments while the placeholder is still in place.

$19 is on purpose. My Music Staff is $16.95/month for teachers who want invoices, SMS, and a parent portal. Lessonrail is the cheaper one-time board for teachers who will not run that suite. Do not drop this to $9.

## First-buyer plan

Shipping the board does not deposit money. A first sale happens only if a real teacher pays.

1. **Who to message.** Independent music teachers you can already reach, plus 8–12 teachers in local Facebook groups, MTNA chapter lists, or studio-rental boards who still run the day from a planner and memory. Skip teachers who already live in My Music Staff or Teachworks.
2. **What to say.** Keep it short and honest:

   > I made a tiny studio board called Lessonrail. You open today’s lessons, see the last note, who owes a makeup, and who has not paid. No account. It’s $19 once. Want to try it on one teaching day? If it earns a place on the piano, you can buy it here: [your payment link].

3. **What to do after they reply.** Send the local files or a link you host yourself, watch them run one real day, and only then ask them to pay. If they will not pay $19, the offer is not working yet. Change the message or the audience. Do not add a parent portal first.

A first extra ~$50/month is about three $19 sales. That takes outreach, not just putting the files in this repo. One-time sales do not compound; leftover monthly income needs new teachers until a later sync plan exists.
