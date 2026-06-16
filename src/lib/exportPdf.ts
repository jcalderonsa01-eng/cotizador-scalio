import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { QuoteSnapshot } from '../types/quote'
import { computeTotals } from './totals'
import { slugifyFilenamePart } from './formatPen'

export function exportQuotePdf(quote: QuoteSnapshot): void {
  const { subtotal, igv, total } = computeTotals(quote.lineas, quote.incluirIGV)
  const doc = new jsPDF({ format: 'a4', unit: 'mm' })
  const pageW = doc.internal.pageSize.getWidth()
  const margin = 16
  let y = margin

  doc.setFillColor(15, 23, 42)
  doc.rect(0, 0, pageW, 28, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(18)
  doc.text(quote.agency.nombre, margin, 18)
  doc.setFontSize(10)
  doc.setTextColor(148, 163, 184)
  doc.text('Cotización de servicios', margin, 24)

  doc.setTextColor(15, 23, 42)
  y = 36
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('Cliente:', margin, y)
  doc.setFont('helvetica', 'normal')
  doc.text(quote.cliente || '—', margin + 22, y)
  y += 6
  doc.setFont('helvetica', 'bold')
  doc.text('Proyecto:', margin, y)
  doc.setFont('helvetica', 'normal')
  doc.text(quote.proyecto || '—', margin + 22, y)
  y += 6
  doc.setFont('helvetica', 'bold')
  doc.text('Fecha:', margin, y)
  doc.setFont('helvetica', 'normal')
  doc.text(quote.fecha, margin + 22, y)
  y += 6
  doc.setFont('helvetica', 'bold')
  doc.text('Validez:', margin, y)
  doc.setFont('helvetica', 'normal')
  doc.text(`${quote.validezDias} días`, margin + 22, y)
  y += 6
  doc.setFont('helvetica', 'bold')
  doc.text('Contacto:', margin, y)
  doc.setFont('helvetica', 'normal')
  const contact = [quote.agency.email, quote.agency.telefono].filter(Boolean).join(' · ')
  doc.text(contact || '—', margin + 22, y)
  y += 10

  const body = quote.lineas.map((l) => [
    l.descripcion,
    String(l.cantidad),
    `S/ ${l.precioUnitario.toFixed(2)}`,
    `S/ ${(l.cantidad * l.precioUnitario).toFixed(2)}`,
  ])

  autoTable(doc, {
    startY: y,
    head: [['Descripción', 'Cant.', 'P. unitario', 'Subtotal']],
    body,
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [14, 165, 233], textColor: 255 },
    columnStyles: {
      0: { cellWidth: 85 },
      1: { halign: 'center', cellWidth: 18 },
      2: { halign: 'right', cellWidth: 32 },
      3: { halign: 'right', cellWidth: 32 },
    },
    margin: { left: margin, right: margin },
  })

  const d = doc as typeof doc & { lastAutoTable?: { finalY: number } }
  const finalY = d.lastAutoTable?.finalY ?? y + 40

  let ty = finalY + 8
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text('Subtotal:', pageW - margin - 50, ty)
  doc.text(`S/ ${subtotal.toFixed(2)}`, pageW - margin, ty, { align: 'right' })
  ty += 6
  doc.text(
    quote.incluirIGV ? 'IGV (18%):' : 'IGV (18%) no incl.:',
    pageW - margin - 50,
    ty,
  )
  doc.text(
    quote.incluirIGV ? `S/ ${igv.toFixed(2)}` : 'S/ 0.00',
    pageW - margin,
    ty,
    { align: 'right' },
  )
  ty += 8
  doc.setFont('helvetica', 'bold')
  doc.text('Total:', pageW - margin - 50, ty)
  doc.text(`S/ ${total.toFixed(2)}`, pageW - margin, ty, { align: 'right' })

  if (quote.notas.trim()) {
    ty += 12
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.text('Notas', margin, ty)
    ty += 5
    doc.setFont('helvetica', 'normal')
    const split = doc.splitTextToSize(quote.notas.trim(), pageW - 2 * margin)
    doc.text(split, margin, ty)
  }

  ty = doc.internal.pageSize.getHeight() - 14
  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(100, 116, 139)
  const foot = quote.incluirIGV
    ? 'Montos en soles (PEN). IGV aplicado sobre el subtotal.'
    : 'Montos en soles (PEN). Precios sin IGV; el impuesto se factura según corresponda.'
  doc.text(foot, margin, ty)

  const slug = slugifyFilenamePart(quote.cliente || 'Cliente')
  doc.save(`Cotizacion_Scalio_${slug}_${quote.fecha}.pdf`)
}
