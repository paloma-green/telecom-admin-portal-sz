import type { ColumnDef, SortKind, SortState, SortValue } from "./types"

const collator = new Intl.Collator(undefined, { sensitivity: "base", numeric: true })

function isEmpty(value: SortValue) {
  return value === null || value === undefined || value === "" || Number.isNaN(value)
}

function toComparable(kind: SortKind, value: SortValue): SortValue {
  if (isEmpty(value)) return null
  if (kind === "number") return Number(value)
  if (kind === "date") {
    const time = typeof value === "number" ? value : Date.parse(value as string)
    return Number.isNaN(time) ? null : time
  }
  return String(value)
}

function compareNonEmpty(kind: SortKind, a: SortValue, b: SortValue) {
  if (kind === "text") return collator.compare(a as string, b as string)
  // Plain comparisons rather than subtraction so Infinity (e.g. "Unlimited") sorts correctly.
  return (a as number) < (b as number) ? -1 : (a as number) > (b as number) ? 1 : 0
}

/** Builds an ascending compare that orders rows by their position in `order`; unknown values go last. */
export function compareByRank<T>(order: readonly string[], getValue: (row: T) => string | null) {
  const rank = (row: T) => {
    const index = order.indexOf(getValue(row) ?? "")
    return index === -1 ? order.length : index
  }
  return (a: T, b: T) => rank(a) - rank(b)
}

export function sortRows<T>(rows: T[], columns: ColumnDef<T>[], sort: SortState | null): T[] {
  if (!sort) return rows
  const column = columns.find((c) => c.id === sort.columnId)
  if (!column?.sort) return rows

  const sign = sort.direction === "asc" ? 1 : -1
  const { sort: how, sortValue } = column

  if (typeof how === "function") {
    return [...rows].sort((a, b) => sign * how(a, b))
  }

  const getValue = sortValue ?? (() => null)
  return [...rows].sort((a, b) => {
    const va = toComparable(how, getValue(a))
    const vb = toComparable(how, getValue(b))
    // Empty values stay at the bottom in both directions.
    if (va === null && vb === null) return 0
    if (va === null) return 1
    if (vb === null) return -1
    return sign * compareNonEmpty(how, va, vb)
  })
}

export function nextSort(current: SortState | null, columnId: string): SortState | null {
  if (current?.columnId !== columnId) return { columnId, direction: "asc" }
  if (current.direction === "asc") return { columnId, direction: "desc" }
  return null
}
