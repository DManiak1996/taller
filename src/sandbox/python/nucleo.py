# El «núcleo» de Python: lo que corre DENTRO de Pyodide junto al código que se ejecuta.
# Hace para Python lo mismo que transformar.ts y nucleo.ts hacen para TypeScript:
# 1. lee el programa y lo instrumenta: marca en qué línea va, guarda cada paso para el
#    visualizador y cuenta las vueltas de los bucles para cortar los infinitos,
# 2. lo ejecuta recogiendo lo que imprime (y qué línea imprimió cada cosa),
# 3. si falla, explica el error en lenguaje llano.
# La web y las pruebas solo llaman a ejecutar_json(codigo, max_pasos, max_vueltas).

import ast
import builtins
import json
import re
import sys
import types

ARCHIVO = "<programa>"
MAX_LINEAS_SALIDA = 1000


class BucleInfinito(BaseException):
    """Hereda de BaseException para que un `except Exception` del programa no se lo trague."""


# ---- Cómo se escribe un valor ----

SIMPLES = (str, int, float, bool, type(None))


def como_codigo(v, profundidad=0):
    """Como se escribiría en el código de las lecciones (para el visualizador): "texto", [1, 2], {"a": 1}."""
    if isinstance(v, str):
        # Un texto con comillas dobles dentro (un JSON, por ejemplo) se lee mejor entre comillas simples.
        return repr(v) if '"' in v and "'" not in v else json.dumps(v, ensure_ascii=False)
    if isinstance(v, SIMPLES):
        return repr(v)
    if isinstance(v, type):
        return "clase"
    if callable(v):
        return "función"
    if profundidad > 3:
        return "…"
    dentro = profundidad + 1
    if isinstance(v, list):
        return "[" + ", ".join(como_codigo(x, dentro) for x in v) + "]"
    if isinstance(v, tuple):
        return "(" + ", ".join(como_codigo(x, dentro) for x in v) + ("," if len(v) == 1 else "") + ")"
    if isinstance(v, dict):
        return "{" + ", ".join(como_codigo(k, dentro) + ": " + como_codigo(x, dentro) for k, x in v.items()) + "}"
    if isinstance(v, (set, frozenset)):
        return "{" + ", ".join(como_codigo(x, dentro) for x in v) + "}" if v else "set()"
    return repr(v)


# ---- Errores en lenguaje llano ----

EXPLICACIONES = [
    (r"^name '(\w+)' is not defined", "No existe ninguna variable llamada {0}. ¿Está bien escrita? ¿Se ha creado antes de usarla?"),
    (r"cannot access local variable '(\w+)'", "Usas {0} dentro de la función antes de la línea que la crea."),
    (r"^can only concatenate str \(not \"(\w+)\"\) to str", "Intentas pegar con + un texto y algo que no es texto. Python no lo convierte solo: usa str(...) o un f-string."),
    (r"^unsupported operand type\(s\) for (\S+): '(\w+)' and '(\w+)'", "No se puede hacer {0} entre un valor de tipo {1} y otro de tipo {2}."),
    (r"^'(\w+)' object is not callable", "Eso es un valor de tipo {0}, no una función, así que no se puede llamar con ()."),
    (r"^'NoneType' object is not (subscriptable|iterable)", "Intentas mirar dentro de None, que es un valor vacío."),
    (r"^'(\w+)' object is not subscriptable", "Un valor de tipo {0} no tiene posiciones ni claves, así que no admite corchetes."),
    (r"^'(\w+)' object is not iterable", "Un valor de tipo {0} no es una lista, así que no se puede recorrer con for."),
    (r"^list indices must be integers or slices, not (\w+)", "En una lista, entre corchetes va un número de posición, no un valor de tipo {0}."),
    (r"missing (\d+) required positional argument", "Llamas a la función con menos datos de los que pide."),
    (r"takes (\d+) positional arguments? but (\d+) (?:was|were) given", "Llamas a la función con más datos de los que admite: espera {0} y le das {1}."),
    (r"got an unexpected keyword argument '(\w+)'", "La función no tiene ningún parámetro llamado {0}."),
    (r"^'NoneType' object has no attribute '(\w+)'", "Intentas usar .{0} sobre None, que es un valor vacío."),
    (r"^'(\w+)' object has no attribute '(\w+)'", "Un valor de tipo {0} no tiene nada llamado {1}."),
    (r"^(?:list|string|tuple) index out of range", "Pides una posición que no existe: la lista (o el texto) es más corta."),
    (r"^invalid literal for int\(\) with base 10: (.+)", "No se puede convertir {0} en un número entero."),
    (r"^could not convert string to float: (.+)", "No se puede convertir {0} en un número."),
    (r"(?:division|modulo) by zero", "No se puede dividir entre cero."),
    (r"^No module named '([\w.]+)'", "No existe (o no está disponible aquí) ningún módulo llamado {0}."),
    (r"^unhashable type: '(\w+)'", "Un valor de tipo {0} no puede ser la clave de un diccionario."),
    (r"^maximum recursion depth exceeded", "Una función se llama a sí misma sin parar."),
]

