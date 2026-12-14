# Python · Semana 1: vista previa

Generado desde los JSON. Para revisar el contenido sin abrir el formato.

---

## Día 1: Leer un programa de Python

**Objetivo:** Hoy aprendes a leer un programa de Python: mostrar mensajes con print y guardar datos en variables, sin const, sin punto y coma y sin llaves.

### Microlección

**Pantalla 1 · texto**

**Python** es otro idioma para darle órdenes al ordenador. Las ideas son las que ya conoces de TypeScript (órdenes de arriba abajo, variables, condiciones, bucles), pero se escriben con menos signos. Esta semana aprendes a **leerlo**.

**Pantalla 2 · codigo**

```python
print("Solicitud recibida")
print("Plazo: un mes")
```

Salida: `Solicitud recibida ⏎ Plazo: un mes`

`print(...)` es la orden «escribe esto en pantalla»: el `console.log(...)` de Python. Fíjate en lo que **no** hay: ningún `;` al final. En Python, cada línea es una orden.

**Pantalla 3 · pasoapaso**

```python
responsable = "Clínica Sol"
plazo = 72
print(responsable)
plazo = plazo - 24
print(plazo)
```

- Línea 1: {"responsable":"\"Clínica Sol\""} · Se crea la variable `responsable`. No hay `const` ni `let`: basta el nombre, un `=` y el valor.
- Línea 2: {"responsable":"\"Clínica Sol\"","plazo":"72"} · Otra variable, esta con un número. Los números van sin comillas.
- Línea 3: {"responsable":"\"Clínica Sol\"","plazo":"72"} · `print` escribe lo que hay guardado en `responsable`, no la palabra «responsable».
- Línea 4: {"responsable":"\"Clínica Sol\"","plazo":"48"} · Una variable se puede cambiar cuando haga falta: a la derecha se calcula 72 - 24 y el resultado, 48, se guarda encima del 72.
- Línea 5: {"responsable":"\"Clínica Sol\"","plazo":"48"} · Ahora `plazo` vale 48, y eso es lo que sale.

**Pantalla 4 · codigo**

```python
# Horas para notificar
plazo = 72
print("Plazo:", plazo)  # 72
```

Salida: `Plazo: 72`

Lo que va detrás de `#` es un **comentario**, en su propia línea o al final de otra: Python lo ignora, es una nota para quien lee (en TypeScript era `//`). Y `print` admite varios datos separados por comas: los escribe con un espacio en medio.

**Pantalla 5 · texto**

Resumen para leer Python: `print` en vez de `console.log`, las variables se crean sin `const` ni `let`, no hay `;` y los comentarios empiezan por `#`. Lo demás ya lo sabes: el programa se ejecuta **de arriba abajo**, una línea detrás de otra.

### Retos

#### Reto 1 · ¿Qué imprime? · `py-s01-d01-r1` · concepto variables

¿Qué escribe este programa?

```python
plazo = 30
print("Plazo:", plazo)
plazo = plazo + 60
print("Nuevo:", plazo)
```

- ✅ `Plazo: 30 ⏎ Nuevo: 90`: Eso es: el primer print sale antes del cambio, y después plazo pasa de 30 a 90.
- ▫️ `Plazo: 30 ⏎ Nuevo: 60`: El 60 no sustituye al 30: se **suma** a lo que ya había. 30 + 60 son 90.
- ▫️ `Plazo: 90 ⏎ Nuevo: 90`: El primer print se ejecuta antes de la línea 3, cuando plazo todavía vale 30.
- ▫️ `Plazo: plazo ⏎ Nuevo: plazo`: Sin comillas, plazo es una variable: print escribe su valor, no su nombre.

Pistas: 1) Sigue el valor de plazo línea a línea. 2) Python ejecuta de arriba abajo: cada print escribe lo que vale plazo en ese momento. 3) En la línea 3, plazo pasa a valer 30 + 60.

Explicación: Una variable guarda en cada momento su último valor. Cada `print` enseña el que tiene cuando le toca ejecutarse.

#### Reto 2 · Caza el fallo (Revisión) · `py-s01-rev-1` · concepto print

Le pediste a la IA: «Guarda el plazo de 72 horas y muéstralo en pantalla». Toca la línea que está mal.

```python
plazo = 72
print("plazo")
```

- ✅ `Las comillas convierten `plazo` en un texto: escribe la palabra «plazo», no el 72 guardado.`: Exacto. Funciona sin dar error, pero no hace lo que pediste: enseña el nombre, no el valor.
- ▫️ `Falta `let` o `const` delante de `plazo` en la línea 1.`: En Python las variables se crean sin `let` ni `const`. La línea 1 está bien.
- ▫️ `A la línea 2 le falta el punto y coma del final.`: En Python no hace falta `;`. Mira qué hay dentro de los paréntesis.

Línea del fallo: 2. Arreglo:

```python
plazo = 72
print(plazo)
```

Pistas: 1) Piensa qué escribiría la línea 2. 2) Lo que va entre comillas es texto y se copia tal cual. 3) ¿`plazo` debería llevar comillas dentro del print?

Explicación: Imprime «plazo» en vez de 72. Con comillas es un texto; sin comillas, la variable. No da ningún error, y por eso es fácil que se te pase: **que funcione no significa que haga lo que pediste**.

#### Reto 3 · Ordena las líneas · `py-s01-d01-r3` · concepto variables

Ordena las líneas para que el programa escriba cuántas horas quedan para notificar la brecha. Una línea sobra.

Orden correcto:

```python
horas = 72
horas = horas - 24
print("Quedan", horas)
```

Sobra: `print("Quedan horas")`

Objetivo: `Quedan 48`

Pistas: 1) Para usar una variable, antes hay que haberla creado. 2) Primero se crea horas, después se le resta y al final se imprime. 3) Empieza por horas = 72. Sobra la línea que lleva «Quedan horas» entero entre comillas.

Explicación: El orden importa igual que en TypeScript: crear, cambiar, mostrar. La línea que sobra lleva `horas` dentro de las comillas, así que escribiría la palabra y no el número.

### Repaso (reserva)

#### Repaso 1 · Rellena el hueco · `py-s01-d01-x1` · concepto print

Completa el programa para que escriba el aviso guardado en la variable.

```python
aviso = "Brecha detectada"
___
```

Objetivo: `Brecha detectada`

- ✅ `print(aviso)`: Correcto: print y, entre paréntesis, la variable sin comillas.
- ▫️ `print("aviso")`: Con comillas escribe la palabra «aviso», no lo que hay guardado en la variable.
- ▫️ `console.log(aviso)`: Eso es TypeScript. Python no conoce `console`: se para con un error.
- ▫️ `print aviso`: A print le faltan los paréntesis. Sin ellos, Python no entiende la línea.

Pistas: 1) Mira cómo se llama la variable de la línea 1. 2) La orden para escribir en pantalla es `print(...)`, con paréntesis. 3) Dentro de los paréntesis va el nombre de la variable, sin comillas.

Explicación: `print(aviso)` escribe el valor de la variable. Las comillas la convertirían en un texto cualquiera, y `console.log` es de otro idioma.

#### Repaso 2 · ¿Qué imprime? · `py-s01-d01-x2` · concepto variables

¿Qué escribe este programa?

```python
a = 5
b = a
a = 10
print(a, b)
```

- ✅ `10 5`: Eso es: b se quedó con el 5 que tenía a en la línea 2. Cambiar a después no lo toca.
- ▫️ `10 10`: b no queda atada a a: en la línea 2 se copió el valor que había en ese momento, un 5.
- ▫️ `5 5`: La línea 3 cambia a: cuando llega el print ya vale 10.
- ▫️ `a b`: Sin comillas son variables: print escribe sus valores.

