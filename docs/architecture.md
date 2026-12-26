# Arquitectura

## Visión General

MEL es una aplicación web construida con **Astro** en modo **SSR** (`output: 'server'`, adapter `@astrojs/vercel`). No existe backend propio ni base de datos convencional: cada página que requiere datos ejecuta un `fetch` a una hoja pública de Google Sheets en su frontmatter (en el servidor, durante cada request) y genera HTML estático poblado. El navegador recibe la página lista para renderizar; el JavaScript de cliente (vanilla) añade la interactividad (filtros, conmutación de vistas, Google Maps, overlays SPA y animaciones).

```
Google Sheets (gviz JSON) ──fetch SSR──▶ Frontmatter Astro ──▶ HTML Servido
Google Drive (imágenes)  ──thumbnail──▶ <img referrerpolicy="no-referrer">
Google Maps JS API       ──script────▶ Vista Mapa (cliente)
```

La navegación interna entre páginas utiliza el `ClientRouter` de Astro (View Transitions), salvando excepciones deliberadas que ejecutan recargas duras para mantener transiciones limpias (ver `decisions.md`).

---

## Fuente de Datos: Hoja de Google Sheets

> **Toda la capa de datos vive en `src/lib/mel.ts`.** Ninguna página vuelve a
> declarar el `SHEET_ID`, ni parsea el JSON-P, ni mapea columnas por su cuenta.
> Estuvo copiada en las tres páginas que leen la hoja y el copiar-y-pegar ya
> había metido un typo (`notesArchivo`); ver **D-153**.
>
> | Función | Para qué |
> |---|---|
> | `sheetUrl(hoja?)` | La URL del endpoint `gviz` |
> | `fetchSheetRows(hoja?)` | Filas crudas. Absorbe el fallo de red y devuelve `[]` |
> | `fetchEvents()` | El archivo entero, agrupado y en orden cronológico |
> | `mapSheetRow(c)` | Una fila → objeto (el mapa de columnas de abajo) |
> | `extractDriveImage(url, ancho)` | Enlace de Drive → endpoint de miniatura |
> | `parseDateToNumber` · `formatFechaDMY` · `getYear` | Fechas de la hoja |
> | `escHtml` | Escape para `innerHTML` |

`SHEET_ID = 1buzisIlDkCo2Rj5BYZh5-JKrAYSo3RSuBXYmJVGYT0E`

Se consulta mediante el endpoint `gviz`:
`https://docs.google.com/spreadsheets/d/{SHEET_ID}/gviz/tq?tqx=out:json[&sheet=NOMBRE]`

La respuesta es una cadena JSONP que se parsea mediante regex (`google\.visualization\.Query\.setResponse\((…)\);`) y se transforma en objetos JSON estructurados.

**Los scripts de cliente NO pueden importar de `src/lib/mel.ts`.** El script de
la home y el de la ficha llevan `define:vars`, lo que en Astro implica que son
scripts **inline**, y un script inline no pasa por Vite: un `import` ahí se queda
como texto literal y revienta en el navegador (comprobado, no supuesto). Por eso
el script de `index.astro` conserva sus propias copias de `extractDriveImage`,
`escHtml`, `formatFechaDMY`, `getYear` y `parseDateToNumber`, y por eso la
tarjeta de galería existe dos veces. Si algo tiene que cruzar al cliente, la vía
es **calcularlo en el servidor y pasarlo por `define:vars`** — así se arregló la
precarga de la foto del vecino en la ficha (D-155).

### Pestaña Principal (Archivo de Eventos)

Cada **fila = una imagen** de un evento. Columnas mapeadas (índice → campo):

