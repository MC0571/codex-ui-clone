import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import type { DemoProfile, DemoUsage } from '../../lib/demo-account'
import type { Preferences } from '../../lib/preferences'
import { Modal } from '../Modal'
import { UsageSummary } from '../ProfileMenu'
import {
  ActionRow,
  InfoRow,
  SelectRow,
  SettingsSection,
  SwitchRow,
  ValueRow,
  type PreferenceChangeHandler,
} from './SettingsPrimitives'

function AccountFieldRow({
  label,
  description,
  value,
  editAriaLabel,
  onEdit,
}: {
  label: string
  description: string
  value: string
  editAriaLabel: string
  onEdit: () => void
}) {
  return (
    <div className="info-row settings-account-row">
      <div className="info-row__copy"><strong>{label}</strong><p>{description}</p></div>
      <div className="info-row__value">
        <span>{value}</span>
        <button type="button" className="edit-button" aria-label={editAriaLabel} onClick={onEdit}>
          <Pencil size={14} strokeWidth={1.7} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

/**
 * Renders profile editing, plan metadata, and demo account deletion settings.
 */
export function AccountSettings({
  profile,
  onProfileChange,
  usage,
  onAction,
}: {
  profile: DemoProfile
  onProfileChange: (profile: DemoProfile) => void
  usage: DemoUsage
  onAction?: (message: string) => void
}) {
  const fieldMeta = {
    name: { label: '姓名', description: '与你的本地演示账户关联的名字', value: profile.name, update: (value: string) => ({ ...profile, name: value }) },
    username: { label: '用户名', description: '本地演示用户名，以 @ 开头', value: `@${profile.username}`, update: (value: string) => ({ ...profile, username: value.replace(/^@+/, '') }) },
    email: { label: '电子邮箱', description: '演示账户的联系邮箱', value: profile.email, update: (value: string) => ({ ...profile, email: value }) },
    builderName: { label: 'GPT 构建者个人资料', description: '你的构建者资料中的显示名称', value: profile.builderName, update: (value: string) => ({ ...profile, builderName: value }) },
  }
  type FieldKey = keyof typeof fieldMeta
  const [editKey, setEditKey] = useState<FieldKey | null>(null)
  const [draft, setDraft] = useState('')
  const [status, setStatus] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const current = editKey ? fieldMeta[editKey] : null
  const dirty = Boolean(current && draft.trim() && draft.trim() !== current.value)

  useEffect(() => {
    if (!editKey) return
    inputRef.current?.focus({ preventScroll: true })
  }, [editKey])

  function openField(key: FieldKey) {
    setEditKey(key)
    setDraft(fieldMeta[key].value)
    setStatus('')
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!current || !dirty) return
    onProfileChange(current.update(draft.trim()))
    if (editKey === 'email') setStatus('电子邮箱仅用于本地演示，未发送验证邮件。')
    setStatus(`${current.label}已更新（仅本次演示会话）。`)
    setEditKey(null)
  }

  return (
    <>
      {status && (
        <div className="settings-account-actions">
          <span className="settings-inline-status" role="status">{status}</span>
        </div>
      )}
      <SettingsSection title="详细信息">
        {(Object.keys(fieldMeta) as FieldKey[]).slice(0, 3).map((key) => {
          const field = fieldMeta[key]
          return (
            <AccountFieldRow
              key={key}
              label={field.label}
              description={field.description}
              value={field.value}
              editAriaLabel={`编辑${field.label}`}
              onEdit={() => openField(key)}
            />
          )
        })}
        <InfoRow label="套餐" description="你当前工作空间的套餐" value={`Pro · 本周剩余 ${usage.percent}%`} />
        <InfoRow label="年龄" description="用于实施账户保护措施的年龄范围" value="18 岁及以上" />
      </SettingsSection>
      <div className="settings-account-builder">
        <AccountFieldRow
          label={fieldMeta.builderName.label}
          description={fieldMeta.builderName.description}
          value={profile.builderName}
          editAriaLabel="编辑 GPT 构建者个人资料"
          onEdit={() => openField('builderName')}
        />
      </div>
      <div className="settings-danger-row">
        <div><strong>删除账户</strong><p>永久删除你的账户及其数据</p></div>
        <button type="button" className="danger-button" onClick={() => setDeleteOpen(true)}>删除</button>
      </div>
      <Modal open={Boolean(editKey)} onClose={() => setEditKey(null)} className="edit-field-modal" labelledBy="edit-field-title">
        {editKey && current && (
          <form className="edit-field-dialog" onSubmit={save}>
            <h2 id="edit-field-title">编辑{current.label}</h2>
            <label className="project-field"><span>{current.label}</span><input ref={inputRef} required value={draft} onChange={(event) => setDraft(event.currentTarget.value)} /></label>
            <div className="project-dialog__actions">
              <button type="button" className="settings-secondary-button" onClick={() => setEditKey(null)}>取消</button>
              <button type="submit" className="primary-button" disabled={!dirty}>保存</button>
            </div>
          </form>
        )}
      </Modal>
      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} className="delete-dialog-modal" labelledBy="delete-account-title">
        <div className="edit-field-dialog">
          <h2 id="delete-account-title">删除账户？</h2>
          <p>这是本地演示页，不会发起真实删除。生产操作会永久删除账户及其数据，无法撤销。</p>
          <div className="project-dialog__actions">
            <button type="button" className="settings-secondary-button" onClick={() => setDeleteOpen(false)}>取消</button>
            <button type="button" className="danger-button" onClick={() => { setDeleteOpen(false); onAction?.('删除账户操作已取消（本地演示）') }}>永久删除（演示）</button>
          </div>
        </div>
      </Modal>
    </>
  )
}

