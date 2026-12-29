"use client"

import { useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Pencil, Trash2 } from "lucide-react"
import {
  DataTable,
  compareByRank,
  textIncludes,
  type ColumnDef,
  type FilterDef,
  type SearchDef,
} from "@/components/data-table"
import type { Device } from "@/hooks/use-devices"
import { CustomerName } from "@/components/customer-name"

interface DevicesTableProps {
  devices: Device[]
  onEdit: (device: Device) => void
  onDelete: (device: Device) => void
  syncUrl?: boolean
}

const statusColors: Record<string, string> = {
  AVAILABLE: "bg-green-100 text-green-800",
  ASSIGNED: "bg-blue-100 text-blue-800",
  LOST: "bg-red-100 text-red-800",
  DAMAGED: "bg-orange-100 text-orange-800",
}

// Lifecycle order: in stock, in use, then the problem states.
const statusOrder: Device["status"][] = ["AVAILABLE", "ASSIGNED", "DAMAGED", "LOST"]

const search: SearchDef<Device> = {
  placeholder: "IMEI, model or customer",
  matches: (d, query) => textIncludes([d.imei, d.model, d.customer_name], query),
}

const filters: FilterDef<Device>[] = [
  {
    id: "status",
    label: "Status",
    options: [
      { value: "ASSIGNED", label: "Assigned" },
      { value: "AVAILABLE", label: "Available" },
      { value: "DAMAGED", label: "Damaged" },
      { value: "LOST", label: "Lost" },
    ],
    predicate: (d, value) => d.status === value,
  },
]

export function DevicesTable({ devices, onEdit, onDelete, syncUrl = false }: DevicesTableProps) {
  const columns = useMemo<ColumnDef<Device>[]>(
    () => [
      {
        id: "id",
        header: "ID",
        sort: "number",
        sortValue: (d) => d.id,
        headClassName: "w-[60px]",
        cellClassName: "font-medium",
        cell: (d) => d.id,
      },
      { id: "imei", header: "IMEI", cellClassName: "font-mono text-sm", cell: (d) => d.imei },
      {
        id: "model",
        header: "Model",
        sort: "text",
        sortValue: (d) => d.model,
        cell: (d) => d.model,
      },
      {
        id: "sim",
        header: "SIM Number",
        cellClassName: "font-mono text-sm",
        cell: (d) => d.sim_number,
      },
      {
        id: "customer",
        header: "Customer",
        sort: "text",
        sortValue: (d) => d.customer_name,
        cell: (d) => <CustomerName name={d.customer_name} status={d.customer_status} />,
      },
      {
        id: "status",
        header: "Status",
        sort: compareByRank(statusOrder, (d: Device) => d.status),
        cell: (d) => (
          <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusColors[d.status]}`}>
            {d.status}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        align: "right",
        headClassName: "w-[100px]",
        cell: (d) => (
          <div className="flex justify-end gap-1">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Edit device"
              title="Edit"
              onClick={() => onEdit(d)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Delete device"
              title="Delete"
              onClick={() => onDelete(d)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ],
    [onEdit, onDelete]
  )

  return (
    <DataTable
      className="h-full"
      rows={devices}
      columns={columns}
      getRowId={(d) => d.id}
      itemLabel="devices"
      search={search}
      filters={filters}
      syncUrl={syncUrl}
    />
  )
}
