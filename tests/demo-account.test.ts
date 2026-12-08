import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { getDemoUsage, profileInitial } from '../src/lib/demo-account.ts'

describe('demo-account', () => {
  it('extracts uppercase initial safely with M fallback', () => {
    assert.equal(profileInitial('Marchen'), 'M')
    assert.equal(profileInitial(' chen'), 'C')
    assert.equal(profileInitial('   '), 'M')
  })

  it('starts at 81% weekly quota and 4,894 credits, decrementing cleanly with zero floor', () => {
    const initial = getDemoUsage(0)
    assert.deepEqual(initial, {
      limit: 100,
      submitted: 0,
      remaining: 81,
      percent: 81,
      credits: 4894,
    })

    const after13 = getDemoUsage(13)
    assert.equal(after13.percent, 68)
    assert.equal(after13.credits, 4738)

    const exhausted = getDemoUsage(999)
    assert.equal(exhausted.remaining, 0)
    assert.equal(exhausted.percent, 0)
    assert.equal(exhausted.credits, 0)
  })
})
