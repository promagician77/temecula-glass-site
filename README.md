# Ads that pay for themselves in completed jobs: a two-shop auto glass and film account, worked through

A static page for Copper Ridge Auto Glass & Film (fictional), Temecula and Murrieta. It deploys to Vercel as is, with no build step: `vercel deploy`.

## Measured
- 32 of 32 checks pass across 4 test suites (budget, lead ledger, upload files, creative).
- $5,000 a month split into 10 ad sets is $115 a week each; reaching about 50 results a week would take $2.31 a lead.
- At the page's $5,250 budget and the assumed costs per lead, the best of 10 service-and-city Meta ad sets gets about 4.6 leads a week; with 2 ad sets, each gets 6.9 to 15.
- Over 90 synthetic days the platforms counted 539 conversions; 222 (41%) were junk or repeats. The ledger qualified 351; 118 booked and 101 completed for $70,237.
- The cheapest lead by the platforms' count (Meta tint) ranks 6 of 10 on completed revenue per ad dollar.
- Google offline conversion file: 321 rows, 0 errors. Meta CRM events: 210 in 78 daily batches, 0 errors. A typical first draft of the same files: 626 and 1,457 errors.
- Planted mistakes caught: 13 of 13 contacts given the right reason, 17 of 17 file mistakes, 10 of 10 copy mistakes.
- 113 ad lines, hooks and scripts pass the copy checker.
- Browser QA: 0 axe (WCAG 2.1 AA) violations over 24 views at 1360 and 390 px in light and dark; 19 of 19 interaction checks pass.

## Not measured
- Your accounts, costs per lead, junk rates, prices and job values: every input is an assumption in engine/data.mjs. The method is shown, not your results.
- Google's AI-qualified call leads (call recording is on by default and Google's AI decides which calls count): the platform view here uses the call-length fallback.
- Calls made straight from call assets carry no click ID; they need Google's phone-call import, which is not built here.
- Uploads to real Google Ads and Meta accounts. The consent columns and Data Manager connection are set up against your account's own template.
- Meta's CRM event rules (7-day event window, lead_id format, 200 leads a month for conversion-leads optimisation) come from third-party guides, not Meta's own page.
- How the ads and videos perform with real audiences: the copy is checked against rules, not tested. The tint and "free glass" rules are working defaults, not legal advice.
- Emerging AI ad platforms: assessed on paper only.

## Files
- `index.html`, `app.css`, `app.js`, `engine/` (the same modules the tests run).
- `fonts/`: sora, albert-sans, commit-mono, self-hosted under the SIL Open Font License (licences included).
- `vercel.json`: security headers including a Content-Security-Policy and `noindex`.

Copper Ridge Auto Glass & Film (fictional), Temecula and Murrieta and every figure on the page are fictional.

Prepared by Santiago
