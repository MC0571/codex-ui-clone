import { shortcuts, shortcutHint, type ShortcutOverrides } from '../lib/shortcuts'
import { Modal } from './Modal'

export function HelpShortcutsDialog({
  open,
  keys,
  onClose,
  onEditShortcuts,
}: {
  open: boolean
  keys: ShortcutOverrides
  onClose: () => void
  onEditShortcuts: () => void
}) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="help-dialog-title">
      <div className="dialog-card">
        <h2 id="help-dialog-title">帮助与键盘快捷键</h2>
        <p>codex-ui-clone 本地高保真工作区支持以下全局与面板快捷键：</p>
        <div className="changes-list">
          {shortcuts.map((sc) => (
            <div key={sc.id} className="changes-row">
              <span>{sc.label}</span>
              <strong>{shortcutHint(sc.id, keys)}</strong>
            </div>
          ))}
        </div>
        <div className="dialog-actions">
          <button type="button" onClick={onEditShortcuts}>编辑快捷键</button>
          <button type="button" className="is-primary" onClick={onClose}>关闭</button>
        </div>
      </div>
    </Modal>
  )
}

export function SignOutDemoDialog({
  open,
  onClose,
  onResetSession,
}: {
  open: boolean
  onClose: () => void
  onResetSession: () => void
}) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="signout-dialog-title">
      <div className="dialog-card">
        <h2 id="signout-dialog-title">重置或切换本地演示会话</h2>
        <p>这是运行于浏览器的本地沙盒演示壳，所有改动只保存于当前浏览器的本地存储中。你可以重置对话与偏好到初始基线。</p>
        <div className="dialog-actions">
          <button type="button" onClick={onClose}>保持当前状态</button>
          <button type="button" className="is-primary" onClick={onResetSession}>
            重置演示会话
          </button>
        </div>
      </div>
    </Modal>
  )
}