/**
 * Renders parental control toggles and daily session limits.
 */
export function ParentalSettings({
  preferences,
  onPreferenceChange,
  onAction,
}: {
  preferences: Preferences
  onPreferenceChange: PreferenceChangeHandler
  onAction?: (message: string) => void
}) {
  return (
    <SettingsSection title="家庭监管与限额保护">
      <SwitchRow label="启用家长与未成年保护模式" description="限制危险终端脚本自动执行并隐藏敏感网站连接器" checked={preferences.parentalEnabled} onChange={(v) => onPreferenceChange('parentalEnabled', v)} />
      <SelectRow label="每日演示使用时限" description="到达每日软上限后弹出温和休息提醒" value={String(preferences.parentalDailyLimitMinutes)} options={[{ id: '60', label: '每天 60 分钟' }, { id: '120', label: '每天 120 分钟' }, { id: '240', label: '每天 240 分钟' }]} onChange={(v) => { onPreferenceChange('parentalDailyLimitMinutes', Number(v)); onAction?.(`已更新每日限额为 ${v} 分钟`) }} />
    </SettingsSection>
  )
}

/**
 * Renders trusted recovery contacts management.
 */
export function TrustedSettings({
  preferences,
  onPreferenceChange,
  onAction,
}: {
  preferences: Preferences
  onPreferenceChange: PreferenceChangeHandler
  onAction?: (message: string) => void
}) {
  const [contactInput, setContactInput] = useState('')
  return (
    <SettingsSection title="受信任联系人">
      <form
        className="settings-inline-add"
        onSubmit={(e) => {
          e.preventDefault()
          const next = contactInput.trim()
          if (!next) return
          onPreferenceChange('trustedContacts', [...preferences.trustedContacts, next])
          setContactInput('')
          onAction?.(`已添加受信任联系人：${next}`)
        }}
      >
        <input value={contactInput} onChange={(e) => setContactInput(e.currentTarget.value)} placeholder="输入联系人名称或 @handle…" aria-label="添加受信任联系人" />
        <button type="submit" className="settings-secondary-button" disabled={!contactInput.trim()}><Plus size={14} /> 添加</button>
      </form>
      {preferences.trustedContacts.map((contact, idx) => (
        <ActionRow
          key={idx}
          label={contact}
          description="可在演示账户锁定或配置重置时协助确认。"
          buttonClassName="settings-secondary-button is-danger"
          actionLabel={<><Trash2 size={13} /> 移除</>}
          onAction={() => {
            onPreferenceChange('trustedContacts', preferences.trustedContacts.filter((_, i) => i !== idx))
            onAction?.(`已移除联系人：${contact}`)
          }}
        />
      ))}
    </SettingsSection>
  )
}

/**
 * Renders plan quota summary and weekly usage limits.
 */
export function UsageSettings({
  usage,
  profile,
  onAction,
}: {
  usage: DemoUsage
  profile: DemoProfile
  onAction?: (message: string) => void
}) {
  return (
    <>
      <SettingsSection title="当前套餐">
        <ActionRow
          label="Pro（本地演示）"
          description={`${profile.name} · ${profile.email}`}
          actionLabel="查看套餐"
          onAction={() => onAction?.('套餐选项为本地演示，不会发起购买。')}
        />
        <UsageSummary usage={usage} />
      </SettingsSection>
      <SettingsSection title="使用情况">
        <ValueRow label="每周限额" description="演示消息提交次数会更新这里；不会同步真实账户。" value={<>{usage.remaining} / {usage.limit}</>} />
        <ValueRow label="套餐限额" description="仅用于本地界面核验。" value="本地演示" />
      </SettingsSection>
    </>
  )
}

/**
 * Renders demo gift card selection and local redemption code generation.
 */
export function GiftSettings({ onAction }: { onAction?: (message: string) => void }) {
  const [amount, setAmount] = useState('50')
  const [recipient, setRecipient] = useState('')
  const [purchased, setPurchased] = useState<string[]>([])
  return (
    <>
      <SettingsSection title="选择演示礼品卡面额">
        <SelectRow label="礼品卡面额" description="可用于团队协作演示或赠送给开发伙伴" value={amount} options={[{ id: '25', label: '$25（1 个月 Plus）' }, { id: '50', label: '$50（2 个月 Plus）' }, { id: '200', label: '$200（1 个月 Pro）' }]} onChange={setAmount} />
        <label className="settings-field">
          <span>收件人邮箱或备注</span>
          <input value={recipient} onChange={(e) => setRecipient(e.currentTarget.value)} placeholder="teammate@example.com" />
        </label>
        <button
          type="button"
          className="primary-button"
          onClick={() => {
            const code = `CODEX-GIFT-${amount}-${String(Date.now()).slice(-4)}`
            setPurchased((prev) => [`$${amount} · ${recipient || '演示接收方'} · 兑换码 ${code}`, ...prev])
            setRecipient('')
            onAction?.(`已生成演示礼品卡兑换码：${code}`)
          }}
        >
          生成演示礼品卡
        </button>
      </SettingsSection>
      {purchased.length > 0 && (
        <SettingsSection title="本次生成记录">
          {purchased.map((item, idx) => (
            <div key={idx} className="info-row"><div className="info-row__copy"><strong>{item}</strong><p>仅浏览器本地演示，不会产生任何实际扣费。</p></div></div>
          ))}
        </SettingsSection>
      )}
    </>
  )
}
