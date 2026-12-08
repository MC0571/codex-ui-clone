import { useState } from 'react'
import { Plus } from 'lucide-react'
import { normalizeSheetDraft, type LibraryDraft, type LibraryItem, type SheetTabDraft } from '../../lib/library-workspace'
import { LibraryDetailComposer } from './LibraryDetailComposer'
import { LibraryDetailTopbar } from './LibraryDetailTopbar'

interface LibrarySheetWorkspaceProps {
  doc: LibraryItem
  draft: Extract<LibraryDraft, { kind: 'sheet' }>
  onBack: () => void
  onEdit: (title: string, draft: LibraryDraft) => void
  onRename?: () => void
  onToggleFavorite?: () => void
  onDelete?: () => void
  onContinueInChat?: (prompt: string) => void
  onAction?: (message: string) => void
}

const DEFAULT_ROW_COUNT = 14
const DEFAULT_COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']

function evaluateCellDisplay(raw: string, rows: string[][], cols: string[]): string {
  const trimmed = raw.trim()
  if (!trimmed.startsWith('=')) return raw
  const match = trimmed.match(/^=(SUM|AVG)\(([A-H])(\d+):([A-H])(\d+)\)$/i)
  if (!match) return raw
  const [, fn, c1, r1Str, c2, r2Str] = match
  const colStart = cols.indexOf(c1.toUpperCase())
  const colEnd = cols.indexOf(c2.toUpperCase())
  const rowStart = Math.max(0, Number(r1Str) - 1)
  const rowEnd = Math.min(rows.length - 1, Number(r2Str) - 1)
  if (colStart < 0 || colEnd < 0 || rowEnd < rowStart) return raw

  let sum = 0
  let count = 0
  for (let r = rowStart; r <= rowEnd; r++) {
    for (let c = Math.min(colStart, colEnd); c <= Math.max(colStart, colEnd); c++) {
      const val = Number(rows[r]?.[c])
      if (Number.isFinite(val)) {
        sum += val
        count += 1
      }
    }
  }
  if (count === 0) return '0'
  const result = fn.toUpperCase() === 'AVG' ? sum / count : sum
  return Number.isInteger(result) ? String(result) : result.toFixed(1)
}

/**
 * Full-width spreadsheet workspace with formula bar, A-H column headers, 1-14 row numbers, and sheet tabs.
 */