Pistas: 1) Apunta cuánto vale cada variable después de cada línea. 2) `b = a` copia el valor que tiene a en ese momento. Después, cada una va por su lado. 3) Al llegar al print, a vale 10. ¿Y b?

Explicación: Con números y textos, `b = a` copia el valor: son dos cajas distintas. Cambiar una no cambia la otra.

---

## Día 2: Textos, números y f-strings

**Objetivo:** Hoy aprendes a reconocer los tipos de dato de Python y a leer un f-string, la forma habitual de montar un mensaje con variables.

### Microlección

**Pantalla 1 · codigo**

```python
nombre = "Ana"
edad = 34
precio = 9.5
activa = True
telefono = None
print(nombre, edad, precio)
print(activa, telefono)
```

Salida: `Ana 34 9.5 ⏎ True None`

Los tipos de siempre: texto, número (con o sin decimales) y verdadero o falso. Dos detalles de Python: `True` y `False` se escriben con **mayúscula**, y el valor vacío se llama `None` (el `null` de TypeScript).

**Pantalla 2 · pasoapaso**

```python
nombre = "Ana"
dias = 30
nota = f"{nombre}: {dias} días"
print(nota)
```

- Línea 1: {"nombre":"\"Ana\""} · Un texto, entre comillas.
- Línea 2: {"nombre":"\"Ana\"","dias":"30"} · Un número, sin comillas.
- Línea 3: {"nombre":"\"Ana\"","dias":"30","nota":"\"Ana: 30 días\""} · La `f` delante de las comillas lo convierte en un **f-string**: lo que va entre llaves no es texto, es una variable. Python pone su valor en ese sitio.
- Línea 4: {"nombre":"\"Ana\"","dias":"30","nota":"\"Ana: 30 días\""} · El mensaje ya montado. Es la plantilla de texto de TypeScript, con una `f` en vez de comillas invertidas y sin el `$`.

**Pantalla 3 · codigo**

```python
plazo = 72
print("Plazo: " + plazo)
```

Se para con un error (a propósito) sin llegar a escribir nada.

Python no pega un texto con un número usando `+`: se para con un **TypeError**. JavaScript los unía sin avisar; Python prefiere fallar a adivinar. Por eso verás f-strings por todas partes.

**Pantalla 4 · codigo**

```python
plazo = 72
print("Plazo: " + str(plazo))
print(int("30") + 1)
print(plazo / 24)
```

Salida: `Plazo: 72 ⏎ 31 ⏎ 3.0`

`str(...)` convierte en texto e `int(...)` en número entero: cuando los veas, te están diciendo de qué tipo es el dato. Y un detalle: la división `/` da siempre un número con decimales, por eso sale `3.0`.

**Pantalla 5 · texto**

Para leer un f-string, busca la `f` y después cada pareja de llaves: dentro puede haber una variable o una cuenta, como en `f"{horas / 24} días"`. Si falta la `f`, las llaves se escriben tal cual: es un fallo típico de la IA.

### Retos

#### Reto 1 · ¿Qué imprime? · `py-s01-d02-r1` · concepto fstrings

¿Qué escribe este programa?

```python
horas = 72
dias = horas / 24
print(f"Son {dias} días")
```

- ✅ `Son 3.0 días`: Eso es: la llave se cambia por el valor de dias, y la división con / da 3.0, con decimal.
- ▫️ `Son 3 días`: Casi: la división con `/` siempre da un número con decimales. 72 / 24 es 3.0.
- ▫️ `Son {dias} días`: Así saldría sin la `f`. Con ella, la llave se cambia por el valor de la variable.
- ▫️ `Son dias días`: Las llaves no se quitan sin más: se cambian por el **valor** de la variable.

Pistas: 1) Mira qué hay delante de las comillas del print. 2) En un f-string, cada `{variable}` se cambia por su valor. Y `/` da siempre decimales. 3) dias vale 3.0, no 3.

Explicación: Un f-string rellena cada llave con el valor de ese momento. El `3.0` delata que hubo una división: en Python, `/` nunca devuelve un entero.

#### Reto 2 · Rellena el hueco · `py-s01-d02-r2` · concepto fstrings

Completa el print para que escriba quién es el responsable.

```python
responsable = "Clínica Sol"
print(___)
```

Objetivo: `Responsable: Clínica Sol`

- ✅ `f"Responsable: {responsable}"`: Correcto: la f delante y la variable entre llaves.
- ▫️ `"Responsable: {responsable}"`: Sin la `f` no es un f-string: las llaves se escriben tal cual.
- ▫️ `f"Responsable: responsable"`: Sin llaves, la palabra es texto normal: escribe «responsable», no su valor.
- ▫️ `"Responsable: " responsable`: Un texto y una variable no se pueden poner uno al lado del otro sin nada en medio: Python no entiende la línea.

Pistas: 1) Hace falta mezclar un texto fijo con el valor de una variable. 2) Un f-string lleva una `f` delante de las comillas y la variable entre llaves. 3) Empieza por la f y pon {responsable} donde va el nombre.

Explicación: Las dos piezas hacen falta: la `f` avisa a Python y las llaves marcan qué parte es una variable.

#### Reto 3 · ¿Quién tiene razón? (Revisión) · `py-s01-rev-2` · concepto tipos

La IA y tu compañera Marta no se ponen de acuerdo sobre qué escribe este programa. ¿Quién tiene razón?

```python
total = "3" + "4"
print(total)
```

- ▫️ **La IA** dice: Escribe `7`. Porque: `+` suma, y 3 más 4 son 7.
- ✅ **Marta** dice: Escribe `34`. Porque: Los dos llevan comillas: son textos, y con textos `+` no suma, pega uno detrás de otro.

- Si eliges La IA: Fíjate en las comillas: `"3"` y `"4"` son textos. Con textos, `+` no hace cuentas.
- Si eliges Marta: Bien visto. Entre textos, `+` pega: `"3"` y `"4"` dan `"34"`.
- Si eliges «ninguna»: Una de las dos acierta. Mira si el 3 y el 4 llevan comillas.

Pistas: 1) Mira cómo están escritos el 3 y el 4. 2) Entre comillas son textos. Con dos textos, `+` los une. 3) Un `"3"` y, pegado detrás, un `"4"`.

Explicación: `+` hace dos cosas distintas según el tipo: suma números y pega textos. Para sumar de verdad habría que convertirlos antes: `int("3") + int("4")`.

### Repaso (reserva)

#### Repaso 1 · ¿Qué imprime? · `py-s01-d02-x1` · concepto tipos

¿Qué escribe este programa?

```python
activa = True
telefono = None
print(activa, telefono)
print("activa")
```

- ✅ `True None ⏎ activa`: Eso es: sin comillas salen los valores; con comillas, la palabra.
- ▫️ `true null ⏎ activa`: Así se escribirían en TypeScript. En Python son `True` y `None`, con mayúscula.
- ▫️ `True None ⏎ True`: La línea 4 lleva comillas: escribe la palabra «activa», no el valor de la variable.
- ▫️ `activa telefono ⏎ activa`: Sin comillas son variables: print escribe sus valores.

Pistas: 1) Fíjate en qué print lleva comillas y cuál no. 2) Sin comillas se escribe el valor; con comillas, el texto tal cual. `True` y `None` se imprimen así, con mayúscula. 3) La primera línea de la salida es True None.

Explicación: `True`, `False` y `None` son valores propios de Python y se imprimen con su mayúscula. Entre comillas, cualquier palabra es solo texto.

#### Repaso 2 · Ordena las líneas · `py-s01-d02-x2` · concepto fstrings

Ordena las líneas para que el programa escriba cuántos días quedan. Una línea sobra.

