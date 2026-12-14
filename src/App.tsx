import { Suspense, lazy, useEffect, useState } from 'react'
import { pantallaActual } from './actualizar'
import { Cuenta } from './pantallas/Cuenta'
import { Inicio } from './pantallas/Inicio'
import { Mapa } from './pantallas/Mapa'
import { Misiones } from './pantallas/Misiones'
import { Sesion, diaDeHoy } from './pantallas/Sesion'
import { tienda } from './progreso/almacen'
import { eleccion } from './progreso/itinerario'
import { hechoHoy, hoy, itinerarioActivo, puedeSeguir } from './progreso/modelo'

// El editor (CodeMirror) solo se descarga al entrar en la zona libre.
const ZonaLibre = lazy(() => import('./pantallas/ZonaLibre').then((m) => ({ default: m.ZonaLibre })))

// «Para nota» también usa el editor.
const ParaNota = lazy(() => import('./pantallas/ParaNota').then((m) => ({ default: m.ParaNota })))

const Biblioteca = lazy(() => import('./pantallas/Biblioteca').then((m) => ({ default: m.Biblioteca })))

type Vista = 'inicio' | 'sesion' | 'mapa' | 'cuenta' | 'misiones' | 'libre' | 'biblioteca' | 'nota'

export default function App() {
  const [vista, setVista] = useState<Vista>('inicio')
  const [sesion, setSesion] = useState(0) // cambia en cada sesión para empezarla de cero
  const [seguir, setSeguir] = useState(false) // true: el segundo día de contenido de hoy
  const inicio = () => setVista('inicio')
  useEffect(() => {
    pantallaActual(vista === 'inicio')
  }, [vista])

  switch (vista) {
    case 'sesion': {
      const p = tienda.obtener()
      const fecha = hoy()
      const conDia = !hechoHoy(p, fecha) || (seguir && puedeSeguir(p, fecha))
      // El día sale del itinerario que tenga elegido al empezar (TypeScript o Python).
      const dia = conDia ? diaDeHoy(p, itinerarioActivo(p, eleccion.obtener())) : null
      return <Sesion key={sesion} dia={dia} alSalir={inicio} alVerMapa={() => setVista('mapa')} alParaNota={() => setVista('nota')} />
    }
    case 'mapa':
      return <Mapa volver={inicio} />
    case 'cuenta':
      return <Cuenta volver={inicio} />
    case 'misiones':
      // Las misiones y el temario acompañan al itinerario de TypeScript, vaya por donde vaya el de Python.
      return <Misiones volver={inicio} semana={diaDeHoy(tienda.obtener(), 'ts')?.semana ?? Infinity} />
    case 'biblioteca':
      return (
        <Suspense fallback={<p className="peq" style={{ padding: 20 }}>Abriendo el temario…</p>}>
          <Biblioteca volver={inicio} semana={diaDeHoy(tienda.obtener(), 'ts')?.semana ?? Infinity} />
        </Suspense>
      )
    case 'nota':
      return (
        <Suspense fallback={<p className="peq" style={{ padding: 20 }}>Abriendo Para nota…</p>}>
          <ParaNota volver={inicio} />
        </Suspense>
      )
    case 'libre':
      return (
        <Suspense fallback={<p className="peq" style={{ padding: 20 }}>Abriendo el editor…</p>}>
          <ZonaLibre volver={inicio} />
        </Suspense>
      )
    default:
      return (
        <Inicio
          empezar={(siguienteDia = false) => {
            setSeguir(siguienteDia)
            setSesion(sesion + 1)
            setVista('sesion')
          }}
          irA={setVista}
        />
      )
  }
}
