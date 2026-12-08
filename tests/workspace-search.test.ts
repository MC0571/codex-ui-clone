import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { findWorkspaceMatches } from '../src/lib/workspace-search.ts'

describe('findWorkspaceMatches', () => {
  it('returns an empty array for empty or whitespace-only queries', () => {
    const entries: [string, string][] = [['README.md', 'codex-ui-clone workspace']]
    assert.deepEqual(findWorkspaceMatches(entries, ''), [])
    assert.deepEqual(findWorkspaceMatches(entries, '   \t\n  '), [])
    assert.deepEqual(findWorkspaceMatches([], 'codex'), [])
  })

  it('treats regex metacharacters as literal substrings', () => {
    const entries: [string, string][] = [
      [
        'regex.ts',
        [
          'const pattern = "[a-z]"',
          'const letterOnly = "b"',
          'call(foo) // ok',
          'plain foo only',
          'math = a+b',
          'repeat = aaab',
          'anchors = ^$.*?|\\',
        ].join('\n'),
      ],
    ]

    const bracketMatches = findWorkspaceMatches(entries, '[a-z]')
    assert.equal(bracketMatches.length, 1)
    assert.equal(bracketMatches[0]?.line, 1)
    assert.equal(bracketMatches[0]?.start, 17)
    assert.equal(bracketMatches[0]?.length, 5)

    const parenMatches = findWorkspaceMatches(entries, '(foo)')
    assert.equal(parenMatches.length, 1)
    assert.equal(parenMatches[0]?.line, 3)
    assert.equal(parenMatches[0]?.start, 4)
    assert.equal(parenMatches[0]?.length, 5)

    const plusMatches = findWorkspaceMatches(entries, 'a+b')
    assert.equal(plusMatches.length, 1)
    assert.equal(plusMatches[0]?.line, 5)
    assert.equal(plusMatches[0]?.start, 7)
    assert.equal(plusMatches[0]?.length, 3)

    const specialMatches = findWorkspaceMatches(entries, '^$.*?|\\')
    assert.equal(specialMatches.length, 1)
    assert.equal(specialMatches[0]?.line, 7)
  })

  it('matches case-insensitively across ASCII, Unicode, and Chinese text', () => {
    const entries: [string, string][] = [
      [
        'docs/notes.md',
        [
          '第一行：离线索引与增量搜索设计',
          'Second line: CODEX 摘要面板',
          'Third line: Straße und Ωmega',
        ].join('\n'),
      ],
    ]

    assert.deepEqual(findWorkspaceMatches(entries, '  离线索引  '), [
      {
        path: 'docs/notes.md',
        line: 1,
        start: 4,
        length: 4,
        text: '第一行：离线索引与增量搜索设计',
      },
    ])

    assert.deepEqual(findWorkspaceMatches(entries, 'codex 摘要'), [
      {
        path: 'docs/notes.md',
        line: 2,
        start: 13,
        length: 8,
        text: 'Second line: CODEX 摘要面板',
      },
    ])

    assert.deepEqual(findWorkspaceMatches(entries, 'STRASSE'), [])
    assert.deepEqual(findWorkspaceMatches(entries, 'straße'), [
      {
        path: 'docs/notes.md',
        line: 3,
        start: 12,
        length: 6,
        text: 'Third line: Straße und Ωmega',
      },
    ])
    assert.deepEqual(findWorkspaceMatches(entries, 'ωmega'), [
      {
        path: 'docs/notes.md',
        line: 3,
        start: 23,
        length: 5,
        text: 'Third line: Straße und Ωmega',
      },
    ])
  })

  it('returns exact 1-based line numbers and start/length offsets across multiple files and CRLF endings', () => {
    const entries: [string, string][] = [
      ['src/a.ts', 'alpha\r\nbeta TARGET one\r\ngamma'],
      ['src/b.ts', 'first\nsecond\n  target two and target again'],
      ['src/c.ts', 'no hits here'],
    ]

    assert.deepEqual(findWorkspaceMatches(entries, 'target'), [
      {
        path: 'src/a.ts',
        line: 2,
        start: 5,
        length: 6,
        text: 'beta TARGET one',
      },
      {
        path: 'src/b.ts',
        line: 3,
        start: 2,
        length: 6,
        text: '  target two and target again',
      },
    ])
  })
})
