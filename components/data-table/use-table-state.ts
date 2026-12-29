"use client"

import { useCallback, useEffect, useState } from "react"
import type { SortState } from "./types"

const SEARCH_KEY = "q"
const SORT_KEY = "sort"
const SEARCH_DEBOUNCE_MS = 250

export interface TableStateOptions {
  filterIds: string[]
  /** Mirror search, filters and sort in the page's query string so a view survives a refresh. */
  syncUrl: boolean
}

interface InitialState {
  search: string
  filters: Record<string, string>
  sort: SortState | null
}

function readUrl(filterIds: string[]): InitialState {
  if (typeof window === "undefined") return { search: "", filters: {}, sort: null }

  const params = new URLSearchParams(window.location.search)
  const filters: Record<string, string> = {}
  for (const id of filterIds) {
    const value = params.get(id)
    if (value) filters[id] = value
  }
  const [columnId, direction] = (params.get(SORT_KEY) ?? "").split(".")
  const sort: SortState | null =
    columnId && (direction === "asc" || direction === "desc") ? { columnId, direction } : null
  return { search: params.get(SEARCH_KEY) ?? "", filters, sort }
}

export function useTableState({ filterIds, syncUrl }: TableStateOptions) {
  // Read once on mount; tables mount client-side after their data loads, so window is available.
  const [initial] = useState<InitialState>(() =>
    syncUrl ? readUrl(filterIds) : { search: "", filters: {}, sort: null }
  )
  const [searchInput, setSearchInput] = useState(initial.search)
  const [search, setSearch] = useState(initial.search)
  const [filters, setFilters] = useState<Record<string, string>>(initial.filters)
  const [sort, setSort] = useState<SortState | null>(initial.sort)

  useEffect(() => {
    if (searchInput === search) return
    const timer = setTimeout(() => setSearch(searchInput), SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [searchInput, search])

  useEffect(() => {
    if (!syncUrl) return
    const params = new URLSearchParams(window.location.search)
    const set = (key: string, value: string | null) =>
      value ? params.set(key, value) : params.delete(key)

    set(SEARCH_KEY, search.trim() || null)
    for (const id of filterIds) set(id, filters[id] ?? null)
    set(SORT_KEY, sort ? `${sort.columnId}.${sort.direction}` : null)

    const query = params.toString()
    const url = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`
    if (url !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      window.history.replaceState(window.history.state, "", url)
    }
  }, [syncUrl, search, filters, sort, filterIds])

  const setFilter = useCallback((id: string, value: string | null) => {
    setFilters((prev) => {
      const next = { ...prev }
      if (value) next[id] = value
      else delete next[id]
      return next
    })
  }, [])

  const clearFilters = useCallback(() => {
    setSearchInput("")
    setSearch("")
    setFilters({})
  }, [])

  return {
    searchInput,
    setSearchInput,
    search,
    filters,
    setFilter,
    clearFilters,
    sort,
    setSort,
  }
}
