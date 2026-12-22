# Formato de los datos

Cada ley vive en su propia carpeta, que se llama igual que su dirección en el sitio: `constitucion/`, `ley-29733/`, `codigo-civil/`. La lista completa está en el [README](README.md). Todas siguen el mismo formato. Este es el de la Constitución:

```
constitucion/
  norma.json           datos de la norma y su estructura (títulos y capítulos)
  modificatorias.json  las normas que la modifican: leyes de reforma, sentencias del TC, leyes interpretativas
  articulos/
    articulo-1.json    un archivo por artículo, con sus incisos y todas sus versiones
    articulo-2.json
    ...
  disposiciones/
    preambulo.json     lo que no es un artículo: preámbulo, disposiciones finales y especiales, declaración
    disposicion-final-1.json
    ...
```

Un archivo por artículo hace que cada corrección sea un cambio pequeño y fácil de revisar, y que cada artículo coincida con su página en el sitio (`/constitucion/articulo-N/`).

Las claves están en inglés porque las lee el código del sitio; los textos están en castellano.

## `norma.json`

| Clave | Qué es |
|---|---|
| `title`, `subtitle` | «Constitución Política del Perú», «de 1993»; «Ley de Protección de Datos Personales», «Ley 29733» |
| `published` | Fecha de publicación en El Peruano |
| `inForce` | Fecha de entrada en vigencia del texto original. Si la ley entró en vigencia por partes, la primera de esas fechas. El Código Procesal Penal es la excepción: rigió por etapas, distrito por distrito, y sus textos originales llevan la fecha de publicación. |
| `inForceNote` | Cómo entró en vigencia la norma, si no basta con una fecha. El sitio lo muestra en la portada de la ley. |
| `checked` | Último día en que se comparó el texto completo con la fuente: el SPIJ, o El Peruano donde el SPIJ todavía no muestra un cambio. El sitio la muestra como «Última revisión de Lege». Actualízala solo cuando se revise la norma entera. |
| `structure` | Títulos (`kind: "titulo"`) con sus capítulos (`kind: "capitulo"`). Cada capítulo lista sus artículos en orden (`articles: ["1", "2"]`). Un título sin capítulos lista sus artículos directamente. Los grupos `kind: "disposiciones"` listan archivos de `disposiciones/` por su nombre; su `heading` es opcional (el preámbulo y la declaración no lo llevan). Los códigos tienen más niveles: `libro`, `seccion`, `titulo`, `capitulo` y `subcapitulo`, en ese orden, y cada uno puede faltar. En el Código Penal las secciones van dentro de los capítulos. |
| `headingsNote` | Qué valor tienen las sumillas de la norma, si hace falta decirlo. Ver «Sumillas». |
| `about` | Una nota corta para el lector sobre el texto que está leyendo, si hace falta. En la Ley 27444, con qué texto único ordenado coincide. |
| `numbering` | Otras numeraciones que tuvieron los mismos artículos: una clave por cada texto único ordenado que los renumeró, con `label` («TUO de 2019») y `title` (qué norma lo aprobó y hasta cuándo rigió). Los números van en `numbers`, en cada artículo. |
| `regulates` | Solo en un reglamento: la carpeta de la ley que desarrolla |
| `replaces` | La carpeta de la norma que esta reemplazó por completo. Ver «Una norma que reemplaza a otra». |
| `repealed` | Solo en una norma derogada: `from` (desde cuándo dejó de regir), `by` (la carpeta de la norma que la reemplazó) y `note` (en qué casos se sigue aplicando) |

Los epígrafes de títulos y capítulos (`heading`) se copian tal como están en el texto oficial vigente. Si la fuente los trae en mayúsculas, se escriben en minúsculas y con tildes. El Título Preliminar y el Título Final pueden no llevarlo. Si una reforma cambió el epígrafe, `note` dice qué norma lo hizo y cómo decía antes.

## `modificatorias.json`

Una entrada por cada norma que cambia el texto, con una clave corta que usan los artículos. La primera entrada, `original`, es el propio texto de 1993, para que la primera versión de cada artículo también tenga de dónde viene:

