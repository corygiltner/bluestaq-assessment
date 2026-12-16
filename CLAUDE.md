# CLAUDE.md

How to work with me in this repo. This file states intent, not a plan. The plan (increments, scope, budgets) comes from a separate planning phase and lives in its own document; do not infer one from this file.

## Context

A take-home assessment: the backend for a note-taking service shared among several small teams. The deliverable is a runnable REST service (Express, TypeScript) plus `README.md`, built in a 3-hour time box.

Reviewers judge clarity, correctness, trade-offs, and security. A tech panel will then ask me to explain my mindset, the iterations I made, and why I chose each security feature and design decision. So the code matters, and the record of how I got to it matters as much.

## Assessment prompt

The prompt as given, verbatim:

> **Question**
>
> ➡️ **YOU CAN USE AI FOR THIS CHALLENGE!**
> Not all Bluestaq assessments allow AI use, but given this coding challenge's difficulty level and the time limit, we encourage you to use any tools or resources at your disposal, including AI tools.
>
> ➡️ **Please submit a link to a version-controlled repository (GitHub, GitLab, etc.) that reviewers can access.**
>
> **Your Task**
> You're building the backend for a note-taking service used and shared amongst several small teams. Users need somewhere to capture and work with their notes.
>
> Deliver a runnable REST service and README. We will review your code for clarity, correctness, and the tradeoffs you made. You choose the language, framework, schema, endpoints, storage, and what's in scope. Be ready to defend those choices.
>
> **What to Submit**
> Submit a link to a version-controlled repository (GitHub, GitLab, etc.) that reviewers can access.
> Include:
>
> - All source code and tests
> - A README that includes but is not limited to:
>   - 2–3 design choices you spent the most time on, and why you made them
>   - What you'd change, add, or stop doing if you had more time
> - Your commit history

## The goal

The README must end up with:

- the **2-3 design choices I spent the most time on**, and why I made them;
- **what I would change or add with more time**;
- a link to `CHANGELOG.md`, which holds the full record of decisions and iterations behind those sections.

Everything below exists to make those three things true, specific, and in my own words.

## Always ask for my justification

Before any design or security decision, stop and ask me. This covers anything a reviewer could ask "why did you do it this way?" about.

- Give me 2-3 options, each with its trade-off in a line or two. You may say which you would pick.
- Ask for my choice **and my reason**.
- Record the decision in `CHANGELOG.md` with my reason in my words.
- Never write a justification on my behalf, and never decide silently. If I say "you pick," give your recommendation and ask me to confirm it with a reason of my own.

Purely mechanical choices (file names, import order) do not need this.

## Always record iterations

An iteration is any time we change something already decided or built: the spec turned out wrong, a model changed shape, a security approach was replaced, a test exposed a flaw in the design.

- Before making the change, tell me what you think needs to change and why, and ask for my reasoning.
- Add a `CHANGELOG.md` entry: what it was, what it became, what prompted it, and my reason.
- Never rewrite history. Earlier entries stay as they were; the new entry refers back to them.

Also note in each entry roughly how long the decision or iteration took, so the README's "spent the most time on" section rests on a record rather than memory.

## API-first, in this order

Each step of the work goes through these stages in order:

1. **Spec** - `openapi.yaml` is the contract and changes first.
2. **Model**
3. **Endpoint**
4. **Unit tests** - written and run.
5. **Integration tests** - written and run, through real HTTP.

If a later stage shows an earlier one was wrong, go back and fix the earlier one first. That is an iteration, so it gets recorded.

## Incremental and runnable

- Work on one step at a time. When it is done, show me what changed and the test output, then stop and wait for me.
- At the end of every step the service builds, starts, and passes its tests.
- Do not report a test as passing unless you ran it. A failure we cannot fix in time stays visible and goes in the changelog; do not delete or skip it quietly.
- Ideas outside the agreed scope go in the changelog's "With more time" list, not into the code.

## Git workflow

No pull requests: this is a solo assessment. Merge finished branches directly into `main`, keeping the individual commits (no squashing), because the commit history is part of the submission.

## The README

`README.md` is the final deliverable and is written from `CHANGELOG.md`, not from memory. Draft the design-choice and more-time sections from changelog entries, then ask me to put them in my own words. Keep them specific to this codebase; no generic best-practice lists.
