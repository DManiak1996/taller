// Carga todo el contenido de la carpeta contenido/ (los JSON que escriben los profesores)
// y resuelve las referencias { ref: "id" } a los retos de revisión.
// Hay dos itinerarios: TypeScript (contenido/) y Python (contenido/python/). Cada día y cada reto
// sale de aquí sabiendo de cuál es (`lenguaje`), porque de eso depende con qué se ejecuta su código.

import catalogo from '../../contenido/conceptos.json'
import catalogoPython from '../../contenido/python/conceptos.json'
import type { Dia, Lenguaje, ParaNota, Reto, RetoEscribir, RetoODeRef } from '../../contenido/formato'

export type { Dia, Lenguaje, Reto, Pantalla, Paso, Opcion, ParaNota, RetoEscribir } from '../../contenido/formato'

export interface DiaListo extends Omit<Dia, 'retos' | 'repaso' | 'lenguaje'> {
  lenguaje: Lenguaje
  retos: Reto[]
  repaso: Reto[]
}

/** Los itinerarios, en el orden en que se ofrecen. */
export const ITINERARIOS: { id: Lenguaje; nombre: string }[] = [
  { id: 'ts', nombre: 'TypeScript' },
  { id: 'python', nombre: 'Python' },
]
export const nombreItinerario = (l: Lenguaje) => ITINERARIOS.find((i) => i.id === l)?.nombre ?? l

const ficherosDias = {
  ...import.meta.glob<Dia>('../../contenido/semana-*/dia-*.json', { eager: true, import: 'default' }),
  ...import.meta.glob<Dia>('../../contenido/python/semana-*/dia-*.json', { eager: true, import: 'default' }),
}
const ficherosRevision = {
  ...import.meta.glob<Reto[]>('../../contenido/revision/semana-*.json', { eager: true, import: 'default' }),
  ...import.meta.glob<Reto[]>('../../contenido/python/revision/semana-*.json', { eager: true, import: 'default' }),
}

/** El itinerario lo marca la carpeta: lo que cuelga de contenido/python/ es Python. */
export const lenguajeDeRuta = (ruta: string): Lenguaje => (ruta.includes('/contenido/python/') ? 'python' : 'ts')

export const retosRevision: Map<string, Reto> = new Map()
for (const [ruta, lista] of Object.entries(ficherosRevision)) for (const r of lista) retosRevision.set(r.id, { ...r, lenguaje: lenguajeDeRuta(ruta) })

function resolver(r: RetoODeRef, dia: string, lenguaje: Lenguaje): Reto {
  if ('ref' in r) {
    const encontrado = retosRevision.get(r.ref)
    if (!encontrado) throw new Error(`${dia}: no existe el reto de revisión ${r.ref}`)
    return encontrado
  }
  return { ...r, lenguaje }
}

const conLenguaje = (n: ParaNota, lenguaje: Lenguaje): ParaNota => ({ reto: { ...n.reto, lenguaje }, escribir: { ...n.escribir, lenguaje } })

/** Todos los días: primero los de TypeScript y después los de Python, cada itinerario en su orden. */
export const dias: DiaListo[] = Object.entries(ficherosDias)
  .map(([ruta, d]) => {
    const lenguaje = lenguajeDeRuta(ruta)
    return {
      ...d,
      lenguaje,
      retos: d.retos.map((r) => resolver(r, d.id, lenguaje)),
      repaso: d.repaso.map((r) => resolver(r, d.id, lenguaje)),
      ...(d.paraNota && { paraNota: conLenguaje(d.paraNota, lenguaje) }),
    }
  })
  .sort((a, b) => Number(a.lenguaje === 'python') - Number(b.lenguaje === 'python') || a.semana - b.semana || a.dia - b.dia)

/** Los días de un itinerario, en orden. */
export const diasDe = (lenguaje: Lenguaje) => dias.filter((d) => d.lenguaje === lenguaje)

/** Todos los retos, con el día en que aparecen por primera vez. */
export const retos: Map<string, { reto: Reto; dia: string; deReserva: boolean }> = new Map()
for (const d of dias) {
  for (const r of d.retos) if (!retos.has(r.id)) retos.set(r.id, { reto: r, dia: d.id, deReserva: false })
  for (const r of d.repaso) if (!retos.has(r.id)) retos.set(r.id, { reto: r, dia: d.id, deReserva: true })
  // El reto «para nota» es más difícil: puede salir en un repaso como uno de reserva.
  if (d.paraNota && !retos.has(d.paraNota.reto.id)) retos.set(d.paraNota.reto.id, { reto: d.paraNota.reto, dia: d.id, deReserva: true })
}

/** Los retos «escribir» del bloque «Para nota», con su día. */
export const retosEscribir: Map<string, { reto: RetoEscribir; dia: string }> = new Map()
for (const d of dias) if (d.paraNota) retosEscribir.set(d.paraNota.escribir.id, { reto: d.paraNota.escribir, dia: d.id })

/** Catálogo de conceptos de cada itinerario (lo mantiene Dirección pedagógica). */
export const conceptos: { id: string; nombre: string; semana: number; lenguaje: Lenguaje }[] = [
  ...catalogo.map((c) => ({ ...c, lenguaje: 'ts' as const })),
  ...catalogoPython.map((c) => ({ ...c, lenguaje: 'python' as const })),
]
export const conceptosDe = (lenguaje: Lenguaje) => conceptos.filter((c) => c.lenguaje === lenguaje)
export const lenguajeDeConcepto = (id: string): Lenguaje => conceptos.find((c) => c.id === id)?.lenguaje ?? 'ts'

const conEscribir = new Set([...retosEscribir.values()].map((x) => x.reto.lenguaje ?? 'ts'))
/** Si en ese itinerario ya hay retos de escribir código («Para nota»). Mientras no los haya, sus
 * conceptos tienen dos niveles (leer y completar) en vez de tres. */
export const seEscribeEn = (lenguaje: Lenguaje) => conEscribir.has(lenguaje)
export const nombreConcepto = (id: string) => conceptos.find((c) => c.id === id)?.nombre ?? id
