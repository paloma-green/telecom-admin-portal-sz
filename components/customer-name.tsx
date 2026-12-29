import type { CustomerStatus } from "@/hooks/use-customers"

export function CustomerName({
  name,
  status,
}: {
  name: string | null
  status: CustomerStatus | null
}) {
  if (!name) return <>-</>

  return (
    <span className="inline-flex items-center gap-2">
      {name}
      {status === "DEACTIVATED" && (
        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-800">
          Deactivated
        </span>
      )}
    </span>
  )
}
