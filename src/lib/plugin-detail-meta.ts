import type { PluginItem } from './entries'

export interface PluginDetailMeta {
  developer: string
  category: string
  version: string
  capabilities: string
  authMethod: string
  summary: string
  appDesc: string
  prompts: [string, string, string]
}

export const PLUGIN_META_OVERRIDES: Record<string, Partial<PluginDetailMeta>> = {
  gmail: {
    developer: 'OpenAI',
    category: 'Communication',
    version: '0.1.10',
    capabilities: 'Interactive, Write',
    authMethod: 'OAuth 2.0',
    summary: 'Use Gmail to summarize inbox activity, draft replies, and organize email threads through the connected Gmail app.',
    appDesc: 'Find and reference emails from your inbox.',
    prompts: [
      'Summarize the last 5 messages in [subject line] and capture decisions, open questions, and what I should follow up on next',
      "Draft a polite, firm reply to our auditor's latest email, with a short bullet list of exactly what we'll provide",
      'Turn my latest customer escalation thread into an action tracker with owners, deadlines, and an email reference for each item',
    ],
  },
  gdrive: {
    developer: 'OpenAI',
    category: 'Productivity',
    version: '0.2.4',
    capabilities: 'Interactive, Read',
    authMethod: 'OAuth 2.0',
    summary: 'Search Docs, Sheets, and Slides in Google Drive, synthesize project folders, and pull relevant citations straight into your thread.',
    appDesc: 'Search and read files across Drive, Docs, Sheets, and Slides.',
    prompts: [
      'Find all Q3 planning docs in my Google Drive and summarize the key milestones and owners',
      'Compare the two supplier quote spreadsheets in Drive and highlight unit cost differences',
      'Extract action items and open risks from the latest product review slide deck',
    ],
  },
  github: {
    developer: 'GitHub',
    category: 'Developer Tools',
    version: '1.4.2',
    capabilities: 'Interactive, Read, Write',
    authMethod: 'GitHub OAuth',
    summary: 'Triage pull requests, review diffs, inspect failing CI runs, and draft release notes directly from your repositories.',
    appDesc: 'Inspect issues, pull requests, and CI checks in connected repositories.',
    prompts: [
      'Summarize the open pull requests awaiting my review and flag high-risk changes',
      'Inspect the latest failing CI workflow run and pinpoint the root cause commit',
      'Draft release notes from merged PRs since the last tagged release',
    ],
  },
}

/**
 * Returns structured metadata and starter prompts for any plugin detail view.
 */
export function getPluginDetailMeta(plugin: Pick<PluginItem, 'id' | 'name' | 'description' | 'category'>): PluginDetailMeta {
  const override = PLUGIN_META_OVERRIDES[plugin.id] ?? PLUGIN_META_OVERRIDES[plugin.name.toLowerCase()]
  const categoryFallback =
    plugin.category === 'small'
      ? 'Business & Operations'
      : plugin.category === 'new'
        ? 'Lifestyle & Commerce'
        : 'Developer Tools'

  return {
    developer: override?.developer ?? 'OpenAI',
    category: override?.category ?? categoryFallback,
    version: override?.version ?? '0.1.8',
    capabilities: override?.capabilities ?? 'Interactive, Read',
    authMethod: override?.authMethod ?? 'OAuth 2.0',
    summary: override?.summary ?? `Use ${plugin.name} to connect workspace context, run structured actions, and collaborate seamlessly inside Codex.`,
    appDesc: override?.appDesc ?? plugin.description,
    prompts: override?.prompts ?? [
      `Summarize recent updates and active items from ${plugin.name} and highlight what needs attention today`,
      `Prepare a concise checklist based on the latest context available in ${plugin.name}`,
      `Cross-reference my current workspace task with ${plugin.name} and suggest next concrete steps`,
    ],
  }
}