```json
"ley-31988": {
  "kind": "ley-reforma",
  "label": "Ley 31988",
  "title": "Restablece la bicameralidad en el Congreso",
  "published": "2024-03-20"
}
```

| Clave | Qué es |
|---|---|
| `kind` | `constitucion`, `codigo` o `ley` (el texto original), `ley-reforma`, `decreto-legislativo`, `decreto-ley`, `decreto-supremo`, `decreto-urgencia`, `resolucion-legislativa`, `sentencia-tc`, `ley-interpretativa` |
| `label` | Cómo se cita: «Ley 31988», «STC 00019-2021-PI/TC» |
| `title` | Resumen propio de Lege, corto. No es el título oficial de la norma. |
| `published` | Fecha de publicación en El Peruano |
| `approx` | `true` si la fecha de publicación está pendiente de verificar |

La clave se forma así: `ley-NNNNN`, `dleg-NNNN` (decreto legislativo), `dl-NNNNN` (decreto ley), `ds-NNN-AAAA-sector` (decreto supremo), `du-NNN-AAAA` (decreto de urgencia), `tc-EEEEE-AAAA` (número de expediente y año), y `original` para el primer texto de la ley.

## Una norma que reemplaza a otra: `correspondencias.json`

Cuando una norma deroga a otra y la reescribe entera, como el reglamento de 2024 de la Ley 29733 con el de 2013, los números ya no coinciden: el artículo 9 de uno no es una versión nueva del artículo 9 del otro. Por eso **cada norma tiene su propia carpeta**, con su texto completo, y no se mezclan en un solo historial. La nueva lleva `replaces`, la anterior lleva `repealed`, y `correspondencias.json`, en la carpeta de la nueva, dice de dónde viene cada artículo:

```json
{
  "norm": "ds-003-2013-jus",
  "provisions": {
    "art-10": { "change": "cambia", "from": ["art-16"], "note": "El plazo máximo para adecuarse a la revocación sube de 5 a 10 días." },
    "art-37": { "change": "nuevo", "note": "Crea el Oficial de Datos Personales y dice quién debe nombrarlo." }
  },
  "dropped": { "art-124": "El nuevo reglamento no trae esta regla." }
}
```

| Clave | Qué es |
|---|---|
| `norm` | La carpeta de la norma reemplazada |
| `provisions` | Una entrada por cada artículo y disposición de la norma nueva |
| `change` | `nuevo`: no tenía equivalente. `cambia`: la regla es distinta. `redaccion`: dice lo mismo, con otras palabras u otro orden. |
| `from` | Los `id` de los artículos (o incisos) de la norma anterior que trataban lo mismo |
| `note` | Qué cambió, en una o dos frases de Lege |
| `dropped` | Los artículos de la norma anterior que no tienen equivalente, y por qué |

Las correspondencias y sus notas son de Lege, no de la norma. El decreto que aprueba un reglamento (sus considerandos y sus propios artículos) no se incluye, solo el reglamento.

## Un artículo: `articulos/articulo-N.json`

```json
{
  "id": "art-90",
  "label": "Artículo 90",
  "heading": {
    "text": "Congreso de cámara única con ciento veinte miembros",
    "official": false
  },
  "versions": [ … ],
  "parts": [ … ],
  "notes": [ … ]
}
```

| Clave | Qué es |
|---|---|
| `id` | `art-N` (`art-2`, `art-7-a`). Es la base de los `id` de sus incisos. El archivo se llama igual: `articulo-7-a.json`, y su página `/constitucion/articulo-7-a/`. |
| `label` | «Artículo 90» |
| `heading` | La sumilla. Ver abajo. |
| `numbers` | El número que el artículo tuvo en otro texto oficial, si es distinto: `{ "ds-004-2019-jus": "248" }`. La clave está en `numbering`, en `norma.json`. |
| `versions` | Todas las versiones del texto del artículo, de la más antigua a la vigente. En un artículo con incisos, es el texto que va antes de ellos («Toda persona tiene derecho:»). Si el artículo empieza directamente con sus numerales (artículo 13 de la Ley 29733), no lleva `versions`; solo si una reforma cambió su sumilla las lleva, todas con `"text": []`, y cada una después de la primera con su `heading` (artículo 160 de la Ley 27444). |
| `parts` | Los incisos, cada uno con sus propias versiones. Un inciso puede tener a su vez `parts` (los literales del inciso 24 del artículo 2). |
| `closing` | El párrafo que va después de los incisos, si lo hay («No pueden someterse a referéndum…» en el artículo 32). Tiene sus propias versiones. `id`: `art-N-cierre`; `label`: «Párrafo final». |
| `notes` | Notas de Lege que no dependen de una versión (por ejemplo, una ley de interpretación auténtica). |

