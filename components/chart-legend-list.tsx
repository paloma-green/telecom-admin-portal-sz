import { cn } from "@/lib/utils"
import { formatCount, toPercentages } from "@/lib/format"

export interface ChartLegendItem {
  key: string
  label: string
  value: number
  color: string
}

export function ChartLegendList({
  items,
  className,
  "aria-label": ariaLabel,
}: {
  items: ChartLegendItem[]
  className?: string
  "aria-label"?: string
}) {
  const percentages = toPercentages(items.map((item) => item.value))

  return (
    <ul aria-label={ariaLabel} className={cn("grid gap-1.5 text-sm", className)}>
      {items.map((item, index) => (
        <li key={item.key} className="flex items-center gap-2">
          <span
            aria-hidden
            className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
            style={{ backgroundColor: item.color }}
          />
          <span className="text-muted-foreground min-w-0 flex-1 truncate">{item.label}</span>
          <span className="font-medium tabular-nums">{formatCount(item.value)}</span>
          <span className="text-muted-foreground w-12 text-right tabular-nums">
            ({percentages[index]}%)
          </span>
        </li>
      ))}
    </ul>
  )
}
