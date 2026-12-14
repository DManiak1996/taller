// Comprueba TODO el contenido ejecutándolo de verdad en el mismo sandbox que usa la web: el de
// TypeScript, con la misma preparación que el navegador; el de Python, con el mismo Pyodide.
// Si un profesor escribe una salida, una opción o un orden que no es cierto, esta prueba falla
// y dice qué reto es y por qué.

import { beforeAll, describe, expect, it } from 'vitest'
import { conceptos, dias, retos, retosRevision, type Lenguaje, type Reto } from '../src/contenido/cargar'
import { casos, mismaSalida, programa } from '../src/sandbox/comprobar'
import { ejecutarEnNode } from './ejecutarNode'
import { ejecutarPythonEnNode, pythonListo } from './ejecutarPython'
import type { Resultado } from '../src/sandbox/tipos'

// Python tarda un par de segundos en arrancar la primera vez.
beforeAll(pythonListo, 120_000)

/** Ejecuta el código con el sandbox de su itinerario. `traza`: con los pasos del visualizador (en Python, sin ellos va más rápido). */
const correr = async (codigo: string, lenguaje: Lenguaje = 'ts', traza = false): Promise<Resultado> =>
  lenguaje === 'python' ? ejecutarPythonEnNode(codigo, traza ? {} : { maxPasos: 0 }) : ejecutarEnNode(codigo, { tiempoMax: 2000 })
const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const describir = (r: Resultado) => JSON.stringify(r.salida) + (r.error ? ` y luego el error ${r.error.nombre}: ${r.error.mensaje}` : '')

function* permutaciones<T>(lista: T[]): Generator<T[]> {
  if (lista.length <= 1) return yield lista
  for (let i = 0; i < lista.length; i++)
    for (const resto of permutaciones([...lista.slice(0, i), ...lista.slice(i + 1)])) yield [lista[i], ...resto]
}

