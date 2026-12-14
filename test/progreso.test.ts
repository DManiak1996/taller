import { describe, expect, it } from 'vitest'
import { hoy, racha, repasoDeHoy, repasos, siguienteDia, sumarDias, unir, type Intento, type Progreso } from '../src/progreso/modelo'

const sesion = (fecha: string, dia: string | null = null) => ({ id: fecha + dia, dia, fecha, momento: fecha + 'T19:00:00Z' })
let n = 0
const intento = (fecha: string, concepto: string, fallos: number, modo: Intento['modo'] = 'reto'): Intento => ({
  id: String(n++), reto: 'r', concepto, dia: null, modo, fallos, pistas: 0, solucion: false, fecha, momento: fecha + 'T19:00:0' + (n % 10) + 'Z',
})

describe('progreso', () => {
  it('usa la fecha de Madrid', () => {
    expect(hoy(new Date('2026-10-26T23:30:00Z'))).toBe('2026-10-27')
    expect(sumarDias('2026-10-31', 1)).toBe('2026-11-01')
  })

  it('cuenta la racha hasta hoy o hasta ayer', () => {
    const p: Progreso = { sesiones: [sesion('2026-10-24'), sesion('2026-10-25'), sesion('2026-10-26')], intentos: [] }
    expect(racha(p, '2026-10-26')).toBe(3)
    expect(racha(p, '2026-10-27')).toBe(3) // hoy aún no ha hecho el reto: la racha no se rompe hasta mañana
    expect(racha(p, '2026-10-28')).toBe(0)
  })

  it('los días van en orden y el de hoy es el primero sin hacer', () => {
    const dias = [{ id: 'a' }, { id: 'b' }]
    expect(siguienteDia({ sesiones: [sesion('2026-10-26', 'a')], intentos: [] }, dias)?.id).toBe('b')
  })

  it('lo que falla vuelve a los 1, 3 y 7 días y luego sale', () => {
    const p: Progreso = { sesiones: [], intentos: [intento('2026-10-26', 'let', 1)] }
    expect(repasoDeHoy(p, '2026-10-26')).toBeUndefined()
    expect(repasoDeHoy(p, '2026-10-27')?.concepto).toBe('let')
    p.intentos.push(intento('2026-10-27', 'let', 0, 'repaso'))
    expect(repasos(p).get('let')?.toca).toBe('2026-10-30')
    p.intentos.push(intento('2026-10-30', 'let', 0, 'repaso'))
    expect(repasos(p).get('let')?.toca).toBe('2026-11-06')
    p.intentos.push(intento('2026-11-06', 'let', 0, 'repaso'))
    expect(repasos(p).has('let')).toBe(false)
  })

  it('fallar en el repaso lo devuelve a mañana', () => {
    const p: Progreso = { sesiones: [], intentos: [intento('2026-10-26', 'let', 1), intento('2026-10-27', 'let', 2, 'repaso')] }
    expect(repasos(p).get('let')).toMatchObject({ nivel: 0, toca: '2026-10-28' })
  })

  it('une el progreso de dos dispositivos sin duplicar', () => {
    const a: Progreso = { sesiones: [sesion('2026-10-25')], intentos: [] }
    const b: Progreso = { sesiones: [sesion('2026-10-25'), sesion('2026-10-26')], intentos: [] }
    expect(unir(a, b).sesiones).toHaveLength(2)
  })
})

describe('dos días de contenido al día', () => {
  const s = (dia: string | null, fecha: string) => ({ id: `${dia}-${fecha}`, dia, fecha, momento: fecha + 'T10:00:00Z' })
  it('deja seguir tras el primero, no tras el segundo, y la racha cuenta días de calendario', async () => {
    const { puedeSeguir, diasDeContenido } = await import('../src/progreso/modelo')
    const f = '2026-10-26'
    const uno: Progreso = { sesiones: [s('s01-d01', f)], intentos: [] }
    const dos: Progreso = { sesiones: [s('s01-d01', f), s('s01-d02', f)], intentos: [] }
    expect(puedeSeguir({ sesiones: [], intentos: [] }, f)).toBe(false)
    expect(puedeSeguir(uno, f)).toBe(true)
    expect(puedeSeguir(dos, f)).toBe(false)
    expect(diasDeContenido({ sesiones: [s(null, f)], intentos: [] }, f)).toBe(0) // solo repaso no cuenta
    expect(racha(dos, f)).toBe(1)
  })
})

