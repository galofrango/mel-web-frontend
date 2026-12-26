# Design System

Fuente de verdad: el archivo de Figma
[Memoria Electrónica Leonesa](https://www.figma.com/design/BuItQAgdEVZaTSeFjZwRNZ/Memoria-Electr%C3%B3nica-Leonesa)
y su implementación en `src/styles/global.css`. La gran mayoría de elementos del código llevan atributos `data-node-id` con el nodo de Figma exacto del que provienen.

Nodos de Figma de referencia usados durante el desarrollo:

| Nodo | Componente / Elemento |
| --- | --- |
| `606-43396` | Sección completa de Mobile (moléculas, organismos, pantallas) |
| `634-41290` | Detalle de evento móvil (anatomía y reordenación responsive) |
| `369-31311` | Highlights / Mobile (tags con scroll horizontal) |
| `315-17658` | Toolbar / Mobile (slider a sangre + highlights + toggle) |
| `908-41998` | Lightbox de imagen (padding uniforme 24px) |
| `841-40903` | Modal del lightbox (caja fija, foto `object-contain`) |
| `810-71904` | Layout base de EmptyState |
| `825-72958` | Componente e instancias de EmptyState (*Construction* y *No results*) |
| `1073-114391` | EmptyState variante *404* (foto de la caja de ritmos) |
| `562-70116` | SideMenu con badge "Nuevo" |

---

## Color

Definido en `src/styles/global.css` como primitivas HSL + variables semánticas, expuestas a Tailwind CSS v4 vía `@theme` (`--color-mel-*`). **Usa siempre las variables semánticas** (`bg-mel-surface-close`, `text-mel-text-subtle`, `bg-mel-bg-red`…), nunca primitivas sueltas ni valores hex directos.

Dos paletas primitivas:
- **Leon Orig** (`--mel-primitive-le-50…950`): Granates saturados característicos de la marca.
- **Leon Tinted** (`--mel-primitive-tinted-50…950`): Neutros rosados para fondos y textos secundarios.
- **Primarios CMYK** (`cian`, `magenta`, `yellow`): Usados en la experiencia de la Intro Animada.
- **Banner Colors** (`--mel-primitive-b-/g-/y-200|400|600`): Azul, verde y amarillo para los banners de aviso. Nombres y pasos calcados del grupo homónimo de Figma. Están los nueve aunque hoy solo se usen los tres amarillos: esta capa es el espejo de Figma, y un espejo con huecos no sirve para comparar. Es la única rampa en HEX y no en HSL, a propósito — ver el comentario en `global.css`.

### Tabla de Variables Semánticas

Nombres calcados de la colección «Color Mode» de Figma (D-357): `Surface/Mid` → `--mel-surface-mid` → clase `bg-mel-surface-mid`. Se agrupan **por lo que pintan** —fondo de pantalla (`surface`), relleno (`bg`), texto e iconos (`text`), borde (`border`)— y no por «acción». Ya no hay primary / secondary / tertiary: el rojo es `red`, el granate oscuro de la marca `tinted`, el marrón suave `soft-brown`. Que `bg-red`, `text-red` y `border-red` valgan hoy lo mismo es a propósito: así se puede tocar uno sin arrastrar a los otros. Lista completa, con sus valores, en `global.css`.

| Variable | Claro | Oscuro (`.dark`) | Uso principal |
| --- | --- | --- | --- |
| `surface-close` | tinted-50 | tinted-950 | Fondo de página (antes `bg-primary`; de noche era le-950) |
| `surface-mid` | tinted-100 | tinted-900 | Tarjetas, contenedores de imagen, modal (antes `bg-secondary`) |
| `surface-far` | tinted-200 | tinted-800 | Badges y piezas de apoyo (antes `bg-tertiary`) |
| `text-default` | le-950 | tinted-50 | Texto principal (antes `text-primary`) |
| `text-subtle` | tinted-600 | tinted-200 | Texto secundario (antes `text-secondary`) |
| `text-disabled` | tinted-400 | tinted-500 | Desactivado / «desconocido» (antes `text-tertiary`) |
| `text-soft-brown` | tinted-500 | tinted-400 | Iconos y chevrons en reposo (antes `action-tertiary` como texto) |
| `text-tinted` / `text-red` | le-800 / le-500 | le-100 / le-300 | Textos e iconos de acción y enlaces |
| `text-on-tinted` | tinted-50 | tinted-950 | Sobre un relleno tinted |
| `text-on-red` | tinted-50 | tinted-950 | Sobre un relleno rojo. **De noche es oscuro**: el rojo sube a le-300 |
| `bg-tinted` (+`-hover`, `-pressed`, `-ghost`) | le-800 · 700 · 900 · surface-mid | le-100 · 200 · 50 · surface-mid | Botones tinted y sus estados |
| `bg-red` (+`-hover`, `-pressed`, `-ghost`) | le-500 · 400 · 600 · le-100 | le-300 · 200 · 100 · le-900 | Botones rojos, hover de los tinted |
| `bg-disabled` | = surface-far | = surface-far | Relleno desactivado |
| `bg-soft-brown` | tinted-500 | tinted-400 | Barras de desplazamiento, piezas secundarias |
| `bg-cluster` | le-600 | le-200 | Grupos de marcadores del mapa |
| `halo-cluster` / `halo-red` | bg-cluster / bg-red al 32 % | (sigue al tema) | Halo plano de 8 px del cluster, en reposo y en hover (D-360) |
| `border-default` | tinted-200 | tinted-700 | Divisores y bordes (antes `border`) |
| `border-tinted` / `border-red` / `border-soft-brown` | le-800 / le-500 / tinted-500 | le-100 / le-300 / tinted-400 | Bordes de botones y estados |
| `border-focus` | = bg-red | = bg-red | Anillo de foco |
| `border-disabled` | = surface-far | = surface-far | Borde desactivado |
| `border-banner-error` | le-500 | *(igual)* | Franja de gravedad nivel 1 en `/panel` |
| `border-banner-warning` / `bg-` / `text-banner-warning` | y-400 / y-200 / y-600 | *(igual)* | Banner de aviso de `/panel` y franja de nivel 2 |
| `border-banner-positive` / `bg-` / `text-banner-positive` | g-400 / g-200 / g-600 | *(igual)* | Tarjeta «Optimizado con el panel» |

**La familia `banner`** sigue los nombres de Figma (`Border/Banner/Error`, `Background/Banner/Warning`…); el verde, que en código se llamaba `success`, pasa a `positive` como en Figma. Los `border-banner-*` son además el código de color por gravedad. Del banner **solo existe la variante de aviso**: en el diseño la usan igual las secciones de nivel 1 que las de nivel 2, y lo que distingue la gravedad es la franja, no el banner. Son los únicos semánticos que **no cambian con el tema** — un aviso tiene que leerse igual de urgente de noche que de día.

El modo oscuro se activa mediante la clase `.dark` en la etiqueta `<html>`, persistida en `localStorage['mel-color-scheme']` y procesada antes del primer pintado en `Layout.astro`.

---

## Iconos (D-359)

**Material Symbols Sharp**, el conjunto «Icon» de Figma (1649:25987): 22 iconos, escritos por su nombre (`close`, `search`, `chevron_right`, `clock_arrow_down`…) con la fuente `MEL Iconos`, que los convierte en dibujo. Es un recorte propio de 10 KB con solo esos 22 (el último, `3d`, aún sin uso en la web), servido desde nuestro dominio (`public/vendor/material-symbols-sharp-v388-22/`, con un LEEME para rehacerlo); **nunca** desde fonts.googleapis.com (RGPD). Un nombre que no esté en el recorte sale como texto: para un icono nuevo, rehacer el recorte.

- En Figma, el componente «Button» lleva el icono de la colección también con texto y se elige en su desplegable (D-379): solo valen los de la colección.
- Componente: `<Icon icon="close" size={24} />`. En HTML hecho desde JS: `<span class="mel-icono" style="font-size:16px" aria-hidden="true">arrow_upward</span>`.
- Tallas como Figma: Icon/32 (Medium, en botones de 48), Icon/24 (Medium desde D-379, en botones de 40), Icon/20 (botones con texto) e Icon/16 (cabecera de tabla). El grosor óptico (eje opsz) sigue al tamaño solo.
- **Grado −25 en oscuro** (`.dark .mel-icono` en `global.css`): un icono claro sobre fondo oscuro parece más grueso; Material lo compensa.
- Quedan dibujados a mano, porque no son iconos del conjunto: los triángulos del deslizador, el punto de las etiquetas, las flechitas de `Link`, el logotipo y los iconos de `/panel`.

---

## Sombras, Dims y Elevaciones

**Un único primitivo para TODAS las sombras y scrims del sitio: Tinted 950** (`hsla(345,20%,8%)` ≈ `#181012`). No se usan negros sueltos (`rgba(0,0,0,…)`) ni granates ad-hoc (`rgba(38,31,31,…)`, `rgba(25,6,9,…)`, etc.): quedaron unificados. Definido en `global.css` como canales separados por espacio para poder variar la opacidad con la sintaxis `rgb(… / alpha)`:

```css
--mel-shadow-rgb: 24 16 18;   /* Tinted 950 */
```

Es un **primitivo fijo** (no se sobrescribe en `.dark`): el color de sombra es idéntico en ambos temas. Para que una sombra/dim **se note también en modo oscuro** (donde una sombra oscura sobre fondo oscuro sería invisible) la capa se pinta con `mix-blend-multiply`. Esto solo es aplicable a **capas independientes** (dims, sombra del pliegue del bottom sheet); las `box-shadow` normales de botones/tarjetas no admiten blend mode, así que unifican el color pero en oscuro quedan sutiles (comportamiento estándar).

### Tokens de elevación (todos derivan de `--mel-shadow-rgb`)

| Token | Valor | Uso |
| --- | --- | --- |
| `--mel-shadow-sm` / `--mel-shadow-md` / `--mel-shadow-xl` | equivalentes a las utilidades de Tailwind, recoloreados | Tarjeta de galería, miniaturas, botones menores |
| `--mel-shadow-button` | `0 4px 8px / .32` | Globo de notas y tarjetas de `/panel` (herramienta interna) |
| `--mel-shadow-tinted` / `--mel-shadow-red` (color) | `-4px 4px 0`, color del dueño al 16 % | Figma `Effects/Shadow/Button Tinted/Red`: aviso rojo (`Whisper`, hoy solo en la ficha), D-361; la del botón de ordenar quedó sin uso al retirarlo (D-397). El resto de botones, sin sombra (D-358). Los marcadores usan el mismo color con su geometría |
| `--mel-shadow-surface` (color) | `-8px 8px 0`, TINTED 300 al 40 % (oscuro: TINTED 950 al 40 %) | Figma `Effects/Shadow/Surface`: `SideMenu` y panel del local en escritorio, sin borde (D-361) |
| `--mel-dim` | `rgb(var(--mel-shadow-rgb) / .8)` | Scrim de overlays (SideMenu, lightbox, bottom sheet). **Siempre con `mix-blend-multiply`.** |

Uso: `shadow-[var(--mel-shadow-button)]` (Tailwind) o `box-shadow: var(--mel-shadow-menu)` (CSS). Para un color puntual con otra opacidad: `rgb(var(--mel-shadow-rgb) / 0.10)`.

> **Excepción — Duotono fotográfico:** el tinte de `EmptyState`/`/info` NO es una sombra; usa `bg-[var(--mel-primitive-le-900)]` + `mix-blend-screen` (regla propia, ver D-016). No lo mezcles con el sistema de sombras.

---

## Tipografía

Fuentes del proyecto:
- **Space Grotesk**: Tipografía Sans para la interfaz de usuario (UI, títulos, botones, badges).
- **Lora**: ya no se usa en la web pública desde D-377 (enlaces y datos pasaron a Body Medium). Se mantiene `typo-body-roman-medium` para usos internos.

Clases utilitarias `typo-*` en `global.css` (diseño móvil primero, con overrides a partir de `md`, 768px).
**Son la fuente de verdad de la escala**: Figma las replica en la colección de
variables «Device (Sizes)», con valores numéricos propios y sin escala por ratio
detrás (D-354, 04/12/2026). Tamaño, interlineado, interletrado y peso coinciden en
todos los estilos; si se cambia uno en un lado, se cambia en el otro.

| Clase | Estilo de Figma | Fuente · peso | Tamaño móvil / escritorio | Interlineado móvil / escritorio | Interletrado | Uso principal |
| --- | --- | --- | --- | --- | --- | --- |
| `typo-h0-bold` | H0 Bold | Sans · 700 | 40 / 49 | 40 / 48 | −4% | Título de sección de página |
| `typo-h1-bold` | H1 Bold | Sans · 700 | 32 / 39 | 40 / 40 | −3% | — (definido, aún sin uso) |
| `typo-h2-bold` | H2 Bold | Sans · 700 | 28 / 31 | 32 / 36 | −2% | Títulos grandes: estados vacíos, ficha, panel del mapa |
| `typo-h3-bold` | H3 Bold | Sans · 700 | 22 / 22 | 28 / 28 | −2% | Títulos del menú lateral y del panel del local en escritorio. **No escala** (D-159). Hasta D-366, la fila del header |
| `typo-h4-bold` | H4 Bold | Sans · 700 | 20 / 20 | 24 / 24 | −2% | Fila del header (D-366): "Menú", buscador, título de páginas sin buscador; **no escala**. Títulos de acordeón |
| `typo-body-regular` | Body Regular (antes Body) | Sans · 400 · nº fijos | 17 / 16 | 28 / 28 | −1% | Cuerpo de texto Sans estándar, dirección del local |
| `typo-body-medium` | Body Medium (antes Lead) | Sans · 500 · nº fijos | 17 / 16 | 28 / 28 | −1% | Pestañas apagadas, títulos de tarjeta y de la Lista |
| `typo-body-bold` | Body Bold (antes Button) | Sans · 700 · nº fijos | 17 / 16 | 28 / 28 | −1% | Botones, pestaña activa, cifras en vertical |
| `typo-body-roman-medium` | Body Roman Medium (antes Body Roman) | Lora · 500 | 16 / 15 | 24 / 24 | +1% | Sin uso en la web pública desde D-377 (antes enlaces, etiquetas y artistas de la ficha) |
| `typo-caption-medium` | Caption Medium (antes Caption) | Sans · 500 · nº fijos | 16 / 14 | 20 / 18 | 0% | Captions, notas, fechas, marcadores, whisper y botón «Compartir» |
| `typo-overline-bold` | Overline Bold (antes OVERLINE) | Sans · 700 · mayúsculas · nº fijos | 13 / 12 | 16 / 16 | +12% | Etiquetas superiores de datos |

**Cómo se nombran (D-372):** nombre del estilo + peso, en Figma («Body Medium») y en código
(`typo-body-medium`). Body Regular, Medium y Bold son el mismo estilo en tres pesos. **«nº fijos»**:
números de ancho fijo (`tabular-nums`), para que una cifra que cambia no mueva lo que tiene al lado y
las columnas de números queden alineadas; solo en la grotesca (Space Grotesk) y no en los titulares,
donde el «1» de ancho fijo deja huecos visibles en tamaño grande. La romana (Lora) tampoco: con
números de ancho fijo la fecha de la ficha quedaba desigual.

Valores en px; en Figma, los estilos se llaman «MEL Typo/…». Body Regular, Medium y Bold
comparten −1% y 28 por decisión del propietario (30/07/2026, D-158 «Auditoría de
color y texto»).

> **El 24 de Body Roman no es un descuido.** En Figma, pintado como párrafo, se ve
> apretado al lado del 28 de Body; en el sitio Lora nunca forma párrafos. Su único
> bloque de varias líneas, la lista de artistas de la ficha, es un `flex-wrap` con
> `gap-y-1`: 24 + 4 = 28 px de paso, el mismo ritmo que Body. Subirlo a 28 lo
> rompería. Detalle y medición en D-354.
>
> **El interletrado es el único dato que Figma no liga a una variable**: vive dentro
> de cada estilo de texto. Por eso se descolgó una vez sin que nada avisara (D-354):
> al cambiarlo, hay que cambiarlo a mano en los dos sitios.

### Dónde nos saltamos el sistema de diseño

Estos sitios se salen del DS **a propósito**. No son descuidos y no hay que
"arreglarlos" en la próxima pasada:

| Dónde | Qué usa | Por qué |
|---|---|---|
| Título del header **en reposo** (`HeaderTitle.astro`) | Sans 22/28 · **600** · `text-disabled`, a pelo | El **peso 600 no existe en el DS**, y `typo-h3-bold` (700) le gana a un `font-semibold` puesto al lado, así que este elemento no puede usar la clase. El resto de la fila —"Menú", campo del buscador, texto buscado y el título de las páginas sin buscador— **sí usa `typo-h3-bold`**. El 600 viene de decisiones abiertas en [insights.md](insights.md): contraste aplazado y el interletrado del "efecto arroz glutinoso". Se normaliza cuando eso se cierre |
| Placeholder de ese mismo campo | **20px · peso 400** (`placeholder:text-[20px] placeholder:font-normal`) | Más pequeño y más fino que el texto escrito (22/700), para que se distinga lo tecleado de la invitación a teclear |

---

## Espaciado y Layout

**Tokens de espaciado** (D-357): `--mel-space-4/8/12/16/24/32/40`, nombrados por su
valor en píxeles igual que `Spacing/N` en Figma. Utilidades Tailwind: `gap-mel-16`,
`pb-mel-24`, etc. Antes se llamaban por tallas (`xs/s/m/l/xl`), y Figma ya
necesitaba una talla intermedia para el 12: con números no hay nada que traducir.

> Escala revisada el 29-07-2026 a petición del propietario (antes 4/8/12/16/24/32
> con un `sm` intermedio, ahora retirado). Se pudo cambiar sin romper nada porque
> de los seis tokens **solo uno se usaba en el marcado**. Al reescalar, el hueco
> de la galería —que debe seguir siendo 24px— pasó de `mel-l` a `mel-m` (hoy `mel-24`).
> **Cuidado**: ese valor está también escrito a mano en `GALLERY_GAP` (JS), y los
> dos números tienen que coincidir o el masonry se descuadra.

**Huecos verticales de la home**: salen de esta escala y se aprietan un paso en
móvil, donde el alto es el recurso escaso — 16px (`mel-16`) por debajo de `md`, 24px (`mel-24`) a partir
de ahí. Medido en una pantalla de 812px: los controles ocupaban 328px (el 40% de
la pantalla) y la galería 484; tras apretarlos, **la galería pasa a 524px**.
- **Grid de Página**: 12 columnas, `gap-6` (24px), ancho máximo `1440px`, padding lateral `px-6 / sm:px-12 / md:px-[108px]`.
- **Espaciados Verticales en `vh`**: Header `pt-[10vh]`, fondo de página: la franja del slider (D-365), 24px al final de la Galería y 40px al final de la Lista (sin páginas desde el 24/12/2026). La Intro utiliza valores relativos en `%` del ancho.

---

## Pliegue del bottom sheet (Figma 656:70560)

El borde superior del bottom sheet lleva una **esquina doblada** de 40×40 arriba
a la derecha. En Figma el fondo del sheet llega ya con esa esquina **cortada**
(`M0 0 H353 L393 40 V64 H0 Z`), y como el lienzo de detrás es del mismo tono, el
hueco se lee como la cara clara del papel doblado con su sombra.

**Estado actual: solo el corte, sin doblez.** La esquina se recorta con
`clip-path` sobre `#map-side-panel` (bajo `lg`) y ahí se queda. Emular el pliegue
en CSS se intentó tres veces sin resultado convincente; queda pendiente
resolverlo aportando la cabecera como imagen en versión clara y oscura (ver
`roadmap.md`).

Tres variantes probadas y descartadas, por si alguien vuelve sobre ello:

| Intento | Por qué no |
| --- | --- |
| Triángulo más **oscuro** (`surface-mid`) | Se leía como un parche de color pegado en la esquina, no como papel |
| **Recorte real** (`clip-path` sobre el sheet) | Literalmente lo que hace Figma, pero aquí deja ver el mapa y parece una ventana |
| Triángulo del **mismo color** exacto | Solo queda la sombra, tan sutil que el pliegue desaparece |
| Triángulo más **claro** + `drop-shadow` | Apenas se distinguía en claro; en oscuro se leía como un triángulo de otro color, no como papel |

---

## Campos sin dato

Regla del sitio: **un campo sin dato no enseña el hueco, lo ofrece.** Donde iría
el valor aparece un enlace **"¿Nos ayudas?"** a `/info#contacto` (la sección
"Si tienes material que nos falta", que llega con sus acordeones desplegados).

La hoja marca la ausencia con varios centinelas, no solo uno: `desconocido`,
`sin fecha`, `no detallados` y `varios`. Los cuatro reciben el mismo trato —y el
campo **vacío** también: es el mismo hueco, solo que sin etiquetar. Por eso el
bloque de artistas ya no se oculta cuando el campo viene vacío; en un archivo la
laguna es información («de este evento no sabemos quién pinchó») y ocultarla
borra además la ocasión de pedirla.

Corolario: **nada se rellena con un valor inventado en el parseo**. `lugar` traía
`'León'` por defecto, que fabricaba un local inexistente y encima impedía para
siempre que ese campo mostrase la invitación.

El término detectado se **sustituye**, no se acompaña: la invitación ocupa el
sitio del valor en vez de añadirse debajo, así que sirve para todas las tags sin
que ninguna crezca de alto ni de ancho. La versión anterior —valor inerte en
terciario más un enlace suelto debajo, y solo en artistas— queda derogada.

Lo que enlaza es la invitación, no el dato: buscar el archivo por "Desconocido"
no lleva a ninguna parte útil, y por eso un enlace cuya etiqueta fuese
"Desconocido" seguiría estando mal — nadie adivina a dónde va.

Se aplica en los tags de la ficha y en la lista de artistas
(`getTagDisplay` / `AYUDA_TEXTO` en `event/[id].astro`). **Excepción: la vista
Lista.** Ahí el valor sigue inerte en `text-disabled` (`celdaSinDato` en
`index.astro`): son hasta 50 filas por página y repetir la misma llamada decenas
de veces la convierte en ruido de fondo. La invitación se gana su sitio en la
ficha, donde hay una sola.

---

## Inventario de Componentes UI

| Componente | Variantes / Estados | Descripción y Especificación |
| --- | --- | --- |
| `<EmptyState />` | `construction` / `no-results` / `404` | Componente de estado vacío con imagen en B/N y capa `bg-[var(--mel-primitive-le-900)]` en modo `mix-blend-screen` para lograr el tinte fotográfico duotono de la marca. |
| `<IntroLogo />` | Figma «Animación» 1423:77 | Entrada de la portada (D-341). Marca: rayas en V (una cada 300 u.) tras una ventana con forma de M; bajan una raya en 2,05 s frenando (`cubic-bezier(0.25, 0.46, 0.45, 0.94)`) y paran en el logo; el logo entra con un fundido de 1 s; quieto 0,45 s; fundido de salida de 1 s (3,5 s). Fondo `surface-mid`, logo `bg-tinted`. Móvil: solo la marca (25,1vw, 94 px a 375; 85 px de alto); desde 768: marca `clamp(60px, 6.97vw, 140px)` (100 px a 1440; conjunto de 90 px de alto) y texto a 0,2 de la marca. Valores elegidos por el propietario en la simulación. |
| `<HeaderTitle />` | default / placeholder / filling / filled | Buscador de 4 estados con expansión animada de ancho en píxeles medidos y línea inferior de acento. |
| `<TimeSlider />` | — | Selector de rango de años (2004–2019) con dos handles arrastrables y clamping estricto. |
| `<ToggleSelector />` | Galería / Mapa / Lista | Conmutador de 3 posiciones con píldora deslizante mediante `transform`. |
| `<Cifras />` | En línea / `apilada` (desde 768px) | Fila de cifras de la portada y del panel del local: «142 EVENTOS». Número en `text-default` (Overline Bold, Body Bold en la vertical), de ancho fijo; nombre en Overline Bold `text-soft-brown` (D-380, Figma «Value for highlights», 1759:121306; antes Overline Regular en Subtle, retirado), en singular con el 1; a cero se esconde solo en el panel del local. Sin enlaces (D-368, D-369, D-370). |
| `<HojaCifras />` (D-403) | Desplegable (`lg+`) / hoja inferior (`<lg`) | Lista de nombres de una cifra. Desplegable: Figma `1869:96903`, alineado con su cifra, un solo nombre marcado. Hoja: Figma `1867:94773`, título «26 Promotores», subtítulo con la búsqueda y los años, y letras a partir de 40 nombres. «Dj Pepo» se escribe «Pepo, Dj». |
| Barra de scroll, `.barra-mel` (D-403) | Mouse Resting / Hover · Touch | Figma «Scroll Bar» `1879:29497`. 8 px, recta y siempre a la vista si hay más contenido. Carril `surface-mid`, tirador `bg-soft-brown` (`bg-tinted` en hover). En táctil la dibuja `Layout.astro`. Va en las listas de las cifras, la tabla de la Lista, el panel del local y el modal de `/panel`; en la galería, no. |
| `<TagWithLink />` | Default / Disabled | Etiqueta de metadata (*Overline Bold + Valor*) con truncado mediante `ellipsis` obligatorio. |
| `<Link />` | Default / Hover / Disabled | Enlace en Body Medium (D-377) con subrayado animado `scaleX` (0→1) en hover e icono de chevron deslizante opcional. |
| `<Boton />` (D-361) | `variant`: filled / outline · `size`: 48 / 40 · `icon` (20, detrás del texto) · `shadow` · `href` | Figma «Button» (`111:3929`) con texto (`Icon only=No`); el de solo icono es `<IconButton />`. Filled = Filled Tinted (`PRIMARIO_ESTADOS`); Outline = Outline Tinted con la mancha de tinta roja en hover (D-333, la capa «Tinta» de Figma) y fondo rojo al pulsar. Relleno 23/15 (el borde de 1px suma). Usos: Compartir de la ficha (outline 40, ancho fijo 136 y pegado a la derecha, «Copiado» con `mel-copiado`), estado vacío (filled 48) y, en `/info`, todo párrafo de la hoja que sea solo `[Texto](dirección)` (filled 40; con `mail` si es un correo). |
| Icono `share` (`Icon.astro`, D-359) | Compartir ⇄ ✓ | Dos iconos Material apilados (`ios_share` y `check`); con `.mel-copiado` en el botón uno se funde en el otro (300 ms de ida, 500 de vuelta). Sustituye a la animación SMIL de D-306. |
| `<SideMenu />` | Abierto / Cerrado | Panel lateral deslizable (496px) con selector de tema, disparo de intro y badge *"Nuevo"*. |
| `<FlyerCard />` | Resting / Hover | Tarjeta de la galería con escala ligera `scale-[1.02]` en reposo → `1.04` en hover, overlay de rayas y barra inferior informativa. |
| `<EventCardList />` | Default / Hover | Fila compacta de evento (miniatura 56×56 en fit sobre fondo secundario, título, fecha, chevron). Réplica JS en `buildEventCardListHtml()`. Usada en el panel del mapa y en la Lista en móvil. |
| `<BottomSheetHeader />` | — | Cabecera decorativa reutilizable de bottom sheets (Figma `269:11222`): tirador **rectangular** (80×5, sin redondear) + pliegue diagonal en la esquina superior derecha. El recorte del pliegue lo aporta el `clip-path` del contenedor del sheet; el componente pinta el tirador y la sombra del pliegue (SVG `feGaussianBlur`, `mix-blend-multiply`). Escala en horizontal sin límite. **Nada redondeado.** |
| Interruptor de `/panel` (D-189) | Apagado / Encendido / Desactivado | Rótulo (H4) + carril de 80×32 (`surface-mid`, borde por `outline` para que el carril mida 80 exactos) con manija de 40×32 en `bg-tinted`, sombra y check blanco. Se desplaza con `transform: translateX(40px)` — nunca con `left` (regla 2). **Todo su estado visual cuelga de `aria-checked`**, en `global.css`: el aspecto y lo que se anuncia salen del mismo atributo. No es un componente `.astro` todavía; hoy solo existe en `panel.astro` (Figma 1249:58237). |
| Globo de notas de `/panel` (D-188) | Abierto / Cerrado | `<div popover>` nativo con el formato del banner de sección (`banner-warning-bg` + borde `banner-warning-border`), 440px de ancho y `white-space: pre-wrap`. Capa superior del navegador — imprescindible: la tabla scrollea en horizontal y una caja dentro de una celda saldría recortada. Se ancla **por bordes** a su botón (`right`/`bottom`), porque al colocarlo aún no tiene medidas. |
| `<IconButton />` (D-081, D-358) | `type`: Primary / Phantom · `size`: 48 / 40 · Resting / Hover / Pressed / Focus / Disabled | Figma «Button» (`111:3929`). Primary = Filled Tinted, Phantom = Ghost Tinted; los colores de cada estado viven en `src/lib/ds.ts` (`PRIMARIO_ESTADOS`, `PHANTOM_ESTADOS`), que comparten todos los botones tinted del sitio. Sin sombra por defecto (D-358); `shadow` le pone la de Figma «Shadow=Yes» (`SOMBRA_BOTON`, D-361), que usa el botón de ordenar. Si el botón cambia de icono, los iconos van en el hueco en vez de en `icon`; los `data-*` pasan al botón. Borde de 1px transparente y anillo de foco `.mel-foco`. `size=48` aloja icono de 32px (Medium) y `size=40`, de 24px (D-359; la talla 24 se retiró). Los botones fantasma de las cabeceras (menú, X del menú lateral, X y compartir de la ficha) van a 40 en todos los anchos (D-378); a 48 quedan el botón de ordenar y la X del visor. Prop `href` opcional renderiza `<a>`. Icono puro sin botón en `<Icon />` (p. ej. `MenuItem.astro`). |

---

## Reglas UX e Interacción

1. **Subrayado de Enlaces**: Animado mediante `transform: scaleX()` desde la izquierda (nunca `text-decoration` nativo). **Siempre 8 px bajo la base de las letras y 1 px de grosor** (`.mel-raya`, D-376); en Figma, subrayado nativo con desplazamiento 8 px y grosor 1 px. Color: el del texto, que en hover es Text/Red/Hover. Al pulsar, el enlace vuelve a su color de reposo (D-377).
2. **Tinte Fotográfico Duotono**: Toda fotografía decorativa en blanco y negro (EmptyState, acordeones `/info`) debe incorporar la capa de mezcla `bg-[var(--mel-primitive-le-900)] mix-blend-screen`.
3. **Truncado de Celdas y Valores**: Ningún valor de tag o celda de lista debe realizar salto de línea; se fuerza el truncado con `ellipsis` y, en la tabla de la lista, efecto *marquee* al pasar el ratón.
4. **Protección de Imágenes**: Atributo `select-none`, `-webkit-user-drag: none` y deshabilitación del menú contextual en toda la galería y visores.
5. **Esquinas rectas (sin `border-radius`)**: **NADA en la web tiene bordes redondeados.** Botones, tarjetas, tiradores, sheets, badges, inputs… todo con esquinas rectas. El único recurso decorativo de borde es el **pliegue diagonal** del bottom sheet (`clip-path`, ver `BottomSheetHeader`). Si un mockup parece redondeado, es una ilusión del pliegue o un error de lectura.
6. **Sombras y dims unificados**: Toda sombra/scrim usa el primitivo `--mel-shadow-rgb` (Tinted 950) vía los tokens de elevación; los dims llevan además `mix-blend-multiply` para notarse en oscuro (ver sección *Sombras, Dims y Elevaciones*).
7. **Contadores entre paréntesis, nunca entre corchetes**: cualquier número que acompaña a un rótulo y depende de él —«Sin diseñador (17)», «Ver ocultos (17)», el día del historial, los marcadores del mapa— va entre paréntesis. Se unificó el 04/08/2026: convivían las dos formas y el paréntesis es el que ya usaba la web y el que deja leer mejor la cifra.
8. **Offset superior en móvil**: `pt-[10vh]` (header común de todas las páginas) se reduce 24px por debajo de `md` — `pt-[calc(10vh-24px)] md:pt-[10vh]` — para subir el contenido en pantallas pequeñas. El `SideMenu` ajusta su `min-h` en paralelo para alinear el botón de cerrar.

## La curva de los viajes (D-392)

Todo lo que se desplaza de un sitio a otro usa **la misma curva**, `--mel-curva-viaje` en `src/styles/global.css`:

```css
:root { --mel-curva-viaje: cubic-bezier(0.45, 0, 0.15, 1); }
```

- **Cómo se siente:** arranca suave pero sin quedarse parado y aterriza largo. Es parte de la identidad de la web.
- **Dónde va:** las tarjetas al filtrar y al ordenar (`FLIP_EASE` en `index.astro`, que la lee de la variable), y el cartel que vuela a su ficha (`event/[id].astro`, 0,5 s), el panel del local (lateral y hoja, 0,5 s) y las listas de las cifras.
- **Dónde no:** el hover, soltar un cartel, el giro de asentamiento o soltar una hoja con el dedo (ya va lanzada y se notaba un rebote). Son gestos, no viajes, y tienen su propia curva.
- **Si se retoca, se retoca en la variable**, nunca copiando el `cubic-bezier` a otro sitio.

## Transiciones de Navegación

### Fundido v1 (D-074)

Patrón mínimo para suavizar una **navegación real de página** (recarga dura — `window.location.href`, nunca `document.startViewTransition()` ni el `ClientRouter` de Astro; ver "Por qué recarga dura, no `ClientRouter`" más abajo). Dos mitades independientes, sin dependencias entre sí:

**Entrada (fade-in)** — CSS puro, ya activo sitewide, no requiere nada por página:
```css
/* src/layouts/Layout.astro, aplicado a <body> */
body { animation: mel-fade-in 0.25s ease; }
@keyframes mel-fade-in {
## Transición Estándar de Página: **Morphing v1** (D-074 / D-090)

Toda navegación entre la Home y los eventos o entre eventos colindantes utiliza el sistema unificado **Morphing v1**:

1. **Precarga Silenciosa W3C (`prefetch`)**:
   - Inyección de etiquetas `<link rel="prefetch">` para los eventos *Anterior* y *Siguiente* en el `<head>` de `event/[id].astro`.
   - Listener de `pointerenter` en las tarjetas de la Home (`index.astro`) que descarga el HTML del evento antes de pulsar.
2. **Navegación Fluida con View Transitions**:
   - `Layout.astro` expone la función de enrutado nativo `window.__melNavigate` (`astro:transitions/client`).
   - Las navegaciones entre eventos (`/event/A` → `/event/B`) y la apertura desde la Home invocan `window.__melNavigate(url)`, activando `View Transitions` nativas del W3C con morphing orgánico de imágenes (`view-transition-name: flyer-img-[id]`) y fundido cruzado sin pantallas en blanco.
3. **Cierre (`X` → `/`)**:
   - El botón de cierre es un enlace normal, así que la vuelta a Galería y a Lista es **navegación suave** con su transición. La recarga limpia (`data-astro-reload`) se reserva para la vuelta a un panel de mapa abierto, donde la transición llegaba a destiempo (D-117).
   - El estado del usuario (filtros, año, vista activa, lotes cargados, scroll y **qué flyer se estaba mirando**) se recupera mediante `sessionStorage` (`saveReturnState` / `applyReturnState`).
   - Volviendo a Galería, el contenedor se **oculta mientras se coloca** y se revela con un fundido de 0,25s, para que no se vea el recorrido hasta el flyer (D-122). Ese fundido exige un reflow forzado entre ocultar y revelar; sin él no se crea ninguna transición.
   - **El morphing es solo de ida.** A la vuelta no lo hay y **está descartado**, no pendiente: al capturar el estado final la galería aún es la del SSR y la tarjeta de destino no está en su sitio, así que el cartel volaría a donde no es (D-122).

```js
// Enrutado nativo Morphing v1
if (typeof window.__melNavigate === 'function') {
  window.__melNavigate(url);
} else {
  document.body.style.transition = 'opacity 0.15s ease';
  document.body.style.opacity = '0';
  setTimeout(() => { window.location.href = url; }, 150);
}
```


## Estado pulsado en táctil (provisional)

En un móvil no hay `hover`, y el diseño solo define ese estado: se toca un botón
y no cambia nada hasta que la acción termina. `:active` **es** el pseudo-estado
nativo de "pulsado", así que no hay que inventar nada — solo usarlo.

Mientras cada componente no tenga su estado pulsado diseñado, `global.css`
aplica una respuesta **uniforme y neutral** bajo `@media (hover: none)`: opacidad
0,55 y `transition-duration: 0s` sobre enlaces, botones, `summary` y `.filter-tag`.
La duración a cero es deliberada: la realimentación al pulsar tiene que ser
inmediata, no una transición de 200ms que llega cuando ya has soltado el dedo.

**No se puede "usar el hover como pulsado" sin más**: las clases `hover:` de
Tailwind compilan a selectores `:hover`, y remapearlas en bloque exigiría tocar
la configuración del framework, con efecto en todo el sitio.


## Cuándo NO debe verse el estado pulsado

Dos casos, los dos detectados usando el sitio en un teléfono:

1. **Lo que no hace nada no se pulsa.** Los recuentos de la home y del panel
   (Eventos, Artistas, Diseñadores…) llevan la clase `.filter-tag` y estaban en
   la regla genérica de atenuado, así que se apagaban al tocarlos sin ser
   pulsables: prometían una acción inexistente. Una tag que sí enlaza entra por
   `a:active`, porque su valor es un enlace de verdad.

2. **Desplazar no es pulsar.** El navegador enciende `:active` en cuanto tocas y
   lo mantiene durante todo el gesto, así que arrastrar para hacer scroll sobre
   una lista dejaba sus filas iluminadas como si fueran a abrirse. Un oyente en
   `Layout.astro` marca la raíz con `mel-desplazando` en cuanto el dedo se mueve
   más de 8px, y el CSS anula el pulsado mientras dure. Por debajo de ese umbral
   —un dedo quieto que tiembla— el pulsado sí se ve, que es lo que se quiere.
   La marca se retira en el fotograma siguiente al `touchend`: quitarla en el
   acto deja que el `:active` residual pinte un parpadeo al levantar el dedo.
