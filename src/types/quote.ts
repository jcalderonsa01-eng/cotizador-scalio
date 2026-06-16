export type ServiceCategory = 'web' | 'automation'

export type PackLine = {
  descripcion: string
  cantidad: number
  precioUnitario: number
  categoria?: ServiceCategory
}

export type ServicePack = {
  id: string
  nombre: string
  categoria: ServiceCategory
  descripcionCorta?: string
  lineas: PackLine[]
}

export type LineItem = {
  id: string
  descripcion: string
  cantidad: number
  precioUnitario: number
  categoria?: ServiceCategory
}

export type AgencyContact = {
  nombre: string
  email: string
  telefono: string
}

export type QuoteSnapshot = {
  cliente: string
  proyecto: string
  fecha: string
  validezDias: number
  notas: string
  incluirIGV: boolean
  moneda: 'PEN'
  agency: AgencyContact
  lineas: LineItem[]
}
