"use client"

import type { ReactNode, Ref } from "react"
import { DataTable, type ColumnDef } from "@/components/data-table"
import type { UsageRecord } from "@/hooks/use-usage"
import { CustomerName } from "@/components/customer-name"

interface UsageTableProps {
  records: UsageRecord[]
  scrollRef?: Ref<HTMLDivElement>
  footer?: ReactNode
  filtersActive?: boolean
  onClearFilters?: () => void
}

const typeColors: Record<string, string> = {
  CALL: "bg-blue-100 text-blue-800",
  DATA: "bg-purple-100 text-purple-800",
  SMS: "bg-green-100 text-green-800",
}

const typeUnits: Record<string, string> = {
  CALL: "min",
  DATA: "MB",
  SMS: "",
}

// Columns are not sortable: rows arrive 50 at a time and /api/usage has no sort parameter,
// so sorting here would only reorder the pages already loaded.
const columns: ColumnDef<UsageRecord>[] = [
  {
    id: "id",
    header: "ID",
    headClassName: "w-[60px]",
    cellClassName: "font-medium",
    cell: (r) => r.id,
  },
  {
    id: "customer",
    header: "Customer",
    cell: (r) => <CustomerName name={r.customer_name} status={r.customer_status} />,
  },
  {
    id: "type",
    header: "Type",
    cell: (r) => (
      <span className={`rounded-full px-2 py-1 text-xs font-medium ${typeColors[r.type]}`}>
        {r.type}
      </span>
    ),
  },
  {
    id: "quantity",
    header: "Quantity",
    align: "right",
    cell: (r) => `${r.quantity} ${typeUnits[r.type]}`,
  },
  { id: "cost", header: "Cost", align: "right", cell: (r) => `$${r.cost.toFixed(2)}` },
  {
    id: "date",
    header: "Date",
    cellClassName: "text-muted-foreground",
    cell: (r) => (r.recorded_at ? new Date(r.recorded_at).toLocaleDateString() : "-"),
  },
]

export function UsageTable({
  records,
  scrollRef,
  footer,
  filtersActive = false,
  onClearFilters,
}: UsageTableProps) {
  return (
    <DataTable
      className="h-full"
      rows={records}
      columns={columns}
      getRowId={(r) => r.id}
      itemLabel="usage records"
      scrollRef={scrollRef}
      footer={footer}
      externalFilters={
        onClearFilters ? { active: filtersActive, onClear: onClearFilters } : undefined
      }
    />
  )
}
