"use client"

import { useMemo, type ReactNode, type Ref } from "react"
import { ArrowDown, ArrowUp, ArrowUpDown, Search, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatCount } from "@/lib/format"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Empty, EmptyContent, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { nextSort, sortRows } from "./sorting"
import { useTableState } from "./use-table-state"
import type { ColumnDef, FilterDef, SearchDef } from "./types"

const ALL = "__all__"

export interface DataTableProps<T> {
  rows: T[]
  columns: ColumnDef<T>[]
  getRowId: (row: T) => string | number
  /** Plural noun for counts and the empty state, e.g. "customers". */
  itemLabel: string
  search?: SearchDef<T>
  filters?: FilterDef<T>[]
  syncUrl?: boolean
  /**
   * Filters the page applies outside this table (e.g. server-side filters). When active and
   * nothing matches, the empty state offers their Clear action.
   */
  externalFilters?: { active: boolean; onClear: () => void }
  scrollRef?: Ref<HTMLDivElement>
  /** Rendered inside the scroll area below the table, e.g. "Loading more...". */
  footer?: ReactNode
  className?: string
}

export function DataTable<T>({
  rows,
  columns,
  getRowId,
  itemLabel,
  search,
  filters = [],
  syncUrl = false,
  externalFilters,
  scrollRef,
  footer,
  className,
}: DataTableProps<T>) {
  const filterIds = useMemo(() => filters.map((f) => f.id), [filters])
  const state = useTableState({ filterIds, syncUrl })

  const visibleRows = useMemo(() => {
    const query = state.search.trim()
    const matched = rows.filter((row) => {
      if (search && query && !search.matches(row, query)) return false
      return filters.every((f) => {
        const value = state.filters[f.id]
        return !value || f.predicate(row, value)
      })
    })
    return sortRows(matched, columns, state.sort)
  }, [rows, columns, search, filters, state.search, state.filters, state.sort])

  const hasToolbar = Boolean(search) || filters.length > 0
  const ownFiltersActive = state.searchInput.trim() !== "" || Object.keys(state.filters).length > 0
  const anyFiltersActive = ownFiltersActive || Boolean(externalFilters?.active)

  const clearAll = () => {
    state.clearFilters()
    if (externalFilters?.active) externalFilters.onClear()
  }

  return (
    <div className={cn("flex min-h-0 flex-col gap-3", className)}>
      {hasToolbar && (
        <div className="flex shrink-0 flex-wrap items-end gap-3">
          {search && (
            <div className="space-y-1">
              <Label htmlFor="data-table-search">{search.label ?? "Search"}</Label>
              <div className="relative">
                <Search
                  aria-hidden
                  className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2"
                />
                <Input
                  id="data-table-search"
                  type="search"
                  placeholder={search.placeholder}
                  className="w-[280px] pl-8"
                  value={state.searchInput}
                  onChange={(e) => state.setSearchInput(e.target.value)}
                />
              </div>
            </div>
          )}
          {filters.map((filter) => (
            <div key={filter.id} className="space-y-1">
              <Label htmlFor={`data-table-filter-${filter.id}`}>{filter.label}</Label>
              <Select
                value={state.filters[filter.id] ?? ALL}
                onValueChange={(v: string) => state.setFilter(filter.id, v === ALL ? null : v)}
              >
                <SelectTrigger
                  id={`data-table-filter-${filter.id}`}
                  className={filter.width ?? "w-[160px]"}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>All</SelectItem>
                  {filter.options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
          {ownFiltersActive && (
            <Button variant="ghost" size="sm" onClick={state.clearFilters}>
              <X className="mr-1 h-4 w-4" />
              Clear
            </Button>
          )}
          <span className="text-muted-foreground ml-auto text-sm" aria-live="polite">
            Showing {formatCount(visibleRows.length)} of {formatCount(rows.length)}
          </span>
        </div>
      )}

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-auto">
        <Table>
          <TableHeader className="bg-background sticky top-0 z-10">
            <TableRow>
              {columns.map((column) => {
                const active = state.sort?.columnId === column.id ? state.sort : null
                const alignRight = column.align === "right"
                return (
                  <TableHead
                    key={column.id}
                    aria-sort={
                      column.sort
                        ? active
                          ? active.direction === "asc"
                            ? "ascending"
                            : "descending"
                          : "none"
                        : undefined
                    }
                    className={cn(alignRight && "text-right", column.headClassName)}
                  >
                    {column.sort ? (
                      <button
                        type="button"
                        onClick={() => state.setSort(nextSort(state.sort, column.id))}
                        className={cn(
                          "hover:text-foreground focus-visible:ring-ring/50 -mx-1 inline-flex items-center gap-1 rounded px-1 outline-none focus-visible:ring-[3px]",
                          alignRight && "flex-row-reverse"
                        )}
                      >
                        {column.header}
                        {active?.direction === "asc" ? (
                          <ArrowUp aria-hidden className="h-3.5 w-3.5" />
                        ) : active?.direction === "desc" ? (
                          <ArrowDown aria-hidden className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowUpDown
                            aria-hidden
                            className="text-muted-foreground/60 h-3.5 w-3.5"
                          />
                        )}
                      </button>
                    ) : (
                      column.header
                    )}
                  </TableHead>
                )
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleRows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columns.length} className="whitespace-normal">
                  <Empty>
                    <EmptyHeader>
                      <EmptyTitle>
                        {anyFiltersActive
                          ? `No ${itemLabel} match your filters`
                          : `No ${itemLabel} yet`}
                      </EmptyTitle>
                    </EmptyHeader>
                    {anyFiltersActive && (
                      <EmptyContent>
                        <Button variant="outline" onClick={clearAll}>
                          <X className="mr-1 h-4 w-4" />
                          Clear filters
                        </Button>
                      </EmptyContent>
                    )}
                  </Empty>
                </TableCell>
              </TableRow>
            ) : (
              visibleRows.map((row) => (
                <TableRow key={getRowId(row)}>
                  {columns.map((column) => (
                    <TableCell
                      key={column.id}
                      className={cn(column.align === "right" && "text-right", column.cellClassName)}
                    >
                      {column.cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        {footer}
      </div>
    </div>
  )
}
