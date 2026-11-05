'use client'
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import {
  DIAS, DIAS_LARGOS, HORAS_DESPIERTA, HORAS_NOCHE,
  ahora, claveCelda, fechaDeClave, moverSemana, useSemanaStore,
  type Capa, type Celda, type Mapa, type Modo, type Rol,
} from '@/lib/semanaStore'
import styles from './page.module.css'

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const TOTAL_SEMANA = 7 * 24
const sinServidor = () => () => {}

function rangoSemana(lunes: string): string {
  const a = fechaDeClave(lunes)
  const b = fechaDeClave(lunes); b.setDate(b.getDate() + 6)
  return a.getMonth() === b.getMonth()
    ? `${a.getDate()} – ${b.getDate()} ${MESES[b.getMonth()]}`
    : `${a.getDate()} ${MESES[a.getMonth()]} – ${b.getDate()} ${MESES[b.getMonth()]}`
}

function contar(mapa: Mapa, roles: Rol[]) {
  const r: Record<string, { sostener: number; crecer: number }> = {}
  for (const rol of roles) r[rol.id] = { sostener: 0, crecer: 0 }
  for (const c of Object.values(mapa)) if (r[c.rolId]) r[c.rolId][c.modo]++
  return r
}

export default function MosaicoPage() {
  const {
    roles, ideal, real, mostrarNoche,
    pintar, copiarPlanDia, rellenarSueno, limpiar, setMostrarNoche,
  } = useSemanaStore()
  // true solo en el cliente: evita desajustes de hidratación con localStorage
  const mounted = useSyncExternalStore(sinServidor, () => true, () => false)

  const [capa, setCapa] = useState<Capa>('ideal')
  const [semana, setSemana] = useState<string>(() => ahora().semana)
  const [reloj, setReloj] = useState(() => ahora())
  const [rolSel, setRolSel] = useState<string>('avd')
  const [modo, setModo] = useState<Modo>('sostener')
  const [borrar, setBorrar] = useState(false)
  const arrastre = useRef<null | 'pintar' | 'borrar'>(null)

  useEffect(() => {
    const fin = () => { arrastre.current = null }
    window.addEventListener('pointerup', fin)
    // Actualiza «hoy» y la hora marcada cada minuto
    const t = setInterval(() => setReloj(ahora()), 60_000)
    return () => { window.removeEventListener('pointerup', fin); clearInterval(t) }
  }, [])

  const rolPorId = useMemo(() => Object.fromEntries(roles.map(r => [r.id, r])), [roles])
  const mapaReal = useMemo(() => real[semana] ?? {}, [real, semana])
  const mapa = capa === 'ideal' ? ideal : mapaReal
  const esSemanaActual = semana === reloj.semana

  const cuentaIdeal = useMemo(() => contar(ideal, roles), [ideal, roles])

  // Para comparar, el plan se cuenta solo en los días que ya tienen algo
  // registrado: una semana en curso no se compara contra días que no han pasado.
  const diasRegistrados = useMemo(
    () => [...new Set(Object.keys(mapaReal).map(k => Number(k.split('-')[0])))].sort(),
    [mapaReal]
  )
  const cuentaPlan = useMemo(() => {
    const dias = new Set(diasRegistrados)
    const filtrado = Object.fromEntries(
      Object.entries(ideal).filter(([k]) => dias.has(Number(k.split('-')[0])))
    )
    return contar(filtrado, roles)
  }, [ideal, roles, diasRegistrados])
  const cuentaReal = useMemo(() => contar(mapaReal, roles), [mapaReal, roles])
  const cuenta = capa === 'ideal' ? cuentaIdeal : cuentaReal

  const coincidencias = useMemo(() => {
    let n = 0
    for (const [k, c] of Object.entries(mapaReal)) if (ideal[k]?.rolId === c.rolId) n++
    return n
  }, [mapaReal, ideal])

  function aplicar(dia: number, hora: number, accion: 'pintar' | 'borrar') {
    pintar(capa, semana, dia, hora, accion === 'borrar' ? null : { rolId: rolSel, modo })
  }

  function onDown(dia: number, hora: number, actual: Celda | undefined) {
    // Tocar un cuadrito idéntico al pincel lo borra; si no, lo pinta.
    const igual = actual && actual.rolId === rolSel && actual.modo === modo
    const accion = borrar || igual ? 'borrar' : 'pintar'
    arrastre.current = accion
    aplicar(dia, hora, accion)
  }

  if (!mounted) return <div className={styles.screen} />

  const rolActivo = rolPorId[rolSel] as Rol | undefined
  const registradas = Object.keys(mapa).length
  const horasSueno = cuenta.sueno.sostener + cuenta.sueno.crecer

  const renderFila = (h: number) => (
    <div key={h} className={styles.fila}>
      <div className={styles.hourHead}>{h}</div>
      {DIAS.map((_, di) => {
        const k = claveCelda(di, h)
        const c = mapa[k]
        const rol = c ? rolPorId[c.rolId] : undefined
        const plan = capa === 'real' && !c ? ideal[k] : undefined
        const rolPlan = plan ? rolPorId[plan.rolId] : undefined
        const visible = rol ?? rolPlan
        const esAhora = esSemanaActual && reloj.dia === di && reloj.hora === h
        const cls = [
          styles.cell,
          rol && styles.cellOn,
          c?.modo === 'crecer' && styles.cellCrecer,
          c?.rolId === 'margen' && styles.cellMargen,
          rolPlan && styles.cellPlan,
          esAhora && styles.cellAhora,
        ].filter(Boolean).join(' ')
        const etiqueta = rol && c
          ? `${rol.nombre}, ${c.modo}`
          : rolPlan ? `vacío; planeado ${rolPlan.nombre}` : 'vacío'
        return (
          <button
            key={di}
            className={cls}
            style={visible ? ({ '--c': visible.color } as React.CSSProperties) : undefined}
            aria-label={`${DIAS_LARGOS[di]} ${h}:00, ${etiqueta}${esAhora ? ' (ahora)' : ''}`}
            onPointerDown={e => {
              (e.target as HTMLElement).releasePointerCapture?.(e.pointerId)
              onDown(di, h, c)
            }}
            onPointerEnter={() => { if (arrastre.current) aplicar(di, h, arrastre.current) }}
          >
            {visible && <span className={styles.cellTxt}>{visible.corto}</span>}
          </button>
        )
      })}
    </div>
  )

  const lunesFecha = fechaDeClave(semana)

  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        <h1 className={styles.title}>Mosaico</h1>
        <div className={styles.segment} role="tablist" aria-label="Capa">
          {(['ideal', 'real'] as Capa[]).map(c => (
            <button
              key={c}
              role="tab"
              aria-selected={capa === c}
              className={`${styles.segBtn} ${capa === c ? styles.segOn : ''}`}
              onClick={() => setCapa(c)}
            >
              {c === 'ideal' ? 'Semana ideal' : 'Semana real'}
            </button>
          ))}
        </div>
        <p className={styles.sub}>
          {capa === 'ideal'
            ? 'La semana que quieres. Sirve de plantilla para todas las semanas.'
            : 'Lo que de verdad pasó. Lo planeado aparece en tenue en las horas vacías.'}
        </p>
      </header>

      {capa === 'real' && (
        <nav className={styles.semanaNav} aria-label="Semana">
          <button className={styles.navBtn} onClick={() => setSemana(s => moverSemana(s, -1))} aria-label="Semana anterior">‹</button>
          <div className={styles.semanaTxt}>
            <strong>{rangoSemana(semana)}</strong>
            {esSemanaActual
              ? <span>esta semana</span>
              : <button className={styles.hoyBtn} onClick={() => setSemana(reloj.semana)}>Ir a esta semana</button>}
          </div>
          <button className={styles.navBtn} onClick={() => setSemana(s => moverSemana(s, 1))} aria-label="Semana siguiente">›</button>
        </nav>
      )}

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
        <div className={styles.toolbar}>
          <label className={styles.check}>
            <input type="checkbox" checked={mostrarNoche} onChange={e => setMostrarNoche(e.target.checked)} />
            Mostrar la noche
          </label>
          {mostrarNoche && (
            <button className={styles.miniBtn} onClick={() => rellenarSueno(capa, semana)}>
              Marcar sueño 23–7
            </button>
          )}
        </div>

        {capa === 'real' && (
          <p className={styles.gridHint}>
            Toca <b>✓</b> bajo un día para copiar lo planeado en sus horas vacías. Después corrige lo que fue distinto.
          </p>
        )}

        <div
          className={styles.grid}
          onPointerLeave={() => { arrastre.current = null }}
        >
          <div className={styles.fila}>
            <div />
            {DIAS.map((d, di) => {
              const f = new Date(lunesFecha); f.setDate(f.getDate() + di)
              const hoy = esSemanaActual && reloj.dia === di
              return (
                <div key={d} className={`${styles.dayHead} ${hoy ? styles.dayHoy : ''}`}>
                  {d}
                  {capa === 'real' && <span className={styles.dayNum}>{f.getDate()}</span>}
                </div>
              )
            })}
          </div>

          {capa === 'real' && (
            <div className={styles.fila}>
              <div />
              {DIAS.map((_, di) => (
                <button
                  key={di}
                  className={styles.copiarBtn}
                  onClick={() => copiarPlanDia(semana, di)}
                  aria-label={`Copiar lo planeado del ${DIAS_LARGOS[di]} en sus horas vacías`}
                  title="Copiar lo planeado en las horas vacías"
                >
                  ✓
                </button>
              ))}
            </div>
          )}

          {HORAS_DESPIERTA.map(renderFila)}

          {mostrarNoche && (
            <>
              <div className={styles.nocheSep}><span>noche</span></div>
              {HORAS_NOCHE.map(renderFila)}
            </>
          )}
        </div>
      </section>

      {/* Resumen */}
      <section className={styles.panel}>
        {capa === 'ideal' ? (
          <>
            <h2 className={styles.h2}>Horas por rol</h2>
            <p className={styles.resSub}>
              {registradas} de {TOTAL_SEMANA} horas asignadas · {horasSueno} h de sueño
              {horasSueno > 0 && <> (≈ {(horasSueno / 7).toFixed(1)} h por noche)</>}
            </p>
            <ResumenIdeal roles={roles} cuenta={cuentaIdeal} />
            <p className={styles.legend}>
              <span className={styles.legS} /> Sostener <span className={styles.legC} /> Crecer (con rayas)
            </p>
          </>
        ) : (
          <>
            <h2 className={styles.h2}>Planeado y ocurrido</h2>
            <p className={styles.resSub}>
              {registradas} de {TOTAL_SEMANA} horas registradas
              {registradas > 0 && <> · {coincidencias} coincidieron con el plan</>}
            </p>
            {diasRegistrados.length > 0 && diasRegistrados.length < 7 && (
              <p className={styles.resSub}>
                Se compara con lo planeado para los días con registro:{' '}
                {diasRegistrados.map(d => DIAS[d]).join(', ')}.
              </p>
            )}
            <ResumenComparado roles={roles} plan={cuentaPlan} real={cuentaReal} />
            <p className={styles.legend}>
              <span className={styles.legPlan} /> Planeado <span className={styles.legS} /> Ocurrido
            </p>
            <p className={styles.nota}>
              Las diferencias son información, no fallas: muestran cuánto tiempo toma de verdad cada rol.
              Si se repiten varias semanas, quizá conviene ajustar la semana ideal.
            </p>
          </>
        )}
        <button
          className={styles.limpiar}
          onClick={() => {
            const que = capa === 'ideal' ? 'toda la semana ideal' : `la semana real del ${rangoSemana(semana)}`
            if (confirm(`¿Borrar ${que}?`)) limpiar(capa, semana)
          }}
        >
          {capa === 'ideal' ? 'Borrar la semana ideal' : 'Borrar esta semana real'}
        </button>
      </section>
    </div>
  )
}