Orden correcto:

```python
dias = 30
aviso = f"Quedan {dias} días"
print(aviso)
```

Sobra: `print("Quedan {dias} días")`

Objetivo: `Quedan 30 días`

Pistas: 1) El f-string usa una variable: tiene que existir antes. 2) Primero el dato, luego el mensaje que lo usa y al final el print. 3) Empieza por dias = 30. Sobra el print que no lleva f.

Explicación: El f-string se rellena en el momento en que se ejecuta su línea, así que `dias` tiene que existir antes. La línea que sobra no lleva `f`: escribiría las llaves tal cual.

#### Repaso 3 · Rellena el hueco · `py-s01-d02-x3` · concepto tipos

Completa la línea para que el texto se convierta en un número y se le pueda sumar 1.

```python
numero = ___("30")
print(numero + 1)
```

Objetivo: `31`

- ✅ `int`: Correcto: int("30") convierte el texto en el número entero 30.
- ▫️ `str`: str convierte en texto, y "30" ya lo es. Al sumarle 1, Python se para con un error.
- ▫️ `float`: Casi: float lo convierte en un número con decimales, y saldría 31.0.
- ▫️ `len`: len cuenta las letras del texto: daría 2, y saldría 3.

Pistas: 1) «30» va entre comillas: es un texto. 2) `int(...)` convierte en número entero; `str(...)`, en texto. 3) Hace falta un número entero: tres letras, empieza por i.

Explicación: Los datos que llegan de fuera (un formulario, un fichero) suelen llegar como texto. `int(...)` los convierte en números para poder hacer cuentas.

---

## Día 3: Listas: datos en fila

**Objetivo:** Hoy aprendes a leer una lista de Python: cómo se crea, cómo se saca un elemento por su posición y cómo se le añade otro.

### Microlección

**Pantalla 1 · texto**

Una **lista** guarda varios datos en fila, entre corchetes y separados por comas. Es el array de TypeScript: las mismas ideas y los mismos corchetes, con algún nombre distinto.

**Pantalla 2 · pasoapaso**

```python
plazos = [72, 30, 10]
primero = plazos[0]
ultimo = plazos[-1]
print(primero, ultimo)
print(len(plazos))
```

- Línea 1: {"plazos":"[72, 30, 10]"} · Una lista con tres números.
- Línea 2: {"plazos":"[72, 30, 10]","primero":"72"} · Las posiciones empiezan en 0: `plazos[0]` es el primero.
- Línea 3: {"plazos":"[72, 30, 10]","primero":"72","ultimo":"10"} · Novedad de Python: una posición negativa cuenta desde el final. `plazos[-1]` es el último, sea cual sea el tamaño de la lista.
- Línea 4: {"plazos":"[72, 30, 10]","primero":"72","ultimo":"10"} · El primero y el último.
- Línea 5: {"plazos":"[72, 30, 10]","primero":"72","ultimo":"10"} · `len(...)` dice cuántos elementos hay. En TypeScript era `plazos.length`.

**Pantalla 3 · codigo**

```python
derechos = ["acceso", "olvido"]
derechos.append("oposición")
print(derechos)
print("acceso" in derechos)
print("rectificar" in derechos)
```

Salida: `['acceso', 'olvido', 'oposición'] ⏎ True ⏎ False`

`append` añade al final (el `push` de TypeScript). `in` pregunta si un valor está en la lista y contesta `True` o `False`. Al imprimir una lista entera, Python enseña los textos con comillas simples: valen lo mismo que las dobles.

**Pantalla 4 · codigo**

```python
plazos = [72, 30, 10]
plazos[1] = 60
print(plazos)
print(plazos[5])
```

Salida: `[72, 60, 10]` y después se para con un error (a propósito)

Con corchetes también se cambia un elemento. Y si pides una posición que no existe, Python se para con un **IndexError**: no devuelve un valor vacío, como hacía JavaScript.

**Pantalla 5 · texto**

Para leer una lista: los corchetes la crean, `lista[0]` saca el primero y `lista[-1]` el último, `len(lista)` cuenta, `append` añade e `in` busca.

### Retos

#### Reto 1 · ¿Qué imprime? · `py-s01-d03-r1` · concepto listas

¿Qué escribe este programa?

```python
fases = ["detectar", "frenar"]
fases.append("notificar")
print(len(fases))
print(fases[-1])
```

- ✅ `3 ⏎ notificar`: Eso es: append añade al final, así que hay tres y la última es la nueva.
- ▫️ `2 ⏎ frenar`: Falta contar la línea 2: append añade «notificar» antes de los print.
- ▫️ `3 ⏎ frenar`: La posición -1 es la **última**, no la penúltima. Y la última es la que se acaba de añadir.
- ▫️ `3 ⏎ detectar`: Esa es la posición 0. La -1 cuenta desde el final.

Pistas: 1) Cuenta los elementos después de la línea 2. 2) `append` añade al final; `len` cuenta; la posición -1 es la última. 3) Tras el append hay tres elementos y el último es «notificar».

Explicación: La lista crece con `append`. `len` la cuenta en ese momento y `[-1]` apunta siempre al último elemento.

#### Reto 2 · Rellena el hueco · `py-s01-d03-r2` · concepto listas

Completa el print para que escriba el primer derecho de la lista.

```python
derechos = ["acceso", "olvido"]
print(___)
```

Objetivo: `acceso`

- ✅ `derechos[0]`: Correcto: corchetes y la posición 0, que es la primera.
- ▫️ `derechos[1]`: La posición 1 es el **segundo** elemento: se empieza a contar en 0.
- ▫️ `derechos(0)`: Los paréntesis son para llamar a funciones. Para sacar un elemento se usan corchetes.
- ▫️ `derechos.0`: Con un punto no se saca un elemento: Python no entiende la línea. Van corchetes.

Pistas: 1) Hace falta un elemento concreto de la lista. 2) Un elemento se saca con corchetes y su posición. La primera posición es la 0. 3) El nombre de la lista y, pegado, [0].

Explicación: Como en TypeScript: corchetes para sacar un elemento, y las posiciones empiezan en 0.

#### Reto 3 · Caza el fallo (Revisión) · `py-s01-rev-3` · concepto listas

Le pediste a la IA: «Muestra el último plazo de la lista». El programa se para con un error. Toca la línea que está mal.

```python
plazos = [72, 30, 10]
ultimo = plazos[3]
print(ultimo)
```

- ✅ `La lista tiene 3 elementos, en las posiciones 0, 1 y 2. La posición 3 no existe.`: Exacto. La IA ha usado el número de elementos como si fuera la última posición.
- ▫️ `Para usar corchetes hay que poner antes `len(plazos)`.`: `len` solo cuenta. Los corchetes funcionan sin él: el problema es el número que llevan dentro.
- ▫️ ``ultimo` no puede ser el nombre de una variable.`: Es un nombre válido. Mira qué posición pide la línea 2.

Línea del fallo: 2. Arreglo:

```python
plazos = [72, 30, 10]
ultimo = plazos[-1]
print(ultimo)
```

Pistas: 1) Cuenta las posiciones de la lista, empezando por 0. 2) Con tres elementos, la última posición es la 2. 3) ¿Existe `plazos[3]`?

Explicación: Se para con `IndexError: list index out of range`, que en castellano es «esa posición no existe». Las posiciones van de 0 a 2; para el último, lo más seguro es `plazos[-1]`, que vale tenga la lista los elementos que tenga.

### Repaso (reserva)

#### Repaso 1 · ¿Qué imprime? · `py-s01-d03-x1` · concepto listas

¿Qué escribe este programa?

```python
datos = ["nombre", "email"]
print("email" in datos)
print("dni" in datos)
print(datos[0])
```