POR_TIPO = {
    "TypeError": "Usas un valor de una forma que su tipo no admite.",
    "ValueError": "El valor tiene el tipo correcto, pero no sirve para lo que se le pide.",
    "IndexError": "Pides una posición que no existe.",
    "AttributeError": "Usas algo, después de un punto, que ese valor no tiene.",
    "ZeroDivisionError": "No se puede dividir entre cero.",
    "RecursionError": "Una función se llama a sí misma sin parar.",
    "AssertionError": "Un assert ha comprobado algo que no se cumple.",
    "ImportError": "No se ha podido importar eso.",
}

SINTAXIS = [
    (r"expected an indented block", "Falta la sangría: después de una línea que acaba en dos puntos, las líneas de dentro van metidas hacia la derecha."),
    (r"unexpected indent", "Esta línea tiene sangría de más: está metida hacia la derecha sin que ningún bloque lo pida."),
    (r"unindent does not match", "La sangría de esta línea no coincide con la de ningún bloque anterior."),
    (r"inconsistent use of tabs", "La sangría mezcla tabuladores y espacios."),
    (r"expected ':'", "Faltan los dos puntos (:) al final de la línea."),
    (r"unterminated (?:string|f-string|triple-quoted)", "Hay un texto con comillas que se abren y no se cierran."),
    (r"was never closed", "Hay un paréntesis, un corchete o una llave que se abre y no se cierra."),
    (r"unmatched '", "Sobra un paréntesis, un corchete o una llave de cierre."),
    (r"Maybe you meant '==' or ':='", "Para comparar se usa ==. Un solo = sirve para guardar un valor."),
    (r"Missing parentheses in call to 'print'", "A print le faltan los paréntesis: se escribe print(...)."),
]


def explicar(e):
    nombre = type(e).__name__
    mensaje = str(e)
    if isinstance(e, json.JSONDecodeError):
        return "El texto no es un JSON válido: falta o sobra algo (unas comillas, una coma, una llave...)."
    if isinstance(e, KeyError):
        return "El diccionario no tiene ninguna clave " + mensaje + "."
    for patron, plantilla in EXPLICACIONES:
        m = re.search(patron, mensaje)
        if m:
            return plantilla.format(*m.groups())
    if type(e) is Exception:
        return "El programa ha lanzado un error a propósito con este mensaje: «" + mensaje + "»."
    return POR_TIPO.get(nombre, "El programa ha fallado con un error que el taller aún no sabe explicar.")


def error_de_sintaxis(e):
    mensaje = e.msg or str(e)
    linea = e.lineno
    for patron, explicacion in SINTAXIS:
        if re.search(patron, mensaje):
            break
    else:
        donde = " en la línea " + str(linea) if linea else ""
        explicacion = "El código está mal escrito" + donde + ": falta o sobra algo (unos dos puntos, un paréntesis, unas comillas...)."
    error = {"nombre": type(e).__name__, "mensaje": mensaje, "explicacion": explicacion}
    if linea:
        error["linea"] = linea
    return error


# ---- Lo que el código instrumentado llama ----


class Escritor:
    """Hace de sys.stdout: todo lo que el programa escribe acaba en el entorno."""

    def __init__(self, entorno):
        self.entorno = entorno

    def write(self, texto):
        self.entorno.escribir(str(texto))
        return len(texto)

    def flush(self):
        pass