### Códigos

El Código Civil y el Código Procesal Civil se reformaron artículo por artículo durante décadas. Reglas que se agregan a las anteriores:

- Los numerales de sus artículos se llaman «Inciso» y son `parts` cuando la lista existe en todas las versiones del artículo. Si alguna versión no tiene lista (el artículo se derogó, o pasó de texto corrido a lista), todas las versiones van completas en `versions`.
- Los literales («a)», «b.») quedan como párrafos del inciso.
- Si una ley cambió la numeración, cada inciso sigue a su número; `note` dice a cuál pasó su contenido.
- El Código Procesal Civil parte del texto único ordenado de 1993, que rige desde el 28 de julio de 1993. Los cambios anteriores a esa fecha ya están en él. Los cambios que el propio Código hizo en el Código Civil llevan la norma `dleg-768`.
- Cuando el SPIJ no muestra la redacción anterior (el subcapítulo de expropiación, el artículo 1069 del Código Civil), la historia empieza en la primera versión conocida y su `note` lo dice.

El Nuevo Código Procesal Constitucional sigue las dos primeras reglas, pero sus sumillas sí son parte de la ley: el Congreso las aprobó con el texto.

### Código de los Niños y Adolescentes

Sigue las reglas de los códigos y sus sumillas son oficiales, con dos diferencias:

- Sus listas van por letras («a)», «b)»), así que las letras son `parts` («Inciso h», `art-75-inc-h`). Varias leyes cambiaron una sola letra.
- El Decreto Legislativo 1348 derogó los capítulos III, V y VI del título II del libro cuarto (artículos 183 a 192 y 200 a 228), pero se siguen aplicando hasta que el código nuevo llegue a cada distrito judicial. El SPIJ los marca como derogados; aquí siguen vigentes, con una nota en cada artículo. Cuando el calendario termine, se les agrega la versión vacía.

### Código Tributario

Sus sumillas son oficiales. La historia de cada artículo empieza con el Decreto Legislativo 816 (1996) y pasa por los textos únicos ordenados de 1999 y 2013, que conservan los números.

- El título preliminar no tiene artículos sino normas con números romanos. Cada una es un archivo de `disposiciones/` (`norma-vii.json`, «Norma VII»).
- Los `parts` son letras o números («Inciso b», «Numeral 4»), según la lista de cada artículo. Los artículos 118, 119 y 102-G van enteros porque sus listas están dentro de otras.
- Las disposiciones finales y transitorias llevan los números del texto único ordenado de 2013, que reunió las del código con las de las leyes que lo reformaron. La versión de cada una dice de qué norma viene.
- No se incluyen las tablas de infracciones y sanciones, que son un anexo.
- El Decreto Legislativo 1533 cambia el artículo 39, pero todavía no rige: el artículo tiene una nota.

### Ley General de Sociedades

Sus sumillas son oficiales, aunque la propia ley dice que son solo indicativas (primera disposición final).

- Los `parts` son números o letras («Numeral 3», «Inciso b»), según la lista de cada artículo. La segunda lista del artículo 188, que agregó el Decreto Legislativo 1332, va en su párrafo final.
- El título único de la sección primera del libro segundo no tiene nombre, así que sus artículos cuelgan de la sección.
- El SPIJ repite en el artículo 262-H el texto del 262-I. Aquí el 262-H lleva el texto de la Ley 28370, que lo incorporó.

