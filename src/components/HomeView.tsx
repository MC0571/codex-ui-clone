import { Folder } from 'lucide-react'
import { memo, useRef, useState } from 'react'
import { useDismissible } from '../hooks/useDismissible'
import type { Project, SubagentRun } from '../lib/data'
import type { EnterBehavior } from '../lib/preferences'
import { CodexMark } from './CodexMark'
import { Composer, type AccessLevel, type ComposerDraftSeed, type ComposerSendPayload, type ExecutionMode, type ReasoningEffort } from './Composer'
import { RightPanel } from './RightPanel'

interface HomeViewProps {
  projectName: string
  projects?: Project[]
  activeProjectId?: string
  onSelectProject?: (id: string) => void
  onOpenProjectDialog?: () => void
  draftSeed?: ComposerDraftSeed
  onSend: (payload?: ComposerSendPayload) => void
  generating?: boolean
  onStop?: () => void
  panelOpen: boolean
  onTogglePanel: () => void
  tabsOpen: boolean
  onAction: (message: string) => void
  onOpenChanges?: () => void
  onOpenFile?: (path: string) => void
  onOpenSideChat?: (seedPrompt?: string) => void
  onOpenSubagent?: (subagent: SubagentRun) => void
  enterBehavior?: EnterBehavior
  model?: string
  onModelChange?: (model: string) => void
  effort?: ReasoningEffort
  onEffortChange?: (effort: ReasoningEffort) => void
  executionMode?: ExecutionMode
  onExecutionModeChange?: (mode: ExecutionMode) => void
  accessLevel?: AccessLevel
  onAccessLevelChange?: (level: AccessLevel) => void
}

export const HomeView = memo(function HomeView({
  projectName,
  projects = [],
  activeProjectId,
  onSelectProject,
  onOpenProjectDialog,
  draftSeed,
  onSend,
  generating,
  onStop,
  panelOpen,
  onTogglePanel,
  tabsOpen,
  onAction,
  onOpenChanges,
  onOpenFile,
  onOpenSideChat,
  onOpenSubagent,
  enterBehavior,
  model,
  onModelChange,
  effort,
  onEffortChange,
  executionMode,
  onExecutionModeChange,
  accessLevel,
  onAccessLevelChange,
}: HomeViewProps) {
  const [projectMenuOpen, setProjectMenuOpen] = useState(false)
  const menuWrapRef = useRef<HTMLDivElement>(null)

  useDismissible(projectMenuOpen, [menuWrapRef], () => setProjectMenuOpen(false))

  return (
    <div className="main-panel main-panel--home">
      <div className="content-shell">
        <div className="content-column">
          <div className="home-body">
        <div className="home-hero">
          <div className="home-mark" aria-hidden="true">
            <CodexMark size={53} />
          </div>

          <div className="home-heading-row" ref={menuWrapRef}>
            <h1>
              <span>你想让我们在 </span>
              <button
                type="button"
                className="home-project-inline home-project-inline--native"
                aria-haspopup="menu"
                aria-expanded={projectMenuOpen}
                onClick={() => setProjectMenuOpen((open) => !open)}
              >
                {projectName}
              </button>
              <span> 中构建什么？</span>
            </h1>

            {projectMenuOpen && (
              <div className="codex-floating-menu home-project-menu" role="menu" aria-label="选择目标项目">
                {projects.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    role="menuitem"
                    className={`codex-floating-menu__item${project.id === activeProjectId ? ' is-selected' : ''}`}
                    onClick={() => {
                      onSelectProject?.(project.id)
                      setProjectMenuOpen(false)
                    }}
                  >
                    <Folder size={14} />
                    <span>{project.name}</span>
                  </button>
                ))}
                {onOpenProjectDialog && (
                  <>
                    <div className="codex-floating-menu__sep" />
                    <button
                      type="button"
                      role="menuitem"
                      className="codex-floating-menu__item"
                      onClick={() => {
                        setProjectMenuOpen(false)
                        onOpenProjectDialog()
                      }}
                    >
                      <Folder size={14} />
                      <span>新建项目…</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <Composer
          variant="home"
          projectName={projectName}
          projects={projects}
          activeProjectId={activeProjectId}
          onSelectProject={onSelectProject}
          draftSeed={draftSeed}
          onSend={onSend}
          generating={generating}
          onStop={onStop}
          onAction={onAction}
          enterBehavior={enterBehavior}
          model={model}
          onModelChange={onModelChange}
          effort={effort}
          onEffortChange={onEffortChange}
          executionMode={executionMode}
          onExecutionModeChange={onExecutionModeChange}
          accessLevel={accessLevel}
          onAccessLevelChange={onAccessLevelChange}
        />
          </div>
        </div>
        {panelOpen && !tabsOpen && (
          <RightPanel
            onClose={onTogglePanel}
            onAction={onAction}
            onOpenChanges={onOpenChanges}
            onOpenFile={onOpenFile}
            onOpenSideChat={onOpenSideChat}
            onOpenSubagent={onOpenSubagent}
          />
        )}
      </div>
    </div>
  )
})
