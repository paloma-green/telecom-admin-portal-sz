import type { ReactNode } from "react"

export type SortDirection = "asc" | "desc"

export interface SortState {
  columnId: string
  direction: SortDirection
}

export type SortKind = "text" | "number" | "date"

export type SortValue = string | number | null | undefined

export interface ColumnDef<T> {
  id: string
  header: ReactNode
  cell: (row: T) => ReactNode
  /**
   * How the column sorts. A kind ("text" | "number" | "date") compares `sortValue(row)` and
   * always puts empty values last. A function is an ascending compare and gets full control.
   * Omit to make the column non-sortable.
   */
  sort?: SortKind | ((a: T, b: T) => number)
  sortValue?: (row: T) => SortValue
  align?: "left" | "right"
  headClassName?: string
  cellClassName?: string
}

export interface FilterOption {
  value: string
  label: string
}

export interface FilterDef<T> {
  id: string
  label: string
  options: FilterOption[]
  predicate: (row: T, value: string) => boolean
  /** Tailwind width class for the select trigger. */
  width?: string
}

export interface SearchDef<T> {
  placeholder: string
  label?: string
  matches: (row: T, query: string) => boolean
}
