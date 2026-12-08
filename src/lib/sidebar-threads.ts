import type { ContentFilter, SortBy } from '../components/sidebar/FilterMenu'
import type { Thread } from './data'

export interface ThreadFilterOptions {
  showArchived: boolean
  contentFilter: ContentFilter
  sortBy: SortBy
}

function recencyScore(thread: Pick<Thread, 'updatedAt'>): number {
  if (thread.updatedAt === '刚刚') return 4
  if (thread.updatedAt.includes('分钟')) return 3
  if (thread.updatedAt.includes('小时')) return 2
  if (thread.updatedAt === '今天') return 1
  return 0
}

/**
 * Filters sidebar threads by archive and category and applies optional recency sorting.
 */
export function filterAndSortThreads(threads: Thread[], options: ThreadFilterOptions): Thread[] {
  const base = threads.filter((thread) => {
    if (!options.showArchived && thread.archived) return false
    if (options.contentFilter !== 'all' && (thread.category ?? 'other') !== options.contentFilter) return false
    return true
  })
  if (options.sortBy === 'manual') return base
  return [...base].sort((a, b) => recencyScore(b) - recencyScore(a))
}
