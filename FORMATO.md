# Formato de los datos

Cada ley vive en su propia carpeta. La Constitución está en `constitucion/`:

```
constitucion/
  obra.json            datos de la norma y su estructura (títulos y capítulos)
  normas.json          las normas que la modifican: leyes de reforma, sentencias del TC, leyes interpretativas
  articulos/
    articulo-1.json    un archivo por artículo, con sus incisos y todas sus versiones
    articulo-2.json
    ...
```

Un archivo por artículo hace que cada corrección sea un cambio pequeño y fácil de revisar, y que cada artículo coincida con su página en el sitio (`/constitucion/articulo-N/`).

Las claves están en inglés porque las lee el código del sitio; los textos están en castellano.

## `obra.json`

| Clave | Qué es |
|---|---|
| `title`, `subtitle` | «Constitución Política del Perú», «de 1993» |
| `published` | Fecha de publicación en El Peruano |
| `inForce` | Fecha de entrada en vigencia del texto original |
| `structure` | Títulos (`kind: "titulo"`) con sus capítulos (`kind: "capitulo"`). Cada capítulo lista sus artículos en orden (`articles: ["1", "2"]`). Un título sin capítulos lista sus artículos directamente. |

Los epígrafes de títulos y capítulos (`heading`) se copian tal como están en el texto oficial.

## `normas.json`

Una entrada por norma, con una clave corta que usan los artículos:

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
| `kind` | `constitucion` (el texto original), `ley-reforma`, `sentencia-tc`, `ley-interpretativa` |
| `label` | Cómo se cita: «Ley 31988», «STC 00019-2021-PI/TC» |
| `title` | Resumen propio de Lege, corto. No es el título oficial de la norma. |
| `published` | Fecha de publicación en El Peruano |
| `approx` | `true` si la fecha de publicación está pendiente de verificar |

La clave se forma así: `ley-NNNNN`, `tc-EEEEE-AAAA` (número de expediente y año), y `original` para el texto de 1993.

## Un artículo: `articulos/articulo-N.json`

```json
{
  "id": "art-90",
  "label": "Artículo 90",
  "heading": {
    "text": "Unicameralidad",
    "official": true,
    "note": "La Ley 31988 reemplazó el texto del artículo sin cambiar la sumilla, que se conserva tal como fue promulgada."
  },
  "versions": [ … ],
  "parts": [ … ],
  "notes": [ … ]
}
```

| Clave | Qué es |
|---|---|
| `id` | `art-N` (`art-2`, `art-200`). Es la base de los `id` de sus incisos. |
| `label` | «Artículo 90» |
| `heading` | La sumilla. Ver abajo. |
| `versions` | Todas las versiones del texto del artículo, de la más antigua a la vigente. En un artículo con incisos, es el texto que va antes de ellos («Toda persona tiene derecho:»). |
| `parts` | Los incisos, cada uno con sus propias versiones. Un inciso puede tener a su vez `parts` (los literales del inciso 24 del artículo 2). |
| `notes` | Notas de Lege que no dependen de una versión (por ejemplo, una ley de interpretación auténtica). |

### Sumillas

La sumilla es parte del texto oficial y se conserva **exactamente como fue promulgada**. Si una ley de reforma cambia el texto pero no dice nada de la sumilla, la sumilla se queda igual, aunque ya no coincida con el texto.

| Clave | Qué es |
|---|---|
| `text` | La sumilla tal como está en el texto oficial |
| `official` | `true` si la sumilla es parte del texto oficial. `false` si la puso Lege porque el original no tiene (se mostrará distinta). |
| `note` | Nota de Lege sobre la sumilla, por ejemplo cuando una reforma la dejó desfasada |
| `checked` | Fecha en que se comparó con el SPIJ. Si falta, el sitio marca la sumilla como «por verificar» cuando tiene `note`. |

Si una ley de reforma **sí** cambia la sumilla, la nueva va en esa versión: `"heading": "Nueva sumilla"`. Las versiones siguientes la heredan.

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
| `from` | Desde cuándo rige esta versión (`AAAA-MM-DD`). Normalmente el día siguiente a la publicación en El Peruano; puede ser otra fecha si la norma lo dice. |
| `norm` | Clave en `normas.json` de la norma que introdujo esta versión |
| `text` | Un elemento por párrafo, copiado literalmente. Sin el rótulo «Artículo N.-». Los incisos sí llevan su número al inicio («5. A solicitar…»), tal como aparece en el texto oficial. |
| `approx` | `true` si `from` está pendiente de verificar. El sitio muestra «≈». |
| `status` | `void`: la norma fue declarada inconstitucional o no surtió efectos; la versión se conserva en el historial pero no cuenta como reforma. `restored`: vuelve el texto anterior. |
| `note` | Nota de Lege sobre esta versión, en sus propias palabras. Nunca se copian las notas ni remisiones del SPIJ. |
| `heading` | Solo si esta norma cambió la sumilla |
| `checked` | Fecha en que se verificó la versión: el texto contra el SPIJ y la fecha contra El Peruano |

Cuando un inciso se incorpora después de 1993, su primera versión es la de la norma que lo creó. Cuando un inciso o artículo se deroga, la última versión lleva `"text": []` y una `note`.

### Notas

```json
"notes": [
  { "kind": "interpretacion-autentica", "norm": "ley-26657", "text": "…" }
]
```

`kind` puede ser `interpretacion-autentica` o `nota`. El texto es siempre de Lege.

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

Revisa que cada archivo siga este formato: fechas válidas y en orden, normas que existen en `normas.json`, `id` coherentes y artículos listados en `obra.json`. Se ejecuta también en cada cambio.
