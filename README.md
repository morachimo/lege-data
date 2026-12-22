# Lege · datos

Los textos legales que publica [Lege](https://lege.pe): las leyes principales del Perú, con el historial de versiones de cada artículo. El piloto es la Constitución Política del Perú de 1993.

Este repositorio solo tiene datos. El sitio web se genera a partir de ellos en un repositorio aparte; cada cambio aquí vuelve a publicar el sitio automáticamente.

## Archivos

| Archivo | Contenido |
|---|---|
| `constitucion/norma.json` | Constitución Política del Perú de 1993: datos generales, títulos y capítulos. |
| `constitucion/modificatorias.json` | Las normas que la han modificado (leyes de reforma, sentencias del Tribunal Constitucional, leyes interpretativas). |
| `constitucion/articulos/` | Un archivo por artículo, con sus incisos y cada versión desde el texto original. |
| `constitucion/disposiciones/` | El preámbulo, las disposiciones finales, transitorias y especiales, y la declaración. |
| `dleg-1044/` | Ley de Represión de la Competencia Desleal (Decreto Legislativo 1044, de 2008): 59 artículos y sus disposiciones. |
| `ley-29733/` | Ley de Protección de Datos Personales (2011), con los mismos archivos. |
| `dleg-1034/` | Ley de Represión de Conductas Anticompetitivas (Decreto Legislativo 1034, de 2008): 52 artículos y sus disposiciones. |
| `ds-016-2024-jus/` | El reglamento vigente de esa ley. `correspondencias.json` dice de dónde viene cada artículo y qué cambió. |
| `ds-003-2013-jus/` | El reglamento anterior, derogado desde el 30 de marzo de 2025. |
| `dleg-822/` | Ley sobre el Derecho de Autor (Decreto Legislativo 822, de 1996): 228 artículos y sus disposiciones. |
| `codigo-civil/` | Código Civil (Decreto Legislativo 295, de 1984): 2,149 artículos. |
| `codigo-procesal-civil/` | Código Procesal Civil (Decreto Legislativo 768, texto único ordenado de 1993): 872 artículos y sus disposiciones. |
| `codigo-penal/` | Código Penal (Decreto Legislativo 635, de 1991): 663 artículos y sus disposiciones. |
| `codigo-procesal-penal/` | Código Procesal Penal (Decreto Legislativo 957, de 2004): 600 artículos y sus disposiciones. |
| `codigo-procesal-constitucional/` | Nuevo Código Procesal Constitucional (Ley 31307, de 2021): 134 artículos y sus disposiciones. |
| `codigo-ninos-adolescentes/` | Código de los Niños y Adolescentes (Ley 27337, de 2000): 281 artículos y sus disposiciones. |
| `ley-27444/` | Ley del Procedimiento Administrativo General (2001): 275 artículos y sus disposiciones, con los números del texto único ordenado de 2026. |
| `codigo-tributario/` | Código Tributario (Decreto Legislativo 816, de 1996; texto único ordenado de 2013): 219 artículos, las 16 normas de su título preliminar y sus disposiciones finales y transitorias. |
| `ley-general-sociedades/` | Ley General de Sociedades (Ley 26887, de 1997): 461 artículos y sus disposiciones finales y transitorias. |
| `reglamento-congreso/` | Reglamento del Congreso de la República (2025), común a las dos cámaras: 166 artículos y sus disposiciones. |
| `reglamento-senado/` | Reglamento del Senado (2025): 204 artículos y sus disposiciones. |
| `reglamento-camara-diputados/` | Reglamento de la Cámara de Diputados (2025): 197 artículos y sus disposiciones. |

El formato está descrito en [FORMATO.md](FORMATO.md). Todavía puede cambiar mientras se termina el piloto.

## Fuentes

- El **SPIJ** (Sistema Peruano de Información Jurídica, Ministerio de Justicia y Derechos Humanos) tiene la última palabra sobre el texto: de ahí se toman los textos.
- **El Peruano** se usa para las fechas de publicación y como contraste.
- Las fechas de vigencia marcadas como aproximadas (`"approx": true`, «≈» en el sitio) están pendientes de verificar.
- Las notas y anotaciones son de Lege; no se copian las remisiones del SPIJ.

## ¿Encontraste un error?

[Abre un issue](../../issues/new) indicando el artículo, qué dice el texto y qué debería decir, con la fuente si la tienes.

## Licencia

[CC0 1.0](LICENSE): puedes copiar, modificar y reutilizar estos datos para cualquier fin, sin pedir permiso ni citar la fuente. Los textos oficiales de las normas no están protegidos por derecho de autor en el Perú (Decreto Legislativo 822, art. 9).
