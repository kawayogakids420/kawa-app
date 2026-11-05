'use client'
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import {
  DIAS, claveCelda, useSemanaStore, type Celda, type Modo, type Rol,
} from '@/lib/semanaStore'
import styles from './page.module.css'

export default function MiSemanaPage() {
  const { roles, celdas, horaInicio, horaFin, pintar, limpiar } = useSemanaStore()
  // true solo en el cliente: evita desajustes de hidratación con localStorage
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false)
  const [rolSel, setRolSel] = useState<string>('avd')
  const [modo, setModo] = useState<Modo>('sostener')
  const [borrar, setBorrar] = useState(false)
  const arrastre = useRef<null | 'pintar' | 'borrar'>(null)

  useEffect(() => {
    const fin = () => { arrastre.current = null }
    window.addEventListener('pointerup', fin)
    return () => window.removeEventListener('pointerup', fin)
  }, [])

  const horas = useMemo(
    () => Array.from({ length: horaFin - horaInicio }, (_, i) => horaInicio + i),
    [horaInicio, horaFin]
  )
  const rolPorId = useMemo(() => Object.fromEntries(roles.map(r => [r.id, r])), [roles])
  const total = horas.length * DIAS.length

  const resumen = useMemo(() => {
    const r: Record<string, { sostener: number; crecer: number }> = {}
    for (const rol of roles) r[rol.id] = { sostener: 0, crecer: 0 }
    for (const [k, c] of Object.entries(celdas)) {
      const h = Number(k.split('-')[1])
      if (h < horaInicio || h >= horaFin || !r[c.rolId]) continue
      r[c.rolId][c.modo]++
    }
    return r
  }, [celdas, roles, horaInicio, horaFin])

  const asignadas = Object.values(resumen).reduce((a, x) => a + x.sostener + x.crecer, 0)
  const libres = total - asignadas
  const maxRol = Math.max(1, ...Object.values(resumen).map(x => x.sostener + x.crecer))

  function aplicar(dia: number, hora: number, accion: 'pintar' | 'borrar') {
    if (accion === 'borrar') pintar(dia, hora, null)
    else pintar(dia, hora, { rolId: rolSel, modo })
  }

  function onDown(dia: number, hora: number, actual: Celda | undefined) {
    // Tocar un cuadrito idéntico al pincel lo borra; si no, lo pinta.
    const igual = actual && actual.rolId === rolSel && actual.modo === modo
    const accion = borrar || igual ? 'borrar' : 'pintar'
    arrastre.current = accion
    aplicar(dia, hora, accion)
  }

  function onEnter(dia: number, hora: number) {
    if (arrastre.current) aplicar(dia, hora, arrastre.current)
  }

  if (!mounted) return <div className={styles.screen} />

  const rolActivo = rolPorId[rolSel] as Rol | undefined

  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        <h1 className={styles.title}>Mi semana</h1>
        <p className={styles.sub}>
          {total} cuadritos · 1 cuadrito = 1 hora despierta · {libres} sin asignar
        </p>
      </header>

      {/* Pincel: rol + modo */}
      <section className={styles.panel}>
        <div className={styles.roles}>
          {roles.map(r => (
            <button
              key={r.id}
              className={`${styles.rolChip} ${rolSel === r.id && !borrar ? styles.rolChipOn : ''}`}
              style={{ '--c': r.color } as React.CSSProperties}
              onClick={() => { setRolSel(r.id); setBorrar(false) }}
              aria-pressed={rolSel === r.id && !borrar}
            >
              <span className={styles.rolDot}>{r.corto}</span>
              {r.nombre}
            </button>
          ))}
        </div>

        <div className={styles.modoRow}>
          <div className={styles.segment} role="radiogroup" aria-label="Modo">
            {(['sostener', 'crecer'] as Modo[]).map(m => (
              <button
                key={m}
                role="radio"
                aria-checked={modo === m && !borrar}
                className={`${styles.segBtn} ${modo === m && !borrar ? styles.segOn : ''}`}
                onClick={() => { setModo(m); setBorrar(false) }}
              >
                {m === 'sostener' ? 'Sostener' : 'Crecer'}
              </button>
            ))}
          </div>
          <button
            className={`${styles.segBtn} ${styles.borrarBtn} ${borrar ? styles.segOn : ''}`}
            onClick={() => setBorrar(b => !b)}
            aria-pressed={borrar}
          >
            Borrar
          </button>
        </div>

        {rolActivo && !borrar && (
          <p className={styles.hint}>
            <strong>{rolActivo.nombre}</strong> · {modo === 'sostener' ? 'lo que el rol exige' : 'tiempo para desarrollarlo'} — {rolActivo.ejemplos}
          </p>
        )}
      </section>

      {/* Grilla */}
      <section className={styles.gridWrap}>
        <div
          className={styles.grid}
          style={{ gridTemplateColumns: `2.2rem repeat(${DIAS.length}, 1fr)` }}
          onPointerLeave={() => { arrastre.current = null }}
        >
          <div />
          {DIAS.map(d => <div key={d} className={styles.dayHead}>{d}</div>)}

          {horas.map(h => (
            <Fila key={h} hora={h}>
              {DIAS.map((_, di) => {
                const c = celdas[claveCelda(di, h)]
                const rol = c ? rolPorId[c.rolId] : undefined
                return (
                  <button
                    key={di}
                    className={`${styles.cell} ${rol ? styles.cellOn : ''} ${c?.modo === 'crecer' ? styles.cellCrecer : ''} ${c?.rolId === 'margen' ? styles.cellMargen : ''}`}
                    style={rol ? ({ '--c': rol.color } as React.CSSProperties) : undefined}
                    aria-label={`${DIAS[di]} ${h}:00 ${rol ? `${rol.nombre}, ${c!.modo}` : 'libre'}`}
                    onPointerDown={e => {
                      (e.target as HTMLElement).releasePointerCapture?.(e.pointerId)
                      onDown(di, h, c)
                    }}
                    onPointerEnter={() => onEnter(di, h)}
                  >
                    {rol && <span className={styles.cellTxt}>{rol.corto}</span>}
                  </button>
                )
              })}
            </Fila>
          ))}
        </div>
      </section>

      {/* Resumen */}
      <section className={styles.panel}>
        <h2 className={styles.h2}>Horas por rol</h2>
        <ul className={styles.resumen}>
          {roles.map(r => {
            const x = resumen[r.id]
            const t = x.sostener + x.crecer
            return (
              <li key={r.id} className={styles.resRow}>
                <span className={styles.resName}>{r.nombre}</span>
                <span className={styles.bar} style={{ '--c': r.color } as React.CSSProperties}>
                  <span className={styles.barS} style={{ width: `${(x.sostener / maxRol) * 100}%` }} />
                  <span className={styles.barC} style={{ width: `${(x.crecer / maxRol) * 100}%` }} />
                </span>
                <span className={styles.resNum}>
                  {t}h{x.crecer > 0 && <small> · {x.crecer} crecer</small>}
                </span>
              </li>
            )
          })}
        </ul>
        <p className={styles.legend}>
          <span className={styles.legS} /> Sostener <span className={styles.legC} /> Crecer (con rayas)
        </p>
        <button
          className={styles.limpiar}
          onClick={() => { if (confirm('¿Borrar toda la semana?')) limpiar() }}
        >
          Empezar de nuevo
        </button>
      </section>
    </div>
  )
}

function Fila({ hora, children }: { hora: number; children: React.ReactNode }) {
  return (
    <>
      <div className={styles.hourHead}>{hora}</div>
      {children}
    </>
  )
}
