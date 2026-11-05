# Mosaico

Tu semana como un rectángulo de 112 cuadritos (7 días × 16 horas despierta,
de 7:00 a 23:00). Cada cuadrito es una hora, pintada con el color de un rol y
en uno de dos modos: **sostener** (lo que el rol exige) o **crecer** (tiempo
para desarrollarlo).

Diseñada para una adulta con TDAH y autismo: el tiempo se ve en lugar de
imaginarse, hay espacio explícito para el margen y la recuperación, y la
interfaz tiene baja carga sensorial.

La propuesta completa, con fundamentos y referencias, está en [`docs/propuesta.md`](docs/propuesta.md).

## Uso

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

Next.js 16 + React 19 + Zustand. Los datos se guardan en el navegador
(localStorage); no se necesita cuenta.

> Este proyecto es independiente de Kawa. Por ahora vive en la carpeta
> `mosaico/` del repositorio de Kawa. Para moverlo a su propio repositorio,
> copia esta carpeta tal cual.
