import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// ─── MOSAICO: la semana en cuadritos ──────────────────────────────────────────
// Cada cuadrito = 1 hora. Cada hora pertenece a un rol y a un modo:
//  - "sostener": lo que el rol exige (mantener la vida funcionando)
//  - "crecer":   tiempo de desarrollo de ese rol (aprender, profundizar, disfrutar)
//
// Hay dos capas:
//  - ideal: una plantilla, la semana que quieres.
//  - real:  una por semana del calendario, lo que de verdad pasó.

export type Modo = 'sostener' | 'crecer'
export type Capa = 'ideal' | 'real'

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

export type Mapa = Record<string, Celda>   // clave `${dia}-${hora}`

export const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'] as const
export const DIAS_LARGOS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'] as const

// El día empieza a las 7:00. La noche (23:00–6:59) pertenece al día en que
// empieza: «la noche del lunes» va en la columna del lunes.
export const HORAS_DESPIERTA = Array.from({ length: 16 }, (_, i) => 7 + i)          // 7..22
export const HORAS_NOCHE = [23, 0, 1, 2, 3, 4, 5, 6]
export const HORA_SUENO_INICIO = 23
export const HORA_SUENO_FIN = 7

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
  { id: 'sueno',     nombre: 'Sueño',        corto: 'Zz', color: '#4A4E6E', ejemplos: 'Dormir y prepararse para dormir' },
]

export const claveCelda = (dia: number, hora: number) => `${dia}-${hora}`

// ─── Fechas: cada semana real se identifica por la fecha de su lunes ─────────

const pad = (n: number) => String(n).padStart(2, '0')
const aClave = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export function lunesDe(fecha: Date): string {
  const d = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate())
  // Antes de las 7:00 todavía es «la noche de ayer»
  if (fecha.getHours() < HORA_SUENO_FIN) d.setDate(d.getDate() - 1)
  const dow = (d.getDay() + 6) % 7   // 0 = lunes
  d.setDate(d.getDate() - dow)
  return aClave(d)
}

export function fechaDeClave(clave: string): Date {
  const [y, m, d] = clave.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function moverSemana(clave: string, n: number): string {
  const d = fechaDeClave(clave)
  d.setDate(d.getDate() + 7 * n)
  return aClave(d)
}

/** Día (0 = lunes) y hora actuales según la lógica de días que empiezan a las 7:00. */
export function ahora(fecha = new Date()): { semana: string; dia: number; hora: number } {
  const semana = lunesDe(fecha)
  const ms = fecha.getTime() - fechaDeClave(semana).getTime() - HORA_SUENO_FIN * 3600_000
  return { semana, dia: Math.min(6, Math.floor(ms / 86_400_000)), hora: fecha.getHours() }
}

// ─── Estado ───────────────────────────────────────────────────────────────────

interface SemanaState {
  roles: Rol[]
  ideal: Mapa
  real: Record<string, Mapa>     // clave: fecha del lunes (aaaa-mm-dd)
  mostrarNoche: boolean
  pintar: (capa: Capa, semana: string, dia: number, hora: number, celda: Celda | null) => void
  /** Copia lo planeado de un día en las horas reales que siguen vacías. */
  copiarPlanDia: (semana: string, dia: number) => void
  /** Marca Sueño de 23:00 a 7:00 en las horas vacías de las 7 noches. */
  rellenarSueno: (capa: Capa, semana: string) => void
  limpiar: (capa: Capa, semana: string) => void
  setMostrarNoche: (v: boolean) => void
}

function conCapa(s: SemanaState, capa: Capa, semana: string, f: (m: Mapa) => void) {
  const m = { ...(capa === 'ideal' ? s.ideal : s.real[semana] ?? {}) }
  f(m)
  return capa === 'ideal' ? { ideal: m } : { real: { ...s.real, [semana]: m } }
}

export const useSemanaStore = create<SemanaState>()(
  persist(
    (set) => ({
      roles: ROLES_BASE,
      ideal: {},
      real: {},
      mostrarNoche: true,
      pintar: (capa, semana, dia, hora, celda) =>
        set((s) => conCapa(s, capa, semana, (m) => {
          const k = claveCelda(dia, hora)
          if (celda) m[k] = celda
          else delete m[k]
        })),
      copiarPlanDia: (semana, dia) =>
        set((s) => conCapa(s, 'real', semana, (m) => {
          for (const h of [...HORAS_DESPIERTA, ...HORAS_NOCHE]) {
            const k = claveCelda(dia, h)
            if (!m[k] && s.ideal[k]) m[k] = s.ideal[k]
          }
        })),
      rellenarSueno: (capa, semana) =>
        set((s) => conCapa(s, capa, semana, (m) => {
          for (let d = 0; d < 7; d++) for (const h of HORAS_NOCHE) {
            const k = claveCelda(d, h)
            if (!m[k]) m[k] = { rolId: 'sueno', modo: 'sostener' }
          }
        })),
      limpiar: (capa, semana) =>
        set((s) => conCapa(s, capa, semana, (m) => { for (const k in m) delete m[k] })),
      setMostrarNoche: (mostrarNoche) => set({ mostrarNoche }),
    }),
    {
      name: 'mosaico-semana',
      version: 2,
      // Solo se guarda lo que pinta la usuaria; los roles vienen del código
      // hasta que sean editables, así los cambios de roles no se pierden.
      partialize: (s) => ({ ideal: s.ideal, real: s.real, mostrarNoche: s.mostrarNoche }),
      migrate: (viejo, version) => {
        const v = (viejo ?? {}) as { celdas?: Mapa }
        // v1 tenía una sola grilla: pasa a ser la semana ideal
        if (version < 2) return { ideal: v.celdas ?? {}, real: {}, mostrarNoche: true }
        return viejo as { ideal: Mapa; real: Record<string, Mapa>; mostrarNoche: boolean }
      },
    }
  )
)
