"use client"

import { forwardRef, useMemo, useCallback } from "react"

// --- UI Primitives ---
import { Button } from "@/components/tiptap-ui-primitive/button"

// --- Lib ---
import { cn } from "@/lib/tiptap-utils"

// --- Icons ---
import { TableColumnIcon } from "@/components/tiptap-icons/table-column-icon"
import { TableRowIcon } from "@/components/tiptap-icons/table-row-icon"

// --- Types ---
export interface CellCoordinates {
  row: number
  col: number
}

export interface TableGridSelectorProps {
  /**
   * Initial number of rows to display in the grid
   * @default 8
   */
  maxRows?: number
  /**
   * Initial number of columns to display in the grid
   * @default 8
   */
  maxCols?: number
  /**
   * Currently hovered cell coordinates
   */
  hoveredCell: CellCoordinates | null
  /**
   * Callback when a cell is hovered
   */
  onCellHover: (row: number, col: number) => void
  /**
   * Callback when a cell is clicked
   */
  onCellClick: (row: number, col: number) => void
  /**
   * Callback when mouse leaves the grid
   */
  onMouseLeave?: () => void
  /**
   * Whether the grid cells should be disabled
   * @default false
   */
  disabled?: boolean
  /**
   * Additional class name for the container
   */
  className?: string
  /**
   * Whether to show the size indicator
   * @default true
   */
  showSizeIndicator?: boolean
}

interface GridCellProps {
  row: number
  col: number
  isSelected: boolean
  disabled: boolean
  onMouseEnter: () => void
  onClick: () => void
}

const isCellSelected = (
  cell: CellCoordinates,
  hoveredCell: CellCoordinates | null
): boolean => {
  if (!hoveredCell) return false
  return cell.row <= hoveredCell.row && cell.col <= hoveredCell.col
}

const generateGridCells = (rows: number, cols: number): CellCoordinates[] => {
  const totalCells = rows * cols
  return Array.from({ length: totalCells }, (_, index) => ({
    row: Math.floor(index / cols),
    col: index % cols,
  }))
}

const GridCell = ({
  row,
  col,
  isSelected,
  disabled,
  onMouseEnter,
  onClick,
}: GridCellProps) => (
  <Button
    size="small"
    variant="ghost"
    type="button"
    className={cn(
      "w-4 h-4 min-w-[1rem] p-0 border border-gray-200 dark:border-gray-800 rounded bg-gray-50 dark:bg-gray-900 cursor-pointer transition-all duration-150 ease-out hover:bg-none hover:border-gray-200",
      isSelected && "bg-blue-50 dark:bg-blue-900 border-blue-400 dark:border-blue-500",
      disabled && "opacity-50 cursor-not-allowed"
    )}
    disabled={disabled}
    onMouseEnter={onMouseEnter}
    onClick={onClick}
    aria-label={`Select ${row + 1}x${col + 1} table`}
  />
)

const SizeIndicator = ({
  hoveredCell,
}: {
  hoveredCell: CellCoordinates | null
}) => {
  const columns = hoveredCell ? hoveredCell.col + 1 : 1
  const rows = hoveredCell ? hoveredCell.row + 1 : 1

  return (
    <div className="flex items-center justify-center gap-1 w-full mt-1">
      <div className="flex flex-1 items-center justify-center gap-3 min-h-[2rem] p-2 border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-black">
        <TableColumnIcon className="w-4 h-4 text-gray-400 dark:text-gray-500" />
        <span className="w-[1.781rem] text-sm font-normal text-center">{columns}</span>
      </div>
      <span className="shrink-0 text-xs font-medium text-gray-500 dark:text-gray-400">x</span>
      <div className="flex flex-1 items-center justify-center gap-3 min-h-[2rem] p-2 border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-black">
        <TableRowIcon className="w-4 h-4 text-gray-400 dark:text-gray-500" />
        <span className="w-[1.781rem] text-sm font-normal text-center">{rows}</span>
      </div>
    </div>
  )
}

/**
 * Reusable table grid selector component for selecting table dimensions.
 *
 * @example
 * ```tsx
 * const [hoveredCell, setHoveredCell] = useState<CellCoordinates | null>(null)
 *
 * <TableGridSelector
 *   maxRows={8}
 *   maxCols={8}
 *   hoveredCell={hoveredCell}
 *   onCellHover={(row, col) => setHoveredCell({ row, col })}
 *   onCellClick={(row, col) => insertTable(row + 1, col + 1)}
 *   onMouseLeave={() => setHoveredCell(null)}
 * />
 * ```
 */
export const TableGridSelector = forwardRef<
  HTMLDivElement,
  TableGridSelectorProps
>(
  (
    {
      maxRows = 8,
      maxCols = 8,
      hoveredCell,
      onCellHover,
      onCellClick,
      onMouseLeave,
      disabled = false,
      className,
      showSizeIndicator = true,
    },
    ref
  ) => {
    const gridCells = useMemo(
      () => generateGridCells(maxRows, maxCols),
      [maxRows, maxCols]
    )

    const gridStyle = useMemo(
      () =>
        ({
          gridTemplateColumns: `repeat(${maxCols}, 1rem)`,
        }) as React.CSSProperties,
      [maxCols]
    )

    const handleCellHover = useCallback(
      (row: number, col: number) => () => onCellHover(row, col),
      [onCellHover]
    )

    const handleCellClick = useCallback(
      (row: number, col: number) => () => onCellClick(row, col),
      [onCellClick]
    )

    return (
      <>
        <div
          ref={ref}
          className={cn("grid gap-1 p-1", className)}
          onMouseLeave={onMouseLeave}
          style={gridStyle}
        >
          {gridCells.map((cell, index) => (
            <GridCell
              key={index}
              row={cell.row}
              col={cell.col}
              isSelected={isCellSelected(cell, hoveredCell)}
              disabled={disabled}
              onMouseEnter={handleCellHover(cell.row, cell.col)}
              onClick={handleCellClick(cell.row, cell.col)}
            />
          ))}
        </div>

        {showSizeIndicator && <SizeIndicator hoveredCell={hoveredCell} />}
      </>
    )
  }
)

TableGridSelector.displayName = "TableGridSelector"
