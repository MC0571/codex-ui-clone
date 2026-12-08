import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { getPluginDetailMeta } from '../src/lib/plugin-detail-meta.ts'

describe('plugin-detail-meta', () => {
  it('returns curated metadata overrides for known plugins', () => {
    const gmail = getPluginDetailMeta({
      id: 'gmail',
      name: 'Gmail',
      description: 'Read and manage Gmail',
      category: 'hot',
    })
    assert.equal(gmail.developer, 'OpenAI')
    assert.equal(gmail.category, 'Communication')
    assert.equal(gmail.version, '0.1.10')
    assert.equal(gmail.prompts.length, 3)

    const github = getPluginDetailMeta({
      id: 'custom-gh',
      name: 'GitHub',
      description: 'Repos',
      category: 'hot',
    })
    assert.equal(github.developer, 'GitHub')
    assert.equal(github.authMethod, 'GitHub OAuth')
  })

  it('falls back cleanly by category for unlisted plugins', () => {
    const smallBiz = getPluginDetailMeta({
      id: 'qb',
      name: 'QuickBooks',
      description: 'Accounting',
      category: 'small',
    })
    assert.equal(smallBiz.category, 'Business & Operations')
    assert.equal(smallBiz.appDesc, 'Accounting')

    const lifestyle = getPluginDetailMeta({
      id: 'shop',
      name: 'Shop',
      description: 'Shopping',
      category: 'new',
    })
    assert.equal(lifestyle.category, 'Lifestyle & Commerce')

    const dev = getPluginDetailMeta({
      id: 'other',
      name: 'CustomTool',
      description: 'Tools',
      category: 'more',
    })
    assert.equal(dev.category, 'Developer Tools')
  })
})
