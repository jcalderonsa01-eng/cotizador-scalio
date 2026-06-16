import type { LineItem } from '../types/quote'

export type Totals = {
  subtotal: number
  igv: number
  total: number
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

export function computeTotals(lineas: LineItem[], incluirIGV: boolean): Totals {
  const subtotal = round2(
    lineas.reduce((acc, l) => acc + l.cantidad * l.precioUnitario, 0),
  )
  const igv = incluirIGV ? round2(subtotal * 0.18) : 0
  const total = round2(subtotal + igv)
  return { subtotal, igv, total }
}
