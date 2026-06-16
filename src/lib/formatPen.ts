const formatter = new Intl.NumberFormat('es-PE', {
  style: 'currency',
  currency: 'PEN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatPen(value: number): string {
  if (!Number.isFinite(value)) return 'S/ 0,00'
  return formatter.format(value)
}

export function slugifyFilenamePart(text: string, maxLen = 40): string {
  const s = text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, maxLen)
  return s || 'Cliente'
}