- ✅ `True ⏎ False ⏎ nombre`: Eso es: in contesta True o False, y la posición 0 es la primera.
- ▫️ `email ⏎ dni ⏎ nombre`: `in` no saca el elemento: pregunta si está, y contesta `True` o `False`.
- ▫️ `True ⏎ False ⏎ email`: La posición 0 es la primera: «nombre».
- ▫️ `true ⏎ false ⏎ nombre`: En Python, verdadero y falso se escriben con mayúscula: `True` y `False`.

Pistas: 1) Las líneas 2 y 3 hacen una pregunta a la lista. 2) `valor in lista` contesta `True` si está y `False` si no. 3) «email» está; «dni», no. Y datos[0] es el primero.

Explicación: `in` sirve para preguntar sin recorrer la lista a mano. Lo verás mucho dentro de un `if`.

#### Repaso 2 · Ordena las líneas · `py-s01-d03-x2` · concepto listas

Ordena las líneas para que el programa escriba la segunda tarea. Una línea sobra.

Orden correcto:

```python
tareas = ["informar"]
tareas.append("registrar")
print(tareas[1])
```

Sobra: `print(tareas[2])`

Objetivo: `registrar`

Pistas: 1) La lista empieza con una sola tarea: la posición 1 todavía no existe. 2) Primero se crea la lista, después se añade y al final se imprime la posición 1. 3) Empieza por tareas = ["informar"]. La posición 2 no llega a existir: esa línea sobra.

Explicación: Antes del `append` la lista solo tiene la posición 0. Pedir la 1 demasiado pronto, o la 2 en cualquier momento, para el programa con un IndexError.

---

## Día 4: Diccionarios: datos con etiqueta

**Objetivo:** Hoy aprendes a leer un diccionario de Python y a entrar en una lista de diccionarios, que es la forma que tiene casi cualquier JSON.

### Microlección

**Pantalla 1 · texto**

Un **diccionario** guarda datos con etiqueta: cada **clave** lleva a su **valor**. Es el objeto de TypeScript, con una diferencia al escribirlo: en Python las claves van **entre comillas**.

**Pantalla 2 · pasoapaso**

```python
brecha = {"horas": 80}
horas = brecha["horas"]
brecha["grave"] = True
print(horas)
print(brecha)
```

- Línea 1: {"brecha":"{\"horas\": 80}"} · Un diccionario con una clave, `"horas"`, que lleva a su valor: 80.
- Línea 2: {"brecha":"{\"horas\": 80}","horas":"80"} · Para leer un valor: corchetes y la clave entre comillas. Con punto, como en TypeScript, no funciona.
- Línea 3: {"brecha":"{\"horas\": 80, \"grave\": True}","horas":"80"} · Asignar a una clave que no existía la crea. Si ya existiera, cambiaría su valor.
- Línea 4: {"brecha":"{\"horas\": 80, \"grave\": True}","horas":"80"} · El valor que se sacó en la línea 2.
- Línea 5: {"brecha":"{\"horas\": 80, \"grave\": True}","horas":"80"} · Al imprimir el diccionario entero salen sus dos claves, con comillas simples.

**Pantalla 3 · codigo**

```python
ficha = {"nombre": "Ana"}
print(ficha.get("tel"))
print(ficha.get("tel", "nada"))
print(ficha["tel"])
```

Salida: `None ⏎ nada` y después se para con un error (a propósito)

Si la clave no existe, los corchetes paran el programa con un **KeyError**. `.get(...)` es la forma prudente: devuelve `None`, o el valor de reserva que le des como segundo dato.

**Pantalla 4 · codigo**

```python
brechas = [
    {"id": 1, "horas": 80},
    {"id": 2, "horas": 24},
]
print(brechas[1]["horas"])
print(len(brechas))
```

Salida: `24 ⏎ 2`

Una lista de diccionarios es una **tabla**: cada diccionario es una fila. Se lee de izquierda a derecha: `brechas[1]` es la segunda fila y `["horas"]`, su casilla.

**Pantalla 5 · texto**

Así es casi cualquier **JSON** que devuelve una API: diccionarios y listas, unos dentro de otros. Para leerlo, avanza corchete a corchete: un número si lo de antes es una lista, un texto entre comillas si es un diccionario.

### Retos

#### Reto 1 · ¿Qué imprime? · `py-s01-d04-r1` · concepto diccionarios

¿Qué escribe este programa?

```python
uso = {
    "fin": "nóminas",
    "meses": 48,
}
uso["meses"] = 60
print(uso["fin"], uso["meses"])
```

- ✅ `nóminas 60`: Eso es: la línea 5 cambia el valor de "meses" antes del print.
- ▫️ `nóminas 48`: La línea 5 cambia el valor guardado en "meses": ya no es 48.
- ▫️ `fin meses`: Entre corchetes van las claves, pero lo que se escribe es el **valor** al que llevan.
- ▫️ `fin 60`: `uso["fin"]` no es la palabra «fin»: es el valor guardado bajo esa clave.

Pistas: 1) Mira qué hace la línea 5 antes de leer el print. 2) `diccionario["clave"]` da el valor de esa clave, y asignarle otro lo cambia. 3) "fin" lleva a «nóminas», y "meses" ya no vale 48.

Explicación: Un diccionario se puede escribir en varias líneas para que se lea mejor: es el mismo diccionario. Las claves son las etiquetas; lo que se imprime son sus valores.

#### Reto 2 · Rellena el hueco · `py-s01-d04-r2` · concepto diccionarios

Completa el print para que escriba las horas del segundo caso.

```python
casos = [
    {"horas": 80},
    {"horas": 24},
]
print(___)
```

Objetivo: `24`

- ✅ `casos[1]["horas"]`: Correcto: primero la fila (posición 1) y después la clave.
- ▫️ `casos["horas"][1]`: `casos` es una lista: lo primero que admite es un número de posición, no una clave.
- ▫️ `casos[0]["horas"]`: La posición 0 es el **primer** caso: saldría 80.
- ▫️ `casos[1].horas`: Así se haría en TypeScript. En Python, la clave de un diccionario va entre corchetes y comillas.

Pistas: 1) Por fuera hay una lista; dentro de ella, diccionarios. 2) Se avanza de fuera adentro: primero la posición en la lista y después la clave del diccionario. 3) El segundo caso está en la posición 1.

Explicación: Se lee de izquierda a derecha, de fuera adentro: `casos[1]` es un diccionario y `["horas"]` saca su valor.

#### Reto 3 · ¿Quién tiene razón? (Revisión) · `py-s01-rev-4` · concepto diccionarios

La IA y tu compañera Marta no se ponen de acuerdo sobre qué pasa al ejecutar este programa. ¿Quién tiene razón?

```python
ficha = {"nombre": "Ana"}
print(ficha.get("dni"))
```

- ▫️ **La IA** dice: Da un error. Porque: La clave `"dni"` no existe en el diccionario.
- ✅ **Marta** dice: Escribe `None`. Porque: `.get` no falla cuando falta la clave: devuelve el valor vacío.

- Si eliges La IA: Daría error con corchetes, `ficha["dni"]`. Pero aquí se usa `.get`, que está pensado justo para cuando la clave puede faltar.
- Si eliges Marta: Eso es. `.get` devuelve `None` si la clave no está, y el programa sigue.
- Si eliges «ninguna»: Una de las dos acierta. Fíjate en que no se usan corchetes, sino `.get`.

Pistas: 1) Mira cómo se pide la clave: no son corchetes. 2) Con corchetes, una clave que falta es un error. Con `.get`, no. 3) `.get` devuelve el valor vacío de Python.

