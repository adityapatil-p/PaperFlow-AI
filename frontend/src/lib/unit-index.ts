export function unitToLogicalIndex(unit: string, subjectUnits: string[] = []): number {
  if (!unit) return 0
  const normalize = (value: string) =>
    value
      .trim()
      .toLocaleLowerCase()
      .replace(/[‐-―-]/g, "-")
      .replace(/[\s-]+/g, " ")
  const normalizedUnit = normalize(unit)
  const subjectUnitIndex = subjectUnits.findIndex((subjectUnit) => normalize(subjectUnit) === normalizedUnit)
  if (subjectUnitIndex >= 0) return subjectUnitIndex + 1

  const match = unit.trim().toUpperCase().match(/^(?:UNIT[\s‐-―-]*)?(IV|III|II|V|I|0*[1-5])(?:$|[\s:.)-‐-―])/)
  if (!match) return 0
  const value = match[1]
  if (/^\d+$/.test(value)) return Number(value)
  return ({ I: 1, II: 2, III: 3, IV: 4, V: 5 })[value] ?? 0
}