| Índice | Campo | Descripción |
| --- | --- | --- |
| 0 | `evento` | Nombre del evento |
| 2 | `urlDrive` | Enlace a la imagen en Google Drive |
| 3 | `fecha` | `d/m/aaaa` (extraído del formato `.f` si está disponible) |
| 4 | `lugar` | Sala/Recinto ("Desconocido" = sin dato) |
| 5 | `localidad` | Municipio / Ciudad |
| 6 | `coordenadas` | Coordenadas DMS o enlace de Google Maps |
| 7 | `artistas` | Lista de artistas, separados por comas. Solo el nombre con el que firma cada uno en ese cartel, sin «aka»; los alias, en la pestaña «Glosario Artistas», que la web no lee (D-406) |
| 8 | `organiza` | Promotor u organizador |
| 9 | `descripcion` | Texto descriptivo del evento |
| 10 | `idMel` | Identificador único `MEL-XXXXX` (filtra filas válidas) |
| 11 | `carruselOrder` | Orden de la imagen dentro del carrusel del evento |
| 13 | `disenador` | Autor / Diseñador del flyer |
| 21 | `formato` | Tipo de pieza (PNG, Flyer, Cartel...) |
| 25 | `ocr` | Columna Z, que en la hoja se llama **«Otros»**. El nombre `ocr` es histórico: la web la lee y no la pinta en ningún sitio |