Explicación: Hay dos formas de leer una clave: `ficha["dni"]`, que falla si no existe, y `ficha.get("dni")`, que devuelve `None`. Cuando leas código, el `.get` te dice que quien lo escribió contaba con que el dato podía faltar.

### Repaso (reserva)

#### Repaso 1 · ¿Qué imprime? · `py-s01-d04-x1` · concepto diccionarios

¿Qué pasa al ejecutar este programa?

```python
ficha = {"nombre": "Ana"}
print(ficha["nombre"])
print(ficha["dni"])
```

- ✅ `Ana ⏎ ❌ Error: no existe la clave "dni"`: Eso es: la línea 2 sale bien y la 3 para el programa con un KeyError.
- ▫️ `Ana ⏎ None`: `None` lo devolvería `ficha.get("dni")`. Con corchetes, una clave que no existe es un error.
- ▫️ `❌ Error: no existe la clave "dni"`: El error llega en la línea 3: antes, la línea 2 ya ha escrito «Ana».
- ▫️ `Ana ⏎ dni`: Los corchetes buscan el valor guardado bajo "dni", y esa clave no existe.

Pistas: 1) Mira qué claves tiene el diccionario. 2) Con corchetes, pedir una clave que no existe para el programa con un KeyError. 3) La línea 2 funciona. La 3 pide una clave que no está.

Explicación: Sale `KeyError: 'dni'`, que en castellano es «no existe la clave dni». Python se para en la línea que falla, pero lo impreso antes se queda.

#### Repaso 2 · Rellena el hueco · `py-s01-d04-x2` · concepto diccionarios

Completa la línea para añadir la edad a la ficha.

```python
ficha = {"nombre": "Ana"}
___
print(ficha)
```

Objetivo: `{'nombre': 'Ana', 'edad': 34}`

- ✅ `ficha["edad"] = 34`: Correcto: asignar a una clave nueva la crea.
- ▫️ `ficha.append("edad", 34)`: `append` es de las listas. Un diccionario no lo tiene.
- ▫️ `ficha[edad] = 34`: Sin comillas, Python busca una variable llamada edad, y no existe.
- ▫️ `ficha.edad = 34`: Así se haría en TypeScript. En Python, las claves van entre corchetes y comillas.

Pistas: 1) Hay que crear una clave nueva con su valor. 2) Se asigna igual que se lee: corchetes y la clave entre comillas. 3) ficha, corchetes con "edad" dentro, un = y el 34.

Explicación: En un diccionario, leer y escribir usan la misma forma: `ficha["clave"]`. Si la clave no existía, la asignación la crea.

---

## Día 5: Decidir: if y la sangría

**Objetivo:** Hoy aprendes a leer un if de Python: los dos puntos abren el bloque, la sangría dice qué líneas van dentro y elif encadena las alternativas.

### Microlección

**Pantalla 1 · texto**

En TypeScript, el bloque de un `if` iba entre llaves. En Python no hay llaves: la línea del `if` acaba en **dos puntos** y lo de dentro se escribe **metido hacia la derecha**, normalmente cuatro espacios. Esa **sangría** no es un adorno: es la que manda.

**Pantalla 2 · pasoapaso**

```python
horas = 80
if horas > 72:
    print("Fuera de plazo")
    print("Avisar a la AEPD")
print("Fin")
```

- Línea 1: {"horas":"80"} · El dato: han pasado 80 horas.
- Línea 2: {"horas":"80"} · ¿80 > 72? Sí · La condición, sin paréntesis y acabada en dos puntos. Se cumple, así que entra en el bloque.
- Línea 3: {"horas":"80"} · Primera línea con sangría: está dentro del `if`.
- Línea 4: {"horas":"80"} · Sigue con sangría: también es del `if`.
- Línea 5: {"horas":"80"} · Esta línea vuelve al margen: ya está **fuera** del `if` y se ejecuta siempre, se cumpla o no la condición.

**Pantalla 3 · pasoapaso**

```python
dias = 20
if dias > 30:
    print("Vencido")
elif dias > 15:
    print("Urgente")
else:
    print("En plazo")
```

- Línea 1: {"dias":"20"} · Quedan 20 días.
- Línea 2: {"dias":"20"} · ¿20 > 30? No · Primera pregunta: no se cumple, así que se salta su bloque.
- Línea 4: {"dias":"20"} · ¿20 > 15? Sí · `elif` es «si no, y si…» (el `else if` de TypeScript). Solo se mira porque lo de arriba no se cumplió. Esta sí se cumple.
- Línea 5: {"dias":"20"} · Se ejecuta el bloque del `elif`. El `else` ya ni se mira: de toda la cadena solo se ejecuta **un** bloque.

**Pantalla 4 · codigo**

```python
grave = True
notificada = False
if grave and not notificada:
    print("Notificar ya")
edad = 15
if edad < 14 or edad >= 18:
    print("Caso sencillo")
else:
    print("Pedir permiso")
```

Salida: `Notificar ya ⏎ Pedir permiso`

`and`, `or` y `not` se escriben con palabras (en TypeScript eran `&&`, `||` y `!`). Para comparar se usa `==`, con dos iguales, y `!=` significa «distinto».

**Pantalla 5 · texto**

Para leer un `if` en Python, mira la sangría: lo que está metido debajo depende de él; lo que vuelve al margen, no. Si una IA descoloca una línea, el programa cambia aunque las palabras sean las mismas.

### Retos

#### Reto 1 · ¿Qué imprime? · `py-s01-d05-r1` · concepto sangria

¿Qué escribe este programa?

```python
horas = 24
if horas > 72:
    print("Tarde")
    print("Avisar")
print("Revisado")
```

- ✅ `Revisado`: Eso es: la condición no se cumple y se saltan las dos líneas con sangría. La última está fuera del if.
- ▫️ `Tarde ⏎ Avisar ⏎ Revisado`: 24 no es mayor que 72: la condición no se cumple y el bloque se salta.
- ▫️ `Avisar ⏎ Revisado`: Las líneas 3 y 4 tienen la misma sangría: las dos son del if, y se saltan juntas.

Pistas: 1) Primero decide si la condición se cumple. 2) Si no se cumple, se salta todo lo que tiene sangría debajo del if. 3) La línea 5 no tiene sangría: se ejecuta siempre.

Explicación: El bloque del `if` son todas las líneas seguidas con sangría. La primera que vuelve al margen ya no depende de la condición.

#### Reto 2 · Rellena el hueco · `py-s01-d05-r2` · concepto condiciones

Completa el programa para que, de las tres salidas posibles, escriba solo una.

```python
dias = 40
if dias > 30:
    print("Vencido")
___ dias > 15:
    print("Urgente")
else:
    print("En plazo")
```

Objetivo: `Vencido`

- ✅ `elif`: Correcto: elif solo se mira si lo de arriba no se cumplió.
- ▫️ `if`: Con otro `if` son dos preguntas independientes: 40 también es mayor que 15, y saldría además «Urgente».
- ▫️ `else if`: Así se escribía en TypeScript. En Python se junta en una sola palabra.
- ▫️ `else`: `else` no lleva condición: es «en cualquier otro caso».

Pistas: 1) Hace falta una segunda pregunta que solo se haga si la primera falla. 2) En Python, «si no, y si…» se escribe con una sola palabra. 3) Es `else` e `if` fundidos en cuatro letras.

Explicación: Una cadena `if` / `elif` / `else` ejecuta un solo bloque: el de la primera condición que se cumple. Dos `if` seguidos, en cambio, se comprueban los dos.

#### Reto 3 · Caza el fallo (Revisión) · `py-s01-rev-5` · concepto sangria

Le pediste a la IA: «Si la brecha supera las 72 horas, avisa. Al final, escribe siempre "Revisado"». Con 24 horas no escribe nada. Toca la línea que está mal.

