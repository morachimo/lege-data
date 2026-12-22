# Lege · datos

Los textos legales que publica [Lege](https://lege.pe): las leyes principales del Perú, con el historial de versiones de cada artículo. El piloto es la Constitución Política del Perú de 1993.

Este repositorio solo tiene datos. El sitio web se genera a partir de ellos en un repositorio aparte; cada cambio aquí vuelve a publicar el sitio automáticamente.

## Archivos

Cada carpeta con un archivo `norma.json` es una ley, y se llama igual que su dirección en el sitio: `constitucion/` es [lege.pe/constitucion](https://lege.pe/constitucion/).

| Archivo | Contenido |
|---|---|
| `<ley>/norma.json` | El nombre de la ley, sus fechas y su estructura: libros, títulos y capítulos. |
| `<ley>/modificatorias.json` | Las normas que la han modificado: leyes, decretos, sentencias del Tribunal Constitucional. |
| `<ley>/articulos/` | Un archivo por artículo, con cada versión desde el texto original. |
| `<ley>/disposiciones/` | Lo que no es un artículo: el preámbulo y las disposiciones finales y transitorias. |
| `<ley>/correspondencias.json` | Solo si la norma reemplazó por completo a otra: de dónde viene cada artículo y qué cambió. |
| `particularidades/` | Lo propio de algunas leyes: cómo se llaman sus listas, qué no se incluye, de dónde sale un texto. |

La lista de las leyes, con sus nombres, está en la portada de [Lege](https://lege.pe).

El formato está descrito en [FORMATO.md](FORMATO.md). Todavía puede cambiar mientras se termina el piloto.

## Fuentes

- El **SPIJ** (Sistema Peruano de Información Jurídica, Ministerio de Justicia y Derechos Humanos) tiene la última palabra sobre el texto: de ahí se toman los textos.
- **El Peruano** se usa para las fechas de publicación y como contraste.
- Las fechas de vigencia marcadas como aproximadas (`"approx": true`, «≈» en el sitio) están pendientes de verificar.
- Las notas y anotaciones son de Lege; no se copian las remisiones del SPIJ.

## ¿Encontraste un error?

[Abre un issue](../../issues/new) indicando el artículo, qué dice el texto y qué debería decir, con la fuente si la tienes.

## Licencia

[CC0 1.0](LICENSE): puedes copiar, modificar y reutilizar estos datos para cualquier fin, sin pedir permiso ni citar la fuente. Los textos oficiales de las normas no están protegidos por derecho de autor en el Perú ([Decreto Legislativo 822, art. 9]([url](https://lege.pe/dleg-822/articulo-9/#art-9-inc-b))).
