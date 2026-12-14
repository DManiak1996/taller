// Qué itinerario (TypeScript o Python) ha elegido en este dispositivo. No va con el progreso a la
// nube: el progreso son hechos (sesiones e intentos) y esto es una preferencia. Para que el Mac
// siga al iPhone basta con la regla de modelo.ts: manda lo último, sea esta elección o un día terminado.

import { useSyncExternalStore } from 'react'
import { useProgreso } from './almacen'
import { itinerarioActivo, type Eleccion, type Itinerario } from './modelo'

const CLAVE = 'taller.itinerario.v1'

function leer(): Eleccion | null {
  try {
    const e = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') as Partial<Eleccion> | null
    if (e && (e.itinerario === 'ts' || e.itinerario === 'python') && typeof e.momento === 'string') return { itinerario: e.itinerario, momento: e.momento }
  } catch {
    // modo privado, almacenamiento bloqueado o un valor estropeado: como si no hubiera elegido
  }
  return null
}

let actual = leer()
const oyentes = new Set<() => void>()

export const eleccion = {
  obtener: () => actual,
  suscribir(o: () => void) {
    oyentes.add(o)
    return () => oyentes.delete(o)
  },
  elegir(itinerario: Itinerario) {
    actual = { itinerario, momento: new Date().toISOString() }
    try {
      localStorage.setItem(CLAVE, JSON.stringify(actual))
    } catch {
      // sin almacenamiento: la elección dura lo que la pestaña
    }
    oyentes.forEach((o) => o())
  },
}

/** El itinerario activo; la pantalla se repinta cuando cambia. */
export function useItinerario(): Itinerario {
  const p = useProgreso()
  const e = useSyncExternalStore(eleccion.suscribir, eleccion.obtener)
  return itinerarioActivo(p, e)
}
