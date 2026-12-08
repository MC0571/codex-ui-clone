import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { Thread } from '../src/lib/data.ts'
import { filterAndSortThreads } from '../src/lib/sidebar-threads.ts'

function makeThread(id: string, overrides: Partial<Thread> = {}): Thread {
  return {
    id,
    title: id,
    preview: '',
    messages: [],
    updatedAt: '昨天',
    ...overrides,
  }
}

describe('filterAndSortThreads', () => {
  const sample: Thread[] = [
    makeThread('old-page', { updatedAt: '昨天', category: 'page' }),
    makeThread('today-other', { updatedAt: '今天', category: 'other' }),
    makeThread('hours-slide', { updatedAt: '2 小时前', category: 'slide' }),
    makeThread('mins-other', { updatedAt: '5 分钟前' }),
    makeThread('just-now', { updatedAt: '刚刚', category: 'page' }),
    makeThread('archived-now', { updatedAt: '刚刚', archived: true, category: 'page' }),
  ]

  it('excludes archived threads unless showArchived is true', () => {
    const visible = filterAndSortThreads(sample, {
      showArchived: false,
      contentFilter: 'all',
      sortBy: 'manual',
    })
    assert.equal(visible.some((t) => t.id === 'archived-now'), false)
    assert.equal(visible.length, 5)

    const withArchived = filterAndSortThreads(sample, {
      showArchived: true,
      contentFilter: 'all',
      sortBy: 'manual',
    })
    assert.equal(withArchived.length, 6)
  })

  it('filters by content category while defaulting missing category to other', () => {
    const pages = filterAndSortThreads(sample, {
      showArchived: false,
      contentFilter: 'page',
      sortBy: 'manual',
    })
    assert.deepEqual(pages.map((t) => t.id), ['old-page', 'just-now'])

    const others = filterAndSortThreads(sample, {
      showArchived: false,
      contentFilter: 'other',
      sortBy: 'manual',
    })
    assert.deepEqual(others.map((t) => t.id), ['today-other', 'mins-other'])
  })

  it('sorts by recency when sortBy is updated and preserves order when manual', () => {
    const sorted = filterAndSortThreads(sample, {
      showArchived: false,
      contentFilter: 'all',
      sortBy: 'updated',
    })
    assert.deepEqual(sorted.map((t) => t.id), [
      'just-now',
      'mins-other',
      'hours-slide',
      'today-other',
      'old-page',
    ])

    const manual = filterAndSortThreads(sample, {
      showArchived: false,
      contentFilter: 'all',
      sortBy: 'manual',
    })
    assert.deepEqual(manual.map((t) => t.id), [
      'old-page',
      'today-other',
      'hours-slide',
      'mins-other',
      'just-now',
    ])
  })
})
