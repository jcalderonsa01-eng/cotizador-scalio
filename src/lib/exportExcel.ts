import ExcelJS from 'exceljs'
import type { QuoteSnapshot } from '../types/quote'
import { computeTotals } from './totals'
import { slugifyFilenamePart } from './formatPen'

function triggerDownload(buffer: BlobPart, filename: string) {
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export async function exportQuoteExcel(quote: QuoteSnapshot): Promise<void> {
  const { subtotal, igv, total } = computeTotals(quote.lineas, quote.incluirIGV)
  const wb = new ExcelJS.Workbook()
  wb.creator = quote.agency.nombre
  const ws = wb.addWorksheet('Cotización', {
    views: [{ showGridLines: true }],
  })

  ws.getColumn(1).width = 42
  ws.getColumn(2).width = 10
  ws.getColumn(3).width = 14
  ws.getColumn(4).width = 14

  let r = 1
  ws.mergeCells(r, 1, r, 4)
  const t1 = ws.getCell(r, 1)
  t1.value = quote.agency.nombre
  t1.font = { size: 16, bold: true, color: { argb: 'FF0F172A' } }
  r += 1

  ws.mergeCells(r, 1, r, 4)
  ws.getCell(r, 1).value = 'Cotización de servicios'
  ws.getCell(r, 1).font = { size: 12, bold: true }
  r += 2

  const meta: [string, string][] = [
    ['Cliente', quote.cliente || '—'],
    ['Proyecto', quote.proyecto || '—'],
    ['Fecha', quote.fecha],
    ['Validez (días)', String(quote.validezDias)],
    ['Moneda', 'PEN (soles)'],
    ['Contacto', quote.agency.email],
    ['Teléfono', quote.agency.telefono || '—'],
  ]
  for (const [k, v] of meta) {
    ws.getCell(r, 1).value = k
    ws.getCell(r, 1).font = { bold: true }
    ws.mergeCells(r, 2, r, 4)
    ws.getCell(r, 2).value = v
    r += 1
  }
  r += 1

  const hr = ws.getRow(r)
  ;[1, 2, 3, 4].forEach((c, i) => {
    const labels = ['Descripción', 'Cant.', 'P. unitario', 'Subtotal']
    const cell = hr.getCell(c)
    cell.value = labels[i]
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    cell.alignment = { vertical: 'middle' }
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0EA5E9' },
    }
  })
  r += 1

  for (const line of quote.lineas) {
    const lineSub = line.cantidad * line.precioUnitario
    ws.getCell(r, 1).value = line.descripcion
    ws.getCell(r, 2).value = line.cantidad
    ws.getCell(r, 2).numFmt = '0.##'
    ws.getCell(r, 3).value = line.precioUnitario
    ws.getCell(r, 3).numFmt = '"S/"#,##0.00'
    ws.getCell(r, 4).value = lineSub
    ws.getCell(r, 4).numFmt = '"S/"#,##0.00'
    r += 1
  }

  r += 1
  ws.getCell(r, 3).value = 'Subtotal'
  ws.getCell(r, 3).font = { bold: true }
  ws.getCell(r, 4).value = subtotal
  ws.getCell(r, 4).numFmt = '"S/"#,##0.00'
  r += 1

  ws.getCell(r, 3).value = quote.incluirIGV ? 'IGV (18%)' : 'IGV (18%) — no incluido'
  ws.getCell(r, 3).font = { bold: true }
  ws.getCell(r, 4).value = quote.incluirIGV ? igv : 0
  ws.getCell(r, 4).numFmt = '"S/"#,##0.00'
  r += 1

  ws.getCell(r, 3).value = 'Total'
  ws.getCell(r, 3).font = { bold: true, size: 12 }
  ws.getCell(r, 4).value = total
  ws.getCell(r, 4).font = { bold: true, size: 12 }
  ws.getCell(r, 4).numFmt = '"S/"#,##0.00'
  r += 2

  if (quote.notas.trim()) {
    ws.mergeCells(r, 1, r, 4)
    ws.getCell(r, 1).value = 'Notas:'
    ws.getCell(r, 1).font = { bold: true }
    r += 1
    ws.mergeCells(r, 1, r + 3, 4)
    const n = ws.getCell(r, 1)
    n.value = quote.notas.trim()
    n.alignment = { wrapText: true, vertical: 'top' }
  }

  const buffer = await wb.xlsx.writeBuffer()
  const slug = slugifyFilenamePart(quote.cliente || 'Cliente')
  const fname = `Cotizacion_Scalio_${slug}_${quote.fecha}.xlsx`
  triggerDownload(buffer, fname)
}
