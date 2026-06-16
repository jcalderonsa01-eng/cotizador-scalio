import type { ServicePack } from '../types/quote'

/**
 * Precios del configurador rápido (PEN). Edita aquí para subir/bajar tarifas.
 */
export const QUICK_PRICES = {
  paginaExtra: 100,
  formularioContacto: 150,
  whatsappWeb: 70,
  hosting: 200,
  dominio: 150,
  /** Diseño: plantilla vs a la medida */
  disenoPlantilla: 100,
  disenoMedida: 150,
  /** Mantenimiento mensual (30h o 60h al mes) */
  mantenimiento30hMes: 150,
  mantenimiento60hMes: 300,
} as const

/** Total del pack (una línea en cotización). */
export const PACKS: ServicePack[] = [
  {
    id: 'pack-sitio-formulario',
    nombre: 'Sitio web + formulario de contacto',
    categoria: 'web',
    descripcionCorta: '3 páginas · 15 días mantenimiento gratis',
    lineas: [
      {
        descripcion:
          'Sitio web + formulario de contacto — 3 páginas incluidas · 15 días de mantenimiento gratis',
        cantidad: 1,
        precioUnitario: 450,
        categoria: 'web',
      },
    ],
  },
  {
    id: 'pack-sitio',
    nombre: 'Sitio web',
    categoria: 'web',
    descripcionCorta: '3 páginas · 15 días mantenimiento gratis',
    lineas: [
      {
        descripcion:
          'Sitio web — 3 páginas incluidas · 15 días de mantenimiento gratis',
        cantidad: 1,
        precioUnitario: 300,
        categoria: 'web',
      },
    ],
  },
  {
    id: 'pack-landing-formulario',
    nombre: 'Landing page + formulario de contacto',
    categoria: 'web',
    descripcionCorta: '15 días de mantenimiento',
    lineas: [
      {
        descripcion:
          'Landing page + formulario de contacto — 15 días de mantenimiento incluido',
        cantidad: 1,
        precioUnitario: 400,
        categoria: 'web',
      },
    ],
  },
  {
    id: 'pack-portafolio',
    nombre: 'Portafolio digital',
    categoria: 'web',
    descripcionCorta: '15 días de mantenimiento',
    lineas: [
      {
        descripcion: 'Portafolio digital — 15 días de mantenimiento incluido',
        cantidad: 1,
        precioUnitario: 400,
        categoria: 'web',
      },
    ],
  },
]

export function packPrecioTotal(pack: ServicePack): number {
  return pack.lineas.reduce((acc, l) => acc + l.cantidad * l.precioUnitario, 0)
}
