// Ejecuta Python en el navegador con Pyodide (CPython compilado a WebAssembly), con el mismo
// aislamiento que el sandbox de TypeScript (../ejecutar.ts): un iframe con sandbox="allow-scripts"
// (origen opaco: no ve tus datos ni tu sesión), una política CSP que prohíbe cualquier conexión
// de red y, dentro, un Worker para que nada congele la pantalla.
//
// Dos diferencias con el de TypeScript:
// - Pyodide pesa (unos 6 MB la primera vez) y tarda un par de segundos en arrancar, así que el
//   iframe no se tira después de cada programa: se queda abierto y se reutiliza. Si un programa
//   tarda demasiado, se destruye entero y el siguiente arranca uno nuevo.
// - Como dentro no hay red, es esta página la que descarga los ficheros de Pyodide (de la propia
//   web del taller, nunca de un servidor ajeno) y se los pasa al iframe por postMessage.
//
// Este módulo solo se descarga cuando hace falta Python (ver ../ejecutar.ts).

import wasmUrl from 'pyodide/pyodide.asm.wasm?url'
import cargador from 'pyodide/pyodide.mjs?raw'
import { info } from 'pyodide/pyodide-lock.json'
import stdlibUrl from 'pyodide/python_stdlib.zip?url'
import type { Resultado } from '../tipos'
import { montar, type OpcionesPython } from './motor'
import nucleo from './nucleo.py?raw'

// 'unsafe-eval' y 'wasm-unsafe-eval' son para compilar el WebAssembly de Pyodide y sus funciones de
// enlace con JavaScript. No abren nada hacia fuera: connect-src sigue en 'none'.
const CSP = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob:; worker-src blob:"

// Lo que corre dentro del Worker. Pyodide pide sus dos ficheros con fetch: aquí se le contesta con los
// que llegaron por mensaje.
// El Worker es clásico y no «de tipo módulo»: dentro de un iframe aislado (origen opaco), Chromium no
// deja crear Workers de módulo a partir de un blob. Pyodide rechaza los Workers clásicos porque ya no
// sabe cargarse con importScripts, pero aquí no le hace falta: sus dos módulos se importan a mano con
// import() y se le entregan. Al quitar importScripts, su comprobación no distingue este Worker de uno
// de módulo.
const TRABAJADOR = `
let ejecutar = null;
self.importScripts = function () { throw new Error('importScripts no se usa en el taller'); };
addEventListener('message', async (e) => {
  const d = e.data;
  if (d.taller === 'arrancar') {
    try {
      const ficheros = { 'pyodide.asm.wasm': [d.wasm, 'application/wasm'], 'python_stdlib.zip': [d.stdlib, 'application/zip'] };
      self.fetch = async (peticion) => {
        const nombre = String((peticion && peticion.url) || peticion).split('/').pop();
        const f = ficheros[nombre];
        if (!f) throw new TypeError('El taller no deja usar la red: ' + nombre);
        return new Response(f[0], { headers: { 'Content-Type': f[1] } });
      };
      const modulo = (texto) => import(URL.createObjectURL(new Blob([texto], { type: 'text/javascript' })));
      const [pyodideJs, asm] = await Promise.all([modulo(d.cargador), modulo(d.asm)]);
      const pyodide = await pyodideJs.loadPyodide({
        indexURL: 'https://taller.invalid/',
        createPyodideModule: asm.default,
        lockFileContents: d.lock,
        jsglobals: {},
      });
      ejecutar = (${montar.toString()})(pyodide, d.nucleo);
      postMessage({ taller: 'preparado' });
    } catch (x) {
      postMessage({ taller: 'fallo', mensaje: String((x && x.message) || x) });
    }
  } else if (d.taller === 'ejecutar') {
    let resultado;
    try {
      resultado = ejecutar(d.codigo, d.opciones);
    } catch (x) {
      resultado = { salida: [], pasos: [], pasosCortados: false, error: { nombre: 'Error', mensaje: String((x && x.message) || x), explicacion: 'El programa ha fallado.' } };
    }
    postMessage({ taller: 'resultado', id: d.id, resultado: resultado });
  }
});
`

// Lo que corre dentro del iframe: crea el Worker y hace de cartero entre él y la página.
const PUENTE = `
var trabajador = null;
var avisar = function (m) { parent.postMessage(m, '*'); };
addEventListener('message', function (e) {
  var d = e.data;
  if (e.source !== parent || !d) return;
  if (d.taller === 'arrancar') {
    try {
      trabajador = new Worker(URL.createObjectURL(new Blob([d.trabajador], { type: 'text/javascript' })));
      trabajador.onmessage = function (m) { avisar(m.data); };
      trabajador.onerror = function (err) { err.preventDefault(); avisar({ taller: 'fallo', mensaje: String(err.message || 'No se ha podido crear el Worker') }); };
      trabajador.postMessage(d, [d.wasm, d.stdlib]);
    } catch (x) {
      avisar({ taller: 'fallo', mensaje: String((x && x.message) || x) });
    }
  } else if (trabajador) {
    trabajador.postMessage(d);
  }
});
avisar({ taller: 'listo' });
`