class Entorno:
    def __init__(self, max_pasos, max_vueltas):
        self.max_pasos = max_pasos
        self.max_vueltas = max_vueltas
        self.salida = []  # las líneas ya terminadas
        self.lineas_salida = []  # la línea del código que imprimió cada una
        self.a_medias = None  # una línea que aún no ha acabado: print(..., end="")
        self.linea_a_medias = 0
        self.pasos = []
        self.pasos_cortados = False
        self.linea_actual = 0
        self.linea_print = 0
        self.vueltas = 0
        self.condiciones = []  # (texto, huecos) de cada if y while, ver Instrumentador.plantilla
        self.globales = {}

    # -- la salida --

    def escribir(self, texto):
        n = self.linea_print or self.linea_actual
        for i, trozo in enumerate(texto.split("\n")):
            if i > 0:  # ha habido un salto de línea: la línea a medias se cierra
                if len(self.salida) < MAX_LINEAS_SALIDA:
                    self.salida.append(self.a_medias or "")
                    self.lineas_salida.append(self.linea_a_medias if self.a_medias is not None else n)
                self.a_medias = None
            if trozo:
                if self.a_medias is None:
                    self.a_medias = ""
                    self.linea_a_medias = n
                self.a_medias += trozo

    def salida_ahora(self):
        return self.salida + ([self.a_medias] if self.a_medias else [])

    def imprimir(self, n, *args, **kw):
        # print(a) del programa llega aquí con su línea: linea_actual no vale si un argumento llama a
        # una función, porque entonces apunta a la última línea de esa función.
        self.linea_print = n
        try:
            builtins.print(*args, **kw)
        finally:
            self.linea_print = 0

    # -- la traza --

    def linea(self, n):
        self.linea_actual = n

    def visibles(self, locales):
        variables = {}
        for ambito in (self.globales,) if locales is self.globales else (self.globales, locales):
            for nombre, valor in ambito.items():
                if not nombre.startswith("__") and not isinstance(valor, types.ModuleType):
                    variables[nombre] = como_codigo(valor)
        return variables

    def paso(self, n, locales, parte=None):
        if len(self.pasos) >= self.max_pasos:
            self.pasos_cortados = self.max_pasos > 0
            return None
        p = {"linea": n, "variables": self.visibles(locales), "salida": self.salida_ahora()}
        if parte:
            p["parte"] = parte
        self.pasos.append(p)
        return p

    def sustituir(self, i, locales):
        """ "plazo > 72" se muestra como "80 > 72": cambia cada variable sencilla por su valor."""
        texto, huecos = self.condiciones[i]
        for inicio, fin, nombre in huecos:  # de derecha a izquierda, para no mover las posiciones
            ambito = locales if nombre in locales else self.globales
            if nombre in ambito and isinstance(ambito[nombre], SIMPLES):
                texto = texto[:inicio] + como_codigo(ambito[nombre]) + texto[fin:]
        return texto

    def condicion(self, n, i, valor, locales):
        self.linea_actual = n
        p = self.paso(n, locales, "condicion")
        if p is not None:
            p["condicion"] = {"texto": self.sustituir(i, locales), "cumple": bool(valor)}
        return valor

    def vuelta(self):
        self.vueltas += 1
        if self.vueltas > self.max_vueltas:
            raise BucleInfinito()

    # -- el final --

    def terminar(self, error=None):
        r = {"salida": self.salida_ahora(), "lineasSalida": self.lineas_salida + ([self.linea_a_medias] if self.a_medias else []), "pasos": self.pasos, "pasosCortados": self.pasos_cortados}
        if error:
            r["error"] = error
        return r

    def error_de(self, e):
        if isinstance(e, BucleInfinito):
            return {"nombre": "BucleInfinito", "mensaje": "Demasiadas vueltas", "explicacion": "El bucle no termina nunca: la condición nunca llega a ser falsa.", "linea": self.linea_actual}
        if isinstance(e, SyntaxError) and e.filename == ARCHIVO:
            return error_de_sintaxis(e)
        # La línea es la del programa donde saltó el error (la más profunda si fue dentro de una función).
        linea = self.linea_actual
        tb = e.__traceback__
        while tb:
            if tb.tb_frame.f_code.co_filename == ARCHIVO:
                linea = tb.tb_lineno
            tb = tb.tb_next
        return {"nombre": type(e).__name__, "mensaje": str(e), "explicacion": explicar(e), "linea": linea}


# ---- La instrumentación ----
# Los nombres acaban en __ para que Python no los «disfrace» dentro de una clase (name mangling).

N_LINEA, N_PASO, N_COND, N_VUELTA, N_PRINT, N_LOCALS = "__taller_linea__", "__taller_paso__", "__taller_cond__", "__taller_vuelta__", "__taller_print__", "__taller_locals__"

