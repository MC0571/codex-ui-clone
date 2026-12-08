import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  getShortcutKey,
  readShortcutKey,
  sameShortcut,
  shortcutHint,
  shortcuts,
  type ShortcutId,
  type ShortcutOverrides,
} from '../src/lib/shortcuts.ts'

interface KeyEventInit {
  key?: string
  code?: string
  metaKey?: boolean
  ctrlKey?: boolean
  altKey?: boolean
  shiftKey?: boolean
  defaultPrevented?: boolean
  isComposing?: boolean
  repeat?: boolean
  altGraph?: boolean
}

function makeKeyEvent(init: KeyEventInit): KeyboardEvent {
  return {
    key: init.key ?? '',
    code: init.code ?? '',
    metaKey: init.metaKey ?? false,
    ctrlKey: init.ctrlKey ?? false,
    altKey: init.altKey ?? false,
    shiftKey: init.shiftKey ?? false,
    defaultPrevented: init.defaultPrevented ?? false,
    isComposing: init.isComposing ?? false,
    repeat: init.repeat ?? false,
    getModifierState: (modifier: string) => modifier === 'AltGraph' && Boolean(init.altGraph),
  } as unknown as KeyboardEvent
}

describe('shortcuts', () => {
  it('getShortcutKey returns defaultKey, string overrides, and null for disabled shortcuts', () => {
    const commandMenu = shortcuts.find((item) => item.id === 'command-menu')!
    const sidebar = shortcuts.find((item) => item.id === 'sidebar')!

    assert.equal(getShortcutKey(commandMenu, {}), 'Mod+K')
    assert.equal(getShortcutKey(commandMenu, { 'command-menu': 'Control+Shift+P' }), 'Control+Shift+P')
    assert.equal(getShortcutKey(sidebar, { sidebar: null }), null)
  })

  it('sameShortcut matches Mod symmetrically against Meta and Control and ignores null', () => {
    assert.equal(sameShortcut(null, 'Meta+K'), false)
    assert.equal(sameShortcut('Meta+K', null), false)
    assert.equal(sameShortcut(null, null), false)

    assert.equal(sameShortcut('Mod+K', 'Mod+K'), true)
    assert.equal(sameShortcut('Mod+K', 'Meta+K'), true)
    assert.equal(sameShortcut('Mod+K', 'Control+K'), true)
    assert.equal(sameShortcut('Meta+K', 'Mod+K'), true)
    assert.equal(sameShortcut('Control+K', 'Mod+K'), true)

    assert.equal(sameShortcut('Meta+K', 'Control+K'), false)
    assert.equal(sameShortcut('Mod+Shift+F', 'Meta+Shift+F'), true)
    assert.equal(sameShortcut('Mod+Shift+F', 'Meta+F'), false)
  })

  it('shortcutHint formats default, overridden, and disabled shortcuts', () => {
    const modSymbol = /mac/i.test(navigator.platform) ? '⌘' : 'Ctrl'

    assert.equal(shortcutHint('command-menu', {}), `${modSymbol} + K`)
    assert.equal(shortcutHint('file-workspace', {}), `${modSymbol} + ⌥ + B`)
    assert.equal(shortcutHint('changes', {}), 'Ctrl + ⇧ + G')

    const overrides: ShortcutOverrides = {
      settings: 'Control+Alt+,',
      'command-menu': null,
    }
    assert.equal(shortcutHint('settings', overrides), 'Ctrl + ⌥ + ,')
    assert.equal(shortcutHint('command-menu', overrides), undefined)
    assert.equal(shortcutHint('non-existent' as ShortcutId, {}), undefined)
  })

  it('readShortcutKey guards invalid states and requires Meta or Control', () => {
    assert.equal(readShortcutKey(makeKeyEvent({ code: 'KeyK', key: 'k', metaKey: true, defaultPrevented: true })), null)
    assert.equal(readShortcutKey(makeKeyEvent({ code: 'KeyK', key: 'k', metaKey: true, isComposing: true })), null)
    assert.equal(readShortcutKey(makeKeyEvent({ code: 'KeyK', key: 'k', metaKey: true, repeat: true })), null)
    assert.equal(readShortcutKey(makeKeyEvent({ code: 'KeyK', key: 'k', metaKey: true, altGraph: true })), null)

    // Missing Meta/Control
    assert.equal(readShortcutKey(makeKeyEvent({ code: 'KeyK', key: 'k' })), null)
    assert.equal(readShortcutKey(makeKeyEvent({ code: 'KeyK', key: 'k', altKey: true, shiftKey: true })), null)

    // Bare modifier or unsupported keys
    assert.equal(readShortcutKey(makeKeyEvent({ code: 'MetaLeft', key: 'Meta', metaKey: true })), null)
    assert.equal(readShortcutKey(makeKeyEvent({ code: 'Escape', key: 'Escape', metaKey: true })), null)
    assert.equal(readShortcutKey(makeKeyEvent({ code: 'Enter', key: 'Enter', ctrlKey: true })), null)
  })

  it('readShortcutKey normalizes modifiers, physical codes, punctuation, and named keys', () => {
    // Option+Shift can alter event.key while event.code stays stable
    assert.equal(
      readShortcutKey(makeKeyEvent({ code: 'KeyK', key: '˚', metaKey: true, altKey: true })),
      'Meta+Alt+K',
    )
    assert.equal(
      readShortcutKey(makeKeyEvent({ code: 'Digit1', key: '!', ctrlKey: true, shiftKey: true })),
      'Control+Shift+1',
    )
    assert.equal(
      readShortcutKey(makeKeyEvent({ code: 'BracketLeft', key: '{', metaKey: true, shiftKey: true })),
      'Meta+Shift+[',
    )
    assert.equal(
      readShortcutKey(makeKeyEvent({ code: 'Slash', key: '?', metaKey: true })),
      'Meta+/',
    )

    // Canonical modifier order: Meta -> Control -> Alt -> Shift -> Key
    assert.equal(
      readShortcutKey(
        makeKeyEvent({
          code: 'KeyS',
          key: 'S',
          shiftKey: true,
          altKey: true,
          ctrlKey: true,
          metaKey: true,
        }),
      ),
      'Meta+Control+Alt+Shift+S',
    )

    // Named navigation, Space, and function keys
    assert.equal(
      readShortcutKey(makeKeyEvent({ code: 'ArrowLeft', key: 'ArrowLeft', metaKey: true })),
      'Meta+ArrowLeft',
    )
    assert.equal(
      readShortcutKey(makeKeyEvent({ code: 'Space', key: ' ', ctrlKey: true })),
      'Control+Space',
    )
    assert.equal(
      readShortcutKey(makeKeyEvent({ code: 'F10', key: 'F10', ctrlKey: true, shiftKey: true })),
      'Control+Shift+F10',
    )
  })
})
