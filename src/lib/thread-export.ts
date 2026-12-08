import type { Block, Thread } from './data'

/**
 * Sanitizes a thread title into a safe `.md` download filename.
 */
export function buildMarkdownFilename(title: string): string {
  const safe = title.replace(/[^\w\u4e00-\u9fa5-]+/g, '_')
  return `${safe || 'codex-thread'}.md`
}

/**
 * Formats a thread into a Markdown export document using the provided block renderer.
 */
export function formatThreadMarkdown(
  thread: Pick<Thread, 'title' | 'messages'>,
  renderBlocks: (blocks: Block[]) => string,
): string {
  return [
    `# ${thread.title}`,
    '',
    ...thread.messages.map((m) => `### ${m.role === 'user' ? 'User' : 'Codex'}\n\n${renderBlocks(m.blocks)}`),
  ].join('\n\n')
}

/**
 * Formats a thread into a plain-text transcript for clipboard export.
 */
export function formatThreadTranscript(
  thread: Pick<Thread, 'messages'>,
  renderBlocks: (blocks: Block[]) => string,
): string {
  return thread.messages
    .map((m) => `${m.role === 'user' ? '我' : 'Codex'}:\n${renderBlocks(m.blocks)}`)
    .join('\n\n---\n\n')
}
