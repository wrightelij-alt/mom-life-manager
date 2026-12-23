# Mom's Life Manager — Master Build Plan

> **Repository communication addendum (2026-12-22).** The original full MASTER_BUILD_PLAN.md supplied by the project owner remains authoritative for product requirements, architecture, milestones, security, privacy, survey fidelity, and release gates. This repository copy records the newly approved working/communication protocol; it is **not** a replacement for the original full plan. The full plan should be imported without losing any existing requirements.

## Required workflow for every development session

### 1. Before work: plain-English briefing
Explain what you are about to do, why it matters, what improvement the owner should expect, and any relevant risks or decisions. Use clear language and avoid unnecessary technical jargon.

### 2. During work: implement and verify
Read the current master plan, FEATURES.md, APP_SPEC.md, BUILD_PROGRESS.md, DECISIONS.md and relevant source. Identify the next unfinished, unblocked technical dependency or explicitly approved feature. Make focused code changes, run available checks, fix failures, commit changes to GitHub, and update BUILD_PROGRESS.md with actual evidence and limitations. Do not report a test as passed unless it was run and passed. Never enable unapproved modules or infer Mom's preferences.

### 3. After work: actionable progress report
Provide three clearly labeled sections:

**What I completed**: Describe code/document changes, tests actually run and their outcomes, and link to the GitHub commit. Distinguish implemented from tested and released.

**What YOU need to do**: List only specific owner actions required to unblock work. If none, say **"Nothing right now."** Never invent Mom's preferences or make choices reserved for her.

**What I need to do next**: Identify the next tasks, blockers, and priorities.

### 4. Automatically execute next steps
Whenever a next-action list is produced, attempt **every feasible task in that list** without asking the owner to repeat the instruction or grant routine permission. Complete safe, independent work immediately, including code, documentation, checks, commits and progress updates. If a task is blocked by unavailable credentials, inaccessible services, missing survey answers, unverified security gates or a decision explicitly reserved for Mom, record the exact blocker and continue with the remaining independent tasks. Do not fabricate a choice, bypass access controls, turn on paid services, or deploy untested functionality. Clearly distinguish completed actions from blocked or unverified ones. This is permission to proceed autonomously, not permission to override the original plan's safety and approval gates.

## Standing requirements
- Never assume Mom's page, feature, design, authentication, or sharing preferences. Survey blanks remain unanswered.
- Prioritize secure, functioning behavior over cosmetic or placeholder pages.
- No integrated AI, paid dependency, patient-identifiable records, or confidential hospital information.
- Preserve the $0 ongoing-cost target and Firebase Spark/classic Hosting boundaries.
- Be concise and efficient with tokens, but do not omit essential test, security, or blocker information.
- Keep the repository and BUILD_PROGRESS.md as durable project memory rather than relying on conversation history.
- Do not deploy or label anything production-ready until the original master plan's release gates are met.
