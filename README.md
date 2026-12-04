# Survive NYC — Chapters 1 & 2

An English-language financial literacy simulation for international students. Chapter 1: **Before NYC: Tuition & Housing**.

## Play online

[Open Survive NYC — Chapter 1](https://evanlerr702.github.io/servive-nyc/)

Open the link on any device. No installation or local server is needed.

## Local development

Use Node.js 18 or later. Run `npm start`, then visit http://127.0.0.1:4173. No dependency installation or build is needed. Run `npm test` for financial model checks. Serve `dist/` with any static hosting service; ES modules require HTTP rather than opening index.html directly.

For a portable file that opens directly in a browser, run `node build-standalone.mjs`. This creates `exports/Survive-NYC-Chapter-1.html` with all three background images embedded. Generated exports are ignored by Git.

## Implemented

Planning priority and confidence; three tuition routes; three housing choices; move-in calculation with retry; two knowledge checks with first-attempt and latest scores; three multiple-choice feedback questions (understanding, real-life usefulness and difficulty); chapter recap and JSON export; browser-local progress, restart confirmation, responsive layout.

Decision-first flow: tuition and housing initially show only scenario inputs. Learners select a tentative option, enter their own calculation, and explicitly confirm before seeing totals, comparisons, benefits, trade-offs, and possible outcomes. Wrong estimates do not block the reflective feedback. Revisions hide feedback again. The first confirmed decision is retained in the exported recap. Knowledge-check options no longer include solved totals.

The Tuition Payment scene explicitly introduces the university tuition bill, home currency, separate tuition fund and posting deadline. Friend-payment feedback explains hypothetical rejection/reversal, unpaid tuition, refund-recipient and reimbursement/fraud risks. Its acknowledgement records understanding and intent to verify, not completed real-world verification.

Tuition and living funds are separate. Housing costs are derived from the latest selection, never cumulatively deducted. A studio is intentionally affordable at move-in but unsustainable on the recurring monthly allowance, prompting reflection after the learner confirms. Friends are not automatically classified as unsafe; learners review the risks and the checks they would need before paying.

## Learning design

Cognitive scaffolding: progressive stages, itemized costs, optional worked example, immediate explanatory feedback. Metacognition: priority and confidence before action, compare consequences, review consequences and revise afterwards. Knowledge checks transfer the method to new numbers. Choices and personal reflections are not graded. Target play time is 8–12 minutes pending learner testing.

## Editing

- `dist/model.mjs`: tuition, housing and financial calculations.
- `dist/app.js`: narrative, state, feedback and interactions.
- `dist/style.css`, `visual-v2.css`, `tc-background.css`, `scene-open.css`: layered visual design and responsive layout.
- `dist/assets/*-tc.png`: three AI-generated background collages.
- `dist/index.html`: Chapter 1 app shell.
- `dist/chapter2.html`: Chapter 2 banking and cards learning experience.

All institutions, prices, exchange rates, deadlines, authorization outcomes, lease terms and costs are fictional teaching inputs, not financial recommendations. Font loading is optional; system font fallbacks are included. Progress and feedback stay in this browser. There is no analytics backend or class submission. The exported recap contains the three selected feedback answers. No written reflection is required. Chapter 2, **Welcome to NYC: Banking & Cards**, is playable at `dist/chapter2.html` and linked from the Chapter 1 recap. Chapters 3–4 remain roadmap placeholders.

## Team workflow

Clone the repository, create a branch for your changes, run `npm test`, then open a pull request. The app stores progress on each browser independently; it does not collect classmates' feedback centrally. Every push to `main` runs the tests and publishes `dist/` to GitHub Pages through `.github/workflows/pages.yml`.
