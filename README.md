# Survive NYC 🗽
### Your First Month as an International Student

**Survive NYC** is a browser-based, English-language financial literacy learning experience designed for **international undergraduate and graduate students aged 18–25 who are new to New York City**. Through a connected, four-chapter storyline, learners practice financial decisions they may face before departure and during their first month in the U.S.

**[▶ Play Survive NYC](https://evanlerr702.github.io/servive-nyc/)**

> **Educational simulation, not financial advice.** Prices, exchange rates, institutions, fees, deadlines, and scenario outcomes are fictional learning examples. Verify real payment, banking, housing, and school requirements with official sources.

## Why this project?

Moving to NYC often means navigating unfamiliar financial tasks in a new currency and banking system. Rather than teaching isolated definitions, Survive NYC places learners in realistic **decision → calculation → feedback → reflection** cycles. The goal is to practice comparing options, anticipating consequences, and recognizing when additional verification is necessary—not to maximize a game score or prescribe one “correct” lifestyle.

This project was developed as an **Instructional Design of Educational Technology** group project at Teachers College, Columbia University, and builds on a prior analysis of the Finicade financial learning platform.

## The four-chapter journey

All four chapters are implemented and accessible from the chapter selector. Play them in sequence or revisit a chapter to review your choices.

| Chapter | Story and activities | Core learning focus | Play |
| --- | --- | --- | --- |
| **01 · Before NYC: Tuition & Housing** | Compare ways to pay tuition from home, choose housing, and estimate move-in costs. | Exchange rates, fees, payment verification, one-time vs. recurring costs, affordability. | [Start Chapter 1](https://evanlerr702.github.io/servive-nyc/) |
| **02 · Welcome to NYC: Banking & Cards** | Compare banking options and consider how to use debit and credit responsibly. | Checking vs. savings, debit vs. credit, statements, repayments, and account terms. | [Open Chapter 2](https://evanlerr702.github.io/servive-nyc/chapter2.html) |
| **03 · Payments & Budgeting** | Make everyday spending decisions and plan around bill due dates. | Budgeting, remaining balance, spending priorities, and cash-flow timing. | [Open Chapter 3](https://evanlerr702.github.io/servive-nyc/chapter3.html) |
| **04 · Financial Challenges** | Handle an unexpected expense and evaluate a suspicious payment request. | Emergency planning, prioritization, payment verification, and risk awareness. | [Open Chapter 4](https://evanlerr702.github.io/servive-nyc/chapter4.html) |

### How a chapter works

1. **Enter a scenario.** Follow the story of a new international student in NYC.
2. **Make and explain choices.** Compare options, estimate costs, and use available learning supports.
3. **Check knowledge.** Complete short questions, including calculations in a new context.
4. **Reflect.** Consider confidence, decision-making habits, and what to change next time.
5. **Review and recap.** See explanatory feedback, review key concepts, and download a chapter recap PDF.

Each chapter also includes brief experience-feedback questions. At the bottom of chapter-completion screens, learners can send suggestions to [jf3843@tc.columbia.edu](mailto:jf3843@tc.columbia.edu).

## Instructional design foundations

The learning experience is informed by two complementary perspectives:

- **Cognitive theory / cognitive load:** staged activities, focused explanations, transparent financial calculations, optional worked examples, and concept review help learners process unfamiliar information without unnecessary complexity.
- **Metacognition / self-regulated learning:** prompts for planning, confidence judgments, explanatory feedback, revision, and chapter debriefs encourage learners to monitor understanding and adjust strategies.

The platform emphasizes **financial reasoning and learning from consequences**. Personal lifestyle choices and reflections are not treated as universally right or wrong; knowledge checks provide more specific concept and calculation feedback.

## Features

- Four playable, connected chapters with a chapter navigation menu.
- Tuition and housing scenarios with separate tuition and living funds.
- Configurable home-currency practice with **illustrative**, not live, exchange rates.
- Decision comparisons, calculation exercises, knowledge checks, and explanatory answer feedback.
- Confidence and reflection prompts, concept reviews, and chapter debriefs.
- Downloadable chapter recap PDFs.
- Local progress stored in the browser, with a restart option.
- Responsive layouts with illustrated NYC-themed backgrounds.
- An email feedback link on each completed chapter.

**Privacy note:** This is a static educational website with no account sign-in or centralized class-response database. Learning progress is saved locally in your browser; emailing the team or downloading a recap is a separate, user-initiated action. Do not enter real banking credentials or sensitive personal information.

## Run locally

**Requirements:** Node.js 18+.

```bash
git clone https://github.com/Evanlerr702/servive-nyc.git
cd servive-nyc
npm start
```

Then open **http://127.0.0.1:4173/**.

No `npm install` or build step is required for the current project. To run the automated tests:

```bash
npm test
```

The web app is served directly from `dist/`. Use the local server rather than opening the HTML files directly, because some functionality uses JavaScript modules.

## Repository guide

| Path | Purpose |
| --- | --- |
| `dist/index.html` | Chapter 1 HTML shell and navigation. |
| `dist/app.js` | Chapter 1 storyline, state, decision flow, and rendering. |
| `dist/model.mjs` | Chapter 1 financial calculations and scenario model. |
| `dist/chapter2.html` | Chapter 2: Banking & Cards. |
| `dist/chapter3.html` | Chapter 3: Payments & Budgeting. |
| `dist/chapter4.html` | Chapter 4: Financial Challenges. |
| `dist/currency.js` | Illustrative home-currency practice settings. |
| `dist/learning-tools.js` | Shared learning and reflection supports. |
| `dist/answer-feedback.js`, `dist/concept-review.js`, `dist/stage-nav.js` | Feedback, concept review, and chapter navigation helpers. |
| `dist/recap-pdf.js` | Downloadable chapter recap feature. |
| `dist/*.css`, `dist/assets/` | Site styling and visual assets. |
| `tests/*.test.mjs` | Automated checks for financial logic and learning interactions. |
| `.github/workflows/pages.yml` | Test and GitHub Pages deployment on pushes to `main`. |
| `build-standalone.mjs` | Experimental Chapter 1 standalone export helper; not required for the hosted site. |

## Team collaboration

Group members with repository write access can contribute through Git branches and pull requests:

1. Create a branch for a specific improvement (for example, `improve-chapter-3-feedback`).
2. Edit the relevant files in `dist/`; keep changes focused.
3. Run `npm test` and try the affected chapter locally.
4. Open a pull request with a short summary and screenshots if visuals changed.
5. Review and merge into `main`.

The GitHub Actions workflow runs tests and deploys `dist/` to **GitHub Pages** after changes are pushed to `main`. Avoid editing the published branch simultaneously without coordinating with teammates.

## Scope and limitations

Survive NYC is a **course prototype and learning design demonstration**, not a live payment service, university billing portal, bank comparison tool, or personalized financial advisor. It does not process real transactions or provide live FX rates. Rules and eligibility for tuition payments, third-party payments, bank accounts, fees, digital wallets, and student credit products vary by institution and person. Scenarios and feedback illustrate principles; users should verify actual requirements independently.

Learning effectiveness has **not been established by a formal outcome study**. Future iterations could include structured learner testing, accessibility improvements, and refinements based on international-student feedback.

---

**Suggestions or feedback?** Email **[jf3843@tc.columbia.edu](mailto:jf3843@tc.columbia.edu)**.
