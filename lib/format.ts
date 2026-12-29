const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const wholeCurrency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})
const count = new Intl.NumberFormat("en-US")

export function formatCurrency(
  value: number | null | undefined,
  options: { whole?: boolean } = {}
) {
  const amount = Number(value ?? 0)
  return (options.whole ? wholeCurrency : currency).format(amount)
}

export function formatCount(value: number | null | undefined) {
  return count.format(Number(value ?? 0))
}

/**
 * Whole-number percentages that always sum to exactly 100 (largest remainder method),
 * so a legend never reads 99% or 101% because of rounding.
 */
export function toPercentages(values: number[]): number[] {
  const total = values.reduce((sum, v) => sum + v, 0)
  if (total <= 0) return values.map(() => 0)

  const raw = values.map((v) => (v / total) * 100)
  const floored = raw.map(Math.floor)
  let remaining = 100 - floored.reduce((sum, v) => sum + v, 0)
  const byRemainder = raw
    .map((v, i) => ({ i, remainder: v - floored[i] }))
    .sort((a, b) => b.remainder - a.remainder)
  for (const { i } of byRemainder) {
    if (remaining <= 0) break
    floored[i] += 1
    remaining -= 1
  }
  return floored
}
