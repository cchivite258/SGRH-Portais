export type FieldType = 'text' | 'number' | 'date' | 'select'
export type SearchField = {
  id: string
  label: string
  type: FieldType
  options?: { value: string; label: string }[]
}
export type SearchRule = { field: string; comparison: string; value: string }
export type SearchOperator = 'AND' | 'OR'

export function matchRule(actual: string | number, rule: SearchRule, type: FieldType) {
  const raw = String(rule.value).trim()
  if (!rule.field || !rule.comparison || raw === '') return true
  if (type === 'number') {
    const left = Number(actual)
    const right = Number(raw.replace(',', '.'))
    if (Number.isNaN(right)) return true
    if (rule.comparison === 'gt') return left > right
    if (rule.comparison === 'lt') return left < right
    return left === right
  }
  if (type === 'date') {
    const left = String(actual)
    if (rule.comparison === 'before') return left < raw
    if (rule.comparison === 'after') return left > raw
    return left === raw
  }
  const left = String(actual).toLowerCase()
  const right = raw.toLowerCase()
  if (rule.comparison === 'contains') return left.includes(right)
  return left === right
}

export function matchAll(
  values: Record<string, string | number>,
  types: Record<string, FieldType>,
  query: string,
  haystack: string,
  operator: SearchOperator,
  rules: SearchRule[],
) {
  const term = query.trim().toLowerCase()
  const globalOk = !term || haystack.toLowerCase().includes(term)
  if (!rules.length) return globalOk
  const checks = rules.map((rule) => matchRule(values[rule.field] ?? '', rule, types[rule.field] || 'text'))
  const advancedOk = operator === 'OR' ? checks.some(Boolean) : checks.every(Boolean)
  return globalOk && advancedOk
}
