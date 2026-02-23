---
description: Check INBOX.md for new items, assess them, and process — the primary async work loop
agent: build
---

**Input:** $ARGUMENTS
Format: `[scan | process | status | ask <question>]`
Default: `process` (scan + execute all pending items)

You are running the INBOX workflow.

## First: Load the INBOX protocol

Read `rules/inbox.md` for the full INBOX protocol — file structure, item lifecycle, priority rules, and integration with the pipeline.

## Commands

### `/inbox` or `/inbox process` (default)
Full scan-and-process cycle:
1. Read `INBOX.md`
2. Identify all pending items (not struck through)
3. Identify answered questions (ANSWER:)
4. Assess priority and complexity of each
5. Process items in priority order:
   - Bug fixes first
   - Usability issues second
   - Features third
6. For each item: implement → test → build → update INBOX
7. After all items done: update progress log, set status

### `/inbox scan`
Read-only scan — report what's pending without executing:
1. Read `INBOX.md`
2. List all pending items with assessment (category, complexity, suggested route)
3. List any unanswered questions from the agent
4. List any answered questions from the user
5. Do NOT modify anything

### `/inbox status`
Quick status check:
1. Count total items, completed, pending
2. Show latest progress log entry
3. Report if any questions are waiting for user response

### `/inbox ask <question>`
Post a question to the user via INBOX:
1. Read current INBOX.md
2. Add numbered question to "Decisions / Questions" section
3. Mark as `[WAITING]`
4. Report the question was posted

## Processing Rules

- Always run `npx vitest run` after code changes
- Always run `npx vite build` to verify no build breaks
- Update INBOX.md IMMEDIATELY after each item is done (don't batch)
- If an item needs a spec, create one and note it in INBOX
- If an item is unclear, post a question instead of guessing
- Max processing: 10 items per invocation (to avoid runaway loops)

## Output

After processing:

```
## INBOX Processing Complete

### Items Processed: N
| # | Item | Action Taken | Status |
|---|------|-------------|--------|

### Tests: [PASS/FAIL] (N tests)
### Build: [CLEAN/FAILED]

### Questions Posted: N (if any)
### Items Remaining: N (if any)
```
