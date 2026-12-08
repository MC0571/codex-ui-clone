#!/usr/bin/env bash
set -euo pipefail

AB="${AGENT_BROWSER_BIN:-/opt/homebrew/bin/agent-browser}"
DIR="${VERIFY_OUT_DIR:-/tmp/codex-ui-clone-verify}"
mkdir -p "$DIR"
if [[ -z "${AGENT_BROWSER_EXECUTABLE_PATH:-}" ]]; then
  for candidate in "$HOME"/Library/Caches/ms-playwright/chromium-*/chrome-mac-arm64/Google\ Chrome\ for\ Testing.app/Contents/MacOS/Google\ Chrome\ for\ Testing; do
    if [[ -x "$candidate" ]]; then
      export AGENT_BROWSER_EXECUTABLE_PATH="$candidate"
      break
    fi
  done
fi
BASE_URL="${VERIFY_BASE_URL:-http://127.0.0.1:4173}"

echo "=== Step 1: Open & verify initial ThreadView (Light) ==="
$AB open "$BASE_URL"
$AB set viewport 1440 900
$AB wait 500
# Move mouse to neutral area so no accidental rail tooltip hovers
$AB mouse move 700 20
$AB screenshot "$DIR/01-thread-light.png"

echo "=== Step 2: Test HomeView & Send Closure Bug Fix ==="
$AB click 'button.new-chat-row'
$AB wait 300
$AB mouse move 700 20
$AB screenshot "$DIR/02-home-light.png"
$AB fill 'textarea[placeholder="随心输入"]' '检查 Home 首条发送闭包修复与推理块显示'
$AB press Enter
$AB wait 1200
$AB screenshot "$DIR/03-home-sent-reply-light.png"
BODY_TEXT=$($AB get text 'body')
echo "$BODY_TEXT" | grep -q "检查 Home 首条发送闭包修复与推理块显示" || { echo "FAIL: User message missing after Home send"; exit 1; }
echo "$BODY_TEXT" | grep -q "已完成分析" || { echo "FAIL: Assistant reply missing after Home send (closure bug)"; exit 1; }
echo "PASS: Home first-message send closure verified!"

echo "=== Step 3: RightPanel + Subagents Expand + Archive Test ==="
if [[ "$($AB eval 'Boolean(document.querySelector(".summary-panel"))')" != "true" ]]; then
  $AB click 'button[aria-label="切换右侧摘要与来源面板"]'
  $AB wait 250
fi
$AB click 'button.summary-section__head--button'
$AB wait 250
$AB screenshot "$DIR/04-right-panel-light.png"
$AB click '.summary-panel button:has-text("离线索引与增量搜索设计")'
$AB wait 350
$AB screenshot "$DIR/05-right-tabs-sidechat.png"
$AB click 'button[role="tab"]:has-text("VISION.md")'
$AB wait 250
$AB click 'button[aria-label="选择文件视图"]'
$AB wait 200
$AB click 'button[role="option"]:has-text("源代码")'
$AB wait 200
$AB click 'button[role="tab"]:has-text("Northstar")'
$AB wait 200
$AB fill 'input[aria-label="终端命令"]' 'git status'
$AB press Enter
$AB wait 200
$AB screenshot "$DIR/06-right-tabs-terminal.png"
TERM_TEXT=$($AB get text '.right-tabs-terminal__log')
echo "$TERM_TEXT" | grep -q "On branch main" || { echo "FAIL: Terminal output missing"; exit 1; }

# Archive current thread via MainHeader menu
$AB click 'button[aria-label="隐藏标签页"]'
$AB wait 200
$AB click 'button[aria-label="对话更多选项"]'
$AB wait 200
$AB click 'button[role="menuitem"]:has-text("归档对话")'
$AB wait 300

echo "=== Step 4: Dark Mode (.composer, Thread, Home, CommandPalette) ==="
$AB press 'Meta+k'
$AB wait 250
$AB click 'div[role="option"]:has-text("切换到深色外观")'
$AB wait 400
$AB screenshot "$DIR/07-thread-dark.png"
COMPOSER_BG=$($AB eval 'getComputedStyle(document.querySelector(".composer")).backgroundColor')
echo "Dark composer backgroundColor = $COMPOSER_BG"
if [[ "$COMPOSER_BG" == *"255, 255, 255"* ]]; then
  echo "FAIL: Dark mode composer still white!"
  exit 1
fi
$AB click 'button.new-chat-row'
$AB wait 300
$AB screenshot "$DIR/08-home-dark.png"
$AB press 'Meta+k'
$AB wait 250
$AB screenshot "$DIR/09-command-palette.png"
$AB click 'div[role="option"]:has-text("切换到浅色外观")'
$AB wait 300

