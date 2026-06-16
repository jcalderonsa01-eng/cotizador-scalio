import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AgencyContact, LineItem, ServicePack } from '../types/quote'

function newId(): string {
  return crypto.randomUUID()
}

function todayYmd(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const defaultAgency: AgencyContact = {
  nombre: 'Scalio',
  email: 'hola@scalio.pe',
  telefono: '',
}

export type QuoteStoreState = {
  cliente: string
  proyecto: string
  fecha: string
  validezDias: number
  notas: string
  incluirIGV: boolean
  agency: AgencyContact
  lineas: LineItem[]
}

type QuoteActions = {
  setCliente: (v: string) => void
  setProyecto: (v: string) => void
  setFecha: (v: string) => void
  setValidezDias: (v: number) => void
  setNotas: (v: string) => void
  setIncluirIGV: (v: boolean) => void
  setAgency: (patch: Partial<AgencyContact>) => void
  addLine: (line: Omit<LineItem, 'id'>) => void
  addFromPack: (pack: ServicePack) => void
  addBlankLine: () => void
  updateLine: (
    id: string,
    patch: Partial<Pick<LineItem, 'descripcion' | 'cantidad' | 'precioUnitario'>>,
  ) => void
  removeLine: (id: string) => void
  clearQuote: () => void
}

const initialState: QuoteStoreState = {
  cliente: '',
  proyecto: '',
  fecha: todayYmd(),
  validezDias: 15,
  notas: '',
  incluirIGV: true,
  agency: { ...defaultAgency },
  lineas: [],
}

export const useQuoteStore = create<QuoteStoreState & QuoteActions>()(
  persist(
    (set) => ({
      ...initialState,
      setCliente: (cliente) => set({ cliente }),
      setProyecto: (proyecto) => set({ proyecto }),
      setFecha: (fecha) => set({ fecha }),
      setValidezDias: (validezDias) =>
        set({ validezDias: Number.isFinite(validezDias) && validezDias > 0 ? validezDias : 1 }),
      setNotas: (notas) => set({ notas }),
      setIncluirIGV: (incluirIGV) => set({ incluirIGV }),
      setAgency: (patch) =>
        set((s) => ({ agency: { ...s.agency, ...patch } })),
      addLine: (line) =>
        set((s) => ({
          lineas: [
            ...s.lineas,
            {
              id: newId(),
              descripcion: line.descripcion,
              cantidad: Math.max(0, line.cantidad),
              precioUnitario: Math.max(0, line.precioUnitario),
              categoria: line.categoria,
            },
          ],
        })),
      addFromPack: (pack) =>
        set((s) => ({
          lineas: [
            ...s.lineas,
            ...pack.lineas.map((line) => ({
              id: newId(),
              descripcion: line.descripcion,
              cantidad: line.cantidad,
              precioUnitario: line.precioUnitario,
              categoria: line.categoria,
            })),
          ],
        })),
      addBlankLine: () =>
        set((s) => ({
          lineas: [
            ...s.lineas,
            {
              id: newId(),
              descripcion: '',
              cantidad: 1,
              precioUnitario: 0,
            },
          ],
        })),
      updateLine: (id, patch) =>
        set((s) => ({
          lineas: s.lineas.map((l) =>
            l.id === id
              ? {
                  ...l,
                  ...patch,
                  cantidad:
                    patch.cantidad !== undefined
                      ? Math.max(0, patch.cantidad)
                      : l.cantidad,
                  precioUnitario:
                    patch.precioUnitario !== undefined
                      ? Math.max(0, patch.precioUnitario)
                      : l.precioUnitario,
                }
              : l,
          ),
        })),
      removeLine: (id) =>
        set((s) => ({ lineas: s.lineas.filter((l) => l.id !== id) })),
      clearQuote: () =>
        set((s) => ({
          ...initialState,
          fecha: todayYmd(),
          agency: { ...s.agency },
        })),
    }),
    {
      name: 'scalio-cotizador-v1',
      partialize: (s) => ({
        cliente: s.cliente,
        proyecto: s.proyecto,
        fecha: s.fecha,
        validezDias: s.validezDias,
        notas: s.notas,
        incluirIGV: s.incluirIGV,
        agency: s.agency,
        lineas: s.lineas,
      }),
    },
  ),
)