SALTOS = (ast.Return, ast.Raise, ast.Break, ast.Continue)
CON_PASO_DESPUES = (ast.Expr, ast.Assign, ast.AugAssign, ast.AnnAssign, ast.Delete, ast.Import, ast.ImportFrom, ast.Pass, ast.Assert)
SIN_MIRAR_DENTRO = tuple(getattr(ast, n) for n in ("Lambda", "ListComp", "SetComp", "DictComp", "GeneratorExp", "JoinedStr", "TemplateStr") if hasattr(ast, n))


def _nombre(n):
    return ast.Name(id=n, ctx=ast.Load())


def _llamada(nombre, *args):
    return ast.Call(func=_nombre(nombre), args=list(args), keywords=[])


def _sentencia(expresion, como):
    return ast.copy_location(ast.Expr(value=expresion), como)


def _sustituibles(nodo):
    """Las variables de una condición que se pueden cambiar por su valor: las que van sueltas,
    no las que llevan detrás un punto, unos corchetes o unos paréntesis."""
    if isinstance(nodo, ast.Name):
        if isinstance(nodo.ctx, ast.Load):
            yield nodo
        return
    if isinstance(nodo, SIN_MIRAR_DENTRO):
        return
    for campo, valor in ast.iter_fields(nodo):
        if isinstance(valor, ast.Name):
            if campo == "func" and isinstance(nodo, ast.Call):
                continue
            if campo == "value" and isinstance(nodo, (ast.Attribute, ast.Subscript)):
                continue
            if campo == "target" and isinstance(nodo, ast.NamedExpr):
                continue
        for hijo in valor if isinstance(valor, list) else [valor]:
            if isinstance(hijo, ast.AST):
                yield from _sustituibles(hijo)


class Instrumentador:
    def __init__(self, codigo, entorno):
        self.lineas = codigo.split("\n")
        self.entorno = entorno
        self.con_pasos = entorno.max_pasos > 0

    # Las columnas de Python cuentan bytes; con tildes delante no coinciden con las letras.
    def _columna(self, linea, col):
        return len(self.lineas[linea - 1].encode()[:col].decode(errors="ignore"))

    def plantilla(self, test):
        """El texto de la condición tal como está escrito y dónde cae cada variable sustituible."""
        if test.lineno != test.end_lineno:
            return (" ".join(ast.unparse(test).split()), [])
        inicio = self._columna(test.lineno, test.col_offset)
        texto = self.lineas[test.lineno - 1][inicio : self._columna(test.lineno, test.end_col_offset)]
        huecos = [(self._columna(n.lineno, n.col_offset) - inicio, self._columna(n.lineno, n.end_col_offset) - inicio, n.id) for n in _sustituibles(test)]
        return (texto, sorted(huecos, reverse=True))

    def paso(self, s, parte=None):
        args = [ast.Constant(s.lineno), _llamada(N_LOCALS)] + ([ast.Constant(parte)] if parte else [])
        return [_sentencia(_llamada(N_PASO, *args), s)] if self.con_pasos else []

    def condicion(self, s):
        if not self.con_pasos:
            return s.test
        self.entorno.condiciones.append(self.plantilla(s.test))
        i = len(self.entorno.condiciones) - 1
        return ast.copy_location(_llamada(N_COND, ast.Constant(s.lineno), ast.Constant(i), s.test, _llamada(N_LOCALS)), s.test)

    def lista(self, sentencias):
        salida = []
        for s in sentencias:
            if isinstance(s, (ast.FunctionDef, ast.AsyncFunctionDef)):
                s.body = self.lista(s.body)
                salida.append(s)
                # «def» también se ejecuta: en ese momento se guarda la función, sin entrar en ella.
                salida += self.paso(s)
            elif isinstance(s, ast.ClassDef):
                # Dentro de una clase solo se instrumentan sus funciones.
                for m in s.body:
                    if isinstance(m, (ast.FunctionDef, ast.AsyncFunctionDef)):
                        m.body = self.lista(m.body)
                salida.append(s)
            elif isinstance(s, ast.Expr) and isinstance(s.value, ast.Constant) and isinstance(s.value.value, str):
                salida.append(s)  # un texto suelto (la descripción de una función): no hace nada
            elif isinstance(s, ast.ImportFrom) and s.module == "__future__":
                salida.append(s)  # tiene que seguir siendo lo primero del fichero
            else:
                salida.append(_sentencia(_llamada(N_LINEA, ast.Constant(s.lineno)), s))
                if isinstance(s, SALTOS):
                    salida += self.paso(s)
                salida.append(self.sentencia(s))
                if isinstance(s, CON_PASO_DESPUES):
                    salida += self.paso(s)
        return salida

    def sentencia(self, s):
        vuelta = [_sentencia(_llamada(N_VUELTA), s)]
        if isinstance(s, ast.If):
            s.test = self.condicion(s)
            s.body = self.lista(s.body)
            s.orelse = self.lista(s.orelse)  # un elif es un if dentro de este else
        elif isinstance(s, ast.While):
            s.test = self.condicion(s)
            s.body = vuelta + self.lista(s.body)
            s.orelse = self.lista(s.orelse)
        elif isinstance(s, (ast.For, ast.AsyncFor)):
            # Un paso al empezar cada vuelta (con el elemento que toca) y otro cuando ya no quedan.
            s.body = vuelta + self.paso(s, "vuelta") + self.lista(s.body)
            s.orelse = self.paso(s, "fin") + self.lista(s.orelse)
        elif isinstance(s, (ast.With, ast.AsyncWith)):
            s.body = self.paso(s) + self.lista(s.body)
        elif isinstance(s, (ast.Try, getattr(ast, "TryStar", ast.Try))):
            s.body = self.lista(s.body)
            for h in s.handlers:
                h.body = self.lista(h.body)
            s.orelse = self.lista(s.orelse)
            s.finalbody = self.lista(s.finalbody)
        elif isinstance(s, ast.Match):
            for caso in s.cases:
                caso.body = self.lista(caso.body)
        return s


