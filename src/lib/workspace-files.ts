export const fileContents: Readonly<Record<string, string>> = {
  'VISION.md': '# Northstar 产品愿景\n\n让 Northstar 成为开发者离线阅读与构建知识图谱的轻量工具：围绕本地 Markdown 仓库，直接建立可增量更新的双向链接索引与静态预览站点，让团队文档始终保持可读、可检索与可验证。\n\nNorthstar 服务于工程师在日常研发中整理架构笔记、设计规范与发布记录的需求。使用者可以按需索引目录、排查文档断链、对比版本差异，或一键生成静态阅读页面。\n\n## 产品定位\n\nNorthstar 是面向个人与小型工程团队的本地优先文档工作台，即 local-first docs workspace，无需托管数据库即可运行。\n\n主要入口围绕命令行与本地预览服务设计，保持配置透明、依赖精简与输出可复现。',
  'README.md': '# 示例项目\n\n用于本地界面学习的示例项目。\n\n## 开始\n\n- 查看 docs 中的使用说明。\n- 在 src 中浏览示例代码。',
  'pyproject.toml': '[project]\nname = "northstar"\nversion = "0.1.0"\nrequires-python = ">=3.11"',
  '.gitignore': '.venv/\n__pycache__/\n.DS_Store',
  'docs/WORKSPACE.md': '# 工作区使用说明\n\n从文件树打开示例文件。已有文件会在原标签中显示。',
  'docs/CHECKLIST.md': '# 文档检查清单\n\n- 检查标题。\n- 查看变更。',
  'src/main.ts': 'export const workspace = { name: "Northstar" }\n',
  'src/theme.css': ':root {\n  color-scheme: light dark;\n}\n',
}

// Earlier versions for the local comparison examples.
export const previousFileContents: Readonly<Record<string, string>> = {
  'VISION.md': fileContents['VISION.md']
    .replace('让 Northstar 成为开发者离线阅读与构建知识图谱的轻量工具：围绕本地 Markdown 仓库，直接建立可增量更新的双向链接索引与静态预览站点，让团队文档始终保持可读、可检索与可验证。', 'Northstar 通过增量索引与静态站点预览辅助本地文档协作。'),
  'docs/CHECKLIST.md': '# 文档检查清单\n\n- 检查标题。\n- 核实发布日期。',
  'src/theme.css': ':root {\n  color-scheme: light;\n}\n',
}
