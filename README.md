<p><a href="https://lege.pe"><img src=".github/lege.svg" alt="Lege" width="208"></a></p>

# Lege · datos

Las leyes principales del Perú en JSON, con el historial de versiones de cada artículo. Son los textos que publica [Lege](https://lege.pe), donde está también la [lista de las leyes](https://lege.pe).

Son datos libres ([CC0](LICENSE)). No son una publicación oficial. El nombre y el logo de Lege no forman parte de esa dedicación.

## Cómo usar los datos

- **Todos los textos:** descarga el [repositorio completo](https://github.com/morachimo/lege-data/archive/refs/heads/main.zip) o clónalo.
- **Una ley o un artículo:** usa la [API](https://lege.pe/api/), gratuita y sin registro. Da los mismos textos en JSON y en XML (Akoma Ntoso), y sus direcciones no cambian:

```sh
curl https://lege.pe/api/leyes.json                         # la lista de las leyes
curl https://lege.pe/api/constitucion/articulo-90.json      # un artículo, con todas sus versiones
curl https://lege.pe/api/constitucion/articulo-90.xml       # lo mismo en Akoma Ntoso
```

## Cómo están organizados

Cada carpeta con un archivo `norma.json` es una ley, y se llama igual que su dirección en el sitio: `constitucion/` es [lege.pe/constitucion](https://lege.pe/constitucion/).

| Archivo | Contenido |
|---|---|
| `revisado.json` | Hasta qué día se revisó El Peruano en busca de cambios. Vale para todas las leyes. |
| `<ley>/norma.json` | El nombre de la ley, sus fechas y su estructura: libros, títulos y capítulos. |
| `<ley>/modificatorias.json` | Las normas que la han modificado: leyes, decretos, sentencias del Tribunal Constitucional. |
| `<ley>/articulos/` | Un archivo por artículo, con cada versión de su texto. |
| `<ley>/disposiciones/` | Lo que no es un artículo: el preámbulo y las disposiciones finales y transitorias. |
| `<ley>/correspondencias.json` | Solo si la norma reemplazó por completo a otra: de dónde viene cada artículo y qué cambió. |
| `particularidades/` | Lo propio de algunas leyes: cómo se llaman sus listas, qué no se incluye, de dónde sale un texto. |
| `scripts/` | La comprobación del formato, la revisión diaria de El Peruano y el aviso a los buscadores. |

Cada versión de un artículo dice desde cuándo rige (`from`), qué norma la introdujo (`norm`) y qué texto tenía (`text`, un elemento por párrafo). Esta es una del artículo 90 de la Constitución, abreviada:

```json
{
  "from": "2026-04-12",
  "norm": "ley-31988",
  "text": [
    "El Poder Legislativo reside en el Congreso de la República, el cual está conformado por el Senado y la Cámara de Diputados.",
    "…"
  ]
}
```

El formato completo está en [FORMATO.md](FORMATO.md). Los identificadores publicados (`art-90`, `art-2-inc-24-a`) no cambian nunca.

## De dónde salen

- Del **SPIJ** (Sistema Peruano de Información Jurídica, Ministerio de Justicia y Derechos Humanos) se toman el texto y la historia de cada ley cuando se agrega a Lege.
- De **El Peruano**, el diario oficial, se toman los cambios posteriores, sin esperar al SPIJ, y las fechas de publicación. Unos 30 días después, cada cambio se compara con el SPIJ. Si difieren, decide el PDF de El Peruano, salvo que el SPIJ traiga un texto que El Peruano no publicó completo.
- Un programa lee El Peruano todos los días (`scripts/vigilar.mjs`) y deja en la rama [`vigilancia`](../../tree/vigilancia) las normas que mencionan una ley de Lege. Cada una se revisa antes de cambiar un texto.
- Las fechas de vigencia marcadas como aproximadas (`"approx": true`, «≈» en el sitio) están pendientes de verificar.
- Las notas son de Lege; no se copian las remisiones del SPIJ. Las sumillas con `"official": false` también las escribió Lege y no forman parte de la ley.
- `checked`, en `norma.json`, es el último día en que se comparó toda la ley con la fuente.

La página [Proyecto](https://lege.pe/proyecto/) explica cómo se procesan y se revisan los textos, y qué parte se hace con inteligencia artificial.

## ¿Encontraste un error?

[Abre un issue](../../issues/new) indicando la ley y el artículo, qué dice el texto y qué debería decir, con la fuente si la tienes. También puedes usar el enlace «Reportar un error» que está en la página de cada artículo.

Si prefieres proponer la corrección, edita el archivo del artículo y abre un *pull request* que diga de qué fuente sale el cambio. Para comprobar el formato antes de enviarlo (requiere Node, sin nada más que instalar):

```sh
node scripts/validar.mjs
```

## Qué pasa con cada cambio

GitHub comprueba el formato en cada *pull request*. Cuando el cambio llega a `main`, el sitio y la API se vuelven a publicar solos, y se avisa a Bing y a otros buscadores qué páginas cambiaron.

## Licencia

[CC0 1.0](LICENSE): puedes copiar, modificar y reutilizar estos datos para cualquier fin, sin pedir permiso ni citar la fuente. Los textos oficiales de las normas no están protegidos por derecho de autor en el Perú ([Decreto Legislativo 822, art. 9](https://lege.pe/dleg-822/articulo-9/#inc-b)).