### Ley 27444 y sus textos únicos ordenados

Un texto único ordenado (TUO) no cambia la ley: reúne en un solo texto lo que dicen la ley y sus reformas. La carpeta `ley-27444/` cuenta la historia de cada artículo desde la ley de 2001.

- Los artículos llevan el número de la ley, que es también el del TUO de 2026 (Decreto Supremo 006-2026-JUS). El TUO de 2019 (Decreto Supremo 004-2019-JUS) los había renumerado; ese número va en `numbers`.
- El texto es el de la ley y sus reformas. Si el TUO corrigió una remisión («artículo 112» por «artículo 123»), una nota lo dice.
- Los párrafos numerados («20.1») y las listas («5.») se llaman «Numeral». Lo que va debajo de un numeral («20.1.1», los literales y los párrafos sin número) queda como párrafos del mismo numeral. Los principios del artículo IV tienen un nivel más (`art-iv-inc-1-4`, «Numeral 1.4»).
- Si el párrafo inicial de un artículo aparece o desaparece con una reforma (artículo 236-A), todas las versiones van completas en `versions`.
- Los artículos 33 y 34 estuvieron derogados entre 2008 y 2016, mientras rigió la Ley del Silencio Administrativo: su historia tiene una versión vacía en el medio.

### Reglamentos del Congreso bicameral

Son tres normas separadas, aprobadas el mismo día: `reglamento-congreso/` (común a las dos cámaras), `reglamento-senado/` y `reglamento-camara-diputados/`. Sus sumillas son oficiales.

- Sus listas van por letras, que se llaman «Literal» (`art-2-inc-a`). Las listas numeradas dentro de un literal quedan como párrafos del literal. Si un artículo tiene dos listas (artículo 131 del reglamento de Diputados, 134 del Senado), va completo en `versions`.
- El Reglamento del Congreso rige desde el 27 de julio de 2026, salvo su primera disposición transitoria, que rige desde el día siguiente a su publicación.
- Los de las cámaras rigen desde el día siguiente a la publicación de los resultados de las Elecciones Generales 2026. Se toma la proclamación de diputados y senadores, publicada el 24 de junio de 2026, y la fecha lleva `approx: true` porque la norma no dice qué publicación cuenta.
- Cada cámara modifica su reglamento con una resolución legislativa propia (`kind`: `resolucion-legislativa`).

### Preámbulo, disposiciones y declaración

Los textos que no son artículos van en `disposiciones/`, con las mismas claves que un artículo. El `id` es igual al nombre del archivo y a su página: `disposicion-final-1` está en `disposiciones/disposicion-final-1.json` y en `/constitucion/disposicion-final-1/`. El `label` es el nombre completo («Primera disposición final y transitoria») y el texto no repite el rótulo «Primera.-». El preámbulo no lleva sumilla.

En las leyes ordinarias, el nombre del archivo sigue el nombre que la ley da a sus disposiciones: `disposicion-complementaria-final-1` («Primera disposición complementaria final»). La numeración es la oficial, aunque tenga saltos: la Ley 29733 pasa de la décima a la duodécima. La fórmula de promulgación y las firmas no se incluyen.

### Numerales

Cada ley nombra a su manera los elementos de sus listas. El `label` usa el nombre de la propia ley («Inciso 5» en la Constitución, «Numeral 5» o «Numeral 13.5» en la Ley 29733); el `id` siempre se forma con `-inc-` y el último número (`art-13-inc-5`).

En los reglamentos, los párrafos numerados («37.1») se llaman «Párrafo 37.1», como los llama la propia norma, y las listas que llevan dentro son párrafos de esa misma parte. Si el texto oficial repite un número (los dos 34.6 del Decreto Supremo 016-2024-JUS), el segundo lleva `-bis` en el `id` y «(repetido)» en el `label`. Los artículos con números romanos se llaman igual que los demás: `articulo-iii.json`, `art-iii`, «Artículo III».

Un cuadro dentro del texto se guarda como un párrafo por fila, con las columnas separadas por ` | `. La primera fila son los títulos.

