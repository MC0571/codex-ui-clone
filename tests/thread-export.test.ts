import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { buildMarkdownFilename, formatThreadMarkdown, formatThreadTranscript } from '../src/lib/thread-export.ts'

describe('thread-export', () => {
  const renderBlocks = (blocks: { type: string; text?: string }[]) =>
    blocks.map((b) => b.text ?? '').join('\n')

  it('sanitizes markdown export filenames cleanly', () => {
    assert.equal(buildMarkdownFilename('离线索引与增量搜索设计'), '离线索引与增量搜索设计.md')
    assert.equal(buildMarkdownFilename('feat: foo/bar?'), 'feat_foo_bar_.md')
    assert.equal(buildMarkdownFilename(''), 'codex-thread.md')
    assert.equal(buildMarkdownFilename('...'), '_.md')
  })

  it('formats thread markdown and plain transcript consistently', () => {
    const thread = {
      title: '测试对话',
      messages: [
        { id: '1', role: 'user' as const, blocks: [{ type: 'p' as const, text: '你好' }] },
        { id: '2', role: 'assistant' as const, blocks: [{ type: 'p' as const, text: '你好！有什么可以帮您？' }] },
      ],
    }

    assert.equal(
      formatThreadMarkdown(thread, (blocks) => renderBlocks(blocks)),
      '# 测试对话\n\n\n\n### User\n\n你好\n\n### Codex\n\n你好！有什么可以帮您？',
    )

    assert.equal(
      formatThreadTranscript(thread, (blocks) => renderBlocks(blocks)),
      '我:\n你好\n\n---\n\nCodex:\n你好！有什么可以帮您？',
    )
  })
})
