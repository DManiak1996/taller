import { beforeAll, describe, expect, it } from 'vitest'
import { ejecutarPythonEnNode as ejecutar, pythonListo } from './ejecutarPython'

beforeAll(pythonListo, 120_000)

describe('sandbox de Python', () => {
  it('imprime como Python', async () => {
    const r = await ejecutar(`plazo = 72\nprint("Plazo:", plazo, [1, "a"], {"a": 1, "b": "x"}, True, None)`)
    expect(r.error).toBeUndefined()
    expect(r.salida).toEqual(["Plazo: 72 [1, 'a'] {'a': 1, 'b': 'x'} True None"])
  })

  it('traza un bucle for paso a paso: una vuelta por elemento y un paso al acabarse', async () => {
    const r = await ejecutar(`total = 0\nfor h in [24, 48]:\n    total = total + h\nprint(total)`)
    expect(r.salida).toEqual(['72'])
    expect(r.pasos.map((p) => p.linea)).toEqual([1, 2, 3, 2, 3, 2, 4])
    expect(r.pasos.map((p) => p.parte ?? '')).toEqual(['', 'vuelta', '', 'vuelta', '', 'fin', ''])
    expect(r.pasos[1].variables).toEqual({ total: '0', h: '24' })
    expect(r.pasos[4].variables).toEqual({ total: '72', h: '48' })
  })

  it('traza un while con su condición en cada vuelta', async () => {
    const r = await ejecutar(`i = 0\nwhile i < 2:\n    i = i + 1`)
    expect(r.pasos.map((p) => p.linea)).toEqual([1, 2, 3, 2, 3, 2])
    expect(r.pasos[1].condicion).toEqual({ texto: '0 < 2', cumple: true })
    expect(r.pasos[5]).toMatchObject({ parte: 'condicion', variables: { i: '2' }, condicion: { texto: '2 < 2', cumple: false } })
  })

  it('no muestra una variable antes de crearla y escribe los valores como en el código', async () => {
    const r = await ejecutar(`a = "uno"\nb = [a, 2, True, None]\nc = {"k": b}`)
    expect(r.pasos[0].variables).toEqual({ a: '"uno"' })
    expect(r.pasos[1].variables).toEqual({ a: '"uno"', b: '["uno", 2, True, None]' })
    expect(r.pasos[2].variables.c).toBe('{"k": ["uno", 2, True, None]}')
  })

  it('explica los errores en lenguaje llano con su línea', async () => {
    const r = await ejecutar(`estado = "abierta"\nprint(estado)\nprint(estdo)`)
    expect(r.salida).toEqual(['abierta'])
    expect(r.error?.nombre).toBe('NameError')
    expect(r.error?.mensaje).toBe("name 'estdo' is not defined")
    expect(r.error?.linea).toBe(3)
    expect(r.error?.explicacion).toMatch(/No existe ninguna variable llamada estdo/)
  })

  it('explica los errores típicos de quien empieza', async () => {
    const explicacion = async (codigo: string) => (await ejecutar(codigo)).error
    expect(await explicacion(`print("Plazo: " + 72)`)).toMatchObject({ nombre: 'TypeError', linea: 1, explicacion: expect.stringMatching(/str\(\.\.\.\) o un f-string/) })
    expect(await explicacion(`ficha = {"nombre": "Ana"}\nprint(ficha["dni"])`)).toMatchObject({ nombre: 'KeyError', linea: 2, explicacion: "El diccionario no tiene ninguna clave 'dni'." })
    expect(await explicacion(`lista = [1, 2]\nprint(lista[5])`)).toMatchObject({ nombre: 'IndexError', explicacion: expect.stringMatching(/posición que no existe/) })
    expect(await explicacion(`print(10 / 0)`)).toMatchObject({ nombre: 'ZeroDivisionError', explicacion: 'No se puede dividir entre cero.' })
    expect(await explicacion(`import json\njson.loads("{mal}")`)).toMatchObject({ nombre: 'JSONDecodeError', linea: 2, explicacion: expect.stringMatching(/no es un JSON válido/) })
    expect(await explicacion(`n = int("doce")`)).toMatchObject({ nombre: 'ValueError', explicacion: expect.stringMatching(/No se puede convertir 'doce'/) })
    expect(await explicacion(`raise Exception("plazo vencido")`)).toMatchObject({ nombre: 'Exception', explicacion: expect.stringMatching(/a propósito.*plazo vencido/) })
  })

  it('da la línea de dentro de la función cuando el error salta allí', async () => {
    const r = await ejecutar(`def mitad(n):\n    return n / 0\n\nprint("antes")\nprint(mitad(4))`)
    expect(r.salida).toEqual(['antes'])
    expect(r.error?.linea).toBe(2)
  })

  it('corta los bucles infinitos', async () => {
    const r = await ejecutar(`i = 0\nwhile i < 10:\n    print(i)`, { maxVueltas: 2000 })
    expect(r.error?.nombre).toBe('BucleInfinito')
    expect(r.error?.linea).toBe(2) // la del bucle que no acaba
    // Ni siquiera un except del propio programa se lo traga.
    const terco = await ejecutar(`while True:\n    try:\n        pass\n    except Exception:\n        pass`, { maxVueltas: 2000 })
    expect(terco.error?.nombre).toBe('BucleInfinito')
  })

  it('corta una función que se llama a sí misma sin parar', async () => {
    const r = await ejecutar(`def f(n):\n    return f(n + 1)\nf(1)`, { maxPasos: 0 })
    expect(r.error?.nombre).toBe('RecursionError')
    expect(r.error?.explicacion).toMatch(/se llama a sí misma/)
  })

  it('avisa de los errores de escritura y de sangría', async () => {
    const r = await ejecutar(`print("hola"`)
    expect(r.error).toMatchObject({ nombre: 'SyntaxError', linea: 1, explicacion: expect.stringMatching(/se abre y no se cierra/) })
    const sinSangria = await ejecutar(`plazo = 80\nif plazo > 72:\nprint("tarde")`)
    expect(sinSangria.error).toMatchObject({ nombre: 'IndentationError', linea: 3, explicacion: expect.stringMatching(/Falta la sangría/) })
    const sinDosPuntos = await ejecutar(`if True\n    print(1)`)
    expect(sinDosPuntos.error).toMatchObject({ nombre: 'SyntaxError', linea: 1, explicacion: expect.stringMatching(/dos puntos/) })
  })

  it('no tiene acceso a la red ni al exterior', async () => {
    const r = await ejecutar(`import js\nprint(hasattr(js, "fetch"), hasattr(js, "process"), hasattr(js, "require"))`)
    expect(r.salida).toEqual(['False False False'])
    const fichero = await ejecutar(`open("/etc/passwd").read()`)
    expect(fichero.error?.nombre).toBe('FileNotFoundError')
    const teclado = await ejecutar(`nombre = input("¿Nombre? ")`)
    expect(teclado.error?.mensaje).toMatch(/input\(\) no funciona en el taller/)
  })

  it('muestra la condición de un if con los valores y respeta los textos', async () => {
    const r = await ejecutar(`estado = "abierta"\nlista = [1, 2]\nif estado == "abierta" and len(lista) > 1:\n    print("sí")`)
    expect(r.pasos[2].condicion).toEqual({ texto: '"abierta" == "abierta" and len(lista) > 1', cumple: true })
    // Con tildes delante, las columnas siguen cuadrando; lo que va tras un punto o unos corchetes no se toca.
    const tildes = await ejecutar(`años = 17\nficha = {"país": "España"}\nif ficha["país"] == "España" and años >= 18:\n    print("sí")\nelif años > 10:\n    print("casi")`)
    expect(tildes.pasos[2].condicion).toEqual({ texto: 'ficha["país"] == "España" and 17 >= 18', cumple: false })
    expect(tildes.pasos[3]).toMatchObject({ linea: 5, condicion: { texto: '17 > 10', cumple: true } })
    expect(tildes.salida).toEqual(['casi'])
  })

  it('traza dentro de funciones y de los métodos de una clase', async () => {
    const r = await ejecutar(`def doble(n):\n    d = n * 2\n    return d\n\nprint(doble(4))`)
    expect(r.salida).toEqual(['8'])
    expect(r.pasos.find((p) => p.linea === 2)?.variables).toMatchObject({ doble: 'función', n: '4', d: '8' })
    // «def» es un paso: se guarda la función sin entrar en ella; el cuerpo se recorre cuando la llaman.
    expect(r.pasos.map((p) => p.linea)).toEqual([1, 2, 3, 5])
    expect(r.pasos[0].variables).toEqual({ doble: 'función' })
    const clase = await ejecutar(`class Plazo:\n    def __init__(self, horas):\n        self.horas = horas\n    def vencido(self):\n        return self.horas > 72\n\nprint(Plazo(80).vencido())`)
    expect(clase.error).toBeUndefined()
    expect(clase.salida).toEqual(['True'])
  })

  it('sabe qué línea imprimió cada salida, también con end y con varias líneas a la vez', async () => {
    const r = await ejecutar(`def aviso():\n    return "hola"\n\nprint(aviso())\nprint("a", end="")\nprint("b")\nprint("uno\\ndos")\nprint()`, { maxPasos: 0 })
    expect(r.salida).toEqual(['hola', 'ab', 'uno', 'dos', ''])
    expect(r.lineasSalida).toEqual([4, 5, 7, 7, 8])
  })

  it('ejecuta un script que lee un JSON, con su bloque principal', async () => {
    const codigo = `import json\n\ntexto = '{"responsable": "Clínica Sol", "brechas": [{"horas": 80}]}'\n\ndef main():\n    datos = json.loads(texto)\n    print(datos["responsable"], datos["brechas"][0]["horas"])\n\nif __name__ == "__main__":\n    main()`
    const r = await ejecutar(codigo)
    expect(r.error).toBeUndefined()
    expect(r.salida).toEqual(['Clínica Sol 80'])
    // El módulo importado no sale entre las variables.
    expect(Object.keys(r.pasos[0].variables)).toEqual([])
  })

  it('termina sin error con exit() y no arrastra nada de una ejecución a la siguiente', async () => {
    const r = await ejecutar(`plazo = 72\nprint("antes")\nexit()\nprint("después")`)
    expect(r.error).toBeUndefined()
    expect(r.salida).toEqual(['antes'])
    const otra = await ejecutar(`print(plazo)`)
    expect(otra.error?.nombre).toBe('NameError')
  })

  it('sin visualizador no guarda pasos', async () => {
    const r = await ejecutar(`for i in range(3):\n    if i > 0:\n        print(i)`, { maxPasos: 0 })
    expect(r.pasos).toEqual([])
    expect(r.pasosCortados).toBe(false)
    expect(r.salida).toEqual(['1', '2'])
  })
})