async function comprobarReto(r: Reto) {
  const lenguaje = r.lenguaje
  expect(r.pistas, 'tiene 3 pistas').toHaveLength(3)
  switch (r.tipo) {
    case 'predecir': {
      const real = await correr(r.codigo, lenguaje)
      const correctas = r.opciones.filter((o) => o.correcta)
      expect(correctas, 'una sola opción correcta').toHaveLength(1)
      if (r.lanzaError) expect(real.error, 'debía lanzar un error').toBeDefined()
      else expect(real.error, `no debía fallar: ${describir(real)}`).toBeUndefined()
      const comoOpcion = (texto: string) => texto.split('\n').filter((l) => !l.startsWith('❌'))
      expect(comoOpcion(correctas[0].texto), `la opción correcta no es lo que imprime: ${describir(real)}`).toEqual(real.salida)
      if (r.lanzaError) expect(correctas[0].texto, 'la opción correcta debe describir el error con ❌').toMatch(/❌/)
      for (const o of r.opciones.filter((o) => !o.correcta)) {
        const misma = igual(comoOpcion(o.texto), real.salida) && o.texto.includes('❌') === Boolean(real.error)
        expect(misma, `la opción incorrecta «${o.texto}» también es lo que imprime`).toBe(false)
      }
      break
    }
    case 'hueco': {
      expect(r.codigo.split('___').length - 1, 'una sola marca ___').toBe(1)
      expect(r.opciones.filter((o) => o.correcta), 'una sola ficha correcta').toHaveLength(1)
      for (const o of r.opciones) {
        const real = await correr(r.codigo.replace('___', o.texto), lenguaje)
        const funciona = !real.error && igual(real.salida, r.salidaEsperada)
        if (o.correcta) expect(funciona, `con la ficha correcta «${o.texto}» imprime ${describir(real)}`).toBe(true)
        else expect(funciona, `la ficha incorrecta «${o.texto}» también da la salida esperada`).toBe(false)
      }
      break
    }
    case 'ordenar': {
      const real = await correr(r.lineas.join('\n'), lenguaje)
      expect(real.error, `en el orden correcto falla: ${describir(real)}`).toBeUndefined()
      expect(real.salida, 'en el orden correcto no imprime salidaEsperada').toEqual(r.salidaEsperada)
      const correcto = JSON.stringify(r.lineas)
      for (const orden of permutaciones(r.lineas)) {
        if (JSON.stringify(orden) === correcto) continue
        const otro = await correr(orden.join('\n'), lenguaje)
        const valeTambien = !otro.error && igual(otro.salida, r.salidaEsperada)
        expect(valeTambien, `otro orden también vale:\n${orden.join('\n')}`).toBe(false)
      }
      for (const trampa of r.sobran ?? []) {
        for (let i = 0; i <= r.lineas.length; i++) {
          const con = [...r.lineas.slice(0, i), trampa, ...r.lineas.slice(i)]
          const otro = await correr(con.join('\n'), lenguaje)
          const valeTambien = !otro.error && igual(otro.salida, r.salidaEsperada)
          expect(valeTambien, `metiendo la línea trampa «${trampa}» también vale:\n${con.join('\n')}`).toBe(false)
        }
      }
      break
    }
    case 'fallo': {
      const nLineas = r.codigo.split('\n').length
      for (const l of r.lineasFallo) expect(l >= 1 && l <= nLineas, `lineasFallo ${l} fuera del código`).toBe(true)
      expect(r.opciones.filter((o) => o.correcta), 'un solo porqué correcto').toHaveLength(1)
      const conFallo = await correr(r.codigo, lenguaje)
      const arreglado = await correr(r.arreglo, lenguaje)
      expect(arreglado.error, `el arreglo falla: ${describir(arreglado)}`).toBeUndefined()
      if (r.lanzaError) expect(conFallo.error, 'el código con fallo debía lanzar un error').toBeDefined()
      expect(igual(conFallo.salida, arreglado.salida) && !conFallo.error, 'el código con fallo y el arreglado hacen lo mismo').toBe(false)
      break
    }
    case 'razon': {
      const quienes = r.opiniones.map((o) => o.quien)
      expect([...quienes, 'ninguno'], 'correcta es un quien o "ninguno"').toContain(r.correcta)
      for (const q of [...quienes, 'ninguno']) expect(r.siEliges[q], `falta siEliges["${q}"]`).toBeTruthy()
      if (r.comprobar) expect((await correr(r.codigo, lenguaje)).error?.nombre).not.toBe('TiempoAgotado')
      break
    }
    case 'elegir': {
      expect(r.opciones.length >= 3 && r.opciones.length <= 4, 'de 3 a 4 opciones').toBe(true)
      expect(r.opciones.filter((o) => o.correcta), 'una sola opción correcta').toHaveLength(1)
      if (r.bloque.tipo === 'diff') for (const l of r.bloque.lineas) expect(l, 'cada línea del diff empieza por " ", "+" o "-"').toMatch(/^[ +-]/)
      break
    }
    default:
      throw new Error(`tipo de reto desconocido: ${(r as { tipo: string }).tipo}`)
  }
}

