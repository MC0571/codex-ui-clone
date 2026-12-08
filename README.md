# codex-ui-clone

一个用 **Web UI** 高保真复刻 Codex 桌面应用界面语言的学习项目，重点还原它作为 macOS 桌面客户端时的窗口结构、排版节奏、材质、颜色、组件状态与交互手感。

> **在线预览**：https://mc0571.github.io/codex-ui-clone/
>
> 这是一个独立的界面研究项目，不是 OpenAI 官方产品。界面数据均为演示用 mock；仅用于本地 UI 学习，不用于分发 OpenAI 的源码或资源。

## 运行

```bash
pnpm install
pnpm dev
```

打开终端里输出的本地地址即可。

生产构建：

```bash
pnpm build
pnpm preview
```

## 预览

![会话页](docs/preview/01-thread.png)

![新会话首页](docs/preview/02-home.png)

![设置](docs/preview/03-settings.png)

![深色模式](docs/preview/04-dark-home.png)

![更改 diff 视图](docs/preview/05-changes.png)

![显示侧边栏 / 文件标签页](docs/preview/15-tabs-sidebar.png)

![Codex 首页右侧标签页](docs/preview/16-home-tabs.png)

### 全部入口

| 资料空间 | 定时任务 |
| --- | --- |
| ![资料空间](docs/preview/06-library.png) | ![定时任务](docs/preview/07-tasks.png) |

| 插件 | 代码审查 |
| --- | --- |
| ![插件](docs/preview/08-plugins.png) | ![代码审查](docs/preview/09-code-review.png) |

| 健康 | 更多菜单 |
| --- | --- |
| ![健康](docs/preview/10-health.png) | ![更多菜单](docs/preview/11-more.png) |

| 个人资料菜单 | 显示侧边栏 |
| --- | --- |
| ![个人资料菜单](docs/preview/12-profile.png) | ![显示侧边栏](docs/preview/15-tabs-sidebar.png) |

## 已还原的内容

- **应用外壳**：macOS 风格窗口、红黄绿交通灯、可折叠侧边栏、标题栏拖拽区
- **三级导航**：56px 图标栏 / 会话侧边栏 / 主内容面板
- **对话页**：长文排版、序号列表、用户气泡、消息操作栏、悬浮摘要面板
- **全部入口页**：资料空间 / 定时任务 / 插件 / 代码审查 / 站点 / 健康，按真实 DOM 的 1866 × 1050 尺寸重建
- **新会话首页**：Codex 花标、项目化问候语、带工作区选择器的编辑器
- **编辑器**：自动增高输入框、模型菜单、工作区菜单、附件、语音/发送状态
- **设置中心**：账户、常规、外观、通知、键盘快捷键、插件等完整页面
- **任务 / 连接器 / 应用 / 安全** 等图标栏次级页面
- **搜索浮层**、**命令面板（⌘K）**、**新建项目弹窗**、**更改 diff 视图**
- **浅色 / 深色 / 跟随系统** 三套主题，theme 持久化到 localStorage

## 快捷键

| 操作 | 快捷键 |
| --- | --- |
| 新聊天 | `⌘ N` |
| 搜索聊天 | `⌘ F` |
| 命令菜单 | `⌘ K` |
| 设置 | `⌘ ,` |
| 显示/隐藏侧边栏 | `⌘ B` |
| 切换摘要面板 | `⌘ ⇧ S` |
| 关闭浮层 | `Esc` |

## 技术栈

- React 19 + TypeScript
- Vite 8
- 纯 CSS 设计 token（不依赖 UI 框架，便于逐项对照原生应用）
- lucide-react 图标

## 目录

```text
src/
  components/        应用外壳与全部页面组件
  lib/data.ts        演示会话 / 项目数据
  styles.css         设计 token 与全部组件样式
docs/
  DESIGN.md          从 Codex app 提取的界面规格与实现说明
  INTERACTION-AUDIT.md 逐页按钮与交互盘点
  preview/           主界面与全部入口页的预览图
tools/
  asar.py            只读查看 Electron ASAR 的小工具
```