export function LibrarySheetWorkspace({
  doc,
  draft,
  onBack,
  onEdit,
  onRename,
  onToggleFavorite,
  onDelete,
  onContinueInChat,
  onAction,
}: LibrarySheetWorkspaceProps) {
  const [zoom, setZoom] = useState(100)
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number }>({ row: 0, col: 0 })

  const normalized = normalizeSheetDraft(draft)
  const activeSheet = normalized.sheets[normalized.activeSheet]
  const cols = activeSheet.columns.length >= 8 ? activeSheet.columns : DEFAULT_COLS
  const paddedRows: string[][] = Array.from({ length: Math.max(DEFAULT_ROW_COUNT, activeSheet.rows.length) }, (_, r) =>
    Array.from({ length: cols.length }, (_, c) => activeSheet.rows[r]?.[c] ?? ''),
  )

  const cellRef = `${cols[selectedCell.col] ?? 'A'}${selectedCell.row + 1}`
  const selectedRaw = paddedRows[selectedCell.row]?.[selectedCell.col] ?? ''

  function updateCell(row: number, col: number, value: string) {
    const nextRows = paddedRows.map((cells, rIdx) =>
      rIdx === row ? cells.map((cell, cIdx) => (cIdx === col ? value : cell)) : cells,
    )
    const nextSheets: SheetTabDraft[] = normalized.sheets.map((sheet, idx) =>
      idx === normalized.activeSheet ? { ...sheet, columns: cols, rows: nextRows } : sheet,
    )
    onEdit(doc.title, {
      kind: 'sheet',
      columns: nextSheets[0].columns,
      rows: nextSheets[0].rows,
      sheets: nextSheets,
      activeSheet: normalized.activeSheet,
    })
  }

  function switchSheet(index: number) {
    onEdit(doc.title, {
      kind: 'sheet',
      columns: activeSheet.columns,
      rows: activeSheet.rows,
      sheets: normalized.sheets,
      activeSheet: index,
    })
    setSelectedCell({ row: 0, col: 0 })
  }

  function addSheet() {
    const nextSheet: SheetTabDraft = {
      name: `工作表 ${normalized.sheets.length + 1}`,
      columns: DEFAULT_COLS,
      rows: [['项目', '指标', '数值', '状态', '', '', '', '']],
    }
    const nextSheets = [...normalized.sheets, nextSheet]
    onEdit(doc.title, {
      kind: 'sheet',
      columns: activeSheet.columns,
      rows: activeSheet.rows,
      sheets: nextSheets,
      activeSheet: nextSheets.length - 1,
    })
  }

  function downloadCsv() {
    const csv = activeSheet.rows.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${(doc.title || 'sheet').replace(/\.[^.]+$/, '')}.csv`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    onAction?.(`已导出 CSV：${doc.title}`)
  }

  return (
    <section className="lib-detail-shell" aria-label="电子表格工作区">
      <LibraryDetailTopbar
        doc={doc}
        onBack={onBack}
        zoom={zoom}
        onZoomChange={setZoom}
        onDownload={downloadCsv}
        onRename={onRename}
        onToggleFavorite={onToggleFavorite}
        onDelete={onDelete}
        onAction={onAction}
      />

      <div className="lib-sheet-formula-bar" role="region" aria-label="公式栏">
        <span className="lib-sheet-cell-ref">{cellRef}</span>
        <span className="lib-sheet-fx" aria-hidden="true">fx</span>
        <input
          type="text"
          className="lib-sheet-formula-input"
          value={selectedRaw}
          placeholder="输入数值或公式（如 =SUM(D2:D6)）"
          aria-label="单元格公式或内容"
          onChange={(event) => updateCell(selectedCell.row, selectedCell.col, event.currentTarget.value)}
        />
      </div>

      <div className="lib-sheet-grid-wrap">
        <table
          className="lib-sheet-table"
          style={{ fontSize: `${Math.round((13 * zoom) / 100)}px` }}
        >
          <thead>
            <tr>
              <th className="lib-sheet-row-num" scope="col" aria-label="行号" />
              {cols.map((col) => (
                <th key={col} scope="col">{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paddedRows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                <td className="lib-sheet-row-num">{rowIndex + 1}</td>
                {cols.map((col, colIndex) => {
                  const isSelected = selectedCell.row === rowIndex && selectedCell.col === colIndex
                  const raw = row[colIndex] ?? ''
                  const display = isSelected ? raw : evaluateCellDisplay(raw, paddedRows, cols)
                  return (
                    <td
                      key={`${rowIndex}-${col}`}
                      className={`lib-sheet-cell${isSelected ? ' is-selected' : ''}${rowIndex === 0 ? ' is-header-row' : ''}`}
                      onClick={() => setSelectedCell({ row: rowIndex, col: colIndex })}
                    >
                      <input
                        type="text"
                        aria-label={`${col}${rowIndex + 1}`}
                        value={display}
                        onFocus={() => setSelectedCell({ row: rowIndex, col: colIndex })}
                        onChange={(event) => updateCell(rowIndex, colIndex, event.currentTarget.value)}
                      />
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="lib-sheet-tabs-bar" role="tablist" aria-label="工作表切换">
        {normalized.sheets.map((sheet, idx) => (
          <button
            type="button"
            role="tab"
            key={sheet.name}
            aria-selected={idx === normalized.activeSheet}
            className={`lib-sheet-tab-btn${idx === normalized.activeSheet ? ' is-active' : ''}`}
            onClick={() => switchSheet(idx)}
          >
            {sheet.name}
          </button>
        ))}
        <button
          type="button"
          className="entry-icon-button"
          aria-label="新建工作表"
          onClick={addSheet}
        >
          <Plus size={14} aria-hidden="true" />
        </button>
      </div>

      <LibraryDetailComposer
        contextTitle={doc.title}
        contextKindLabel="电子表格"
        onContinueInChat={onContinueInChat}
        onAction={onAction}
      />
    </section>
  )
}