describe('el contenido', () => {
  it('existe y los ids no se repiten', () => {
    expect(dias.length).toBeGreaterThan(0)
    expect(new Set(dias.map((d) => d.id)).size, 'ids de día repetidos').toBe(dias.length)
    const ids = [...dias.flatMap((d) => [...d.retos, ...d.repaso]).map((r) => r.id)]
    const propios = dias
      .flatMap((d) => [...d.retos, ...d.repaso, ...(d.paraNota ? [d.paraNota.reto, d.paraNota.escribir] : [])])
      .filter((r) => !retosRevision.has(r.id))
    expect(new Set(propios.map((r) => r.id)).size, 'ids de reto repetidos').toBe(propios.length)
    expect(ids.length).toBeGreaterThan(0)
  })

  it('cada concepto usado está en el catálogo de conceptos', () => {
    const catalogo = new Set(conceptos.map((c) => c.id))
    expect(catalogo.size, 'conceptos repetidos en los catálogos').toBe(conceptos.length)
    for (const d of dias) {
      for (const c of d.conceptos) expect(catalogo.has(c), `${d.id} usa el concepto «${c}», que no está en conceptos.json`).toBe(true)
      for (const r of [...d.retos, ...d.repaso]) expect(catalogo.has(r.concepto), `${r.id} usa el concepto «${r.concepto}», que no está en conceptos.json`).toBe(true)
    }
    for (const r of retosRevision.values()) expect(catalogo.has(r.concepto), `${r.id} usa «${r.concepto}»`).toBe(true)
  })

  // El progreso guardado solo conserva ids: el prefijo "py-" es lo que separa un itinerario del otro.
  it('los ids de Python empiezan por «py-» y los de TypeScript no', () => {
    const esPython = (id: string) => id.startsWith('py-')
    expect(dias.some((d) => d.lenguaje === 'python'), 'no hay ningún día de Python').toBe(true)
    for (const c of conceptos) expect(esPython(c.id), `el concepto «${c.id}» no cuadra con su itinerario`).toBe(c.lenguaje === 'python')
    for (const r of retosRevision.values()) expect(esPython(r.id), `el reto de revisión ${r.id} no cuadra con su carpeta`).toBe(r.lenguaje === 'python')
    for (const d of dias) {
      const python = d.lenguaje === 'python'
      expect(d.id, `el día ${d.id} no se llama como toca`).toMatch(python ? /^py-s\d\d-d\d\d$/ : /^s\d\d-d\d\d$/)
      for (const r of [...d.retos, ...d.repaso]) {
        expect(esPython(r.id), `${d.id}: el reto ${r.id} no cuadra con su itinerario`).toBe(python)
        expect(r.lenguaje, `${d.id}: el reto ${r.id} es de otro itinerario`).toBe(d.lenguaje)
        expect(esPython(r.concepto), `${r.id}: el concepto «${r.concepto}» es de otro itinerario`).toBe(python)
      }
      for (const c of d.conceptos) expect(esPython(c), `${d.id}: el concepto «${c}» es de otro itinerario`).toBe(python)
    }
  })

  it('los días de Python dicen que lo son y aún no llevan «Para nota»', async () => {
    const ficheros = import.meta.glob<{ id: string; lenguaje?: string }>('../contenido/python/semana-*/dia-*.json', { eager: true, import: 'default' })
    for (const d of Object.values(ficheros)) expect(d.lenguaje, `${d.id}: falta "lenguaje": "python"`).toBe('python')
    const sueltos = import.meta.glob<{ id: string; lenguaje?: string }>('../contenido/semana-*/dia-*.json', { eager: true, import: 'default' })
    for (const d of Object.values(sueltos)) expect(d.lenguaje ?? 'ts', `${d.id}: un día de Python fuera de contenido/python/`).toBe('ts')
    // El editor de «Para nota» y la Zona libre todavía solo ejecutan TypeScript.
    for (const d of dias) if (d.lenguaje === 'python') expect(d.paraNota, `${d.id}: «Para nota» aún no admite Python`).toBeUndefined()
  })

  for (const d of dias) {
    describe(d.id, () => {
      it('tiene 3 retos de tipos distintos', () => {
        expect(d.retos).toHaveLength(3)
        // Git no se ejecuta: ahí solo vale «elegir», que puede repetirse.
        const tipos = d.retos.map((r) => r.tipo).filter((t) => t !== 'elegir')
        expect(new Set(tipos).size).toBe(tipos.length)
      })

      if (d.paraNota) {
        const { reto, escribir } = d.paraNota
        it(`«para nota»: el reto ${reto.id} es correcto`, async () => {
          expect(['predecir', 'hueco', 'ordenar'], 'el reto para nota es de un tipo que se toca').toContain(reto.tipo)
          await comprobarReto(reto)
        })
        it(`«para nota»: el escribir ${escribir.id} se puede resolver y no viene resuelto`, async () => {
          expect(escribir.pistas, 'tiene 3 pistas').toHaveLength(3)
          expect(conceptos.some((c) => c.id === escribir.concepto), `usa «${escribir.concepto}», que no está en conceptos.json`).toBe(true)
          if (escribir.variantes?.length) expect(escribir.datos, 'las variantes necesitan datos').toBeTruthy()
          for (const caso of casos(escribir)) {
            const real = await correr(programa(caso.datos, escribir.solucion), d.lenguaje)
            const quien = caso.variante ? `con la variante «${caso.datos}»` : 'con los datos'
            expect(real.error, `la solución falla ${quien}: ${describir(real)}`).toBeUndefined()
            expect(mismaSalida(real.salida, caso.salidaEsperada), `la solución ${quien} imprime ${describir(real)}`).toBe(true)
          }
          const sinHacer = await correr(programa(escribir.datos ?? '', escribir.inicial ?? ''), d.lenguaje)
          expect(!sinHacer.error && mismaSalida(sinHacer.salida, escribir.salidaEsperada), '`inicial` sola ya acierta').toBe(false)
        })
      }

      d.leccion.forEach((p, i) => {
        if (p.tipo === 'codigo') {
          it(`pantalla ${i + 1} (código) imprime lo que dice`, async () => {
            const real = await correr(p.codigo, d.lenguaje)
            if (p.lanzaError) expect(real.error, 'debía lanzar un error').toBeDefined()
            else expect(real.error, describir(real)).toBeUndefined()
            if (p.salida) expect(real.salida).toEqual(p.salida)
          })
        }
        if (p.tipo === 'terminal' && p.fichero) {
          it(`pantalla ${i + 1} (terminal) imprime lo que dice`, async () => {
            expect((await correr(p.fichero!.codigo, d.lenguaje)).salida).toEqual(p.salida)
          })
        }
        if (p.tipo === 'diff') {
          it(`pantalla ${i + 1} (diff) tiene líneas de diff`, () => {
            for (const l of p.lineas) expect(l, 'cada línea empieza por " ", "+" o "-"').toMatch(/^[ +-]/)
          })
        }
        if (p.tipo === 'pasoapaso') {
          it(`pantalla ${i + 1} (paso a paso) coincide con la ejecución real`, async () => {
            const real = await correr(p.codigo, d.lenguaje, true)
            const lineasReales = real.pasos.map((x) => x.linea)
            expect(p.pasos.map((x) => x.linea), 'las líneas de los pasos no son las de la ejecución real').toEqual(lineasReales)
            p.pasos.forEach((paso, n) => {
              expect(paso.variables, `paso ${n + 1}: variables`).toEqual(real.pasos[n].variables)
              expect(paso.salida, `paso ${n + 1}: salida`).toEqual(real.pasos[n].salida)
              // En Python la lección enseña estos pasos sin ejecutar nada: también tienen que traer
              // qué parte del bucle o del if es cada uno y cómo queda la condición.
              if (d.lenguaje === 'python') {
                expect(paso.parte, `paso ${n + 1}: parte`).toEqual(real.pasos[n].parte)
                expect(paso.condicion, `paso ${n + 1}: condición`).toEqual(real.pasos[n].condicion)
              }
            })
          })
        }
      })

      for (const r of [...d.retos, ...d.repaso]) it(`reto ${r.id} (${r.tipo}) es correcto`, () => comprobarReto(r))
    })
  }

  it('los retos de revisión que no usa ningún día también son correctos', async () => {
    for (const r of retosRevision.values()) if (!retos.has(r.id)) await comprobarReto(r)
  })
})
