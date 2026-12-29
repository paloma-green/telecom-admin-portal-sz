import { describe, expect, it } from "vitest"
import { formatCount, formatCurrency, toPercentages } from "@/lib/format"

describe("format helpers", () => {
  it("formats money with thousands separators", () => {
    expect(formatCurrency(31331.01)).toBe("$31,331.01")
    expect(formatCurrency(4719.41, { whole: true })).toBe("$4,719")
    expect(formatCurrency(null)).toBe("$0.00")
  })

  it("formats counts with thousands separators", () => {
    expect(formatCount(219923)).toBe("219,923")
  })

  it("returns whole percentages that add up to exactly 100", () => {
    const counts = [59, 55, 53, 51, 50, 49, 41, 41]
    const result = toPercentages(counts)
    expect(result.reduce((a, b) => a + b, 0)).toBe(100)
    expect(result[0]).toBe(15)
    expect(toPercentages([1, 1, 1])).toEqual([34, 33, 33])
    expect(toPercentages([0, 0])).toEqual([0, 0])
  })
})