echo "=== Step 5: MoreMenu + ProfileMenu + UsageMenu + FilterPopover ==="
$AB click 'button[aria-label="更多"]'
$AB wait 250
$AB screenshot "$DIR/10-more-menu.png"
$AB press Escape
$AB click 'button[aria-label="账户与个人资料"]'
$AB wait 250
$AB screenshot "$DIR/11-profile-menu.png"
$AB press Escape
$AB wait 150
$AB click 'button[aria-label="模型配额与用量"]'
$AB wait 250
$AB screenshot "$DIR/12-usage-menu.png"
$AB press Escape
$AB wait 150
$AB click 'button[aria-label="筛选与整理对话"]'
$AB wait 250
$AB screenshot "$DIR/25-filter-popover.png"
FILTER_LEFT=$($AB eval 'Math.round(document.querySelector("div[aria-label=\"列表视图设置\"]").getBoundingClientRect().left)')
echo "Filter popover left = $FILTER_LEFT"
if [[ "$FILTER_LEFT" -lt 8 ]]; then
  echo "FAIL: Filter popover clipped on left ($FILTER_LEFT px)"
  exit 1
fi
$AB click 'button[aria-label="筛选与整理对话"]'
$AB wait 150

echo "=== Step 6: Scheduled Tasks (Run Now), Skills, Plugins, Code Review, Health, Library & Trash ==="
$AB click 'button[aria-label="定时任务"]'
$AB wait 300
$AB click '.scheduled-task-row:has-text("每日同步依赖安全公告")'
$AB wait 250
$AB click '.scheduled-detail__actions button:has-text("立即运行")'
$AB wait 250
$AB screenshot "$DIR/13-scheduled-tasks-run.png"

$AB click 'button[aria-label="插件与技能"]'
$AB wait 300
$AB click '.entry-sidebar button:has-text("技能")'
$AB wait 250
$AB screenshot "$DIR/14-skills.png"
$AB click '.entry-sidebar button:has-text("插件")'
$AB wait 300
$AB screenshot "$DIR/15-plugins.png"
PLUGINS_BOTTOM_GAP=$($AB eval 'Math.round(Math.abs(document.querySelector("main.plugins-page").getBoundingClientRect().bottom - window.innerHeight))')
echo "Plugins page bottom gap = $PLUGINS_BOTTOM_GAP"
if [[ "$PLUGINS_BOTTOM_GAP" -gt 1 ]]; then
  echo "FAIL: Plugins page did not stretch to viewport bottom ($PLUGINS_BOTTOM_GAP px)"
  exit 1
fi
PLUGINS_HAS_MAIN_HDR=$($AB eval 'Boolean(document.querySelector(".window-titlebar__main"))')
if [[ "$PLUGINS_HAS_MAIN_HDR" == "true" ]]; then
  echo "FAIL: Unexpected .window-titlebar__main on Plugins page"
  exit 1
fi

$AB click 'button[aria-label="代码审查"]'
$AB wait 300
$AB click '.review-demo-row >> nth=0'
$AB wait 300
$AB click 'button[role="tab"]:has-text("更改")'
$AB wait 300
$AB fill 'input[aria-label="添加行内审查批注"]' '建议把自定义选择器统一收口到 CodexSelect'
$AB click 'button[type="submit"]:has-text("添加批注")'
$AB wait 200
$AB click 'button:has-text("批准 LGTM")'
$AB wait 200
$AB screenshot "$DIR/16-code-review.png"

$AB click 'button[aria-label="健康"]'
$AB wait 300
$AB mouse move 700 20
$AB screenshot "$DIR/17-health.png"
HEALTH_BOTTOM_GAP=$($AB eval 'Math.round(Math.abs(document.querySelector("main.health-demo-page").getBoundingClientRect().bottom - window.innerHeight))')
HEALTH_TOP=$($AB eval 'Math.round(document.querySelector("main.health-demo-page").getBoundingClientRect().top)')
HEALTH_HAS_MAIN_HDR=$($AB eval 'Boolean(document.querySelector(".window-titlebar__main"))')
echo "Health bounds top=$HEALTH_TOP bottomGap=$HEALTH_BOTTOM_GAP hasMainHdr=$HEALTH_HAS_MAIN_HDR"
if [[ "$HEALTH_BOTTOM_GAP" -gt 1 ]] || [[ "$HEALTH_TOP" -gt 1 ]]; then
  echo "FAIL: Health page did not fill full viewport (top=$HEALTH_TOP bottomGap=$HEALTH_BOTTOM_GAP)"
  exit 1
fi
if [[ "$HEALTH_HAS_MAIN_HDR" == "true" ]]; then
  echo "FAIL: Unexpected .window-titlebar__main on Health page"
  exit 1
fi

# Library + Trash verification via MoreMenu -> 站点
$AB click 'button[aria-label="更多"]'
$AB wait 200
$AB click 'button[role="menuitem"]:has-text("站点")'
$AB wait 300
$AB screenshot "$DIR/18-library-sites.png"

