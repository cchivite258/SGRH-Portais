export type InvoiceLineAmounts = {
  subtotal: number
  taxAmount: number
  total: number
}

export const roundMoney = (value: number): number => {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return 0
  return Number(`${Math.round(Number(`${amount}e2`))}e-2`)
}

export const sumMoney = (values: Array<number | null | undefined>): number =>
  roundMoney(values.reduce<number>((sum, value) => sum + roundMoney(Number(value || 0)), 0))

export const calculateInvoiceLineAmounts = (
  unitPrice: number,
  quantity: number,
  taxRate: number,
): InvoiceLineAmounts => {
  const subtotal = roundMoney(Number(unitPrice || 0) * Number(quantity || 0))
  const total = roundMoney(subtotal * (1 + Number(taxRate || 0)))

  return {
    subtotal,
    taxAmount: roundMoney(total - subtotal),
    total,
  }
}

export const calculateInvoiceTotals = (lines: InvoiceLineAmounts[]) => {
  const subTotal = sumMoney(lines.map((line) => line.subtotal))
  const total = sumMoney(lines.map((line) => line.total))

  return {
    subTotal,
    taxAmount: roundMoney(total - subTotal),
    total,
  }
}
