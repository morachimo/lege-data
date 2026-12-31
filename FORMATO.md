# Formato de los datos

Cada ley vive en su propia carpeta, que se llama igual que su dirección en el sitio: `constitucion/`, `ley-29733/`, `codigo-civil/`. Todas siguen el mismo formato; lo propio de una ley (cómo se llaman sus listas, qué no se incluye, de dónde sale un texto) está en [`particularidades/`](particularidades), en un archivo con el nombre de su carpeta. El de los tres reglamentos del Congreso es uno solo. Este es el de la Constitución:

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
| `annexes` | Los anexos en PDF, si los hay. Ver [Anexos](#anexos). |
| `numbering` | Otras numeraciones que tuvieron los mismos artículos: una clave por cada texto único ordenado que los renumeró, con `label` («TUO de 2019») y `title` (qué norma lo aprobó y hasta cuándo rigió). Los números van en `numbers`, en cada artículo. `present: true` si esa numeración sigue vigente y el sitio debe decir «es el artículo» en lugar de «era». |
| `regulates` | Solo en un reglamento: la carpeta de la ley que desarrolla |
| `replaces` | La carpeta de la norma que esta reemplazó por completo. Ver «Una norma que reemplaza a otra». |
| `repealed` | Solo en una norma derogada: `from` (desde cuándo dejó de regir), `by` (la carpeta de la norma que la reemplazó) y `note` (en qué casos se sigue aplicando) |

Los epígrafes de títulos y capítulos (`heading`) se copian tal como están en el texto oficial vigente. Si la fuente los trae en mayúsculas, se escriben en minúsculas y con tildes. El Título Preliminar y el Título Final pueden no llevarlo. Si una reforma cambió el epígrafe, `note` dice qué norma lo hizo y cómo decía antes.

## Anexos

El PDF oficial de un anexo va en `<carpeta>/anexos/`, tal como se publicó, y se declara en `annexes` de `norma.json`:

```json
{
  "id": "formularios-01-02",
  "name": "Formularios 01 y 02",
  "title": "Formularios 01 y 02: notificación de accidentes de trabajo…",
  "file": "formularios-01-02.pdf",
  "source": { "label": "SPIJ, con las páginas de El Peruano del 25 de abril de 2012", "url": "https://spij.minjus.gob.pe/…" },
  "until": "2014-11-01",
  "norm": "ds-012-2014-tr"
}
```

| Clave | Qué es |
|---|---|
| `name`, `title` | El nombre corto (para el botón de la ley) y el título completo |
| `file` | El archivo dentro de `anexos/` |
| `source` | De dónde salió el PDF. Siempre se cita |
| `note` | Algo que el lector deba saber antes de abrirlo, si hace falta |
| `until`, `norm` | Solo si quedó sin efecto: el primer día en que ya no rige y la norma que lo dispuso |

Los formularios en blanco quedan en PDF. Un anexo vigente que sea texto o tablas puede además tener una versión en HTML; su formato se definirá con el primero.

## `revisado.json`

Un solo archivo en la raíz: `{ "elPeruano": "2026-12-31" }`. Es el último día que cubre la revisión de El Peruano (lunes y jueves). El sitio muestra esa fecha en cada artículo, salvo en las normas derogadas. Solo se cambia cuando una revisión terminó; si falla, se queda como estaba. No es lo mismo que `checked` en `norma.json`, que es el último día en que se comparó toda una ley con la fuente.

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

### Preámbulo, disposiciones y declaración

Los textos que no son artículos van en `disposiciones/`, con las mismas claves que un artículo. El `id` es igual al nombre del archivo y a su página: `disposicion-final-1` está en `disposiciones/disposicion-final-1.json` y en `/constitucion/disposicion-final-1/`. El `label` es el nombre completo («Primera disposición final y transitoria») y el texto no repite el rótulo «Primera.-». El preámbulo no lleva sumilla.

En las leyes ordinarias, el nombre del archivo sigue el nombre que la ley da a sus disposiciones: `disposicion-complementaria-final-1` («Primera disposición complementaria final»). La numeración es la oficial, aunque tenga saltos: la Ley 29733 pasa de la décima a la duodécima. La fórmula de promulgación y las firmas no se incluyen.

### Numerales

Cada ley nombra a su manera los elementos de sus listas. El `label` usa el nombre de la propia ley («Inciso 5» en la Constitución, «Numeral 5» o «Numeral 13.5» en la Ley 29733); el `id` siempre se forma con `-inc-` y el último número (`art-13-inc-5`).

En los reglamentos, los párrafos numerados («37.1») se llaman «Párrafo 37.1», como los llama la propia norma, y las listas que llevan dentro son párrafos de esa misma parte. Si esos párrafos vuelven a numerarse dentro de un literal, el `id` cuelga del literal: los «1.1» a «1.4» bajo el literal b) del párrafo 56.4 del Decreto Supremo 002-2014-MIMP son `art-56-inc-4-b-1` a `art-56-inc-4-b-4`. Si el texto oficial repite un número (los dos 34.6 del Decreto Supremo 016-2024-JUS), el segundo lleva `-bis` en el `id` y «(repetido)» en el `label`. Los artículos con números romanos se llaman igual que los demás: `articulo-iii.json`, `art-iii`, «Artículo III».

