import { useCallback, useEffect, useState } from 'react'
import {
  PREFERENCES_STORAGE_KEY,
  defaultPreferences,
  enterBehaviorOptions,
  normalizePreferences,
  notificationChannels,
  queueBehaviorOptions,
  type Preferences,
  type Theme,
} from './preferences-schema'

export type {
  Choice,
  EnterBehavior,
  NotificationTiming,
  Preferences,
  Theme,
} from './preferences-schema'

export {
  PREFERENCES_STORAGE_KEY,
  defaultPreferences,
  enterBehaviorOptions,
  normalizePreferences,
  notificationChannels,
  queueBehaviorOptions,
}

function readStored(): Preferences {
  try {
    const value = JSON.parse(localStorage.getItem(PREFERENCES_STORAGE_KEY) ?? 'null')
    return normalizePreferences(value)
  } catch {
    return normalizePreferences(null)
  }
}

export function usePreferences() {
  const [preferences, setPreferences] = useState<Preferences>(readStored)
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => setSystemDark(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const resolvedTheme: Theme = preferences.theme === 'system' ? (systemDark ? 'dark' : 'light') : preferences.theme

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme
    document.documentElement.dataset.interfaceFont = preferences.interfaceFont
    document.documentElement.dataset.contentFont = preferences.contentFont
    document.documentElement.dataset.codeFont = preferences.codeFont
    document.documentElement.style.setProperty('--ui-font-size', `${preferences.interfaceFontSize}px`)
    document.documentElement.style.setProperty('--content-font-size', `${preferences.contentFontSize}px`)
    document.documentElement.style.setProperty('--code-font-size', `${preferences.codeFontSize}px`)
    document.documentElement.style.setProperty('--ui-contrast', `${preferences.contrast}%`)
    document.documentElement.dataset.translucentSidebar = String(preferences.translucentSidebar)
    document.documentElement.dataset.fullWidth = String(preferences.fullWidth)
    document.documentElement.dataset.pointerCursor = String(preferences.pointerCursor)
    document.documentElement.dataset.smartPunctuation = String(preferences.smartPunctuation)
    document.documentElement.dataset.diffColorMarks = String(preferences.diffColorMarks)
    document.documentElement.dataset.diffSignMarks = String(preferences.diffSignMarks)
    try {
      localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences))
    } catch {}
  }, [preferences, resolvedTheme])

  const update = useCallback(<K extends keyof Preferences>(key: K, value: Preferences[K]) => {
    setPreferences((current) => ({ ...current, [key]: value }))
  }, [])

  const reset = useCallback(() => setPreferences((current) => ({
    ...normalizePreferences(null),
    theme: current.theme,
    shortcutOverrides: current.shortcutOverrides,
    profile: current.profile,
  })), [])

  return { preferences, update, reset, resolvedTheme, systemDark }
}

export type PreferencesStore = ReturnType<typeof usePreferences>
