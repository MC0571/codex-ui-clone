import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  PREFERENCES_STORAGE_KEY,
  defaultPreferences,
  normalizePreferences,
} from '../src/lib/preferences-schema.ts'

describe('preferences-schema', () => {
  it('exports expected storage key', () => {
    assert.equal(PREFERENCES_STORAGE_KEY, 'codex-ui-clone-preferences-v1')
  })

  it('returns default preferences for null, undefined, primitives, and arrays without sharing mutable refs', () => {
    for (const invalid of [null, undefined, 'dark', 123, true, ['dark']]) {
      const normalized = normalizePreferences(invalid)
      assert.deepEqual(normalized, defaultPreferences)
      assert.notEqual(normalized, defaultPreferences)
      assert.notEqual(normalized.profile, defaultPreferences.profile)
      assert.notEqual(normalized.notificationChannels, defaultPreferences.notificationChannels)
      assert.notEqual(normalized.shortcutOverrides, defaultPreferences.shortcutOverrides)
      assert.notEqual(normalized.trustedContacts, defaultPreferences.trustedContacts)
    }
  })

  it('clamps font sizes to [12, 16] and contrast to [20, 90], falling back on non-finite values', () => {
    const clampedLow = normalizePreferences({
      interfaceFontSize: 6,
      contentFontSize: 11,
      codeFontSize: 0,
      contrast: -10,
    })
    assert.equal(clampedLow.interfaceFontSize, 12)
    assert.equal(clampedLow.contentFontSize, 12)
    assert.equal(clampedLow.codeFontSize, 12)
    assert.equal(clampedLow.contrast, 20)

    const clampedHigh = normalizePreferences({
      interfaceFontSize: 32,
      contentFontSize: 17,
      codeFontSize: 24,
      contrast: 150,
    })
    assert.equal(clampedHigh.interfaceFontSize, 16)
    assert.equal(clampedHigh.contentFontSize, 16)
    assert.equal(clampedHigh.codeFontSize, 16)
    assert.equal(clampedHigh.contrast, 90)

    const nonFinite = normalizePreferences({
      interfaceFontSize: Number.NaN,
      contentFontSize: Number.POSITIVE_INFINITY,
      codeFontSize: '14',
      contrast: Number.NEGATIVE_INFINITY,
    })
    assert.equal(nonFinite.interfaceFontSize, defaultPreferences.interfaceFontSize)
    assert.equal(nonFinite.contentFontSize, defaultPreferences.contentFontSize)
    assert.equal(nonFinite.codeFontSize, defaultPreferences.codeFontSize)
    assert.equal(nonFinite.contrast, defaultPreferences.contrast)
  })

  it('falls back to defaults for invalid enum/union and typed fields', () => {
    const normalized = normalizePreferences({
      theme: 'sepia',
      enterBehavior: 'shift-enter',
      enterNewline: 'ctrl-enter',
      speed: 'turbo',
      notificationTiming: 'never',
      responseStyle: 'terse',
      miniCorner: 'bottom-left',
      computerControlLevel: 'root',
      loginAtStartup: 'yes',
      interfaceLanguage: 42,
      parentalDailyLimitMinutes: -30,
      historyRetentionDays: 0,
      trustedContacts: 'not-an-array',
    })

    assert.equal(normalized.theme, defaultPreferences.theme)
    assert.equal(normalized.enterBehavior, defaultPreferences.enterBehavior)
    assert.equal(normalized.enterNewline, defaultPreferences.enterNewline)
    assert.equal(normalized.speed, defaultPreferences.speed)
    assert.equal(normalized.notificationTiming, defaultPreferences.notificationTiming)
    assert.equal(normalized.responseStyle, defaultPreferences.responseStyle)
    assert.equal(normalized.miniCorner, defaultPreferences.miniCorner)
    assert.equal(normalized.computerControlLevel, defaultPreferences.computerControlLevel)
    assert.equal(normalized.loginAtStartup, defaultPreferences.loginAtStartup)
    assert.equal(normalized.interfaceLanguage, defaultPreferences.interfaceLanguage)
    assert.equal(normalized.parentalDailyLimitMinutes, defaultPreferences.parentalDailyLimitMinutes)
    assert.equal(normalized.historyRetentionDays, defaultPreferences.historyRetentionDays)
    assert.deepEqual(normalized.trustedContacts, defaultPreferences.trustedContacts)
  })

  it('preserves valid fields and merges nested profile, notificationChannels, and shortcutOverrides', () => {
    const normalized = normalizePreferences({
      theme: 'dark',
      enterBehavior: 'enter-newline',
      notificationTiming: 'always',
      interfaceFontSize: 12,
      contentFontSize: 16,
      codeFontSize: 14,
      contrast: 90,
      fullWidth: true,
      interfaceLanguage: 'English',
      parentalDailyLimitMinutes: 240,
      historyRetentionDays: 90,
      trustedContacts: ['Alice', 123, 'Bob'],
      profile: {
        name: 'Codex Reviewer',
        email: 999,
      },
      notificationChannels: {
        codex: 123,
        usage: '电子邮件',
        bad: 123,
      },
      shortcutOverrides: {
        'command-menu': 'Control+Shift+K',
        sidebar: null,
        invalid: 42,
      },
    })

    assert.equal(normalized.theme, 'dark')
    assert.equal(normalized.enterBehavior, 'enter-newline')
    assert.equal(normalized.notificationTiming, 'always')
    assert.equal(normalized.interfaceFontSize, 12)
    assert.equal(normalized.contentFontSize, 16)
    assert.equal(normalized.codeFontSize, 14)
    assert.equal(normalized.contrast, 90)
    assert.equal(normalized.fullWidth, true)
    assert.equal(normalized.interfaceLanguage, 'English')
    assert.equal(normalized.parentalDailyLimitMinutes, 240)
    assert.equal(normalized.historyRetentionDays, 90)
    assert.deepEqual(normalized.trustedContacts, ['Alice', 'Bob'])
    assert.deepEqual(normalized.profile, {
      ...defaultPreferences.profile,
      name: 'Codex Reviewer',
    })
    assert.equal(normalized.notificationChannels.usage, '电子邮件')
    assert.equal(normalized.notificationChannels.codex, defaultPreferences.notificationChannels.codex)
    assert.equal('bad' in normalized.notificationChannels, false)
    assert.deepEqual(normalized.shortcutOverrides, {
      'command-menu': 'Control+Shift+K',
      sidebar: null,
    })
  })
})