Si una reforma convierte una lista en texto corrido (artículo 38 de la Ley 29733), todas las versiones van completas en `versions`, sin `parts`, para que se puedan comparar. Un artículo que una norma vuelve a publicar sin cambios no lleva una versión nueva, sino una nota (artículo 3 de la Ley 29733).

### Sumillas

El texto de la Constitución de 1993 no tiene sumillas: las que muestra el SPIJ son referenciales, puestas por el propio SPIJ. Por eso **las sumillas de la Constitución las escribe Lege**, con sus propias palabras, y no se copian las del SPIJ. Otras normas sí traen sumillas oficiales; en ese caso se copian tal como fueron promulgadas y solo cambian si una ley de reforma las cambia.

Las sumillas del Código Civil, del Código Procesal Civil y del Código Penal están en un punto intermedio: aparecen en las ediciones oficiales (la Ley 25362 lo autorizó), pero son referenciales. Se copian como oficiales (`official: true`) y `headingsNote`, en `norma.json`, lo explica al lector. Si el SPIJ solo muestra la sumilla en una versión posterior del artículo, se usa la misma para las anteriores. Si no muestra ninguna, la escribe Lege (`official: false`). Las del Código Procesal Penal sí son parte del texto promulgado.

La sumilla nueva va en una versión del artículo entero. Por eso, si una reforma cambió la sumilla de un artículo que empieza directamente en su inciso 1, todas sus versiones van completas en `versions`, sin `parts` (artículo 65 del Código Procesal Penal).

| Clave | Qué es |
|---|---|
| `text` | La sumilla de la primera versión del artículo |
| `official` | `true` si la sumilla es parte del texto oficial de la norma. `false` si la escribió Lege (toda la Constitución). |
| `note` | Nota de Lege sobre la sumilla, si hace falta |
| `checked` | Solo para sumillas oficiales: fecha en que se comparó con el SPIJ |

Cuando una reforma cambia lo que dice el artículo, la versión que la introduce lleva su propia sumilla: `"heading": "Nueva sumilla"`. Las versiones siguientes la heredan. Una sumilla de Lege describe el contenido en pocas palabras («Congreso de dos cámaras: Senado y Cámara de Diputados»); una sumilla oficial solo cambia si la ley de reforma la cambia.

Los artículos incorporados después de 1993 («7-A») también llevan sumilla de Lege.

### Versiones

```json
{
  "from": "2024-12-12",
  "norm": "ley-32188",
  "text": [
    "Primer párrafo.",
    "Segundo párrafo."
  ]
}
```

| Clave | Qué es |
|---|---|
| `from` | Desde cuándo rige esta versión (`AAAA-MM-DD`). Normalmente el día siguiente a la publicación en El Peruano; puede ser otra fecha si la norma lo dice. Si la norma remite a unas elecciones sin fijar un día (leyes 29402 y 31988), se toma el día de la votación y la `note` lo explica. Si la ley original entró en vigencia por partes, cada artículo lleva su propia fecha; si solo lo hizo un párrafo, el artículo lleva la primera fecha y una nota. |
| `norm` | Clave en `modificatorias.json` de la norma que introdujo esta versión |
| `text` | Un elemento por párrafo, copiado literalmente. Sin el rótulo «Artículo N.-». Los incisos sí llevan su número al inicio («5. A solicitar…»), tal como aparece en el texto oficial. |
| `approx` | `true` si `from` está pendiente de verificar. El sitio muestra «≈». |
| `status` | `void`: la norma fue declarada inconstitucional o no surtió efectos; la versión se conserva en el historial pero no cuenta como reforma. `restored`: vuelve el texto anterior. `replaced`: la norma sustituyó la disposición entera por otra sobre una materia distinta, conservando el número; el sitio no compara palabra por palabra con el texto anterior. Se usa en el Capítulo XIV, que la Ley 27680 reemplazó completo en 2002, y en los incisos que cambian de materia cuando una reforma renumera la lista (artículos 101, 102, 154, 155 y 203). En ese caso, la `note` dice a qué número pasó el inciso anterior. También se usa cuando la redacción es nueva de principio a fin y compararla no ayuda (artículo 38 de la Ley 29733). |
| `note` | Nota de Lege sobre esta versión, en sus propias palabras. Nunca se copian las notas ni remisiones del SPIJ. |
| `heading` | Solo si con esta versión cambia la sumilla |
| `checked` | Fecha en que se verificó la versión: el texto contra el SPIJ y la fecha contra El Peruano |

