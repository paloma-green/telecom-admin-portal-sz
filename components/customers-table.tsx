"use client"

import { useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Ban, Pencil } from "lucide-react"
import {
  DataTable,
  compareByRank,
  phoneIncludes,
  textIncludes,
  type ColumnDef,
  type FilterDef,
  type SearchDef,
} from "@/components/data-table"
import type { Customer, CustomerStatus } from "@/hooks/use-customers"
import type { Plan } from "@/hooks/use-plans"

interface CustomersTableProps {
  customers: Customer[]
  plans?: Plan[]
  onEdit: (customer: Customer) => void
  onDeactivate: (customer: Customer) => void
  syncUrl?: boolean
}

const statusColors: Record<string, string> = {
  ACTIVE: "bg-green-100 text-green-800",
  SUSPENDED: "bg-yellow-100 text-yellow-800",
  CANCELLED: "bg-red-100 text-red-800",
  DEACTIVATED: "bg-gray-100 text-gray-800",
}

const statusOrder: CustomerStatus[] = ["ACTIVE", "SUSPENDED", "CANCELLED", "DEACTIVATED"]

const statusOptions = [
  { value: "ACTIVE", label: "Active" },
  { value: "SUSPENDED", label: "Suspended" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "DEACTIVATED", label: "Deactivated" },
]

const fullName = (c: Customer) => `${c.first_name} ${c.last_name}`

const search: SearchDef<Customer> = {
  placeholder: "Name, email or phone",
  matches: (c, query) =>
    textIncludes([fullName(c), c.email], query) || phoneIncludes(c.phone, query),
}

export function CustomersTable({
  customers,
  plans = [],
  onEdit,
  onDeactivate,
  syncUrl = false,
}: CustomersTableProps) {
  const columns = useMemo<ColumnDef<Customer>[]>(
    () => [
      {
        id: "id",
        header: "ID",
        sort: "number",
        sortValue: (c) => c.id,
        headClassName: "w-[60px]",
        cellClassName: "font-medium",
        cell: (c) => c.id,
      },
      { id: "name", header: "Name", sort: "text", sortValue: fullName, cell: fullName },
      {
        id: "email",
        header: "Email",
        cellClassName: "text-muted-foreground",
        cell: (c) => c.email,
      },
      { id: "phone", header: "Phone", cell: (c) => c.phone },
      {
        id: "plan",
        header: "Plan",
        sort: "text",
        sortValue: (c) => c.plan_name,
        cell: (c) => c.plan_name || "-",
      },
      {
        id: "status",
        header: "Status",
        sort: compareByRank(statusOrder, (c: Customer) => c.status),
        cell: (c) => (
          <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusColors[c.status]}`}>
            {c.status}
          </span>
        ),
      },
      {
        id: "balance",
        header: "Balance",
        align: "right",
        sort: "number",
        sortValue: (c) => c.balance,
        cell: (c) => `$${c.balance.toFixed(2)}`,
      },
      {
        id: "actions",
        header: "Actions",
        align: "right",
        headClassName: "w-[100px]",
        cell: (c) => (
          <div className="flex justify-end gap-1">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Edit customer"
              title="Edit"
              onClick={() => onEdit(c)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Deactivate customer"
              title="Deactivate"
              disabled={c.status === "DEACTIVATED"}
              onClick={() => onDeactivate(c)}
            >
              <Ban className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ],
    [onEdit, onDeactivate]
  )

  const filters = useMemo<FilterDef<Customer>[]>(
    () => [
      {
        id: "plan",
        label: "Plan",
        width: "w-[200px]",
        options: plans.map((p) => ({
          value: String(p.id),
          label: p.is_active ? p.name : `${p.name} (deactivated)`,
        })),
        predicate: (c, value) => String(c.plan_id) === value,
      },
      {
        id: "status",
        label: "Status",
        options: statusOptions,
        predicate: (c, value) => c.status === value,
      },
    ],
    [plans]
  )

  return (
    <DataTable
      className="h-full"
      rows={customers}
      columns={columns}
      getRowId={(c) => c.id}
      itemLabel="customers"
      search={search}
      filters={filters}
      syncUrl={syncUrl}
    />
  )
}
