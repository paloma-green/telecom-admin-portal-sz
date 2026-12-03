import { render, screen } from "@testing-library/react"
import { describe, it, expect } from "vitest"
import { CustomerName } from "@/components/customer-name"

describe("CustomerName", () => {
  it("labels deactivated customers", () => {
    render(<CustomerName name="Ada Lovelace" status="DEACTIVATED" />)

    expect(screen.getByText("Ada Lovelace")).toBeInTheDocument()
    expect(screen.getByText("Deactivated")).toBeInTheDocument()
  })

  it("shows no label for other statuses", () => {
    render(<CustomerName name="Ada Lovelace" status="ACTIVE" />)

    expect(screen.queryByText("Deactivated")).not.toBeInTheDocument()
  })

  it("falls back to a dash when there is no customer", () => {
    render(<CustomerName name={null} status={null} />)

    expect(screen.getByText("-")).toBeInTheDocument()
  })
})
