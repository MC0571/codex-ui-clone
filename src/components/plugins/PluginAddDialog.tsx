import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import type { AddKind } from '../../hooks/useDemoPlugins'
import { Modal } from '../Modal'

export function PluginAddDialog({ kind, onClose, onCreate, onAddMarket, onAction }: {
  kind: AddKind | null
  onClose: () => void
  onCreate: (name: string, desc?: string) => void
  onAddMarket: (name: string) => void
  onAction?: (message: string) => void
}) {
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const id = useId()
  useEffect(() => {
    if (!kind) return
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus())
    return () => window.cancelAnimationFrame(frame)
  }, [kind])
  const labels: Record<AddKind, string> = { create: '创建插件', market: '添加插件市场', upload: '上传插件压缩包', mcp: '添加自定义 MCP 服务器' }
  function dismiss() {
    setValue('')
    onClose()
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!kind) return
    const name = value.trim()
    if (kind === 'upload') {
      fileRef.current?.click()
      return
    }
    if (!name) return
    if (kind === 'market') {
      onAddMarket(name)
      onAction?.(`已添加插件市场「${name}」`)
    } else if (kind === 'mcp') {
      onCreate(`MCP · ${name}`, `已连接自定义 MCP 服务：${name}`)
      onAction?.(`已挂载自定义 MCP：${name}`)
    } else {
      onCreate(name)
      onAction?.('演示插件已添加到个人目录')
    }
    dismiss()
  }
  return (
    <Modal open={Boolean(kind)} onClose={dismiss} className="plugin-add-modal" labelledBy={`${id}-title`}>
      {kind && (
        <form className="plugin-add-dialog" onSubmit={submit} aria-labelledby={`${id}-title`}>
          <header>
            <h1 id={`${id}-title`}>{labels[kind]}</h1>
            <button type="button" className="entry-icon-button" aria-label="关闭对话框" onClick={dismiss}>×</button>
          </header>
          {kind === 'upload' ? (
            <>
              <p>选择一个 `.zip` 或 `.tgz` 插件包导入到个人目录。</p>
              <input
                ref={fileRef}
                type="file"
                accept=".zip,.tgz,.tar.gz"
                hidden
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0]
                  if (file) {
                    onCreate(file.name.replace(/\.[^.]+$/, ''), `已导入压缩包：${file.name}`)
                    onAction?.(`已导入插件包：${file.name}`)
                  }
                  dismiss()
                }}
              />
            </>
          ) : (
            <label className="project-field">
              <span>{kind === 'mcp' ? '服务器地址或名称' : '名称'}</span>
              <input
                ref={inputRef}
                required
                value={value}
                onChange={(event) => setValue(event.target.value)}
                placeholder={kind === 'mcp' ? '例如：http://localhost:3000' : '输入名称'}
              />
            </label>
          )}
          <footer>
            <button type="button" className="settings-secondary-button" onClick={dismiss}>取消</button>
            <button type="submit" className="scheduled-new-task" disabled={kind !== 'upload' && !value.trim()}>
              {kind === 'upload' ? '选择文件' : '添加'}
            </button>
          </footer>
        </form>
      )}
    </Modal>
  )
}