```python
horas = 24
if horas > 72:
    print("Avisar a la AEPD")
    print("Revisado")
```

- ✅ `La línea 4 tiene sangría: está dentro del `if` y solo se ejecuta cuando hay retraso.`: Exacto. Cuatro espacios de más y «siempre» se convierte en «solo si se cumple».
- ▫️ `Falta un `else:` antes de la línea 4.`: Con `else` se escribiría solo cuando **no** hay retraso. Se pidió que salga siempre.
- ▫️ `A la línea 2 le sobran los dos puntos.`: Los dos puntos son obligatorios al final del `if`. Mira la sangría de las líneas de debajo.

Línea del fallo: 4. Arreglo:

```python
horas = 24
if horas > 72:
    print("Avisar a la AEPD")
print("Revisado")
```

Pistas: 1) «Siempre» significa: se cumpla o no la condición. 2) Lo que tiene sangría debajo del `if` solo se ejecuta si la condición se cumple. 3) Compara la sangría de las líneas 3 y 4.

Explicación: No da ningún error: simplemente, con 24 horas no escribe nada. En Python la sangría decide qué depende del `if`, así que al revisar código de una IA hay que mirar **dónde empieza** cada línea, no solo lo que dice.

### Repaso (reserva)

#### Repaso 1 · ¿Qué imprime? · `py-s01-d05-x1` · concepto condiciones

¿Qué escribe este programa?

```python
hay_dpo = False
empleados = 300
if hay_dpo or empleados > 250:
    print("Revisar")
if not hay_dpo:
    print("Sin DPO")
```

- ✅ `Revisar ⏎ Sin DPO`: Eso es: con or basta que se cumpla una parte, y not le da la vuelta a False.
- ▫️ `Revisar`: El segundo if también se cumple: `not False` es `True`.
- ▫️ `Sin DPO`: Con `or` basta con que se cumpla **una** de las dos partes, y 300 es mayor que 250.

Pistas: 1) Son dos if independientes: mira cada uno por separado. 2) `or` se cumple si se cumple alguna de las dos partes. `not` convierte False en True. 3) El primero se cumple por los empleados; el segundo, porque no hay DPO.

Explicación: `and`, `or` y `not` se leen casi como una frase. Dos `if` seguidos, sin `elif`, se comprueban los dos.

#### Repaso 2 · Ordena las líneas · `py-s01-d05-x2` · concepto sangria

Ordena las líneas para que el programa diga si hace falta el permiso de los padres. Fíjate en la sangría de cada una.

Orden correcto:

```python
edad = 16
if edad >= 18:
    print("Adulto")
else:
    print("Menor")
```

Objetivo: `Menor`

Pistas: 1) Las líneas con sangría van justo debajo de una que acaba en dos puntos. 2) Primero el dato, luego el if con su bloque y después el else con el suyo. 3) Empieza por edad = 16. Debajo del if va el print de «Adulto».

Explicación: Cada línea que acaba en dos puntos necesita debajo su bloque con sangría. Si cambias de sitio los dos `print`, el programa funciona igual de bien, pero dice lo contrario.

---

## Día 6: Repetir: el bucle for

**Objetivo:** Hoy aprendes a leer un bucle for de Python: recorre una lista elemento a elemento y, con range, repite algo un número de veces.

### Microlección

**Pantalla 1 · texto**

El `for` de Python no lleva contador ni condición. Dice «**para cada** elemento **de** esta lista». Como en el `if`, los dos puntos y la sangría marcan qué se repite.

**Pantalla 2 · pasoapaso**

```python
plazos = [24, 80]
for horas in plazos:
    print(horas)
print("Fin")
```

- Línea 1: {"plazos":"[24, 80]"} · Una lista con dos plazos.
- Línea 2: {"plazos":"[24, 80]","horas":"24"} · Empieza el bucle: `horas` coge el primer elemento de la lista, el 24.
- Línea 3: {"plazos":"[24, 80]","horas":"24"} · El bloque con sangría se ejecuta con ese valor.
- Línea 2: {"plazos":"[24, 80]","horas":"80"} · Vuelve arriba: `horas` coge el siguiente elemento, el 80.
- Línea 3: {"plazos":"[24, 80]","horas":"80"} · El mismo bloque, ahora con 80.
- Línea 2: {"plazos":"[24, 80]","horas":"80"} · Vuelve arriba otra vez, pero ya no quedan elementos: el bucle termina.
- Línea 4: {"plazos":"[24, 80]","horas":"80"} · La primera línea sin sangría: se ejecuta una sola vez, al acabar.

**Pantalla 3 · pasoapaso**

```python
plazos = [24, 80, 100]
tarde = 0
for horas in plazos:
    if horas > 72:
        tarde = tarde + 1
print(tarde)
```

- Línea 1: {"plazos":"[24, 80, 100]"} · Tres plazos.
- Línea 2: {"plazos":"[24, 80, 100]","tarde":"0"} · Un contador que empieza en 0. Es el patrón de siempre: preparar antes del bucle, actualizar dentro.
- Línea 3: {"plazos":"[24, 80, 100]","tarde":"0","horas":"24"} · Primera vuelta: `horas` vale 24.
- Línea 4: {"plazos":"[24, 80, 100]","tarde":"0","horas":"24"} · ¿24 > 72? No · Un `if` dentro del `for`: dos niveles de sangría. 24 no supera 72, así que no cuenta.
- Línea 3: {"plazos":"[24, 80, 100]","tarde":"0","horas":"80"} · Segunda vuelta: `horas` vale 80.
- Línea 4: {"plazos":"[24, 80, 100]","tarde":"0","horas":"80"} · ¿80 > 72? Sí · Esta sí supera las 72 horas.
- Línea 5: {"plazos":"[24, 80, 100]","tarde":"1","horas":"80"} · El contador sube a 1.
- Línea 3: {"plazos":"[24, 80, 100]","tarde":"1","horas":"100"} · Tercera vuelta: `horas` vale 100.
- Línea 4: {"plazos":"[24, 80, 100]","tarde":"1","horas":"100"} · ¿100 > 72? Sí · También supera las 72.
- Línea 5: {"plazos":"[24, 80, 100]","tarde":"2","horas":"100"} · El contador sube a 2.
- Línea 3: {"plazos":"[24, 80, 100]","tarde":"2","horas":"100"} · No quedan elementos: fin del bucle.
- Línea 6: {"plazos":"[24, 80, 100]","tarde":"2","horas":"100"} · Fuera del bucle se imprime el total, una sola vez.

**Pantalla 4 · codigo**

```python
for i in range(3):
    print(i)
casos = [{"id": 1}, {"id": 2}]
for c in casos:
    print(c["id"])
```

Salida: `0 ⏎ 1 ⏎ 2 ⏎ 1 ⏎ 2`

`range(3)` da los números 0, 1 y 2: sirve para repetir algo tres veces. Y recorrer una lista de diccionarios es lo más habitual al leer un JSON: en cada vuelta, `c` es una fila.

**Pantalla 5 · texto**

Para leer un `for`: mira la variable (qué vale en cada vuelta), mira la lista (de dónde salen los valores) y mira la sangría (qué se repite). Lo que vuelve al margen se ejecuta una sola vez, al acabar.

### Retos

#### Reto 1 · ¿Qué imprime? · `py-s01-d06-r1` · concepto bucles

¿Qué escribe este programa?

```python
total = 0
for dias in [10, 20, 30]:
    total = total + dias
print(total)
```

