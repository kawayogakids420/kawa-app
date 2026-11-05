import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// ─── MI SEMANA: mapa de roles en cuadritos ───────────────────────────────────
// Cada cuadrito = 1 hora despierta. Cada hora pertenece a un rol y a un modo:
//  - "sostener": lo que el rol exige (mantener la vida funcionando)
//  - "crecer":   tiempo de desarrollo de ese rol (aprender, profundizar, disfrutar)

export type Modo = 'sostener' | 'crecer'

export interface Rol {
  id: string
  nombre: string
  corto: string      // 1–2 letras: el color nunca es la única pista
  color: string
  ejemplos: string
}

export interface Celda {
  rolId: string
  modo: Modo
}

export const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'] as const

export const ROLES_BASE: Rol[] = [
  // Sostener la vida
  { id: 'avd',       nombre: 'Vida diaria',  corto: 'VD', color: '#8FA98A', ejemplos: 'Comer, higiene, casa, compras, trámites' },
  // Trabajo
  { id: 'trabajo',   nombre: 'Ocupación',    corto: 'Oc', color: '#6F8FB0', ejemplos: 'Trabajo remunerado, horario, reuniones' },
  { id: 'terapeuta', nombre: 'Terapeuta',    corto: 'Te', color: '#3F6F8A', ejemplos: 'Atención, sesiones, registros, preparar material' },
  { id: 'profesion', nombre: 'Profesión',    corto: 'Pr', color: '#8C7BB0', ejemplos: 'Formación, estudio, proyectos propios' },
  // Vínculos
  { id: 'mama',      nombre: 'Mamá',         corto: 'Ma', color: '#D08C7A', ejemplos: 'Crianza, colegio, juego, acompañar' },
  { id: 'pareja',    nombre: 'Pareja',       corto: 'Pa', color: '#B4545E', ejemplos: 'Conversar, tiempo a solas, acuerdos, intimidad' },
  { id: 'hermana',   nombre: 'Hermana',      corto: 'He', color: '#C9A24E', ejemplos: 'Llamadas, visitas, apoyo mutuo' },
  { id: 'hija',      nombre: 'Hija',         corto: 'Hi', color: '#B98AA0', ejemplos: 'Visitas, cuidados, gestiones familiares' },
  { id: 'amiga',     nombre: 'Amiga',        corto: 'Am', color: '#98A653', ejemplos: 'Encuentros, mensajes, actividades compartidas' },
  // Tú
  { id: 'yo',        nombre: 'Yo',           corto: 'Yo', color: '#4F9C98', ejemplos: 'Intereses, movimiento, cuerpo, soledad elegida' },
  { id: 'descanso',  nombre: 'Recuperación', corto: 'Re', color: '#9AA8B8', ejemplos: 'Descomprimir tras lo social o sensorial' },
  { id: 'margen',    nombre: 'Margen',       corto: '··', color: '#CFC6BA', ejemplos: 'Transiciones, traslados, imprevistos' },
]

interface SemanaState {
  horaInicio: number
  horaFin: number          // exclusiva: 7..23 → 16 cuadritos por día
  roles: Rol[]
  celdas: Record<string, Celda>   // clave `${dia}-${hora}`
  pintar: (dia: number, hora: number, celda: Celda | null) => void
  limpiar: () => void
  setRango: (inicio: number, fin: number) => void
}

export const claveCelda = (dia: number, hora: number) => `${dia}-${hora}`

export const useSemanaStore = create<SemanaState>()(
  persist(
    (set) => ({
      horaInicio: 7,
      horaFin: 23,
      roles: ROLES_BASE,
      celdas: {},
      pintar: (dia, hora, celda) =>
        set((s) => {
          const celdas = { ...s.celdas }
          const k = claveCelda(dia, hora)
          if (celda) celdas[k] = celda
          else delete celdas[k]
          return { celdas }
        }),
      limpiar: () => set({ celdas: {} }),
      setRango: (horaInicio, horaFin) => set({ horaInicio, horaFin }),
    }),
    {
      name: 'mosaico-semana',
      version: 1,
      // Solo se guarda lo que pinta la usuaria; los roles vienen del código
      // hasta que sean editables, así los cambios de roles no se pierden.
      partialize: (s) => ({ celdas: s.celdas, horaInicio: s.horaInicio, horaFin: s.horaFin }),
    }
  )
)