const SRCDOC = `<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${CSP}"></head><body><script>${PUENTE}</script></body></html>`

const TIEMPO_ARRANQUE = 90_000 // la primera vez hay que descargar unos 6 MB
const TIEMPO_PROGRAMA = 8000

function fallo(nombre: string, explicacion: string, mensaje = nombre): Resultado {
  return { salida: [], pasos: [], pasosCortados: false, error: { nombre, mensaje, explicacion } }
}

async function descargar() {
  const pedir = async (url: string) => {
    const r = await fetch(url)
    if (!r.ok) throw new Error(`${r.status} al descargar ${url}`)
    return r
  }
  const [asm, wasm, stdlib] = await Promise.all([
    // El módulo de JavaScript de Pyodide viaja como texto (dentro del iframe se importa desde un blob).
    // Va en su propio trozo, que solo se descarga aquí.
    import('pyodide/pyodide.asm.mjs?raw').then((m) => m.default),
    pedir(wasmUrl).then((r) => r.arrayBuffer()),
    pedir(stdlibUrl).then((r) => r.arrayBuffer()),
  ])
  return { asm, wasm, stdlib }
}

interface Motor {
  ejecutar: (codigo: string, opciones: OpcionesPython, tiempoMax: number) => Promise<Resultado>
}

let motor: Promise<Motor> | null = null

async function arrancar(): Promise<Motor> {
  const ficheros = await descargar()
  const iframe = document.createElement('iframe')
  iframe.setAttribute('sandbox', 'allow-scripts')
  iframe.setAttribute('aria-hidden', 'true')
  iframe.style.display = 'none'
  iframe.srcdoc = SRCDOC

  let alRecibir: (d: { taller: string; id?: number; resultado?: Resultado; mensaje?: string }) => void = () => undefined
  const escuchar = (e: MessageEvent) => {
    if (e.source === iframe.contentWindow && e.data && typeof e.data === 'object') alRecibir(e.data)
  }
  const cerrar = () => {
    window.removeEventListener('message', escuchar)
    iframe.remove()
    motor = null
  }
  window.addEventListener('message', escuchar)
  document.body.appendChild(iframe)

  await new Promise<void>((listo, error) => {
    const reloj = window.setTimeout(() => error(new Error('Python tarda demasiado en arrancar')), TIEMPO_ARRANQUE)
    alRecibir = (d) => {
      if (d.taller === 'listo') {
        // El paquete de Python solo necesita saber qué versión es: no se instala ningún paquete.
        const lock = JSON.stringify({ info, packages: {} })
        iframe.contentWindow?.postMessage({ taller: 'arrancar', trabajador: TRABAJADOR, cargador, nucleo, lock, ...ficheros }, '*', [ficheros.wasm, ficheros.stdlib])
      } else if (d.taller === 'preparado') {
        window.clearTimeout(reloj)
        listo()
      } else if (d.taller === 'fallo') {
        window.clearTimeout(reloj)
        error(new Error(d.mensaje))
      }
    }
  }).catch((e) => {
    cerrar()
    throw e
  })

  let cola: Promise<unknown> = Promise.resolve()
  let n = 0
  return {
    // De uno en uno: el reloj de cada programa empieza cuando le toca, no cuando se pide.
    ejecutar: (codigo, opciones, tiempoMax) => {
      const turno = cola.then(
        () =>
          new Promise<Resultado>((resolver) => {
            if (!iframe.isConnected) return resolver(fallo('TiempoAgotado', 'El programa anterior tardó demasiado y Python se ha parado. Vuelve a intentarlo.'))
            const id = ++n
            const reloj = window.setTimeout(() => {
              cerrar()
              resolver(fallo('TiempoAgotado', 'El programa tarda demasiado y se ha parado.'))
            }, tiempoMax)
            alRecibir = (d) => {
              if (d.taller !== 'resultado' || d.id !== id || !d.resultado) return
              window.clearTimeout(reloj)
              resolver(d.resultado)
            }
            iframe.contentWindow?.postMessage({ taller: 'ejecutar', id, codigo, opciones }, '*')
          }),
      )
      cola = turno
      return turno
    },
  }
}

function preparar(): Promise<Motor> {
  if (!motor) {
    const nuevo = arrancar()
    motor = nuevo
    nuevo.catch(() => {
      if (motor === nuevo) motor = null // la próxima vez se vuelve a intentar
    })
  }
  return motor
}

/** Empieza a descargar y arrancar Python sin esperar a que haga falta. */
export function precalentar() {
  preparar().catch(() => undefined)
}

export async function ejecutarPython(codigo: string, opciones: OpcionesPython & { tiempoMax?: number } = {}): Promise<Resultado> {
  let m: Motor
  try {
    m = await preparar()
  } catch (e) {
    console.warn('No se ha podido preparar Python', e)
    return fallo('SinPython', 'No se ha podido preparar Python en este dispositivo.', String(e instanceof Error ? e.message : e))
  }
  return m.ejecutar(codigo, { maxPasos: opciones.maxPasos, maxVueltas: opciones.maxVueltas }, opciones.tiempoMax ?? TIEMPO_PROGRAMA)
}