Un cuadro dentro del texto se guarda como un párrafo por fila, con las columnas separadas por ` | `. La primera fila son los títulos, salvo que traiga un porcentaje: entonces es un cuadro sin títulos. Si una celda tiene varios párrafos o viñetas, se separan con un salto de línea (`\n`) dentro de la celda.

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
| `status` | `void`: la norma fue declarada inconstitucional o no surtió efectos; la versión se conserva en el historial pero no cuenta como reforma. `restored`: vuelve el texto anterior. `replaced`: la norma sustituyó la disposición entera por otra sobre una materia distinta, conservando el número; el sitio no compara palabra por palabra con el texto anterior. Se usa en el Capítulo XIV, que la Ley 27680 reemplazó completo en 2002, y en los incisos que cambian de materia cuando una reforma renumera la lista (artículos 101, 102, 154, 155 y 203). En ese caso, la `note` dice a qué número pasó el inciso anterior. También se usa cuando la redacción es nueva de principio a fin y compararla no ayuda (artículo 38 de la Ley 29733). `renumbered`: un texto único ordenado cambió la numeración o una errata, no la regla; no cuenta como reforma. |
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

Los `id` (`art-2`, `art-2-inc-24-a`, `titulo-1-cap-2`) forman las direcciones del sitio (`/constitucion/articulo-2/`, `#inc-24-a`) y los enlaces que la gente comparte. Por eso **un `id` publicado no cambia nunca**:

- En la página de un artículo, el ancla omite el `id` del artículo, que ya está en la dirección: `art-2-inc-24-a` es `/constitucion/articulo-2/#inc-24-a`, y `art-32-cierre` es `/constitucion/articulo-32/#cierre`. En el texto completo se usa el `id` entero (`/constitucion/#art-2-inc-24-a`), porque ahí debe ser único. Los enlaces antiguos con el `id` entero en la página del artículo siguen funcionando.
- Se forman siempre igual: `art-N` para el artículo (`art-7-a` para el 7-A), `-inc-N` para el inciso y `-L` para el literal (`art-2-inc-24-a`), en minúsculas y con guiones.
- Los literales y numerales que son párrafos del texto, sin `parts` propias, no llevan `id` en los datos: el sitio se lo da al mostrarlos, a partir de la letra o el número que ya está escrito. En un artículo es `art-8-inc-a` (para no confundirlo con el artículo 8-A, `art-8-a`); dentro de un inciso, `art-9-inc-2-a`; si el mismo texto repite la letra en otra lista, `art-11-inc-a-bis`.
- Si un artículo o inciso se deroga, conserva su `id` y su archivo; su última versión lleva `"text": []`.
- El `id` sigue al número, no a la materia. Si una reforma renumera una lista, cada inciso conserva el `id` de su número y una `note` explica qué cambió de lugar.
- Un `id` derogado no se reutiliza para otra disposición.

El sitio publica también cada ley en Akoma Ntoso (estándar OASIS LegalDocML), y sus identificadores (`eId`) salen de estos y de los rótulos (`label`), según la convención de nombres del estándar: `art-2` → `art_2`, `art-7-a` → `art_7A`, `art-2-inc-1` → `art_2__para_1`, `art-2-inc-24-a` → `art_2__para_24__point_a`, `art-32-cierre` → `art_32__wrapup`. Un numeral con el número del artículo lo conserva: «Numeral 13.5» → `art_13__para_13-5`. Tampoco cambian una vez publicados, así que no conviene cambiar el número de un `label`.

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
