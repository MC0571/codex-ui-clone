import { useState } from 'react'
import { profileInitial } from '../lib/demo-account'
import './settings/settings-overrides.css'
import {
  Archive,
  BarChart3,
  Bell,
  Database,
  Download,
  Gift,
  HardDrive,
  Keyboard,
  Mic,
  Palette,
  PictureInPicture2,
  Plug,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  User,
  Users,
} from 'lucide-react'

interface SettingsSidebarProps {
  active: string
  onSelect: (id: string) => void
  profileName: string
}

const groups = [
  {
    label: '账户',
    items: [
      { id: 'account', label: '账户', icon: User },
      { id: 'parental', label: '家长控制', icon: ShieldCheck },
      { id: 'trusted', label: '受信任联系人', icon: Users },
      { id: 'usage', label: '使用情况和计费', icon: BarChart3 },
      { id: 'gift', label: '购买礼品卡', icon: Gift, external: true },
    ],
  },
  {
    label: '应用',
    items: [
      { id: 'general', label: '常规', icon: Settings2 },
      { id: 'appearance', label: '外观', icon: Palette },
      { id: 'notifications', label: '通知', icon: Bell },
      { id: 'voice', label: '语音', icon: Mic },
      { id: 'config', label: '配置', icon: SlidersHorizontal },
      { id: 'personalization', label: '个性化', icon: Sparkles },
      { id: 'mini', label: '迷你界面和智能伙伴', icon: PictureInPicture2 },
      { id: 'shortcuts', label: '键盘快捷键', icon: Keyboard },
    ],
  },
  {
    label: '数据与隐私',
    items: [
      { id: 'import', label: '导入', icon: Download },
      { id: 'archived', label: '已归档的聊天', icon: Archive },
      { id: 'storage', label: '设备存储', icon: HardDrive },
      { id: 'data', label: '数据管理', icon: Database },
    ],
  },
  {
    label: '集成',
    items: [
      { id: 'plugins', label: '插件', icon: Plug },
      { id: 'passwords', label: '密码', icon: ShieldCheck },
      { id: 'computer', label: '电脑操控', icon: Settings2 },
      { id: 'history', label: '电脑历史记录', icon: Archive },
      { id: 'snapshots', label: '应用快照', icon: Download },
      { id: 'browser', label: '浏览器', icon: Search },
      { id: 'cloud-computer', label: '云电脑', icon: HardDrive },
      { id: 'coding', label: '编码', icon: SlidersHorizontal },
      { id: 'hooks', label: '钩子', icon: Plug },
      { id: 'connections', label: '连接', icon: Search },
      { id: 'codex-cloud', label: 'Codex 云', icon: Database },
    ],
  },
]

const searchKeywords: Record<string, string> = {
  general: '语言 区域 听写 启动 更新 发送 Enter 按键',
  appearance: '主题 外观 颜色 深色 浅色 跟随系统 字号 字体 文字大小 半透明 全宽 指针',
  notifications: '通知 提醒 声音 提示音 权限 问题 dot 推送 邮件 健康',
  account: '账户 姓名 用户名 邮箱 套餐 个人资料',
  usage: '用量 配额 限额 余额 套餐 计费',
  data: '隐私 安全 数据管理 共享链接 导出 聊天',
  plugins: '插件 工具 连接',
  shortcuts: '快捷键 键盘 按键搜索 标签页 文件工作区',
  config: '配置 批准策略 沙盒 网页搜索 输出详细程度 推理摘要 工具',
  voice: '语音 听写 麦克风',
}

export function SettingsSidebar({ active, onSelect, profileName }: SettingsSidebarProps) {
  const [query, setQuery] = useState('')
  return (
    <aside className="settings-sidebar">
      <div className="settings-sidebar__inner">
        <h2 className="settings-sidebar__title">设置</h2>
        <label className="settings-search">
          <Search size={15} strokeWidth={1.8} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索" aria-label="搜索设置" />
        </label>

        <div className="settings-sidebar__scroll">
          <div className="settings-group__label settings-group__label--profile">个人资料</div>
          <button type="button" className="settings-profile" onClick={() => onSelect('account')}>
            <span className="settings-profile__avatar" aria-hidden="true">{profileInitial(profileName)}</span>
            <span>{profileName}</span>
            <span className="settings-profile__external" aria-hidden="true">↗</span>
          </button>

          {groups.map((group) => {
            const items = group.items.filter((item) => `${item.label} ${searchKeywords[item.id] ?? ''}`.toLowerCase().includes(query.toLowerCase()))
            if (!items.length) return null
            return (
            <div className="settings-group" key={group.label}>
              <div className="settings-group__label">{group.label}</div>
              {items.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`settings-nav-row${active === item.id ? ' is-active' : ''}`}
                    onClick={() => onSelect(item.id)}
                  >
                    <Icon size={16} strokeWidth={1.65} />
                    <span>{item.label}</span>
                    {item.external && <span className="settings-nav-row__external">↗</span>}
                  </button>
                )
              })}
            </div>
            )
          })}
        </div>
      </div>
    </aside>
  )
}
