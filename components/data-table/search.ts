/** Case-insensitive substring match against any of the given values. */
export function textIncludes(values: (string | null | undefined)[], query: string) {
  const q = query.toLowerCase()
  return values.some((value) => value?.toLowerCase().includes(q))
}

const phoneSeparators = /[\s.\-()]/g

/** Matches phone numbers while ignoring spaces, dots, dashes and brackets on both sides. */
export function phoneIncludes(phone: string | null | undefined, query: string) {
  const q = query.replace(phoneSeparators, "").toLowerCase()
  if (!q || !phone) return false
  return phone.replace(phoneSeparators, "").toLowerCase().includes(q)
}
