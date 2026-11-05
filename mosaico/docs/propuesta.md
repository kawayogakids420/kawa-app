# Propuesta: Mosaico, tu semana en cuadritos

Herramienta personal para organizar una vida con muchos roles, pensada para una
adulta con TDAH y autismo. Es una app independiente de Kawa.

| Semana ideal | Semana real |
|---|---|
| ![Semana ideal](./semana-ideal.png) | ![Semana real](./semana-real.png) |

## 1. La idea central

La semana es un rectángulo de **168 cuadritos**: 7 días × 24 horas. Arriba van
las 16 horas despierta (7:00–23:00) y abajo, separadas, las 8 de la noche, que
se pueden ocultar. Cada cuadrito es **una hora** y se pinta con el color de un
rol. El día empieza a las 7:00: «la noche del lunes» va en la columna del lunes.

Cada hora tiene además un **modo**:

| Modo | Qué significa | Cómo se ve |
|---|---|---|
| **Sostener** | Lo que el rol exige: mantener la vida funcionando | Color sólido |
| **Crecer** | Tiempo para desarrollar ese rol: aprender, profundizar, disfrutarlo | Color con rayas |

Así una misma pregunta, *¿cuánto tiempo le doy a ser mamá?*, se separa en dos:
cuánto tiempo va a la logística y cuánto a la relación.

### Roles iniciales (editables más adelante)

| Rol | Ejemplos |
|---|---|
| Vida diaria | Comer, higiene, casa, compras, trámites (las AVD y AIVD de terapia ocupacional) |
| Ocupación | Trabajo remunerado |
| Terapeuta | El ejercicio clínico: sesiones, registros, preparar material |
| Profesión | Formación, estudio, proyectos propios |
| Mamá · Pareja · Hermana · Hija · Amiga | Los vínculos, cada uno con su color |
| Yo | Intereses propios, cuerpo, soledad elegida |
| Recuperación | Descomprimir después de lo social o lo sensorial |
| Margen | Transiciones, traslados, imprevistos (borde punteado, sin relleno) |
| Sueño | Dormir y prepararse para dormir |

## 2. En qué se apoya cada decisión de diseño

**Ver el tiempo en lugar de calcularlo.** Barkley (1997) describe el TDAH como
una dificultad de las funciones ejecutivas que afecta, entre otras cosas, la
percepción y el manejo del tiempo. Por eso propone *externalizar* la información
y ponerla a la vista justo donde se actúa. La grilla hace eso: 112 horas
contables a simple vista, en vez de una agenda que hay que imaginar.

**Margen como rol propio.** La *falacia de planificación* (Kahneman y Tversky,
1979; Buehler, Griffin y Ross, 1994) muestra que casi todas las personas
subestiman cuánto tardarán las tareas. Además, cambiar de tarea tiene un costo
cognitivo medible (Monsell, 2003). En el autismo ese costo suele ser mayor por
el estilo de atención *monotrópico*, que se concentra en pocas cosas a la vez
con mucha profundidad (Murray, Lesser y Lawson, 2005). Si el margen no se ve,
se lo come la agenda; por eso tiene su propio cuadrito.

**Recuperación como rol, no como premio.** En el estudio cualitativo de
Raymaker et al. (2020), el *burnout autista* aparece asociado a una carga
sostenida que supera los recursos disponibles. El *camuflaje* (ocultar rasgos
autistas en situaciones sociales), más estudiado en mujeres, tiene costos
reportados de agotamiento (Hull et al., 2017). Por eso la recuperación ocupa
espacio en la semana, en especial después de los roles más sociales.

**Equilibrio ocupacional, no productividad.** En terapia ocupacional, el
*equilibrio ocupacional* se refiere a la percepción de tener la cantidad y
variedad adecuadas de ocupaciones (Wagman, Håkansson y Björklund, 2012). La app
no premia llenar cuadritos: muestra la distribución para que **tú** decidas si
te parece equilibrada.

**Del cuadrito a la acción concreta (fase 2).** Las *intenciones de
implementación*, planes del tipo «si es martes a las 19:00, entonces estudio
30 min en el escritorio», mostraron un efecto medio-grande sobre el logro de
metas en un metaanálisis (d ≈ 0,65; Gollwitzer y Sheeran, 2006). Cada cuadrito
«Crecer» podrá convertirse en una de estas frases.

**Interfaz de baja carga sensorial.** La interfaz usa una paleta apagada, no
tiene animaciones, respeta `prefers-reduced-motion` y no depende solo del
color: cada cuadrito lleva su sigla (VD, Ma, Yo…), lo que también sirve con
daltonismo. No hay notificaciones, rachas ni gamificación que castigue un mal
día.

## 3. Qué ya funciona