type Cuenta = Record<string, { sostener: number; crecer: number }>

/** Máximo para las barras sin contar el sueño, que si no aplasta a los demás roles. */
function escala(roles: Rol[], valores: (r: Rol) => number[]) {
  return Math.max(1, ...roles.filter(r => r.id !== 'sueno').flatMap(valores))
}
const ancho = (n: number, max: number) => `${Math.min(100, (n / max) * 100)}%`

function ResumenIdeal({ roles, cuenta }: { roles: Rol[]; cuenta: Cuenta }) {
  const max = escala(roles, r => [cuenta[r.id].sostener + cuenta[r.id].crecer])
  return (
    <ul className={styles.resumen}>
      {roles.map(r => {
        const x = cuenta[r.id]
        const t = x.sostener + x.crecer
        return (
          <li key={r.id} className={styles.resRow}>
            <span className={styles.resName}>{r.nombre}</span>
            <span className={styles.bar} style={{ '--c': r.color } as React.CSSProperties}>
              <span className={styles.barS} style={{ width: ancho(x.sostener, max) }} />
              <span className={styles.barC} style={{ width: ancho(x.crecer, max) }} />
            </span>
            <span className={styles.resNum}>
              {t}h{x.crecer > 0 && <small> · {x.crecer} crecer</small>}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

function ResumenComparado({ roles, plan, real }: { roles: Rol[]; plan: Cuenta; real: Cuenta }) {
  const tot = (c: Cuenta, id: string) => c[id].sostener + c[id].crecer
  const max = escala(roles, r => [tot(plan, r.id), tot(real, r.id)])
  return (
    <ul className={styles.resumen}>
      {roles.map(r => {
        const p = tot(plan, r.id)
        const o = tot(real, r.id)
        if (p === 0 && o === 0) return null
        return (
          <li key={r.id} className={styles.resRow}>
            <span className={styles.resName}>{r.nombre}</span>
            <span className={styles.barDoble} style={{ '--c': r.color } as React.CSSProperties}>
              <span className={styles.barPlan} style={{ width: ancho(p, max) }} />
              <span className={styles.barReal}>
                <span className={styles.barS} style={{ width: ancho(real[r.id].sostener, max) }} />
                <span className={styles.barC} style={{ width: ancho(real[r.id].crecer, max) }} />
              </span>
            </span>
            <span className={styles.resNum}>
              {o}h <small>de {p}</small>
            </span>
          </li>
        )
      })}
    </ul>
  )
}
