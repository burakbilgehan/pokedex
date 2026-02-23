# INBOX Protocol

## Overview

`INBOX.md` is the async communication channel between the user and the AI agent. It is the **primary interface** for receiving work requests, posting decisions/questions, and tracking progress.

INBOX.md is personal to each user and is NOT tracked in git (see `.gitignore`). A template is provided at `INBOX.example.md`.

## File Structure

```markdown
# [Project Name] - Communication File

## Status: [ACTIVE | COMPLETED | WAITING]

### Progress Log
_(Newest first)_
- **[Summary]** - Details

---

## Decisions / Questions (Agent -> User)
> Questions that need user input. User answers with "ANSWER:" prefix.

---

## User Notes
> Numbered list of requests. Completed items get ~~strikethrough~~ + checkmark.
```

## INBOX Rules

### 1. Check on Every Conversation Start

At the START of every new conversation, the agent MUST:
1. Read `INBOX.md`
2. Scan "User Notes" for items WITHOUT ~~strikethrough~~ — these are new/pending
3. Scan "Decisions / Questions" for items with "ANSWER:" — these are answered questions
4. Determine what work is needed

### 2. Check After Every Major Action

After completing any significant task (implementation, fix, test), the agent SHOULD:
1. Re-read `INBOX.md` (user may have added items while agent was working)
2. Process any new items before moving on

### 3. Item Lifecycle

```
NEW (no strikethrough)  →  IN PROGRESS (being worked on)  →  DONE (~~strikethrough~~ ✅ + summary)
```

Each completed item gets:
- ~~Strikethrough~~ on the original text
- A ✅ checkmark
- A brief summary of what was done

### 4. Posting Questions

When the agent needs user input:
1. Add the question to "Decisions / Questions" section
2. Number it sequentially
3. Mark as `[WAITING]`
4. Continue with other work if possible
5. When user responds with "ANSWER:", mark as `[ANSWERED]` and act on it

### 5. Progress Updates

After completing an INBOX batch:
1. Update "Progress Log" with a summary line (newest first)
2. Update "Last updated" date
3. If all items are done, set "Status" to COMPLETED
4. If items remain, keep "Status" as ACTIVE

### 6. Priority Assessment

When multiple new items exist, assess priority:
- **Bugs / broken functionality** → fix first
- **Usability issues** → fix second
- **Feature requests** → implement third
- **Nice-to-haves** → implement last

Items that share root cause should be batched together.

### 7. Never Ignore Items

- Every numbered item MUST be addressed eventually
- If an item is unclear, post a clarifying question — don't skip it
- If an item conflicts with a previous decision, flag it

## Integration with Pipeline

INBOX items that require significant new functionality should go through the E2E pipeline:
1. Assess the item
2. If it needs a spec → create one in `specs/`
3. If it's a quick fix → implement directly
4. Always verify (test + build) before marking done

Small fixes (CSS tweaks, text changes, config adjustments) do NOT need a spec — implement and verify directly.

## Language Convention

- INBOX content can be in **any language** the user prefers
- Code, comments, commit messages, and technical details are always in **English**
- The agent adapts to whichever language the user writes in
