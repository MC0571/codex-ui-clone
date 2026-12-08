export interface WorkspaceMatch {
  path: string
  line: number
  start: number
  length: number
}

export type WorkspaceRequest =
  | { kind: 'file'; path: string; match?: WorkspaceMatch }
  | { kind: 'changes' }
  | { kind: 'terminal' }
  | { kind: 'side-chat'; seedPrompt?: string }
  | { kind: 'subagent'; name: string; role: string; duration: string; summary: string }
  | { kind: 'url'; url?: string; title?: string }

export function findWorkspaceMatches(entries: [string, string][], query: string) {
  const term = query.trim()
  if (!term) return []
  const matcher = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'iu')
  const matches: (WorkspaceMatch & { text: string })[] = []

  for (const [path, content] of entries) {
    content.split(/\r?\n/).forEach((text, index) => {
      const match = matcher.exec(text)
      if (match) matches.push({ path, line: index + 1, start: match.index, length: match[0].length, text })
    })
  }

  return matches
}
