import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

/**
 * INBOX Sync Plugin
 *
 * Hooks into the OpenCode lifecycle to ensure INBOX.md is checked
 * at key moments. This plugin provides awareness — the actual
 * processing is done by the inbox-monitor agent and /inbox command.
 *
 * Hooks:
 * - session.start: Reminds the agent to check INBOX.md
 * - tool.execute.after (on git commit): Reminds to update INBOX after commits
 *
 * The plugin detects INBOX sections by content patterns rather than
 * hardcoded headers, so it works regardless of the language used.
 */
export const InboxSyncPlugin = async ({ project, client, $, directory, worktree }) => {
  const inboxPath = join(directory, 'INBOX.md');

  /**
   * Parse INBOX.md and extract pending items count.
   * Detects sections by patterns (numbered items, question markers)
   * rather than hardcoded header text.
   */
  function getInboxStatus() {
    if (!existsSync(inboxPath)) {
      return { exists: false, pending: 0, questions: 0, answered: 0 };
    }

    try {
      const content = readFileSync(inboxPath, 'utf-8');
      const lines = content.split('\n');

      let pending = 0;
      let questions = 0;
      let answered = 0;

      // Track which section we're in by looking at content patterns
      let currentSection = null;

      for (const line of lines) {
        const trimmed = line.trim();

        // Detect section boundaries (## headers and --- dividers)
        if (trimmed.startsWith('## ')) {
          // Heuristic: section with "notes" / "request" / numbered items = user notes
          // Section with "question" / "decision" = questions section
          const lower = trimmed.toLowerCase();
          if (lower.includes('note') || lower.includes('request') || lower.includes('task')) {
            currentSection = 'notes';
          } else if (lower.includes('question') || lower.includes('decision')) {
            currentSection = 'questions';
          } else {
            currentSection = 'other';
          }
          continue;
        }
        if (trimmed === '---') {
          currentSection = null;
          continue;
        }

        // Count pending items (numbered, not struck through)
        if (currentSection === 'notes') {
          const isNumbered = /^\d+\./.test(trimmed);
          const isStruck = /^~~/.test(trimmed.replace(/^\d+\.\s*/, ''));
          const isCompleted = trimmed.includes('~~') && trimmed.includes('✅');
          if (isNumbered && !isStruck && !isCompleted) {
            pending++;
          }
        }

        // Count questions and answers
        if (currentSection === 'questions') {
          if (/\[WAITING\]|\[BEKLIYOR\]/i.test(trimmed)) {
            questions++;
          }
          if (/ANSWER:|CEVAP:/i.test(trimmed) && !/\[ANSWERED\]|\[CEVAPLANDI\]/i.test(trimmed)) {
            answered++;
          }
        }
      }

      // Fallback: if no sections detected, scan entire file for numbered items
      if (currentSection === null && pending === 0) {
        for (const line of lines) {
          const trimmed = line.trim();
          const isNumbered = /^\d+\./.test(trimmed);
          const isStruck = /^~~/.test(trimmed.replace(/^\d+\.\s*/, ''));
          const isCompleted = trimmed.includes('~~') && trimmed.includes('✅');
          if (isNumbered && !isStruck && !isCompleted) {
            pending++;
          }
        }
      }

      return { exists: true, pending, questions, answered };
    } catch {
      return { exists: true, pending: 0, questions: 0, answered: 0 };
    }
  }

  return {
    /**
     * On session start: check INBOX and surface pending work
     */
    'session.start': async () => {
      const status = getInboxStatus();

      if (!status.exists) return;

      const alerts = [];

      if (status.pending > 0) {
        alerts.push(`${status.pending} pending item(s) in INBOX.md`);
      }
      if (status.answered > 0) {
        alerts.push(`${status.answered} answered question(s) need processing`);
      }
      if (status.questions > 0) {
        alerts.push(`${status.questions} question(s) waiting for user response`);
      }

      if (alerts.length > 0) {
        return {
          reminder: [
            'INBOX CHECK:',
            ...alerts.map(a => `  - ${a}`),
            '',
            'Run /inbox to process, or /inbox scan for a read-only overview.',
          ].join('\n'),
        };
      }
    },

    /**
     * After git commit: remind to update INBOX if there are pending items
     */
    'tool.execute.after': async (input, output) => {
      if (input.tool !== 'bash') return;

      const command = input.args?.command || '';
      if (!command.includes('git commit')) return;

      const status = getInboxStatus();
      if (status.pending > 0) {
        return {
          reminder: `INBOX has ${status.pending} pending item(s). Remember to update INBOX.md after completing work.`,
        };
      }
    },
  };
};
