"use client"

import { useMemo, type ReactNode, type Ref } from "react"
import { Button } from "@/components/ui/button"
import { Pencil, Trash2 } from "lucide-react"
import { DataTable, type ColumnDef } from "@/components/data-table"
import type { Ticket } from "@/hooks/use-tickets"
import { CustomerName } from "@/components/customer-name"

interface TicketsTableProps {
  tickets: Ticket[]
  onEdit: (ticket: Ticket) => void
  onDelete: (ticket: Ticket) => void
  scrollRef?: Ref<HTMLDivElement>
  footer?: ReactNode
  filtersActive?: boolean
  onClearFilters?: () => void
}

const priorityColors: Record<string, string> = {
  LOW: "bg-gray-100 text-gray-800",
  MEDIUM: "bg-blue-100 text-blue-800",
  HIGH: "bg-orange-100 text-orange-800",
  URGENT: "bg-red-100 text-red-800",
}

const statusColors: Record<string, string> = {
  OPEN: "bg-yellow-100 text-yellow-800",
  IN_PROGRESS: "bg-blue-100 text-blue-800",
  RESOLVED: "bg-green-100 text-green-800",
  CLOSED: "bg-gray-100 text-gray-800",
}

// Columns are not sortable: rows arrive 50 at a time and /api/tickets has no sort parameter,
// so sorting here would only reorder the pages already loaded.
export function TicketsTable({
  tickets,
  onEdit,
  onDelete,
  scrollRef,
  footer,
  filtersActive = false,
  onClearFilters,
}: TicketsTableProps) {
  const columns = useMemo<ColumnDef<Ticket>[]>(
    () => [
      {
        id: "id",
        header: "ID",
        headClassName: "w-[60px]",
        cellClassName: "font-medium",
        cell: (t) => t.id,
      },
      {
        id: "customer",
        header: "Customer",
        cell: (t) => <CustomerName name={t.customer_name} status={t.customer_status} />,
      },
      {
        id: "subject",
        header: "Subject",
        cellClassName: "max-w-[200px] truncate",
        cell: (t) => t.subject,
      },
      {
        id: "priority",
        header: "Priority",
        cell: (t) => (
          <span
            className={`rounded-full px-2 py-1 text-xs font-medium ${priorityColors[t.priority]}`}
          >
            {t.priority}
          </span>
        ),
      },
      {
        id: "status",
        header: "Status",
        cell: (t) => (
          <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusColors[t.status]}`}>
            {t.status.replace("_", " ")}
          </span>
        ),
      },
      {
        id: "created",
        header: "Created",
        cellClassName: "text-muted-foreground",
        cell: (t) => (t.created_at ? new Date(t.created_at).toLocaleDateString() : "-"),
      },
      {
        id: "actions",
        header: "Actions",
        align: "right",
        headClassName: "w-[100px]",
        cell: (t) => (
          <div className="flex justify-end gap-1">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Edit ticket"
              title="Edit"
              onClick={() => onEdit(t)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Delete ticket"
              title="Delete"
              onClick={() => onDelete(t)}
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
      rows={tickets}
      columns={columns}
      getRowId={(t) => t.id}
      itemLabel="tickets"
      scrollRef={scrollRef}
      footer={footer}
      externalFilters={
        onClearFilters ? { active: filtersActive, onClear: onClearFilters } : undefined
      }
    />
  )
}