**Cómo se llenan estas columnas**: el menú MEL de la hoja crea la fila con el enlace a Drive y el `MEL-XXX`; fecha, lugar, dirección y artistas los rellena después una conversación con Claude a través de `Claude.gs`, y el propietario revisa cada ficha. El flujo completo y sus reglas, en [D-353](decisions.md#d-353--cómo-se-cataloga-cada-cartel-el-menú-mel-crea-la-fila-y-una-conversación-con-claude-rellena-el-resto-claudegs).

Las filas se **agrupan por `evento + fecha`** formando objetos de evento con una lista de imágenes en `carruselItems[]` (ordenadas por `carruselOrder`), y se ordenan cronológicamente. Valores centinela tratados como deshabilitados/sin dato: `desconocido`, `no detallados`, `varios`, `SIN FECHA`.

### Pestaña "Página de Información" (`sheet=Página de Información`)

Actúa como mini-CMS de la página `/info`. Columnas:
- **A**: Sección
- **B**: Orden de sección
- **C**: Tipo de módulo (`Párrafo` sin título en D = subtítulo de la sección; `Párrafo` con título en D = módulo abierto, sin acordeón; `Acordeón` = elemento desplegable) — D-349
- **D**: Título del módulo
- **E**: Orden del módulo
- **F**: Imagen (URL de Google Drive convertida a thumbnail)
- **G**: Contenido (los saltos de línea se convierten en párrafos; los enlaces se detectan solos con `enlazar()` de `src/lib/mel.ts` (D-349): `[texto](https://…)`, `[texto](mailto:…)`, `[texto](/ruta)`, una dirección `https://…` suelta, un email y `@usuario` de Instagram. Un enlace puesto en la hoja con «Insertar enlace» NO llega: `gviz` solo entrega el texto).
- **H, I, J** (D-361): botón opcional del módulo, tras su texto. H = texto del botón; I = correo a secas (`alguien@ejemplo.com`), `https://…` o `/ruta`; J = asunto, solo si I es un correo. Otra cosa en I se ignora.

### Procesamiento de Imágenes (Google Drive)

`extractDriveImage(url)` convierte cualquier enlace de Drive (`/file/d/ID/view` o `?id=ID`) al endpoint directo de imagen:
`https://lh3.googleusercontent.com/d/ID=w1000`

Hasta D-258 se usaba `drive.google.com/thumbnail?id=ID&sz=w1000`, que NO sirve la imagen: responde un 302 con `no-store` hacia exactamente la URL de arriba, así que cada foto pagaba un salto (~0,24s) incacheable en cada carga. El endpoint directo es el destino de aquel redirect, responde `private, max-age=86400` y el navegador lo cachea 24h. Todos los elementos `<img>` remotos incluyen `referrerpolicy="no-referrer"`.

### Coordenadas y Geocodificación

`parseCoords()` procesa coordenadas DMS (`42° 52' 46.5" N 5° 23' 52.9" W`) y enlaces de Google Maps. Los enlaces a Google Maps se resuelven offline mediante el script `scripts/fetch_sheet.py` y se almacenan en `src/data/resolved_coordinates.json` como caché estática de geocodificación.

---

## Páginas y Responsabilidades

### `src/layouts/Layout.astro`
- `<head>` global, fuentes (`Space Grotesk`, `Lora`), scripts de Google Maps y MarkerClusterer.
- Inicialización inmediata del tema claro/oscuro antes del primer pintado (evita destellos leyendo `localStorage['mel-color-scheme']` y aplicando la clase `.dark` en `<html>`).
- Incorpora `<ClientRouter />` y protecciones globales contra copia/arrastre de imágenes.
- Restablece la opacidad del `body` en cada `astro:page-load`.

### `src/pages/index.astro` (Home Monolítica)
Contiene la vista principal del proyecto:
- **SSR Frontmatter**: Descarga de datos y agrupación por eventos.
- **Estado Global Persistente (`window._melState`)**: Almacena archivos, filtros activos, estado de vistas, mapa y overlays. Sobrevive a las navegaciones de View Transitions.
- **Pipeline de Filtrado (`filterArchives` → `performDOMUpdates`)**: Filtra datos por texto y rango de años, recalcula estadísticas dinámicas y actualiza la vista activa (Galería, Mapa o Lista).
- **Vista Galería**: Grid adaptativo con calculador de altura por imagen (`sizeGalleryCard`), siempre en cronológico; el sitio de cada cartel se calcula y solo se montan los cercanos a la vista (`planificar`, `montarSitio`, D-395). Si el resultado es vacío, inyecta dinámicamente el `EmptyState` variante `no-results`.
- **Vista Mapa**: Instancia de Google Maps con *clustering* de marcadores por ubicación y panel lateral interactivo por recinto.
- **Vista Lista**: Tabla HTML `table-layout:fixed` con columnas porcentuales, ordenación por encabezados y celdas con *marquee*; por debajo de 440 px, tarjetas. Es una sola tira sin páginas y solo se montan las filas cercanas a la vista (`pintarLista`, `montarLista`, D-396): **todas las filas tienen que medir lo mismo**.
- **Overlay SPA de Detalle (`#event-details-overlay`)**: Modal interactivo que simula la página de detalle sin recargar la web. Actualiza la URL a `?detail=MEL-XXXX` para permitir enlaces compartibles.

### `src/pages/event/[id].astro`
Página estática SSR para enlaces directos por ID de evento (`/event/MEL-XXXX`). Reutiliza la misma estructura visual que el overlay SPA (diseño responsive adaptativo: grid de 3 columnas en escritorio y reordenación con `order-*` en móvil).

### `src/pages/info.astro`
Página informativa (*Proyecto / Equipo / Contacto*) poblada desde la hoja. Acordeones desplegables con tinte fotográfico duotono en imágenes.

### `src/pages/event/[id].astro` — gestos sobre la foto

Con más de una imagen, el carrusel de la ficha y el lightbox se pasan de foto
**deslizando el dedo**. El gesto convive con el toque (expandir la imagen /
volver arriba): solo cuenta como deslizamiento si recorre más de 45px en
horizontal y avanza más en horizontal que en vertical —así un scroll sobre la
foto no cambia de imagen—, y en ese caso se suprime en captura el `click` que el
navegador dispara al soltar, para no expandir sin querer. Solo con puntero
táctil: con ratón mandan las flechas y los puntos.

**El visor también en el teléfono** (D-305). Por debajo de 480 px, tocar el
cartel con la ficha arriba del todo abre el mismo visor que en escritorio, pero a
pantalla completa (ya no se abre la imagen suelta en otra pestaña). Dentro: zoom
propio con los dedos (pellizco hasta ×4, doble toque ×2,5 / vuelta, arrastrar
ampliado; `habilitarZoom()`), y, sin ampliar, deslizar pasa de foto. El zoom y
el deslizamiento comparten la caja: los oyentes del zoom van en captura y el
deslizamiento le cede el gesto (`cedido`) con dos dedos o con el cartel
ampliado. Descarga vetada en el visor en todos los tamaños: sin menú del botón
derecho, sin pulsación larga (`-webkit-touch-callout: none`) y sin arrastrar.

El visor se cierra con la X; «atrás» sale de la ficha como siempre (se probó que
lo cerrara y se quitó, ver D-305). 
En pantallas táctiles con la ficha de móvil (< 1024 px), **tirar hacia abajo cierra
la ficha** (D-348) si el gesto empieza arriba del todo: equivale a pulsar su X
(mismo destino, mismo vuelo o fundido); si no llega al umbral, vuelve a su sitio.
Un identificador de evento que no existe hace `rewrite` a `/404` (no
`redirect` a la home): conserva la URL fallida a la vista y da el 404 real.

### `src/pages/404.astro`

Página de error, deliberadamente mínima: cabecera y menú, sin toolbar, slider ni
vistas. Reutiliza `EmptyState` con la variante `404` (Figma 1073:114391); todo lo
que cambia —foto, textos y destino del botón— vive dentro del componente.

### `src/pages/exposiciones.astro`
Página de la Sala de Exposiciones. Implementa el componente `<EmptyState variant="construction" />` avisando de que la sección está en desarrollo.

---

## Componentes Destacados y Arquitectura Interna

| Componente | Responsabilidad y Mecánica |
| --- | --- |
| `<EmptyState />` | Sistema de estados vacíos (variantes `construction` y `no-results`). Utiliza una imagen en B/N combinada con una capa superior `bg-[var(--mel-primitive-le-900)]` en modo `mix-blend-screen` para lograr un tinte fotográfico duotono. |
| `<IntroLogo />` | Entrada de la portada (D-341): capa a pantalla completa con la marca en SVG (rayas en V que bajan por una ventana con forma de M y frenan en el logo) y, desde 768 px, el texto. Una vez por visita y solo si la visita empieza en la portada: lo decide el `<head>` de `Layout.astro` (clase `mel-intro` en `<html>`, memoria de la pestaña `mel-visita`). Solo CSS más un script en línea que la quita al acabar o al tocar. Sustituye a la intro CMYK (`IntroAnimation`, retirada). |
| `<HeaderTitle />` | Buscador tipográfico de 4 estados (*default*, *placeholder*, *filling*, *filled*) con animación de ancho en píxeles medidos y emisión del evento `mel-search`. |
| `<HojaCifras />` | Lista de nombres de cada cifra de la portada (D-403): desplegable desde `lg`, hoja inferior por debajo. No calcula nada: lee `window.__melCifras`, que rellena `filterArchives()` con el mismo recuento que las cifras. Un evento abre su ficha; lo demás filtra **solo por ese nombre y en su categoría**, y se comparte con `?search=Galo&en=artistas` (o `disenadores`, `promotores`). Los nombres de la ficha y de la Lista filtran igual. |
| `<TimeSlider />` | Selector de rango de años (el rango sale de los datos, `rangoDeAnios()`; 2000–2026 el 04/12/2026) con dos tiradores arrastrables. Los eventos de ventana se gestionan con `AbortController` para una desvinculación limpia. |
| `<ToggleSelector />` | Selector de vistas (*Galería / Mapa / Lista*) con indicador deslizante mediante `transform`. |
| `<SideMenu />` | Menú lateral deslizable con selector de tema, disparo de la intro y enlaces de navegación. |
| `<TagWithLink />` | Etiqueta de metadata (*OVERLINE + Valor*) con truncado mediante `ellipsis` indispensable. |

## Contrato de Navegación (fuente única de verdad)

Esta sección define **qué hace el sitio** al navegar. Es la referencia normativa:
si el código o cualquier otro documento la contradicen, manda esta sección. Las
decisiones que llevaron hasta aquí (y las alternativas descartadas) viven en
`decisions.md`, que **no debe reescribir estas reglas**, solo enlazarlas.

### Principio: una sola secuencia

Existe **una única secuencia activa** de eventos que gobierna a la vez la
Galería, la Lista y la navegación *Anterior/Siguiente* de la ficha de detalle.
Las tres cosas muestran siempre el mismo orden. Se materializa en
`sessionStorage['mel-active-nav-sequence']` (array de `idMel`).

### Reglas

| Situación | Comportamiento |
|---|---|
| **Sesión nueva** (pestaña nueva, sin `sessionStorage`) | El servidor sirve el archivo en cronológico ascendente (D-131). Ese orden servido se congela como secuencia de la sesión en `sessionStorage['mel-session-order']`. Galería y Lista lo muestran por igual. |
| **Recarga (F5)** | **Arranca en cronológico** (D-259, decisión del propietario del 06-08-2026 que sustituye a la anterior): un F5 sin vuelta pendiente borra secuencia y columna de Lista, y la página queda exactamente como la sirve el servidor. La excepción es la vuelta de una ficha (`mel-return-state` presente, venga por el camino suave o por el duro del panel): ahí TODO se conserva — cerrar un evento sigue devolviendo al sitio exacto, que es lo básico. Motivo del cambio: el orden superviviente al F5 era el único caso restante en que el DOM servido no coincidía con la sesión y el primer filtrado reconstruía las 32 tarjetas de golpe. |
| **Filtrar / buscar / mover el slider de años** | **Solo oculta.** Nada se reordena: el resultado es siempre una subsecuencia del orden vigente, en las tres vistas. Al limpiar el filtro reaparece lo oculto en su sitio. |
| **Mover o pulsar un tirador de los años** | La Galería siempre, y la Lista si va por fechas, llevan el scroll al extremo de ese tirador: al primer evento del rango con el izquierdo, al último con el derecho (al revés si el orden es descendente). Con otro orden de columna, la Lista mantiene quieto lo que se ve (D-395, D-396). El mapa no se mueve. |
| **Ordenar una columna en Lista** | Ese orden pasa a ser la secuencia activa, y lo adopta también la navegación entre eventos. **La Galería no lo adopta nunca** (D-397; antes, solo en el móvil): va siempre de antiguo a nuevo, y entrar en ella devuelve la secuencia a cronológico y conserva búsqueda y años (D-363). **Ordenar es acumulativo**: reordena la secuencia vigente en vez de rehacerla desde el archivo, así que **el segundo criterio es siempre la ordenación anterior** — y la primera vez, la cronológica. Ordenar por fecha y luego por nombre deja el nombre mandando y la fecha decidiendo dentro de cada nombre. La secuencia resultante se persiste en `mel-session-order` (la columna y el sentido, solo para las flechas de las cabeceras, en `mel-sort-state`). |
| **Abrir un evento desde el panel del mapa** | La secuencia se acota a los eventos **de ese local**, en el orden en que se ven en el panel (que ya arrastra rango de años y búsqueda activos). |
| **Anterior / Siguiente y flechas ←/→** | Recorren la secuencia activa. Lo filtrado no existe para ellas: se salta. |
| **Acceso directo por URL** (enlace externo, sin sesión) | No hay secuencia guardada: se recae en el orden cronológico que sirve el SSR de `/event/[id]`. |

> **Consecuencia asumida**: *Anterior/Siguiente* recorre la secuencia activa,
> sea la cronológica por defecto, la de una columna de Lista o el barajado del
> botón. Es lo coherente con "una sola secuencia": la navegación recorre lo que
> el visitante acaba de ver, no un orden paralelo invisible. (Cuando el defecto
> era aleatorio —era pre-D-131— esto significaba navegación aleatoria de serie;
> hoy solo si el visitante baraja.)

### Volver al sitio de origen

Al abrir un evento se guarda el contexto completo en
`sessionStorage['mel-return-state']`; al volver se restaura y se consume. La URL
de vuelta transporta lo compartible (`view`, `search`, `location`); lo que no
cabe en una URL viaja en ese blob: **rango de años, orden de columna,
lotes cargados del scroll infinito, posición de scroll de cada vista,
cámara del mapa, qué flyer se estaba mirando y si la interfaz estaba escondida**
(D-400).

**El mapa no se reconstruye al volver** (D-300). Se crea una vez por visita y,
al volver de una ficha, el mismo mapa ocupa su sitio con la cámara donde se dejó;
sus marcadores se rearman (Google los retira al salir de la página). La cámara
guardada en el blob ya no se aplica sobre un mapa reutilizado: no se ha movido.
Llegar por la etiqueta «Lugar» sigue encuadrando el local (D-272).

**Se vuelve al flyer que se cierra, no al que se abrió.** Desde la Galería, el
punto de retorno es la tarjeta, no un píxel: el píxel es frágil por construcción
aquí, porque el masonry mide cada tarjeta cuando su imagen carga y el alto sigue
creciendo después de restaurarlo. El identificador sigue siendo verdad aunque el
alto cambie, y el píxel queda solo de reserva (para cuando se entró desde Lista o
Mapa, o el flyer ya no pasa el filtro).

Ese campo lo **reescribe la propia ficha de evento** en cada carga, con el evento
que está mostrando. Va enganchado a *qué ficha se ve* y no a los enlaces porque
hay cuatro maneras de llegar a una —Anterior, Siguiente, las flechas del teclado
y una URL directa— y así quedan cubiertas las cuatro. Consecuencia normativa: si
el visitante recorre la sesión con Anterior/Siguiente y cierra desde el tercer
evento, la galería lo deja en **ese** tercero. Es el comportamiento correcto; si
el código devuelve al primero, es un bug del código.

**Dónde queda la tarjeta**: a una columna (móvil), pegada al borde superior de la
galería, que es donde acaba la toolbar. A dos o más, centrada en la ventana — y
si no cabe entera, arriba, porque centrar algo más alto que la ventana lo recorta
por los dos lados a la vez.

Tres detalles del entorno que condicionan la implementación y no son opcionales:

1. **`astro:page-load` dispara también en la ficha de evento** tras una
   navegación suave (los listeners viven en `document` y sobreviven al salto).
   `initHomePage()` sale inmediatamente si no encuentra `#gallery-grid`; sin ese
   guard, el estado de vuelta se consumía nada más aterrizar en el evento.
2. **`initHomePage()` se ejecuta dos veces por navegación.** El estado de vuelta
   se guarda en `_melState` con caducidad (~4s) y se aplica en ambas pasadas: la
   segunda reseteaba página, lotes y scroll justo después de la primera.
3. **El scroll se restaura con reintentos por temporizador**, no de una vez: el
   masonry mide cada tarjeta cuando carga su imagen, así que el alto útil crece
   durante el primer segundo y fijarlo antes lo clampa a 0. Se usa `setInterval`
   y no `requestAnimationFrame` porque este se congela en pestañas en segundo
   plano. Cualquier gesto de scroll del visitante cancela los reintentos.
4. **El anclaje a la tarjeta se suelta por geometría, no por reloj**: cuando no
   queda ninguna tarjeta sin medir (`.unsized`) de ella hacia arriba, que es la
   condición exacta de "ya no puede moverse". Los dos criterios intuitivos
   fallan y están medidos: "el scroll está quieto" da falso positivo porque el
   scroll también se para cuando el destino cae más allá del tope y el navegador
   lo recorta (destino 3908, tope 3838); y un plazo fijo es una apuesta sobre la
   conexión del visitante — las imágenes vienen de Drive, y con 4s la tarjeta
   acabó a 550px con 27 imágenes aún sin medir (D-120, D-121).
5. **Mientras se restaura una vuelta, los reseteos de arranque se callan.** Tres
   sitios mandan la galería «al primer lote y arriba» al cambiar un filtro, y al
   volver los tres se disparan solos —el buscador anuncia "no hay búsqueda" nada
   más iniciarse— pisando la restauración. Se resuelve con un guard y **no**
   reordenando llamadas: el buscador vive en otro componente y el orden entre
   `astro:page-load` de dos scripts no está garantizado (D-121).

### Anterior/Siguiente: los pinta el cliente, nunca el SSR

El servidor **no puede** conocer la secuencia activa (vive en `sessionStorage`),
solo el orden cronológico del archivo entero. Por eso los contenedores
`#nav-prev-container` / `#nav-next-container` se sirven siempre `invisible` y con
`href="#"`, y es el cliente quien los rellena y los revela al resolver los
vecinos reales. Si el SSR pintara ahí sus propios vecinos quedaría una ventana,
entre el primer pintado y el arranque del script, en la que esos enlaces apuntan
fuera del contexto del visitante — entrando desde el panel de un local con dos
eventos, por ejemplo, mostraban dos eventos cualesquiera del archivo.

Al ocultar un extremo (primero o último de la secuencia) se neutraliza también
su `href`, para no dejar enlaces obsoletos vivos debajo.

### El panel del mapa se cierra distinto según su forma

- **Como panel lateral (`lg+`)**: con la X (D-361) o **volviendo a pulsar su marcador** en el mapa. El nombre y la
  dirección no cierran (D-377). Pulsar el marcador de OTRO local cambia de local, no cierra. Lo de dentro conserva su
  ancho y la caja lo recorta, para que los textos no cambien de renglón (D-405).
- **Como bottom sheet (`<lg`)** no hay X: se cierra tocando la cabecera o el dim, o arrastrando hacia abajo.
- Todo pasa por el mismo manejador (`_melClosePanelHandler`), que limpia `?location=` y devuelve el marcador a reposo.

### El panel del mapa va aparte: siempre cronológico

Dos excepciones deliberadas a "una sola secuencia", ambas acotadas al panel:

1. **Sus eventos se listan siempre en orden cronológico**, al margen de la
   secuencia activa (aleatoria de sesión, o la columna elegida en Lista): leer
   la historia de un local tiene sentido de más antiguo a más reciente. Como la
   navegación acotada toma su vector de ese mismo array, *Anterior/Siguiente*
   dentro de un local también avanza cronológicamente — coincide con lo que se
   ve en el panel, que es la regla que importa.
2. **El enlace de un lugar nunca busca texto**: ni el tag "Lugar" de la ficha de
   evento ni la celda *Lugar* de la Lista. Ambos llevan a
   `/?view=mapa&location=<nombre>`, que encuadra el **punto** del local y
   despliega su panel (ver abajo, «El panel del mapa se restaura por URL»).
   El parámetro dedicado existe justo para esto (D-075); usar `?search=` además
   dejaba un filtro activo sobre todo el archivo como efecto colateral. Las
   demás celdas de la Lista (Localidad, Organiza, Diseño) sí fijan búsqueda.

### El panel del mapa se restaura por URL

`?location=` transporta el **nombre** de un local; `activeSidePanelKey` se indexa
por **coordenadas**, y un mismo punto puede reunir varios locales (el mismo portal
con otro nombre en otra época, D-278).

- **El punto se llama con todos sus locales visibles**: los `lugar` distintos de
  sus eventos visibles con los filtros de ese momento, sin «Desconocido», en
  orden de su primer evento y unidos con « / » («Zinc / Gabanna»). Ese nombre es
  el del marcador y el del título del panel. Si el filtro de años mete o saca un
  local, el nombre cambia **sin cerrar el panel ni repetir la llegada**: el panel
  reconoce su local por coordenadas, no por nombre.
- **`?location=X` abre el punto que contiene X**: el que se llama X (también el
  nombre compuesto entero) o el que tiene algún evento visible cuyo `lugar` es X,
  sin distinguir mayúsculas y con trim. Así el tag «Lugar» de la ficha, su X de
  cerrar y la celda *Lugar* de la Lista —que llevan el `lugar` de su evento—
  abren siempre el panel de su punto.
- **Si X no tiene eventos visibles** con el filtro activo, no se abre nada: ni
  siquiera otro local del mismo punto. Navegando normalmente no se llega a ese
  caso.
- **Pulsar un marcador anula cualquier vuelta pendiente** (`mel-volviendo-al-panel`),
  que solo se consume cuando `?location=` encuentra su punto.

La traducción entre nombre y coordenadas la hace `updateMapMarkers()`, y su
guard es `!activeSidePanelKey`: por eso `initHomePage()` **no debe** sembrar esa
clave desde la URL. Cuando lo hacía, la traducción se saltaba, el grupo no se
encontraba por nombre y el panel no llegaba a abrirse nunca por URL — ni al
llegar por un enlace "Lugar" ni al volver de un evento abierto desde el panel.

### Fluidez

Las navegaciones home ⇄ evento y evento ⇄ evento usan el enrutado nativo de
Astro (`window.__melNavigate`, View Transitions) con precarga de los
colindantes, de la ficha que se toca y de cualquier enlace interno (al posar el
dedo; con ratón, tras 80 ms encima o al pulsar; con teclado, al llegar), para que
no haya pantallas en blanco; si el dedo acaba desplazando, se cancela. La
precarga propia de Astro está apagada (`prefetch: false`, D-299): en el iPhone se
disparaba a la vez que la navegación y pedía la página dos veces. Toda precarga pasa por `window.__melPrecargar(url)`
(`Layout.astro`, D-299): `<link rel="prefetch">` donde el navegador lo entiende y
`fetch` donde no (Safari y cualquier navegador del iPhone), y si al navegar la
precarga sigue en marcha, la navegación la espera y la usa en vez de pedir la
página otra vez. La precarga y el enlace tienen que pedir **la misma dirección**,
parámetros incluidos, o la precarga no sirve.

## Bus de Eventos (Eventos Personalizados en `window`)

| Evento | Emisor → Receptor | Propósito |
| --- | --- | --- |
| `mel-search` | `HeaderTitle` → `index.astro` | Notifica cambios en el término de búsqueda |
| `mel-set-search` | Celdas de tabla / Tags → `HeaderTitle` | Fija un texto de búsqueda desde una etiqueta o celda |
| `mel-filtrar-nombre` | `HojaCifras`, celdas de la Lista → `index.astro` | Filtra por un nombre exacto en su categoría (`{ nombre, categoria }`) |
| `mel-abrir-evento` | `HojaCifras` → `index.astro` | Abre la ficha de un evento desde la lista de Eventos |
| `mel-cerrar-hoja` | `index.astro` → `HojaCifras` | Cierra la lista al cambiar de vista o abrir el panel del local |
| `mel-switch-view` | `SideMenu` → `ToggleSelector` | Cambia la vista activa (Galería/Mapa/Lista) |
| `mel-open-lightbox` | Marcadores del Mapa → Lightbox | Abre el visor de imagen desde un punto del mapa |
| `mel-color-scheme-change` | `SideMenu` → Google Maps | Reconstruye los estilos del mapa claro/oscuro |

---

## Patrones Técnicos Obligatorios

1. **Gestión de Ciclo de Vida Idempotente**: Todo el código de cliente se inicializa en el evento `astro:page-load`. Los event listeners de `window` utilizan `AbortController` para ser destruidos y recreados en cada navegación SPA sin acumular bindings.
2. **Aislamiento de Blend Modes (`isolation: isolate`)**: Todo contenedor que agrupe capas con `mix-blend-multiply` o `mix-blend-screen` debe incluir `isolation: isolate` para evitar artefactos de renderizado en el lienzo del navegador.
3. **Coalescing con `requestAnimationFrame`**: Transiciones pesadas o actualizaciones de vista durante operaciones de arrastre (como el slider de tiempo) se agrupan en ciclos de rAF para no saturar `document.startViewTransition`.

---

## Garantías de Escalabilidad, Costes y Sostenibilidad Tecnológica

1. **Escalabilidad del Volumen de Datos (Proyección a 8.000+ Flyers)**:
   - **Hoja de Google Sheets como CMS**: Google Sheets admite hasta 10.000.000 de celdas por documento. Para un catálogo proyectado de 8.000 flyers (~160.000 celdas), el archivo utiliza apenas el 1,6% de la capacidad total de Google Sheets. El endpoint de consulta `gviz/tq` devuelve el dataset comprimido en milisegundos durante la petición SSR.
   - **Renderizado Adaptativo y Paginación por Lotes**: La Galería (D-395) y la Lista (D-396) calculan el sitio de cada evento y solo montan los cercanos a la pantalla. El Mapa instancia nodos en memoria de forma optimizada. El navegador solo gestiona en DOM los elementos que el usuario visualiza en pantalla, evitando saturación de memoria.
   - **Red CDN Global para Imágenes**: Las imágenes alojadas en Google Drive se sirven a través del endpoint directo de imagen de Google (`lh3.googleusercontent.com/d/ID=wANCHO`, D-258), garantizando compresión de ancho de banda, caché de navegador de 24h y velocidad de red sin costes de almacenamiento ni servidor propio.

2. **Independencia de Licencias y Tecnologías de Pago**:
   - **Código Abierto Nativo (Licencia MIT)**: La pila tecnológica principal (**Astro 7**, **JavaScript Vanilla**, **Tailwind CSS 4**) se basa 100% en software libre y código abierto. No existe dependencia de soluciones de pago, librerías cerradas o suscripciones SaaS propietarias.
   - **Navegación Fluida Nativa W3C**: La transición en caliente entre páginas utiliza la especificación nativa `View Transitions API` recomendada por el W3C y soportada en los motores modernos (Chromium, WebKit, Gecko).

3. **Modelo de Coste 0€/mes de Infraestructura**:
   - **Hosting SSR Serverless (Vercel / Cloudflare Pages)**: El renderizado SSR de Astro procesa peticiones livianas sin almacenar bases de datos complejas en servidor. El consumo encaja holgadamente dentro de los límites gratuitos mensuales de plataformas como Vercel o Cloudflare Pages (100 GB/mes de transferencia y 1.000.000 de ejecuciones serverless), resultando en un **coste operativo de 0€/mes**.
   - **Portabilidad Total**: En caso de crecimiento exponencial de tráfico en el futuro, la arquitectura no está atada a ninguna plataforma: puede desplegarse en cualquier servidor VPS básico (Node.js/Docker) por un coste mínimo y fijo.
