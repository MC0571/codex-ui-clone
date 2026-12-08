import { useEffect, useState } from 'react'
import { ChevronDown, Folder, FolderPlus, X } from 'lucide-react'
import { Modal } from './Modal'

interface ProjectDialogProps {
  open: boolean
  onClose: () => void
  onCreate: (name: string) => void
}

export function ProjectDialog({ open, onClose, onCreate }: ProjectDialogProps) {
  const [name, setName] = useState('')
  const [sourceMode, setSourceMode] = useState<'local' | 'git'>('local')
  const [folderPath, setFolderPath] = useState('')

  useEffect(() => {
    if (open) {
      setName('')
      setSourceMode('local')
      setFolderPath('')
    }
  }, [open])

  const submit = () => {
    const trimmed = name.trim()
    if (!trimmed) return
    onCreate(trimmed)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} className="project-modal" labelledBy="project-dialog-title">
      <div className="project-dialog">
        <div className="project-dialog__head">
          <h2 id="project-dialog-title">创建项目</h2>
          <button type="button" className="project-dialog__close" aria-label="关闭" onClick={onClose}>
            <X size={16} strokeWidth={1.7} />
          </button>
        </div>

        <label className="project-dialog__name-box">
          <Folder size={15} strokeWidth={1.65} aria-hidden="true" />
          <input
            autoFocus
            value={name}
            placeholder="项目名称"
            aria-label="项目名称"
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') submit()
            }}
          />
        </label>

        <div className="project-dialog__section-label">源文件夹</div>
        <div className="project-dialog__source-box">
          <button
            type="button"
            className="project-dialog__source-toggle"
            onClick={() => setSourceMode((mode) => (mode === 'local' ? 'git' : 'local'))}
          >
            <span>{sourceMode === 'local' ? '在此电脑上添加文件夹' : '从 Git 仓库克隆'}</span>
            <ChevronDown size={14} strokeWidth={1.7} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="project-dialog__add-btn"
            onClick={() => setFolderPath(`~/Workspace/${name.trim() || 'new-project'}`)}
          >
            <FolderPlus size={14} strokeWidth={1.65} aria-hidden="true" />
            <span>{folderPath ? '更改文件夹' : '添加'}</span>
          </button>
          {folderPath && <div className="project-dialog__path">{folderPath}</div>}
        </div>

        <div className="project-dialog__actions">
          <button type="button" className="project-dialog__cancel" onClick={onClose}>取消</button>
          <button
            type="button"
            className="project-dialog__submit"
            disabled={!name.trim()}
            onClick={submit}
          >
            创建项目
          </button>
        </div>
      </div>
    </Modal>
  )
}