**Semana ideal** (una plantilla):
- Grilla de 7 × 24 cuadritos, con la noche separada y ocultable.
- Pincel: eliges rol y modo y tocas o **arrastras** para pintar. Si tocas un
  cuadrito igual al pincel, se borra. También hay un botón «Borrar».
- «Marcar sueño 23–7» rellena las noches vacías de un toque.
- Resumen de horas por rol y promedio de horas de sueño por noche.

**Semana real** (una por cada semana del calendario):
- Navegación entre semanas. El día de hoy y la hora actual quedan marcados.
- Lo planeado aparece en tenue en las horas vacías.
- El botón ✓ bajo cada día copia lo planeado en las horas vacías de ese día.
  Después solo corriges lo que fue distinto. Registrar un día que salió como
  se planeó cuesta un toque.
- «Planeado y ocurrido»: horas por rol, comparadas solo con los días que ya
  tienen registro, y cuántas horas coincidieron con el plan.

Todo se guarda en el teléfono (localStorage) y no requiere cuenta.

**Por qué el registro funciona así.** El costo de registrar es la principal
causa de abandono de las herramientas de automonitoreo. Copiar el plan y
corregir solo las diferencias reduce ese costo al mínimo. Comparar lo planeado
con lo ocurrido es además la forma más directa de calibrar la falacia de
planificación: después de varias semanas, la semana ideal puede ajustarse a lo
que cada rol toma de verdad. El texto evita el lenguaje de logro o fracaso
(sin rojo y verde, sin porcentajes de cumplimiento), porque la meta es
información, no evaluación.

## 4. Hoja de ruta

| Fase | Contenido |
|---|---|
| **1. Semana ideal** ✅ | Dibujar cómo *quieres* que sea la semana |
| **2. Semana real** ✅ | Registrar lo que pasó y compararlo con lo planeado, sin juicio |
| **2b. Sueño** ✅ | La noche visible en la grilla y el rol Sueño |
| **3. Energía** | Calificar cada rol según cuánto te carga o te recarga (escala de −2 a +2) y ver el balance energético de la semana |
| **4. Detalle del rol** | Tocar un rol y escribir qué significa *sostener* y *crecer* en él, con actividades concretas e intenciones de implementación |
| **5. Personalización** | Editar nombres y colores, agregar roles, cambiar el horario y elegir cuadritos de 30 min |
| **6. Hoy** | Vista de un solo día con el cuadrito actual destacado y el siguiente anunciado, para anticipar la transición |
| **7. Plantillas** | Guardar semanas tipo (con niños, de vacaciones, difícil) y aplicarlas con un toque |
| **8. Tendencias** | Varias semanas reales lado a lado, para ver qué diferencias se repiten |

## 5. Decisiones

Tomadas:
- Horario despierta de 7:00 a 23:00, con la noche visible en la grilla.
- Primero la semana real; después la energía.
- Roles agregados: Pareja, Amiga, Terapeuta.
- App independiente de Kawa (nombre de trabajo: **Mosaico**).

Abiertas:
1. ¿Los datos deberían poder exportarse o respaldarse (por ejemplo, a un archivo)?

## Referencias

- Barkley, R. A. (1997). Behavioral inhibition, sustained attention, and executive functions: Constructing a unifying theory of ADHD. *Psychological Bulletin, 121*(1), 65–94.
- Buehler, R., Griffin, D., & Ross, M. (1994). Exploring the "planning fallacy". *Journal of Personality and Social Psychology, 67*(3), 366–381.
- Gollwitzer, P. M., & Sheeran, P. (2006). Implementation intentions and goal achievement: A meta-analysis of effects and processes. *Advances in Experimental Social Psychology, 38*, 69–119.
- Hull, L., et al. (2017). "Putting on my best normal": Social camouflaging in adults with autism spectrum conditions. *Journal of Autism and Developmental Disorders, 47*(8), 2519–2534.
- Kahneman, D., & Tversky, A. (1979). Intuitive prediction: Biases and corrective procedures. *TIMS Studies in Management Science, 12*, 313–327.
- Monsell, S. (2003). Task switching. *Trends in Cognitive Sciences, 7*(3), 134–140.
- Murray, D., Lesser, M., & Lawson, W. (2005). Attention, monotropism and the diagnostic criteria for autism. *Autism, 9*(2), 139–156.
- Raymaker, D. M., et al. (2020). "Having all of your internal resources exhausted beyond measure and being left with no clean-up crew": Defining autistic burnout. *Autism in Adulthood, 2*(2), 132–143.
- Wagman, P., Håkansson, C., & Björklund, A. (2012). Occupational balance as used in occupational therapy: A concept analysis. *Scandinavian Journal of Occupational Therapy, 19*(4), 322–327.
