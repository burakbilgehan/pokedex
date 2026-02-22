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
 */
export const InboxSyncPlugin = async ({ project, client, $, directory, worktree }) => {
  const inboxPath = join(directory, 'INBOX.md');

  /**
   * Parse INBOX.md and extract pending items count
   */
  function getInboxStatus() {
    if (!existsSync(inboxPath)) {
      return { exists: false, pending: 0, questions: 0, answered: 0 };
    }

    try {
      const content = readFileSync(inboxPath, 'utf-8');
      const lines = content.split('\n');

      let inNotesSection = false;
      let inQuestionsSection = false;
      let pending = 0;
      let questions = 0;
      let answered = 0;

      for (const line of lines) {
        const trimmed = line.trim();

        // Detect sections
        if (trimmed.startsWith('## Burak\'tan Notlar') || trimmed.startsWith('## Burak\'tan Notlar')) {
          inNotesSection = true;
          inQuestionsSection = false;
          continue;
        }
        if (trimmed.startsWith('## Kararlar') || trimmed.startsWith('## Kararlar')) {
          inQuestionsSection = true;
          inNotesSection = false;
          continue;
        }
        if (trimmed.startsWith('## ') || trimmed.startsWith('---')) {
          if (trimmed.startsWith('---')) {
            inNotesSection = false;
            inQuestionsSection = false;
          }
          continue;
        }

        // Count pending items (numbered, not struck through)
        if (inNotesSection) {
          const isNumbered = /^\d+\./.test(trimmed);
          const isStruck = /^~~/.test(trimmed.replace(/^\d+\.\s*/, ''));
          const isCompleted = trimmed.includes('~~') && trimmed.includes('✅');
          if (isNumbered && !isStruck && !isCompleted) {
            pending++;
          }
        }

        // Count questions and answers
        if (inQuestionsSection) {
          if (trimmed.includes('[BEKLIYOR]')) {
            questions++;
          }
          if (trimmed.toUpperCase().includes('CEVAP:') && !trimmed.includes('[CEVAPLANDI]')) {
            answered++;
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
            '📬 INBOX CHECK:',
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
