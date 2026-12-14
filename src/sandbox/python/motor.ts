// Une Pyodide con el núcleo de Python (nucleo.py). Lo usan las pruebas en Node y, dentro del sandbox
// del navegador, el Worker de ejecutarPython.ts, que recibe esta función como texto (con .toString()):
// por eso no puede usar nada de fuera, ni imports ni variables del módulo.

import type { Resultado } from '../tipos'

export interface OpcionesPython {
  maxPasos?: number // 0 = sin visualizador
  maxVueltas?: number
}

/** Lo poco de Pyodide que hace falta aquí. */
export interface Pyodide {
  runPython: (codigo: string) => unknown
  globals: { get: (nombre: string) => unknown }
}

/** Carga el núcleo en Pyodide y devuelve la función que ejecuta un programa. */
export function montar(pyodide: Pyodide, nucleo: string): (codigo: string, opciones?: OpcionesPython) => Resultado {
  pyodide.runPython(nucleo)
  const ejecutarJson = pyodide.globals.get('ejecutar_json') as (codigo: string, maxPasos: number, maxVueltas: number) => string
  return function (codigo, opciones) {
    const o = opciones || {}
    return JSON.parse(ejecutarJson(codigo, o.maxPasos === undefined ? 500 : o.maxPasos, o.maxVueltas === undefined ? 100000 : o.maxVueltas))
  }
}