def _define_print(arbol):
    for n in ast.walk(arbol):
        if isinstance(n, ast.Name) and n.id == "print" and not isinstance(n.ctx, ast.Load):
            return True
        if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)) and n.name == "print":
            return True
        if isinstance(n, ast.arg) and n.arg == "print":
            return True
        if isinstance(n, ast.alias) and (n.asname or n.name) == "print":
            return True
    return False


def _marcar_prints(arbol):
    """print(a) pasa a ser __taller_print__(línea, a), para saber qué línea imprimió cada salida."""
    if _define_print(arbol):
        return
    for n in ast.walk(arbol):
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id == "print":
            n.func = ast.copy_location(_nombre(N_PRINT), n.func)
            n.args.insert(0, ast.Constant(n.lineno))


def _sin_teclado(*_args):
    raise RuntimeError("input() no funciona en el taller: aquí el programa no puede preguntar nada por teclado.")


# ---- Ejecutar ----


def ejecutar(codigo, max_pasos=500, max_vueltas=100_000):
    e = Entorno(max_pasos, max_vueltas)
    try:
        arbol = ast.parse(codigo, ARCHIVO)
        instrumentador = Instrumentador(codigo, e)
        _marcar_prints(arbol)
        arbol.body = instrumentador.lista(arbol.body)
        ast.fix_missing_locations(arbol)
        programa = compile(arbol, ARCHIVO, "exec")
    except SyntaxError as error:
        return e.terminar(error_de_sintaxis(error))
    except Exception as error:  # p. ej. un carácter nulo en el texto: tampoco se puede leer
        return e.terminar({"nombre": "SyntaxError", "mensaje": str(error), "explicacion": "El código no se puede leer: tiene algo que Python no admite."})

    propios = dict(vars(builtins))
    propios.update({N_LINEA: e.linea, N_PASO: e.paso, N_COND: e.condicion, N_VUELTA: e.vuelta, N_PRINT: e.imprimir, N_LOCALS: builtins.locals, "input": _sin_teclado})
    e.globales = {"__name__": "__main__", "__builtins__": propios}

    antes = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = Escritor(e)
    try:
        exec(programa, e.globales)
        return e.terminar()
    except SystemExit:
        return e.terminar()  # exit() o sys.exit(): el programa acaba, sin error
    except BaseException as error:
        return e.terminar(e.error_de(error))
    finally:
        sys.stdout, sys.stderr = antes


def ejecutar_json(codigo, max_pasos=500, max_vueltas=100_000):
    return json.dumps(ejecutar(codigo, int(max_pasos), int(max_vueltas)), ensure_ascii=False)