describe('itinerarios: TypeScript y Python', () => {
  const s = (dia: string | null, momento: string) => ({ id: `${dia}-${momento}`, dia, fecha: momento.slice(0, 10), momento })

  it('el itinerario de un id lo dice su prefijo', async () => {
    const { itinerarioDeId } = await import('../src/progreso/modelo')
    expect(itinerarioDeId('s03-d02')).toBe('ts')
    expect(itinerarioDeId('py-s01-d01')).toBe('python')
    expect(itinerarioDeId('py-listas')).toBe('python')
    expect(itinerarioDeId('const')).toBe('ts')
  })

  it('sin haber elegido nada sigue en TypeScript, que es donde estaba', async () => {
    const { itinerarioActivo } = await import('../src/progreso/modelo')
    expect(itinerarioActivo({ sesiones: [], intentos: [] }, null)).toBe('ts')
    expect(itinerarioActivo({ sesiones: [s('s02-d03', '2026-12-10T19:00:00.000Z')], intentos: [] }, null)).toBe('ts')
  })

  it('manda lo último: elegirlo a mano o terminar un día, lo que haya pasado después', async () => {
    const { itinerarioActivo } = await import('../src/progreso/modelo')
    const p: Progreso = { sesiones: [s('s02-d03', '2026-12-10T19:00:00.000Z')], intentos: [] }
    // Elige Python a mano después de su último día de TypeScript
    expect(itinerarioActivo(p, { itinerario: 'python', momento: '2026-12-11T08:00:00.000Z' })).toBe('python')
    // Otro dispositivo, donde eligió TypeScript hace tiempo: al terminar un día de Python en el móvil, lo sigue
    const conPython: Progreso = { sesiones: [...p.sesiones, s('py-s01-d01', '2026-12-11T19:00:00.000Z')], intentos: [] }
    expect(itinerarioActivo(conPython, { itinerario: 'ts', momento: '2026-12-01T08:00:00.000Z' })).toBe('python')
    expect(itinerarioActivo(conPython, null)).toBe('python')
    // Y si después vuelve a elegir TypeScript, vuelve
    expect(itinerarioActivo(conPython, { itinerario: 'ts', momento: '2026-12-12T08:00:00.000Z' })).toBe('ts')
  })

  it('una sesión de solo repaso no cambia de itinerario', async () => {
    const { itinerarioActivo } = await import('../src/progreso/modelo')
    const p: Progreso = { sesiones: [s('py-s01-d01', '2026-12-11T19:00:00.000Z'), s(null, '2026-12-12T19:00:00.000Z')], intentos: [] }
    expect(itinerarioActivo(p, null)).toBe('python')
  })

  it('cada itinerario lleva su cuenta de días y no se pisan', async () => {
    const { diasDe } = await import('../src/contenido/cargar')
    const ts = diasDe('ts')
    const python = diasDe('python')
    expect(ts[0].id).toBe('s01-d01')
    expect(python[0].id).toBe('py-s01-d01')
    // Con días hechos de los dos, el siguiente de cada uno es el suyo
    const p: Progreso = { sesiones: [s('s01-d01', '2026-12-10T19:00:00.000Z'), s('py-s01-d01', '2026-12-11T19:00:00.000Z')], intentos: [] }
    expect(siguienteDia(p, ts)?.id).toBe('s01-d02')
    expect(siguienteDia(p, python)?.id).toBe('py-s01-d02')
    // El progreso de antes de que existiera Python sigue valiendo tal cual
    const antiguo: Progreso = { sesiones: ts.slice(0, 10).map((d, i) => s(d.id, `2026-11-${String(i + 1).padStart(2, '0')}T19:00:00.000Z`)), intentos: [] }
    expect(siguienteDia(antiguo, ts)?.id).toBe(ts[10].id)
    expect(siguienteDia(antiguo, python)?.id).toBe('py-s01-d01')
  })
})
