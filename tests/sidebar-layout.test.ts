import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  clampSidebarWidth,
  computeEffectiveSidebarWidth,
  readStoredSidebarWidth,
  SIDEBAR_DEFAULT_WIDTH,
  SIDEBAR_MAX_WIDTH,
  SIDEBAR_MIN_WIDTH,
  SIDEBAR_WIDTH_STORAGE_KEY,
} from '../src/lib/sidebar-layout.ts'

describe('sidebar-layout', () => {
  it('clamps width to [SIDEBAR_MIN_WIDTH, SIDEBAR_MAX_WIDTH] and rounds', () => {
    assert.equal(clampSidebarWidth(100), SIDEBAR_MIN_WIDTH)
    assert.equal(clampSidebarWidth(900), SIDEBAR_MAX_WIDTH)
    assert.equal(clampSidebarWidth(299.6), 300)
  })

  it('computes effective sidebar width across wide, narrow, and ultra-narrow windows', () => {
    assert.equal(computeEffectiveSidebarWidth(300, 1440), 300)
    assert.equal(computeEffectiveSidebarWidth(300, 1200), 300)
    assert.equal(computeEffectiveSidebarWidth(300, 0), 300)
    assert.equal(computeEffectiveSidebarWidth(300, 980), 225)
    assert.equal(computeEffectiveSidebarWidth(300, 410), 196)
    assert.equal(computeEffectiveSidebarWidth(300, 320), 170)
    assert.equal(computeEffectiveSidebarWidth(300, 280), 156)
    assert.equal(computeEffectiveSidebarWidth(220, 980), 220)
  })

  it('reads valid stored widths and falls back cleanly on missing or invalid values', () => {
    assert.equal(readStoredSidebarWidth(null), SIDEBAR_DEFAULT_WIDTH)
    assert.equal(readStoredSidebarWidth({ getItem: () => null }), SIDEBAR_DEFAULT_WIDTH)
    assert.equal(readStoredSidebarWidth({ getItem: () => '   ' }), SIDEBAR_DEFAULT_WIDTH)
    assert.equal(readStoredSidebarWidth({ getItem: () => '-50' }), SIDEBAR_DEFAULT_WIDTH)
    assert.equal(readStoredSidebarWidth({ getItem: () => 'abc' }), SIDEBAR_DEFAULT_WIDTH)
    assert.equal(
      readStoredSidebarWidth({ getItem: (k) => (k === SIDEBAR_WIDTH_STORAGE_KEY ? '412' : null) }),
      412,
    )
    assert.equal(readStoredSidebarWidth({ getItem: () => '9999' }), SIDEBAR_MAX_WIDTH)
    assert.equal(readStoredSidebarWidth({ getItem: () => { throw new Error('denied') } }), SIDEBAR_DEFAULT_WIDTH)
  })
})
