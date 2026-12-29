import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { DataTable, compareByRank, phoneIncludes, textIncludes } from "@/components/data-table"
import type { ColumnDef, FilterDef, SearchDef } from "@/components/data-table"

interface Row {
  id: number
  name: string
  phone: string
  status: "ACTIVE" | "SUSPENDED" | "CANCELLED"
  balance: number | null
}

const rows: Row[] = [
  { id: 1, name: "Bravo", phone: "+1 (438) 863-7940", status: "SUSPENDED", balance: 20 },
  { id: 2, name: "alpha", phone: "555.010.0000", status: "CANCELLED", balance: null },
  { id: 3, name: "Charlie", phone: "555-0101", status: "ACTIVE", balance: 5 },
]

const columns: ColumnDef<Row>[] = [
  { id: "id", header: "ID", sort: "number", sortValue: (r) => r.id, cell: (r) => r.id },
  { id: "name", header: "Name", sort: "text", sortValue: (r) => r.name, cell: (r) => r.name },
  {
    id: "status",
    header: "Status",
    sort: compareByRank(["ACTIVE", "SUSPENDED", "CANCELLED"], (r: Row) => r.status),
    cell: (r) => r.status,
  },
  {
    id: "balance",
    header: "Balance",
    align: "right",
    sort: "number",
    sortValue: (r) => r.balance,
    cell: (r) => r.balance ?? "-",
  },
  { id: "phone", header: "Phone", cell: (r) => r.phone },
]

const search: SearchDef<Row> = {
  placeholder: "Search",
  matches: (r, q) => textIncludes([r.name], q) || phoneIncludes(r.phone, q),
}

const filters: FilterDef<Row>[] = [
  {
    id: "status",
    label: "Status",
    options: [
      { value: "ACTIVE", label: "Active" },
      { value: "CANCELLED", label: "Cancelled" },
    ],
    predicate: (r, v) => r.status === v,
  },
]

const renderTable = (props: Partial<Parameters<typeof DataTable<Row>>[0]> = {}) =>
  render(
    <DataTable
      rows={rows}
      columns={columns}
      getRowId={(r) => r.id}
      itemLabel="customers"
      search={search}
      filters={filters}
      {...props}
    />
  )

const firstColumn = () =>
  screen
    .getAllByRole("row")
    .slice(1)
    .map((row) => within(row).getAllByRole("cell")[0].textContent)

const header = (name: string) => screen.getByRole("columnheader", { name })

describe("DataTable", () => {
  beforeEach(() => window.history.replaceState(null, "", "/"))
  afterEach(() => vi.useRealTimers())

  it("cycles a column through ascending, descending and off", () => {
    renderTable()
    const button = screen.getByRole("button", { name: "Name" })

    expect(header("Name")).toHaveAttribute("aria-sort", "none")
    fireEvent.click(button)
    expect(header("Name")).toHaveAttribute("aria-sort", "ascending")
    expect(firstColumn()).toEqual(["2", "1", "3"])
    fireEvent.click(button)
    expect(header("Name")).toHaveAttribute("aria-sort", "descending")
    expect(firstColumn()).toEqual(["3", "1", "2"])
    fireEvent.click(button)
    expect(header("Name")).toHaveAttribute("aria-sort", "none")
    expect(firstColumn()).toEqual(["1", "2", "3"])
  })

  it("only puts aria-sort and a button on sortable columns", () => {
    renderTable()
    expect(header("Phone")).not.toHaveAttribute("aria-sort")
    expect(screen.queryByRole("button", { name: "Phone" })).not.toBeInTheDocument()
  })

  it("sorts by rank instead of alphabetically for custom compares", () => {
    renderTable()
    fireEvent.click(screen.getByRole("button", { name: "Status" }))
    expect(firstColumn()).toEqual(["3", "1", "2"])
  })

  it("keeps empty values last in both directions", () => {
    renderTable()
    const button = screen.getByRole("button", { name: "Balance" })
    fireEvent.click(button)
    expect(firstColumn()).toEqual(["3", "1", "2"])
    fireEvent.click(button)
    expect(firstColumn()).toEqual(["1", "3", "2"])
  })

  it("debounces search and matches phone numbers ignoring separators", () => {
    vi.useFakeTimers()
    renderTable()
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "438-863 79" } })

    expect(firstColumn()).toEqual(["1", "2", "3"])
    act(() => vi.advanceTimersByTime(250))
    expect(firstColumn()).toEqual(["1"])
    expect(screen.getByText("Showing 1 of 3")).toBeInTheDocument()
  })

  it("shows an empty state with a Clear action when nothing matches", () => {
    vi.useFakeTimers()
    renderTable()
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzz" } })
    act(() => vi.advanceTimersByTime(250))

    expect(screen.getByText("No customers match your filters")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }))
    expect(firstColumn()).toEqual(["1", "2", "3"])
    expect(screen.getByRole("searchbox")).toHaveValue("")
  })

  it("restores search, filters and sort from the URL and writes changes back", () => {
    window.history.replaceState(null, "", "/customers?status=CANCELLED&sort=id.desc&q=a")
    renderTable({ syncUrl: true })

    expect(firstColumn()).toEqual(["2"])
    expect(screen.getByRole("searchbox")).toHaveValue("a")
    expect(header("ID")).toHaveAttribute("aria-sort", "descending")

    fireEvent.click(screen.getByRole("button", { name: "Clear" }))
    expect(window.location.search).toBe("?sort=id.desc")
    fireEvent.click(screen.getByRole("button", { name: "ID" }))
    expect(window.location.search).toBe("")
  })

  it("offers the page's own Clear action when external filters hide every row", () => {
    const onClear = vi.fn()
    render(
      <DataTable
        rows={[] as Row[]}
        columns={columns}
        getRowId={(r) => r.id}
        itemLabel="tickets"
        externalFilters={{ active: true, onClear }}
      />
    )
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }))
    expect(onClear).toHaveBeenCalled()
  })

  it("says there is nothing yet when no rows exist and no filters are set", () => {
    render(
      <DataTable rows={[] as Row[]} columns={columns} getRowId={(r) => r.id} itemLabel="plans" />
    )
    expect(screen.getByText("No plans yet")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Clear filters" })).not.toBeInTheDocument()
  })
})
