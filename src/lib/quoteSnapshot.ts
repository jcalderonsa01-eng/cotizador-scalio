import type { AgencyContact, LineItem, QuoteSnapshot } from '../types/quote'

export type QuoteSnapshotInput = {
  cliente: string
  proyecto: string
  fecha: string
  validezDias: number
  notas: string
  incluirIGV: boolean
  agency: AgencyContact
  lineas: LineItem[]
}

export function toQuoteSnapshot(state: QuoteSnapshotInput): QuoteSnapshot {
  return {
    cliente: state.cliente,
    proyecto: state.proyecto,
    fecha: state.fecha,
    validezDias: state.validezDias,
    notas: state.notas,
    incluirIGV: state.incluirIGV,
    moneda: 'PEN',
    agency: state.agency,
    lineas: state.lineas,
  }
}