- ✅ `60`: Eso es: el bucle va sumando y el print, que está fuera, sale una sola vez con el total.
- ▫️ `10 ⏎ 30 ⏎ 60`: Así saldría si el print tuviera sangría. Está al margen: fuera del bucle.
- ▫️ `30`: total no se queda con el último: en cada vuelta se le **suma** el elemento que toca.
- ▫️ `0`: El 0 es solo el punto de partida: dentro del bucle, total va creciendo.

Pistas: 1) Mira qué líneas tienen sangría y cuáles no. 2) Lo de dentro del for se repite por cada elemento; lo que está al margen, una vez al acabar. 3) 10 + 20 + 30, y un solo print.

Explicación: El patrón «acumular»: una variable que empieza en 0, un bucle que le va sumando y, fuera del bucle, el resultado.

#### Reto 2 · Rellena el hueco · `py-s01-d06-r2` · concepto bucles

Completa el for para que salude a cada persona de la lista.

```python
nombres = ["Ana", "Luis"]
for ___ in nombres:
    print("Hola,", n)
```

Objetivo: `Hola, Ana ⏎ Hola, Luis`

- ✅ `n`: Correcto: la variable del for es la que usa el bloque de dentro.
- ▫️ `nombre`: Sería un buen nombre, pero el print usa `n`: tienen que llamarse igual.
- ▫️ `nombres`: Esa es la lista entera. Aquí va la variable que recibe **un** elemento en cada vuelta.
- ▫️ `i`: El print de dentro usa `n`, no `i`: Python no encontraría esa variable.

Pistas: 1) Mira qué variable usa el print de dentro. 2) La variable que se nombra en el for es la que recibe cada elemento. 3) Tiene que llamarse igual que la del print.

Explicación: El nombre que va entre `for` e `in` lo elige quien escribe el código. Lo importante es que dentro del bloque se use ese mismo nombre.

#### Reto 3 · Caza el fallo (Revisión) · `py-s01-rev-6` · concepto bucles

Le pediste a la IA: «Cuenta cuántas brechas superan las 72 horas y muestra el total una sola vez». Toca la línea que está mal.

```python
conteo = 0
for horas in [80, 24, 100]:
    if horas > 72:
        conteo = conteo + 1
    print(conteo)
```

- ✅ `El `print` tiene sangría: está dentro del `for` y se ejecuta en cada vuelta.`: Exacto. Cuenta bien, pero enseña el contador tres veces en lugar de una.
- ▫️ `El `print` debería ir dentro del `if`, con más sangría.`: Así se escribiría cada vez que una brecha supera el plazo: dos veces. Se pidió una sola.
- ▫️ ``conteo` tendría que volver a 0 en cada vuelta.`: Entonces nunca pasaría de 1. El contador está bien: mira dónde está el `print`.

Línea del fallo: 5. Arreglo:

```python
conteo = 0
for horas in [80, 24, 100]:
    if horas > 72:
        conteo = conteo + 1
print(conteo)
```

Pistas: 1) ¿Cuántas veces se ejecuta la línea 5? 2) Todo lo que tiene sangría debajo del `for` se repite en cada vuelta. 3) Para que salga una sola vez, el `print` tiene que estar al margen.

Explicación: Escribe 1, 1 y 2 en vez de un único 2. El cálculo es correcto; lo que falla es **dónde** está el `print`. Es un fallo muy típico: la IA deja dentro del bucle algo que iba después.

### Repaso (reserva)

#### Repaso 1 · ¿Qué imprime? · `py-s01-d06-x1` · concepto bucles

¿Qué escribe este programa?

```python
for i in range(3):
    print("Aviso", i)
```

- ✅ `Aviso 0 ⏎ Aviso 1 ⏎ Aviso 2`: Eso es: range(3) da tres números, y empieza en 0.
- ▫️ `Aviso 1 ⏎ Aviso 2 ⏎ Aviso 3`: `range(3)` empieza en 0, no en 1: da 0, 1 y 2.
- ▫️ `Aviso 0 ⏎ Aviso 1 ⏎ Aviso 2 ⏎ Aviso 3`: Son tres vueltas, no cuatro: el 3 no entra.
- ▫️ `Aviso 3`: `range(3)` no es el número 3: es la serie 0, 1, 2, y el bucle da una vuelta por cada uno.

Pistas: 1) ¿Cuántas vueltas da el bucle? 2) `range(3)` da tres números, y se empieza a contar en 0. 3) La primera línea de la salida es Aviso 0.

Explicación: `range(n)` da n números: desde 0 hasta n - 1. Es la forma de decir «repite esto n veces».

#### Repaso 2 · Ordena las líneas · `py-s01-d06-x2` · concepto bucles

Ordena las líneas para que el programa escriba cada fase y, al final, «Hecho».

Orden correcto:

```python
fases = ["detectar", "avisar"]
for f in fases:
    print(f)
print("Hecho")
```

Objetivo: `detectar ⏎ avisar ⏎ Hecho`

Pistas: 1) La línea con sangría va justo debajo de la que acaba en dos puntos. 2) Primero la lista, luego el for con su bloque y, ya sin sangría, lo que va al final. 3) Empieza por la lista. El print de «Hecho» no tiene sangría: va después del bucle.

Explicación: El bloque del `for` es la línea con sangría. El `print("Hecho")`, al margen, espera a que el bucle termine.

---

## Día 7: Funciones y un script que lee un JSON

**Objetivo:** Hoy aprendes a leer una función de Python y cierras la semana leyendo un script completo: recibe un JSON, lo convierte en diccionarios y listas, y saca un dato.

### Microlección

**Pantalla 1 · pasoapaso**

```python
def dias_a_horas(dias):
    horas = dias * 24
    return horas

plazo = dias_a_horas(3)
print(plazo)
```

- Línea 1: {"dias_a_horas":"función"} · `def` crea una función: su nombre, los parámetros entre paréntesis, dos puntos y el cuerpo con sangría. De momento solo se **guarda** la receta: el cuerpo no se ejecuta.
- Línea 2: {"dias_a_horas":"función","dias":"3","horas":"72"} · La línea 5 **llama** a la función con un 3. La ejecución salta aquí dentro, con `dias` = 3, y calcula 3 × 24.
- Línea 3: {"dias_a_horas":"función","dias":"3","horas":"72"} · `return` devuelve el resultado al sitio desde el que se llamó.
- Línea 5: {"dias_a_horas":"función","plazo":"72"} · El 72 vuelve a la línea 5 y se guarda en `plazo`. Las variables de dentro (`dias`, `horas`) ya no existen.
- Línea 6: {"dias_a_horas":"función","plazo":"72"} · Se imprime el resultado.

**Pantalla 2 · codigo**

```python
import json

texto = '{"id": 7, "dias": 30}'
datos = json.loads(texto)
print(datos["id"])
print(datos["dias"] + 1)
```

Salida: `7 ⏎ 31`

Un JSON llega como **texto** (aquí, entre comillas simples para que quepan las dobles de dentro). `json.loads(...)` lo convierte en diccionarios y listas de Python: por eso el 30 ya es un número y se le puede sumar 1. `import json` trae esa herramienta; los `import` van siempre arriba del todo.

**Pantalla 3 · pasoapaso**

```python
import json

def horas_de(entrada, n):
    datos = json.loads(entrada)
    fila = datos["brechas"][n]
    return fila["horas"]

texto = '{"brechas": [{"horas": 80}]}'
print(horas_de(texto, 0))
```

