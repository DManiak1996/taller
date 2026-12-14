// Ejecuta un programa de Python en Node (para las pruebas automáticas del contenido).
// Usa el mismo Pyodide y el mismo núcleo (nucleo.py) que el navegador.
import { loadPyodide } from 'pyodide'
import nucleo from '../src/sandbox/python/nucleo.py?raw'
import { montar, type OpcionesPython } from '../src/sandbox/python/motor'
import type { Resultado } from '../src/sandbox/tipos'

// Python se arranca una sola vez por fichero de pruebas (tarda un par de segundos).
// jsglobals vacío: el código de Python no ve nada de Node (ni process, ni require, ni fetch).
const motor = loadPyodide({ jsglobals: {} }).then((pyodide) => montar(pyodide, nucleo))

/** Espera a que Python haya arrancado. Para el `beforeAll` de las pruebas. */
export const pythonListo = () => motor.then(() => undefined)

export async function ejecutarPythonEnNode(codigo: string, opciones: OpcionesPython = {}): Promise<Resultado> {
  return (await motor)(codigo, opciones)
}