echo "=== Step 7: Settings, Integrations & Archived Chats ==="
$AB click 'button[aria-label="账户与个人资料"]'
$AB wait 200
$AB click 'button[role="menuitem"]:has-text("设置")'
$AB wait 300
$AB mouse move 700 20
$AB screenshot "$DIR/19-settings-account.png"
$AB click '.settings-sidebar button:has-text("Codex 云")'
$AB wait 250
$AB screenshot "$DIR/20-settings-cloud.png"
$AB click '.settings-sidebar button:has-text("已归档的聊天")'
$AB wait 250
$AB screenshot "$DIR/21-settings-archived.png"
ARCHIVED_TEXT=$($AB get text '.settings-page')
echo "$ARCHIVED_TEXT" | grep -q "恢复到侧栏" || { echo "FAIL: Archived thread missing in Settings Archived"; exit 1; }

echo "=== Step 8: Independent Topbar Collapsed & Narrow Side-Pane Split ==="
$AB click 'button[aria-label="主页"]'
$AB wait 250
$AB click '.project-thread-row:has-text("离线索引与增量搜索设计")'
$AB wait 250
$AB click 'button[aria-label="隐藏侧边栏"]'
$AB wait 250
$AB screenshot "$DIR/22-collapsed-thread-topbar.png"
$AB click 'button[aria-label="显示侧边栏"]'
$AB wait 250
$AB click 'button.new-chat-row'
$AB wait 250
$AB set viewport 980 820
$AB wait 250
SIDEBAR_W_BEFORE=$($AB eval 'Math.round(document.getElementById("app-sidebar").getBoundingClientRect().width)')
$AB click 'button[aria-label="切换右侧工作区标签页"]'
$AB wait 250
$AB click 'button[role="tab"]:has-text("VISION.md")'
$AB wait 250
$AB screenshot "$DIR/23-narrow-home-tabs.png"
SIDEBAR_W_AFTER=$($AB eval 'Math.round(document.getElementById("app-sidebar").getBoundingClientRect().width)')
echo "Narrow sidebar width before/after right pane toggle = $SIDEBAR_W_BEFORE -> $SIDEBAR_W_AFTER"
if [[ "$SIDEBAR_W_BEFORE" != "$SIDEBAR_W_AFTER" ]]; then
  echo "FAIL: Left sidebar width shifted ($SIDEBAR_W_BEFORE -> $SIDEBAR_W_AFTER)"
  exit 1
fi
ACCESS_H=$($AB eval 'Math.round(document.querySelector(".composer-access").getBoundingClientRect().height)')
echo "Narrow viewport composer-access height = $ACCESS_H"
if [[ "$ACCESS_H" -gt 34 ]]; then
  echo "FAIL: composer-access wrapped vertically on narrow viewport ($ACCESS_H px)"
  exit 1
fi
DUP_TABS_BTN=$($AB eval 'Boolean(document.querySelector(".window-titlebar__main button[aria-label=\"切换右侧工作区标签页\"]"))')
echo "Duplicate tabs toggle in MainHeader when open = $DUP_TABS_BTN"
if [[ "$DUP_TABS_BTN" == "true" ]]; then
  echo "FAIL: Duplicate right-tabs toggle still visible in MainHeader!"
  exit 1
fi
FILE_TB_H=$($AB eval 'Math.round(document.querySelector(".file-toolbar").getBoundingClientRect().height)')
echo "Narrow viewport file-toolbar height = $FILE_TB_H"
if [[ "$FILE_TB_H" -gt 46 ]]; then
  echo "FAIL: file-toolbar wrapped onto multiple rows ($FILE_TB_H px)"
  exit 1
fi
SIDEBAR_SW=$($AB eval 'getComputedStyle(document.querySelector(".sidebar-scroll")).scrollbarWidth')
echo "Sidebar scrollbar-width = $SIDEBAR_SW"
echo "$SIDEBAR_SW" | grep -q "none" || { echo "FAIL: Sidebar scrollbar still visible ($SIDEBAR_SW)"; exit 1; }
$AB set viewport 1440 900
$AB wait 250
$AB screenshot "$DIR/26-wide-home-file-tabs.png"
$AB click 'button[aria-label="进入完整视图"]'
$AB wait 250
$AB screenshot "$DIR/27-expanded-aligned.png"
EXPAND_ALIGN_DELTA=$($AB eval 'Math.round(Math.abs(document.querySelector(".right-tabs-top").getBoundingClientRect().left - document.getElementById("file-workspace").getBoundingClientRect().left))')
echo "Expanded header/workspace left delta = $EXPAND_ALIGN_DELTA"
if [[ "$EXPAND_ALIGN_DELTA" -gt 1 ]]; then
  echo "FAIL: Expanded header misaligned from workspace below ($EXPAND_ALIGN_DELTA px)"
  exit 1
fi
$AB click 'button[aria-label="恢复分屏视图"]'
$AB wait 200

echo "=== Console & Native Controls Check ==="
ERRS=$($AB errors || true)
echo "Browser errors: ${ERRS:-none}"
NATIVE_CT=$($AB eval 'document.querySelectorAll("select, meter, input[type=radio], input[type=checkbox]").length')
echo "Rendered raw native form controls count = $NATIVE_CT"
if [[ "$NATIVE_CT" != "0" ]]; then
  echo "FAIL: Raw native form controls found in DOM!"
  exit 1
fi
echo "ALL E2E CHECKS PASSED!"
