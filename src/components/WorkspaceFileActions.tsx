import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDown, Copy, Download, ExternalLink, LocateFixed } from 'lucide-react'
import { Modal } from './Modal'

interface WorkspaceFileActionsProps {
  path: string
  content?: string
  onCopyPath: () => void
  onLocate: () => void
}

export function WorkspaceFileActions({ path, content, onCopyPath, onLocate }: WorkspaceFileActionsProps) {
  const panelId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [fallbackOpen, setFallbackOpen] = useState(false)
  const [fileUrl, setFileUrl] = useState<string | null>(null)
  const hasPopover = 'popover' in HTMLElement.prototype

  useEffect(() => {
    if (content === undefined) return
    const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }))
    setFileUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [content])

  function dismissActions() {
    panelRef.current?.hidePopover()
    setFallbackOpen(false)
  }

  function runAction(action: () => void) {
    action()
    dismissActions()
    triggerRef.current?.focus({ preventScroll: true })
  }

  const actions = (
    <>
      {fileUrl && (
        <a href={fileUrl} download={path.split('/').at(-1)} onClick={() => window.requestAnimationFrame(dismissActions)}>
          <Download size={16} aria-hidden="true" /> 下载示例文件
        </a>
      )}
      <button type="button" onClick={() => runAction(onCopyPath)}><Copy size={16} aria-hidden="true" /> 复制相对路径</button>
      <button type="button" onClick={() => runAction(onLocate)}><LocateFixed size={16} aria-hidden="true" /> 在文件树中显示</button>
    </>
  )

  return (
    <div className="file-open-actions" onKeyDown={(event) => {
      if (event.key === 'Escape' && (fallbackOpen || panelRef.current?.matches(':popover-open'))) event.stopPropagation()
    }}>
      {fileUrl && (
        <a className="file-toolbar-button file-open-actions__link" href={fileUrl} target="_blank" rel="noopener noreferrer">
          <ExternalLink size={12.5} strokeWidth={1.7} aria-hidden="true" />
          <span>打开</span>
        </a>
      )}
      <button
        type="button"
        className="file-toolbar-button file-toolbar-button--chevron"
        ref={triggerRef}
        aria-label="打开选项菜单"
        title="文件选项"
        popoverTarget={hasPopover ? panelId : undefined}
        aria-expanded={hasPopover ? undefined : fallbackOpen}
        onClick={hasPopover ? undefined : () => setFallbackOpen(true)}
      ><ChevronDown size={13} strokeWidth={1.7} aria-hidden="true" /></button>
      {hasPopover ? (
        <div className="file-actions-popover file-actions-list" ref={panelRef} id={panelId} popover="auto" role="group" aria-label="文件选项">
          {actions}
        </div>
      ) : (
        <Modal open={fallbackOpen} onClose={dismissActions} className="file-actions-modal" labelledBy={`${panelId}-heading`}>
          <section className="file-actions-list">
            <h2 id={`${panelId}-heading`}>文件选项</h2>
            {actions}
            <button type="button" onClick={dismissActions}>关闭</button>
          </section>
        </Modal>
      )}
    </div>
  )
}
