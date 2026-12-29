"use client"

import { useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Ban, Pencil } from "lucide-react"
import { DataTable, type ColumnDef } from "@/components/data-table"
import type { Plan } from "@/hooks/use-plans"

interface PlansTableProps {
  plans: Plan[]
  onEdit: (plan: Plan) => void
  onDeactivate: (plan: Plan) => void
  syncUrl?: boolean
}

const formatLimit = (limit: number | null) => (limit === null ? "Unlimited" : limit.toString())
// "Unlimited" is the largest allowance, so it sorts after every number.
const limitValue = (limit: number | null) => (limit === null ? Infinity : limit)

export function PlansTable({ plans, onEdit, onDeactivate, syncUrl = false }: PlansTableProps) {
  const columns = useMemo<ColumnDef<Plan>[]>(
    () => [
      {
        id: "id",
        header: "ID",
        sort: "number",
        sortValue: (p) => p.id,
        headClassName: "w-[60px]",
        cellClassName: "font-medium",
        cell: (p) => p.id,
      },
      { id: "name", header: "Name", sort: "text", sortValue: (p) => p.name, cell: (p) => p.name },
      {
        id: "price",
        header: "Price/mo",
        align: "right",
        sort: "number",
        sortValue: (p) => p.monthly_price,
        cell: (p) => `$${p.monthly_price.toFixed(2)}`,
      },
      {
        id: "data",
        header: "Data",
        align: "right",
        sort: "number",
        sortValue: (p) => limitValue(p.data_limit_gb),
        cell: (p) => `${formatLimit(p.data_limit_gb)}${p.data_limit_gb ? " GB" : ""}`,
      },
      {
        id: "minutes",
        header: "Minutes",
        align: "right",
        sort: "number",
        sortValue: (p) => limitValue(p.minutes_limit),
        cell: (p) => formatLimit(p.minutes_limit),
      },
      {
        id: "sms",
        header: "SMS",
        align: "right",
        sort: "number",
        sortValue: (p) => limitValue(p.sms_limit),
        cell: (p) => formatLimit(p.sms_limit),
      },
      {
        id: "status",
        header: "Status",
        sort: (a, b) => Number(b.is_active) - Number(a.is_active),
        cell: (p) => (
          <span
            className={`rounded-full px-2 py-1 text-xs font-medium ${p.is_active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}
          >
            {p.is_active ? "Active" : "Deactivated"}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        align: "right",
        headClassName: "w-[100px]",
        cell: (p) => (
          <div className="flex justify-end gap-1">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Edit plan"
              title="Edit"
              onClick={() => onEdit(p)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Deactivate plan"
              title="Deactivate"
              disabled={!p.is_active}
              onClick={() => onDeactivate(p)}
            >
              <Ban className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ],
    [onEdit, onDeactivate]
  )

  return (
    <DataTable
      className="h-full"
      rows={plans}
      columns={columns}
      getRowId={(p) => p.id}
      itemLabel="plans"
      syncUrl={syncUrl}
    />
  )
}
