import { ITINERARIOS, type Lenguaje } from '../contenido/cargar'

/** TypeScript o Python: dos botones, uno de ellos marcado. */
export function SelectorItinerario({ valor, alCambiar, etiqueta = 'Itinerario' }: { valor: Lenguaje; alCambiar: (l: Lenguaje) => void; etiqueta?: string }) {
  return (
    <div className="selector" role="group" aria-label={etiqueta}>
      {ITINERARIOS.map((i) => (
        <button key={i.id} type="button" aria-pressed={valor === i.id} onClick={() => valor !== i.id && alCambiar(i.id)}>
          {i.nombre}
        </button>
      ))}
    </div>
  )
}
