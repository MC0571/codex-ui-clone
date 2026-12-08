import { useRef } from 'react'
import { filePaths, type WorkspaceTab } from './types'

type TerminalTab = Extract<WorkspaceTab, { kind: 'terminal' }>

const TERMINAL_REPLIES = new Map<string, string>([
  ['help', 'help        查看可用命令\nls          查看示例文件\npwd         显示当前工作路径\ngit status  查看工作区变更\npnpm build  验证类型与打包输出\nclear       清空终端输出'],
  ['ls', filePaths.join('\n')],
  ['pwd', '/workspace/northstar'],
  ['git status', 'On branch main\nChanges not staged for commit:\n  modified:   VISION.md\n  modified:   src/theme.css'],
  ['pnpm build', '✓ tsc --noEmit passed\n✓ vite build succeeded (dist/assets/index.js)'],
])

const SHELL_PROMPT = 'marchen@demo-mac northstar %'

export function TerminalTabPane({ tab, onUpdate }: { tab: TerminalTab; onUpdate: (tab: WorkspaceTab) => void }) {
  const { command, output } = tab
  const inputRef = useRef<HTMLInputElement>(null)

  function runTerminal() {
    const value = command.trim()
    if (!value) return
    const reply = TERMINAL_REPLIES.get(value) ?? `zsh: command executed in demo sandbox (${value})`
    onUpdate({
      ...tab,
      command: '',
      output: value === 'clear' ? [] : [...output, `${SHELL_PROMPT} ${value}\n${reply}`],
    })
  }

  return (
    <section
      className="right-tabs-terminal"
      aria-label="本地模拟终端"
      onClick={(event) => {
        if (window.getSelection()?.toString()) return
        if (event.target instanceof HTMLElement && event.target.closest('input')) return
        inputRef.current?.focus()
      }}
    >
      <div className="right-tabs-terminal__log" role="log" aria-label="终端输出">
        {output.map((entry, index) => <pre key={index}>{entry}</pre>)}
      </div>
      <form
        className="right-tabs-terminal__prompt-line"
        onSubmit={(event) => {
          event.preventDefault()
          runTerminal()
        }}
      >
        <span className="right-tabs-terminal__prompt" aria-hidden="true">{SHELL_PROMPT}</span>
        <input
          ref={inputRef}
          value={command}
          onChange={(event) => onUpdate({ ...tab, command: event.currentTarget.value })}
          aria-label="终端命令"
          autoComplete="off"
          spellCheck={false}
        />
      </form>
    </section>
  )
}