- Línea 1: {} · El `import`: este script va a usar la herramienta `json`.
- Línea 3: {"horas_de":"función"} · Las líneas 3 a 6 definen una función: se guarda y no hace nada todavía.
- Línea 8: {"horas_de":"función","texto":"'{\"brechas\": [{\"horas\": 80}]}'"} · La ejecución sigue aquí, al margen: el JSON que «llega», todavía como texto.
- Línea 4: {"horas_de":"función","texto":"'{\"brechas\": [{\"horas\": 80}]}'","entrada":"'{\"brechas\": [{\"horas\": 80}]}'","n":"0","datos":"{\"brechas\": [{\"horas\": 80}]}"} · La línea 9 llama a la función. Dentro, `json.loads` convierte el texto en un diccionario con una lista.
- Línea 5: {"horas_de":"función","texto":"'{\"brechas\": [{\"horas\": 80}]}'","entrada":"'{\"brechas\": [{\"horas\": 80}]}'","n":"0","datos":"{\"brechas\": [{\"horas\": 80}]}","fila":"{\"horas\": 80}"} · De fuera adentro: la clave `"brechas"` da la lista y `[n]`, con n = 0, su primera fila.
- Línea 6: {"horas_de":"función","texto":"'{\"brechas\": [{\"horas\": 80}]}'","entrada":"'{\"brechas\": [{\"horas\": 80}]}'","n":"0","datos":"{\"brechas\": [{\"horas\": 80}]}","fila":"{\"horas\": 80}"} · De esa fila se devuelve el valor de `"horas"`.
- Línea 9: {"horas_de":"función","texto":"'{\"brechas\": [{\"horas\": 80}]}'"} · El 80 vuelve a la línea 9 y `print` lo escribe. Eso es todo el script: recibir un JSON, convertirlo y sacar un dato.

**Pantalla 4 · codigo**

```python
def main():
    print("Empieza el script")

if __name__ == "__main__":
    main()
```

Salida: `Empieza el script`

Verás este final en muchos scripts. Tradúcelo por «si este fichero se ejecuta directamente, llama a `main`». Es solo el botón de arranque.

**Pantalla 5 · texto**

Cómo leer un script de Python: 1) los `import` de arriba dicen qué herramientas usa; 2) cada `def` es una receta que no hace nada hasta que alguien la llama; 3) la ejecución empieza en la primera línea al margen que no sea un `import` ni un `def`. Con eso y lo de esta semana ya puedes seguir muchos scripts reales.

### Retos

#### Reto 1 · ¿Qué imprime? · `py-s01-d07-r1` · concepto funciones

¿Qué escribe este programa?

```python
def aviso(nombre, dias):
    return f"{nombre}: {dias}"

print(aviso("Ana", 30))
print(aviso("Luis", 10))
```

- ✅ `Ana: 30 ⏎ Luis: 10`: Eso es: cada llamada rellena los parámetros con sus datos, en orden.
- ▫️ `nombre: dias ⏎ nombre: dias`: Es un f-string: las llaves se cambian por lo que vale cada parámetro en esa llamada.
- ▫️ `Ana: 30`: Una función se puede llamar las veces que haga falta: aquí, dos.
- ▫️ `Luis: 10 ⏎ Luis: 10`: Cada llamada es independiente: la segunda no pisa lo que devolvió la primera.

Pistas: 1) Cuenta cuántas veces se llama a la función. 2) En cada llamada, los datos entran en los parámetros por orden: el primero es nombre y el segundo, dias. 3) La primera llamada devuelve «Ana: 30».

Explicación: Una receta, dos usos. Los parámetros son huecos que cada llamada rellena con sus propios datos.

#### Reto 2 · Rellena el hueco · `py-s01-d07-r2` · concepto json

Completa la línea para convertir el JSON recibido en un diccionario.

```python
import json
texto = '{"id": 7, "dias": 30}'
datos = ___
print(datos["dias"])
```

Objetivo: `30`

- ✅ `json.loads(texto)`: Correcto: json.loads convierte el texto en un diccionario.
- ▫️ `texto`: Sin convertir, `datos` sigue siendo un texto, y a un texto no se le puede pedir una clave.
- ▫️ `loads(texto)`: Falta decir de dónde sale: se importó `json`, así que es `json.loads`.
- ▫️ `json.texto`: Eso buscaría algo llamado texto dentro de la herramienta json, y no existe.

Pistas: 1) Entre comillas simples hay un texto, no un diccionario. 2) La herramienta `json` tiene una función que convierte un texto JSON en datos de Python. 3) json, un punto, loads y el texto entre paréntesis.

Explicación: Mientras es texto, un JSON no se puede consultar. `json.loads` lo convierte, y a partir de ahí se lee con corchetes como cualquier diccionario.

#### Reto 3 · Caza el fallo (Revisión) · `py-s01-rev-7` · concepto json

Le pediste a la IA: «Del JSON recibido, muestra las horas de la primera brecha». El programa se para con un error. Toca la línea que está mal.

```python
import json
texto = '{"brechas": [{"horas": 80}]}'
datos = json.loads(texto)
lista = datos["brechas"]
print(lista["horas"])
```

- ✅ ``lista` es eso, una lista: antes de pedir `"horas"` hay que elegir una posición, `lista[0]`.`: Exacto. Los corchetes del JSON avisaban: después de `"brechas"` viene una lista.
- ▫️ `Hay que volver a usar `json.loads` sobre `lista`.`: `json.loads` ya lo convirtió todo de una vez, también lo de dentro.
- ▫️ `La clave `horas` tendría que ir sin comillas.`: Las claves van entre comillas. Sin ellas, Python buscaría una variable llamada horas.

Línea del fallo: 5. Arreglo:

```python
import json
texto = '{"brechas": [{"horas": 80}]}'
datos = json.loads(texto)
lista = datos["brechas"]
print(lista[0]["horas"])
```

Pistas: 1) Mira el JSON de la línea 2: ¿qué hay justo después de `"brechas":`? 2) Un corchete `[` en un JSON abre una lista, y de una lista se sale con un número de posición. 3) Entre `lista` y `["horas"]` falta un paso.

Explicación: Se para con `TypeError: list indices must be integers or slices, not str`: «a una lista se le pide una posición con un número, no con un texto». Para leer un JSON hay que seguir su forma: diccionario, lista, diccionario.

### Repaso (reserva)

#### Repaso 1 · ¿Qué imprime? · `py-s01-d07-x1` · concepto json

¿Qué escribe este programa?

```python
import json
t = '{"plazos": [72, 30]}'
datos = json.loads(t)
print(datos["plazos"][1])
print(len(datos["plazos"]))
```

- ✅ `30 ⏎ 2`: Eso es: la clave da la lista, la posición 1 es el segundo elemento y len cuenta dos.
- ▫️ `72 ⏎ 2`: La posición 1 es el **segundo** elemento: se empieza a contar en 0.
- ▫️ `[72, 30] ⏎ 2`: Eso sería sin el `[1]`. Con él, de la lista se saca un solo elemento.
- ▫️ `30 ⏎ 1`: `len` cuenta los elementos de la lista `plazos`, y son dos.

Pistas: 1) Después de json.loads, datos es un diccionario con una lista dentro. 2) De fuera adentro: primero la clave, luego la posición. 3) datos["plazos"] es [72, 30].

Explicación: Leer un JSON es avanzar corchete a corchete: la clave `"plazos"` da una lista, y de la lista se saca una posición o se cuenta con `len`.

#### Repaso 2 · Ordena las líneas · `py-s01-d07-x2` · concepto funciones

Ordena las líneas para que el programa calcule el doble de 21 y lo escriba.

Orden correcto:

```python
def doble(n):
    return n * 2
resultado = doble(21)
print(resultado)
```

Objetivo: `42`

Pistas: 1) Una función tiene que existir antes de que alguien la llame. 2) Primero el def con su cuerpo, luego la llamada que guarda el resultado y al final el print. 3) Empieza por def doble(n): y, debajo, la línea con sangría.

Explicación: Primero se define la receta y después se usa. El `return` con sangría es el cuerpo de la función; las dos últimas líneas, al margen, son el programa.
