import { useMemo, useState } from 'react'
import { PACKS, QUICK_PRICES, packPrecioTotal } from '../data/catalog'

type QuickDiseno = 'plantilla' | 'medida'
type QuickMantenimiento = 'no' | '30h' | '60h'
import type { ServicePack } from '../types/quote'
import { useQuoteStore } from '../store/quoteStore'
import { computeTotals } from '../lib/totals'
import { formatPen } from '../lib/formatPen'
import { toQuoteSnapshot } from '../lib/quoteSnapshot'

function validateBeforeExport(
  lineas: { descripcion: string; cantidad: number }[],
): string | null {
  if (lineas.length === 0) return 'Agrega al menos una línea a la cotización.'
  for (let i = 0; i < lineas.length; i += 1) {
    if (!lineas[i].descripcion.trim()) {
      return `Completa la descripción de la línea ${i + 1}.`
    }
    if (!(lineas[i].cantidad > 0)) {
      return `La cantidad debe ser mayor a 0 (línea ${i + 1}).`
    }
  }
  return null
}

export function QuoteBuilder() {
  const [busy, setBusy] = useState<'xlsx' | 'pdf' | null>(null)
  const [extraPages, setExtraPages] = useState(0)
  const [includeWhatsappWeb, setIncludeWhatsappWeb] = useState(false)
  const [includeContactForm, setIncludeContactForm] = useState(false)
  const [includeHosting, setIncludeHosting] = useState(false)
  const [includeDominio, setIncludeDominio] = useState(false)
  const [diseno, setDiseno] = useState<QuickDiseno>('plantilla')
  const [mantenimiento, setMantenimiento] = useState<QuickMantenimiento>('no')

  const cliente = useQuoteStore((s) => s.cliente)
  const proyecto = useQuoteStore((s) => s.proyecto)
  const fecha = useQuoteStore((s) => s.fecha)
  const validezDias = useQuoteStore((s) => s.validezDias)
  const notas = useQuoteStore((s) => s.notas)
  const incluirIGV = useQuoteStore((s) => s.incluirIGV)
  const agency = useQuoteStore((s) => s.agency)
  const lineas = useQuoteStore((s) => s.lineas)

  const setCliente = useQuoteStore((s) => s.setCliente)
  const setProyecto = useQuoteStore((s) => s.setProyecto)
  const setFecha = useQuoteStore((s) => s.setFecha)
  const setValidezDias = useQuoteStore((s) => s.setValidezDias)
  const setNotas = useQuoteStore((s) => s.setNotas)
  const setIncluirIGV = useQuoteStore((s) => s.setIncluirIGV)
  const setAgency = useQuoteStore((s) => s.setAgency)
  const addLine = useQuoteStore((s) => s.addLine)
  const addFromPack = useQuoteStore((s) => s.addFromPack)
  const addBlankLine = useQuoteStore((s) => s.addBlankLine)
  const updateLine = useQuoteStore((s) => s.updateLine)
  const removeLine = useQuoteStore((s) => s.removeLine)
  const clearQuote = useQuoteStore((s) => s.clearQuote)

  const totals = useMemo(
    () => computeTotals(lineas, incluirIGV),
    [lineas, incluirIGV],
  )

  const precioDiseno =
    diseno === 'plantilla' ? QUICK_PRICES.disenoPlantilla : QUICK_PRICES.disenoMedida
  const precioMantenimiento =
    mantenimiento === 'no'
      ? 0
      : mantenimiento === '30h'
        ? QUICK_PRICES.mantenimiento30hMes
        : QUICK_PRICES.mantenimiento60hMes

  const quickTotal =
    precioDiseno +
    extraPages * QUICK_PRICES.paginaExtra +
    (includeContactForm ? QUICK_PRICES.formularioContacto : 0) +
    (includeWhatsappWeb ? QUICK_PRICES.whatsappWeb : 0) +
    (includeHosting ? QUICK_PRICES.hosting : 0) +
    (includeDominio ? QUICK_PRICES.dominio : 0) +
    precioMantenimiento

  const snapshot = useMemo(
    () =>
      toQuoteSnapshot({
        cliente,
        proyecto,
        fecha,
        validezDias,
        notas,
        incluirIGV,
        agency,
        lineas,
      }),
    [agency, cliente, fecha, incluirIGV, lineas, notas, proyecto, validezDias],
  )

  async function handleExport(kind: 'xlsx' | 'pdf') {
    const err = validateBeforeExport(lineas)
    if (err) {
      window.alert(err)
      return
    }
    try {
      setBusy(kind)
      if (kind === 'xlsx') {
        const { exportQuoteExcel } = await import('../lib/exportExcel')
        await exportQuoteExcel(snapshot)
      } else {
        const { exportQuotePdf } = await import('../lib/exportPdf')
        exportQuotePdf(snapshot)
      }
    } catch (e) {
      console.error(e)
      window.alert('No se pudo generar el archivo. Revisa la consola.')
    } finally {
      setBusy(null)
    }
  }

  function addQuickConfiguration() {
    addLine({
      descripcion:
        diseno === 'plantilla'
          ? 'Diseño web (plantilla)'
          : 'Diseño web (a la medida)',
      cantidad: 1,
      precioUnitario: precioDiseno,
      categoria: 'web',
    })
    if (extraPages > 0) {
      addLine({
        descripcion: 'Página adicional',
        cantidad: extraPages,
        precioUnitario: QUICK_PRICES.paginaExtra,
        categoria: 'web',
      })
    }
    if (includeContactForm) {
      addLine({
        descripcion: 'Formulario de contacto (envío de datos)',
        cantidad: 1,
        precioUnitario: QUICK_PRICES.formularioContacto,
        categoria: 'web',
      })
    }
    if (includeWhatsappWeb) {
      addLine({
        descripcion: 'Integración WhatsApp con la web',
        cantidad: 1,
        precioUnitario: QUICK_PRICES.whatsappWeb,
        categoria: 'automation',
      })
    }
    if (includeHosting) {
      addLine({
        descripcion: 'Hosting y despliegue',
        cantidad: 1,
        precioUnitario: QUICK_PRICES.hosting,
        categoria: 'web',
      })
    }
    if (includeDominio) {
      addLine({
        descripcion: 'Dominio y configuración',
        cantidad: 1,
        precioUnitario: QUICK_PRICES.dominio,
        categoria: 'web',
      })
    }
    if (mantenimiento === '30h') {
      addLine({
        descripcion: 'Mantenimiento — 30 h mensuales',
        cantidad: 1,
        precioUnitario: QUICK_PRICES.mantenimiento30hMes,
        categoria: 'web',
      })
    }
    if (mantenimiento === '60h') {
      addLine({
        descripcion: 'Mantenimiento — 60 h mensuales',
        cantidad: 1,
        precioUnitario: QUICK_PRICES.mantenimiento60hMes,
        categoria: 'web',
      })
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 flex flex-col gap-2 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-sky-600">
            Agencia digital
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
            Cotizador Scalio
          </h1>
          <p className="mt-1 max-w-xl text-sm text-slate-600">
            Packs fijos o armado rápido; exporta en soles (PEN) a Excel o PDF.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-right shadow-sm backdrop-blur">
          <p className="text-xs text-slate-500">Total estimado</p>
          <p className="text-2xl font-semibold text-slate-900">
            {formatPen(totals.total)}
          </p>
          <p className="text-xs text-slate-500">
            Subtotal {formatPen(totals.subtotal)}
            {incluirIGV ? ` · IGV ${formatPen(totals.igv)}` : ' · sin IGV en total'}
          </p>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-5">
          <div className="sticky top-6 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900">Packs listos</h3>
              <p className="mt-1 text-xs text-slate-500">
                Un clic inserta el paquete completo; puedes editar líneas después.
              </p>
              <ul className="mt-3 space-y-2">
                {PACKS.map((pack: ServicePack) => (
                  <li key={pack.id} className="rounded-lg border border-slate-200 p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-slate-900">{pack.nombre}</p>
                        {pack.descripcionCorta ? (
                          <p className="text-xs text-slate-500">{pack.descripcionCorta}</p>
                        ) : null}
                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {formatPen(packPrecioTotal(pack))}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addFromPack(pack)}
                        className="shrink-0 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        Añadir
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900">Configurador rápido</h3>
              <p className="mt-1 text-xs text-slate-500">
                Arma una propuesta pieza a pieza y añádela a la cotización.
              </p>
              <div className="mt-3 space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <div>
                  <p className="text-xs font-medium text-slate-600">Diseño</p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setDiseno('plantilla')}
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        diseno === 'plantilla'
                          ? 'bg-slate-900 text-white'
                          : 'bg-white text-slate-700 ring-1 ring-slate-200'
                      }`}
                    >
                      Plantilla ({formatPen(QUICK_PRICES.disenoPlantilla)})
                    </button>
                    <button
                      type="button"
                      onClick={() => setDiseno('medida')}
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        diseno === 'medida'
                          ? 'bg-slate-900 text-white'
                          : 'bg-white text-slate-700 ring-1 ring-slate-200'
                      }`}
                    >
                      A la medida ({formatPen(QUICK_PRICES.disenoMedida)})
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">Páginas extra</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setExtraPages((n) => Math.max(0, n - 1))}
                      className="rounded border border-slate-300 px-2 py-1 text-xs"
                    >
                      -
                    </button>
                    <span className="min-w-8 text-center">{extraPages}</span>
                    <button
                      type="button"
                      onClick={() => setExtraPages((n) => n + 1)}
                      className="rounded border border-slate-300 px-2 py-1 text-xs"
                    >
                      +
                    </button>
                    <span className="text-xs text-slate-500">
                      x {formatPen(QUICK_PRICES.paginaExtra)}
                    </span>
                  </div>
                </div>

                <label className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-medium text-slate-700">Formulario de contacto</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">
                      {formatPen(QUICK_PRICES.formularioContacto)}
                    </span>
                    <input
                      type="checkbox"
                      checked={includeContactForm}
                      onChange={(e) => setIncludeContactForm(e.target.checked)}
                      className="size-4 rounded border-slate-300"
                    />
                  </div>
                </label>

                <label className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-medium text-slate-700">Integración WhatsApp</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">
                      {formatPen(QUICK_PRICES.whatsappWeb)}
                    </span>
                    <input
                      type="checkbox"
                      checked={includeWhatsappWeb}
                      onChange={(e) => setIncludeWhatsappWeb(e.target.checked)}
                      className="size-4 rounded border-slate-300"
                    />
                  </div>
                </label>

                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">Hosting</span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setIncludeHosting(false)}
                      className={`rounded px-2 py-1 text-xs ${
                        !includeHosting ? 'bg-slate-900 text-white' : 'bg-white ring-1 ring-slate-200'
                      }`}
                    >
                      No
                    </button>
                    <button
                      type="button"
                      onClick={() => setIncludeHosting(true)}
                      className={`rounded px-2 py-1 text-xs ${
                        includeHosting ? 'bg-slate-900 text-white' : 'bg-white ring-1 ring-slate-200'
                      }`}
                    >
                      Sí (+{formatPen(QUICK_PRICES.hosting)})
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">Dominio</span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setIncludeDominio(false)}
                      className={`rounded px-2 py-1 text-xs ${
                        !includeDominio ? 'bg-slate-900 text-white' : 'bg-white ring-1 ring-slate-200'
                      }`}
                    >
                      No
                    </button>
                    <button
                      type="button"
                      onClick={() => setIncludeDominio(true)}
                      className={`rounded px-2 py-1 text-xs ${
                        includeDominio ? 'bg-slate-900 text-white' : 'bg-white ring-1 ring-slate-200'
                      }`}
                    >
                      Sí (+{formatPen(QUICK_PRICES.dominio)})
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-600">Mantenimiento mensual</p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {(
                      [
                        ['no', 'No quiero', 0],
                        ['30h', '30 h/mes', QUICK_PRICES.mantenimiento30hMes],
                        ['60h', '60 h/mes', QUICK_PRICES.mantenimiento60hMes],
                      ] as const
                    ).map(([id, label, precio]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setMantenimiento(id)}
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          mantenimiento === id
                            ? 'bg-emerald-700 text-white'
                            : 'bg-white text-slate-700 ring-1 ring-slate-200'
                        }`}
                      >
                        {label}
                        {precio > 0 ? ` (${formatPen(precio)})` : ''}
                      </button>
                    ))}
                  </div>
                  <p className="mt-1 text-[10px] text-slate-500">
                    Equivalente orientativo: ~1 h/día (30 h/mes), ~2 h/día (60 h/mes).
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-sm">
                  <span className="font-semibold text-slate-700">Total sugerido</span>
                  <span className="text-base font-bold text-slate-900">{formatPen(quickTotal)}</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={addQuickConfiguration}
                    className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    Añadir configuración
                  </button>
                  <button
                    type="button"
                    onClick={() => setExtraPages((n) => n + 1)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    + 1 página
                  </button>
                  <button
                    type="button"
                    onClick={() => setIncludeContactForm(true)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    + Formulario
                  </button>
                  <button
                    type="button"
                    onClick={() => setIncludeWhatsappWeb(true)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    + WhatsApp
                  </button>
                  <button
                    type="button"
                    onClick={() => setIncludeHosting(true)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    + Hosting
                  </button>
                  <button
                    type="button"
                    onClick={() => setIncludeDominio(true)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    + Dominio
                  </button>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <section className="lg:col-span-7">
          <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-900">Cotización</h2>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleExport('xlsx')}
                  disabled={busy !== null}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-50 disabled:opacity-50"
                >
                  {busy === 'xlsx' ? 'Generando…' : 'Excel (.xlsx)'}
                </button>
                <button
                  type="button"
                  onClick={() => void handleExport('pdf')}
                  disabled={busy !== null}
                  className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white shadow-sm hover:bg-slate-800 disabled:opacity-50"
                >
                  {busy === 'pdf' ? 'Generando…' : 'PDF'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('¿Limpiar cliente, proyecto y líneas?')) clearQuote()
                  }}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:text-red-600"
                >
                  Nueva cotización
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="font-medium text-slate-700">Cliente</span>
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none ring-sky-500/30 focus:border-sky-400 focus:ring-2"
                  value={cliente}
                  onChange={(e) => setCliente(e.target.value)}
                  placeholder="Razón social o nombre"
                />
              </label>
              <label className="block text-sm">
                <span className="font-medium text-slate-700">Proyecto</span>
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none ring-sky-500/30 focus:border-sky-400 focus:ring-2"
                  value={proyecto}
                  onChange={(e) => setProyecto(e.target.value)}
                  placeholder="Ej. Sitio 3 páginas + formulario"
                />
              </label>
              <label className="block text-sm">
                <span className="font-medium text-slate-700">Fecha</span>
                <input
                  type="date"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none ring-sky-500/30 focus:border-sky-400 focus:ring-2"
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                />
              </label>
              <label className="block text-sm">
                <span className="font-medium text-slate-700">Validez (días)</span>
                <input
                  type="number"
                  min={1}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none ring-sky-500/30 focus:border-sky-400 focus:ring-2"
                  value={validezDias}
                  onChange={(e) => setValidezDias(Number(e.target.value))}
                />
              </label>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={incluirIGV}
                onChange={(e) => setIncluirIGV(e.target.checked)}
                className="size-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
              Incluir IGV 18% en el total (sobre el subtotal)
            </label>

            <details className="rounded-lg border border-slate-100 bg-slate-50/80 p-4 text-sm">
              <summary className="cursor-pointer font-medium text-slate-800">
                Datos de contacto en export (Scalio)
              </summary>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="text-xs text-slate-500">Nombre</span>
                  <input
                    className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1.5 text-sm"
                    value={agency.nombre}
                    onChange={(e) => setAgency({ nombre: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-500">Email</span>
                  <input
                    type="email"
                    className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1.5 text-sm"
                    value={agency.email}
                    onChange={(e) => setAgency({ email: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-500">Teléfono</span>
                  <input
                    className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1.5 text-sm"
                    value={agency.telefono}
                    onChange={(e) => setAgency({ telefono: e.target.value })}
                  />
                </label>
              </div>
            </details>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                  <tr>
                    <th className="px-3 py-3">Descripción</th>
                    <th className="px-3 py-3 w-24">Cant.</th>
                    <th className="px-3 py-3 w-32">P. unit.</th>
                    <th className="px-3 py-3 w-32 text-right">Subtotal</th>
                    <th className="w-12 px-2 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {lineas.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                        Añade un pack, usa el configurador rápido o agrega una línea en blanco.
                      </td>
                    </tr>
                  ) : (
                    lineas.map((line) => {
                      const sub = line.cantidad * line.precioUnitario
                      return (
                        <tr key={line.id} className="hover:bg-slate-50/80">
                          <td className="px-2 py-2 align-top">
                            <textarea
                              rows={2}
                              className="w-full resize-y rounded border border-transparent bg-transparent px-1 py-1 text-sm hover:border-slate-200 focus:border-sky-400 focus:outline-none focus:ring-1 focus:ring-sky-300"
                              value={line.descripcion}
                              onChange={(e) =>
                                updateLine(line.id, { descripcion: e.target.value })
                              }
                            />
                          </td>
                          <td className="px-2 py-2 align-top">
                            <input
                              type="number"
                              min={0}
                              step={0.01}
                              className="w-full rounded border border-slate-200 px-2 py-1.5 text-sm"
                              value={line.cantidad}
                              onChange={(e) =>
                                updateLine(line.id, { cantidad: Number(e.target.value) })
                              }
                            />
                          </td>
                          <td className="px-2 py-2 align-top">
                            <input
                              type="number"
                              min={0}
                              step={1}
                              className="w-full rounded border border-slate-200 px-2 py-1.5 text-sm"
                              value={line.precioUnitario}
                              onChange={(e) =>
                                updateLine(line.id, { precioUnitario: Number(e.target.value) })
                              }
                            />
                          </td>
                          <td className="px-2 py-2 align-top text-right font-medium text-slate-900">
                            {formatPen(sub)}
                          </td>
                          <td className="px-1 py-2 align-top text-center">
                            <button
                              type="button"
                              aria-label="Eliminar línea"
                              onClick={() => removeLine(line.id)}
                              className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                            >
                              ×
                            </button>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>

            <button
              type="button"
              onClick={() => addBlankLine()}
              className="text-sm font-medium text-sky-700 hover:text-sky-900"
            >
              + Línea en blanco
            </button>

            <label className="block text-sm">
              <span className="font-medium text-slate-700">Notas (opcional)</span>
              <textarea
                rows={3}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none ring-sky-500/30 focus:border-sky-400 focus:ring-2"
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                placeholder="Alcance, plazos, forma de pago…"
              />
            </label>

            <div className="flex flex-col gap-2 rounded-xl bg-slate-900 px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs text-slate-400">Subtotal</p>
                <p className="text-lg font-semibold">{formatPen(totals.subtotal)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">IGV (18%)</p>
                <p className="text-lg font-semibold">
                  {incluirIGV ? formatPen(totals.igv) : '—'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">Total</p>
                <p className="text-2xl font-bold tracking-tight">{formatPen(totals.total)}</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
