import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { DevicesTable } from "@/components/devices-table"
import type { Device } from "@/hooks/use-devices"

const device = (id: number, model: string, customer: string | null): Device => ({
  id,
  imei: `35000000000000${id}`,
  model,
  sim_number: `8900000000000000000${id}`,
  customer_id: customer ? id : null,
  customer_name: customer,
  customer_status: customer ? "ACTIVE" : null,
  status: customer ? "ASSIGNED" : "AVAILABLE",
  assigned_at: null,
  created_at: null,
})

const devices = [
  device(1, "iPhone 15", "Randy Espinoza"),
  device(2, "Pixel 8", "Nathan Brady"),
  device(3, "Galaxy S24", null),
]

describe("DevicesTable", () => {
  afterEach(() => vi.useRealTimers())

  it("searches by customer name as well as IMEI and model", () => {
    vi.useFakeTimers()
    render(<DevicesTable devices={devices} onEdit={vi.fn()} onDelete={vi.fn()} />)

    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "brady" } })
    act(() => vi.advanceTimersByTime(250))

    expect(screen.getByText("Showing 1 of 3")).toBeInTheDocument()
    expect(screen.getByText("Nathan Brady")).toBeInTheDocument()
    expect(screen.queryByText("Randy Espinoza")).not.toBeInTheDocument()
  })
})