Cuando un artículo o inciso se incorpora después de 1993, su primera versión es la de la norma que lo creó (`from` posterior a 1993). Cuando se deroga, la última versión lleva `"text": []` y una `note`.

Cuando, en el texto original, un artículo tiene incisos seguidos de un párrafo de cierre, ese párrafo va en `closing`, no en el último inciso ni en `versions`.

### Capítulo XIV: disposiciones sustituidas

La Ley 27680 (2002) reemplazó todo el Capítulo XIV (artículos 188 a 199) con un texto nuevo que reutiliza los números para otras materias. Cada artículo conserva una sola línea de tiempo: su primera versión es el texto de 1993 y la de 2002 lleva `"status": "replaced"`, su propia sumilla (`heading`) y una `note` que lo explica. Las reformas posteriores a 2002 siguen como versiones normales. El SPIJ solo muestra el capítulo reemplazado, así que los textos de 1993 siguen la edición de El Peruano del 30 de diciembre de 1993, con la que se cotejaron palabra por palabra.

Los incisos con sub-numerales (los numerales 1 a 5 dentro del inciso 5 del artículo 2) quedan como párrafos del inciso; solo los literales del inciso 24 son `parts` propias, porque cambian por separado.

### Notas

```json
"notes": [
  { "kind": "interpretacion-autentica", "norm": "ley-26657", "text": "…" }
]
```

`kind` puede ser `interpretacion-autentica` o `nota`. El texto es siempre de Lege.

## Identificadores estables

Los `id` (`art-2`, `art-2-inc-24-a`, `titulo-1-cap-2`) forman las direcciones del sitio (`/constitucion/articulo-2/`, `#art-2-inc-24-a`) y los enlaces que la gente comparte. Por eso **un `id` publicado no cambia nunca**:

- Se forman siempre igual: `art-N` para el artículo (`art-7-a` para el 7-A), `-inc-N` para el inciso y `-L` para el literal (`art-2-inc-24-a`), en minúsculas y con guiones.
- Si un artículo o inciso se deroga, conserva su `id` y su archivo; su última versión lleva `"text": []`.
- El `id` sigue al número, no a la materia. Si una reforma renumera una lista, cada inciso conserva el `id` de su número y una `note` explica qué cambió de lugar.
- Un `id` derogado no se reutiliza para otra disposición.

La exportación a Akoma Ntoso (estándar OASIS LegalDocML) deriva sus identificadores (`eId`) de estos, sin cambiarlos. Por ejemplo, `art-2` → `art_2`, `art-2-inc-1` → `art_2__para_1`, `art-2-inc-24-a` → `art_2__para_24__point_a`, `art-32-cierre` → `art_32__wrapUp`.

## Fuentes y verificación

- El **SPIJ** (Sistema Peruano de Información Jurídica, Ministerio de Justicia y Derechos Humanos) tiene la última palabra sobre el texto. A veces una norma no se publica completa en El Peruano y su texto íntegro solo está en el SPIJ.
- **El Peruano** se usa para las fechas de publicación y como contraste del texto.
- Una versión se da por verificada cuando su texto coincide con el SPIJ y su fecha con El Peruano; entonces se agrega `checked`.
- Las notas y remisiones del SPIJ sirven para ubicar las reformas, pero no se copian: las notas de Lege son propias.
- Una fecha que no se ha podido confirmar lleva `approx: true` hasta que alguien la verifique.

## Comprobar los datos

```
node scripts/validar.mjs
```

Revisa que cada archivo siga este formato: fechas válidas y en orden, normas que existen en `modificatorias.json`, `id` coherentes y artículos listados en `norma.json`. Se ejecuta también en cada cambio.
