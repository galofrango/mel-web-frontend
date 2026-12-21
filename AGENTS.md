# Guía para Agentes de IA

Este archivo es el punto de entrada para **cualquier** agente de IA (Claude, Gemini, ChatGPT, Copilot, Cursor, Windsurf u otros) que trabaje en este repositorio. No contiene instrucciones específicas de ningún modelo en particular y constituye la fuente de orientación operativa del proyecto.

La documentación del repositorio es la **única fuente de verdad** del proyecto. Las conversaciones son temporales; la documentación es permanente.

Lee este documento primero; después, consulta según la tarea:

- Visión de producto y filosofía → [docs/product.md](docs/product.md)
- Arquitectura y flujo de datos → [docs/architecture.md](docs/architecture.md)
- Estilos, componentes y reglas de UX → [docs/design-system.md](docs/design-system.md)
- Convenciones y flujo de trabajo → [docs/development.md](docs/development.md)
- Decisiones de diseño e ingeniería → [docs/decisions.md](docs/decisions.md)
- **Insights de usuarios** → [docs/insights.md](docs/insights.md)
- Preparación de los carteles (dimensiones, formato, color) → [docs/imagenes.md](docs/imagenes.md)
- Estado del proyecto y roadmap → [docs/roadmap.md](docs/roadmap.md)
- Diario de sesiones (**congelado**, solo histórico) → [docs/journal.md](docs/journal.md)

> **¿Retomando el proyecto en una sesión nueva?** Empieza por
> **[docs/traspaso.md](docs/traspaso.md)**: qué quedó a medias, cómo probar en un
> teléfono real, qué NO se puede reproducir en un entorno de agente, y las
> trampas de este código que ya han costado horas.

> **Cómo funciona la navegación del sitio** (orden de las tarjetas, navegación
> entre eventos, filtros, volver al sitio de origen) → **[Contrato de Navegación](docs/architecture.md#contrato-de-navegación-fuente-única-de-verdad)**.
> Es normativo: si el código lo contradice, es un bug del código.

---

## Qué es este proyecto

**Memoria Electrónica Leonesa (MEL)** es un archivo web de flyers y carteles de la escena electrónica de León, sin año de corte: el rango sale de los datos (2000–2026 el 04/12/2026). El idioma de la interfaz y del contenido es **español**.

No existe base de datos ni backend propio. Los datos se leen en cada request desde una hoja pública de Google Sheets.

---

## Stack

| Capa | Tecnología |
|------|-----------|
| Framework | Astro 7, `output: 'server'`, adaptador `@astrojs/vercel` |
| Estilos | Tailwind CSS 4 vía `@tailwindcss/vite`, design tokens propios en `src/styles/global.css` |
| Scripts de cliente | JavaScript Vanilla (sin React, Vue ni librerías de UI externas) |
| CMS | Google Sheets — endpoint público `gviz/tq` |
| Imágenes | Google Drive — endpoint directo `https://lh3.googleusercontent.com/d/ID=w1000` (D-258) |
| Mapa | Google Maps JS API (cargador en línea de `Layout.astro`) + MarkerClusterer 2.6.2 copiado en `public/vendor/` (D-291) |
| Navegación | View Transitions (`ClientRouter` de Astro) |
| Deploy | Vercel (SSR); las funciones corren en París (`cdg1`, `vercel.json`, D-298) |
| Tests | Sin framework automatizado; verificación manual en navegador real |

---

## Comandos

```bash
npm run dev      # servidor de desarrollo en http://localhost:4321
npm run build    # compilación de producción (SSR)
npm run preview  # previsualiza el build local
```

**Producción sale sin comentarios** (D-280): en `astro build`, `plugins/quitar-comentarios.mjs` los quita del HTML y de los scripts en línea. La fuente de verdad es `src/`, que los conserva y es donde se escriben y se leen; `npm run dev` no ejecuta el plugin. No actives `build.sourcemap` en Vite: los mapas de código publicarían `src/` entero, comentarios incluidos, y anularían todo esto (hoy no se genera ninguno). Nunca edites un archivo de `dist/` o `.vercel/` ni des por perdido un comentario porque no salga en el navegador. Ojo con `npm run preview`: no sirve la salida del adaptador de Vercel; cómo probar el build en local está en D-280.

### RTK (Rust Token Killer)

CLI que comprime la salida de comandos de terminal antes de que llegue al contexto del agente — mismas respuestas, menos tokens. Instalado como `rtk-lite-cc` vía cargo.

Uso: anteponer `rtk` al comando. Ejemplos:

```bash
rtk git status    # git status compacto
rtk git diff      # diff condensado
rtk npm run build # build filtrado (solo errores)
rtk ls            # listado optimizado
```

---

## Origen de los datos

### Hoja de Google Sheets (CMS)

Los datos se obtienen en SSR mediante el endpoint `gviz/tq` de una hoja pública:

```
https://docs.google.com/spreadsheets/d/{SHEET_ID}/gviz/tq?tqx=out:json&sheet={HOJA}
```

La respuesta es JSON-P; el proyecto lo parsea extrayendo el JSON entre `/*O_o*/\ngoogle.visualization.Query.setResponse(` y `);`.

### Columnas de la hoja de Flyers

Los datos se mapean por índice de columna (`c[n]`). Propiedades resultantes en el objeto de evento:

| Índice | Propiedad JS | Descripción |
|--------|-------------|-------------|
| `c[0]` | `evento` | Nombre del evento |
| `c[2]` | `urlDrive` | URL de Google Drive de la imagen (`/file/d/ID/view`) |
| `c[3]` | `fecha` | Fecha (formato DD/MM/YYYY) |
| `c[4]` | `lugar` | Nombre del local o espacio |
| `c[5]` | `localidad` | Localidad (pueblo o ciudad; la hoja no lleva barrios) |
| `c[6]` | `coordenadas` | Coordenadas para el mapa |
| `c[7]` | `artistas` | Artistas del cartel |
| `c[8]` | `organiza` | Promotor / organizador |
| `c[9]` | `descripcion` | Texto libre sobre el evento |
| `c[10]` | `idMel` | Identificador único (`MEL-XXX`). Solo se importan filas cuyo `idMel` empiece por `"MEL-"` |
| `c[11]` | `carruselOrder` | Orden dentro del carrusel de imágenes del evento |
| `c[13]` | `disenador` | Autor del diseño gráfico |
| `c[16]` | `existeOriginal` | Si existe el flyer físico original |
| `c[21]` | `formato` | Tipo de pieza (p. ej. `"Flyer"`) |
| `c[24]` | `notasArchivo` | Notas internas de archivo |
| `c[25]` | `ocr` | Columna Z, **«Otros»** en la hoja. El nombre `ocr` es histórico; se lee y no se pinta |
| `c[26]` | `notasOcultas` | Columna AA, «Notas desde el panel» (`/panel`) |

> **Quién rellena cada columna**: el menú MEL crea la fila (enlace a Drive, `MEL-XXX`); el resto lo escribe una conversación con Claude vía `Claude.gs` y lo revisa el propietario → [D-353](docs/decisions.md#d-353--cómo-se-cataloga-cada-cartel-el-menú-mel-crea-la-fila-y-una-conversación-con-claude-rellena-el-resto-claudegs).

> Índices intermedios (`c[1]`, `c[12]`, `c[14]–c[15]`, `c[17]–c[20]`, `c[22]–c[23]`) están en la hoja pero no se usan actualmente.

### URLs de imagen

Un enlace `drive.google.com/file/d/ID/view` **no** carga en `<img>`. Siempre se convierte vía `extractDriveImage()` a:

```
https://lh3.googleusercontent.com/d/ID=w1000
```

(Hasta D-258 era `drive.google.com/thumbnail?id=ID&sz=w1000` — un redirect incacheable hacia exactamente esta URL, ~0,24s de peaje por foto en cada carga. El directo se cachea 24h en el navegador.)

Todo `<img>` remoto debe incluir `referrerpolicy="no-referrer"`.

---

## Estructura de carpetas

Ver el árbol comentado en [README.md](README.md#estructura-general). Puntos críticos:

- `src/pages/index.astro` es un **monolito deliberado** (más de 7000 líneas): contiene las tres vistas de la home (Galería, Mapa, Lista), el buscador, los filtros y el mapa con su panel lateral. **Nunca lo leas entero de golpe; usa `grep` para localizar secciones.** Ya no contiene ningún overlay de detalle — abrir un cartel navega a `/event/[id]` (D-154).
- `src/lib/mel.ts` es la **capa de datos, y es la única**: lectura de la hoja, parseo del JSON-P, mapa de columnas, agrupado por evento y los ayudantes de fecha/imagen/escape. Las tres páginas que leen la hoja importan de aquí (D-153). Ojo con el límite de la regla 7: los scripts de cliente **no pueden importar de este módulo**.
- `src/components/` contiene los componentes Astro de presentación, anotados con su nodo de Figma en `data-node-id`. Todos se importan desde algún sitio: si añades uno que no se use, bórralo o no lo añadas — un componente huérfano que dice ser "la referencia" de un marcado acaba mintiendo (D-154).

---

## Uso de Superpowers (obligatorio)

Antes de implementar cualquier nueva feature, componente o funcionalidad significativa, **siempre** invoca el skill `superpowers:brainstorming` mediante la herramienta `Skill`. No empieces a tocar código sin haber pasado por ese paso.

Para bugs o comportamiento inesperado, usa `superpowers:systematic-debugging` antes de proponer ningún arreglo.

Antes de escribir código de implementación, usa `superpowers:test-driven-development` para definir los tests primero.

Al completar una tarea o feature, usa `superpowers:requesting-code-review` para verificar que el trabajo cumple los requisitos.

---

## Política de Actualización Continuada de la Documentación

La documentación se mantiene de forma **proactiva y continua**. La documentación no es un paso opcional al final, sino parte integral del desarrollo.

Cada vez que durante una sesión ocurra alguna de las siguientes situaciones:
- Se toma una decisión de arquitectura o producto.
- Cambia un flujo de usuario o se añade/elimina una funcionalidad.
- Se introduce una convención, dependencia o limitación técnica.
- Cambia el roadmap o el estado del proyecto.

Debes aplicar los siguientes tres niveles de actualización:

### NIVEL 1 — Actualización Automática
Si los cambios son pequeños, objetivos y no modifican decisiones estratégicas, actualiza directamente la documentación sin preguntar.
- *Ejemplos:* Registrar una decisión en `decisions.md`, mover tareas en `roadmap.md`, documentar una API/componente ya creado, o corregir textos desactualizados. (`journal.md` está congelado: la cronología la lleva `git log`.)
- Al finalizar, indica qué archivos has actualizado.

### NIVEL 2 — Solicitar Confirmación
Si la actualización implica modificar decisiones estratégicas, reorganizar la estructura documental o cambiar sustancialmente el flujo de trabajo, solicita confirmación antes de aplicar los cambios:
> *"Hemos tomado decisiones que probablemente deberían quedar reflejadas en la documentación del proyecto. ¿Quieres que la actualice ahora?"*

### NIVEL 3 — Gestión de Conflictos
Si detectas discrepancias entre la documentación, el código o conversaciones previas, **no modifiques nada automáticamente**. Explica el conflicto, propón la mejor solución justificada y espera instrucciones.

---

## Reglas Importantes (Aprendidas mediante bugs reales en producción)

1. **Inicialización solo vía `astro:page-load`:** Todo script de cliente se engancha con `document.addEventListener('astro:page-load', init)`. Nunca llames a `init()` directamente fuera del listener (causa doble binding). Los listeners de `window` y `document` que se añaden dentro de un init se registran obligatoriamente con un `AbortController` **propio de cada script**, guardado en `window` y abortado al empezar el init: `_melAbortCtrl` la portada, `_melDetailAbortCtrl` la ficha, `_melTimeSliderAbortCtrl` el deslizador, `_melSearchAbortCtrl` el buscador… (ver `TimeSlider.astro`). `window` y `document` sobreviven a la navegación suave: un oyente sin señal se suma en cada visita, sigue actuando y retiene la página vieja entera en memoria (D-297: +3.350 nodos por vuelta de una ficha y la galería filtrando una vez por cada portada acumulada). Y compartir el mismo controlador entre scripts hace que unos desenganchen los oyentes de otros.
2. **Animaciones contenidas = `transform` CSS (FLIP), no `view-transition-name`:** Los elementos con `view-transition-name` se animan en la capa superior del navegador y se escapan de cualquier `overflow: hidden`. Para animar dentro de contenedores con scroll o clipping usa la técnica FLIP con transforms.
3. **No apiles `document.startViewTransition()`:** Iniciar una transición mientras otra está pendiente la supersede (las animaciones se congelan o no se ven). Coalesce las llamadas con `requestAnimationFrame` (ver `updateSlider()` en index.astro).
4. **`history.back()` + fade propio = tirón:** El `ClientRouter` de Astro intercepta la navegación y superpone su propia transición. Para navegaciones con fade manual usa `window.location.href = ...` (recarga dura).
5. **`calc()` dentro de `<col style="width:...">` no es fiable:** En este entorno renderiza columnas desiguales; usa porcentajes planos calculados a mano.
6. **`text-overflow: ellipsis` exige la cadena completa:** Aplica `overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:100%` al propio elemento. En contenedores flex anidados es indispensable añadir `min-w-0` a toda la cadena de padres.
7. **Los componentes Astro no existen en cliente:** un componente `.astro` se renderiza en el servidor y punto; el HTML que genera el JS en el navegador tiene que replicar su marcado y sus clases a mano. **Y no se arregla con un `import`:** los scripts de `index.astro` y de la ficha llevan `define:vars`, lo que en Astro implica script **inline**, y un script inline no pasa por Vite — el `import` se queda como texto literal y revienta en el navegador (comprobado, ver D-155). Si algo tiene que cruzar al cliente, **calcúlalo en el servidor y pásalo por `define:vars`**.

   Réplicas vivas **hoy** (la única que queda de marcado): `FlyerCard.astro` ⇄ `buildGalleryCard()` en `index.astro`. Están verificadas idénticas y cada una apunta a la otra; si tocas una, toca la otra y **compáralas**.

   Duplicadas por la misma razón, en el script de `index.astro`: `extractDriveImage`, `escHtml`, `formatFechaDMY`, `getYear` y `parseDateToNumber`, cuya fuente de verdad es `src/lib/mel.ts`.

   Y una pareja de NÚMEROS, no de marcado: `DESLIZ` en `panel.astro` tiene que valer lo mismo que la transición de `.sec-viajando` en `global.css` — el JavaScript cuenta el tiempo que el CSS tarda, y si se separan, el remate de la animación llega antes o después de tiempo. Está avisado en los dos sitios.

   Y el patrón que **sí** esquiva el problema, preferible siempre que se pueda: `AdaptiveTagsRow` renderiza el marcado en SSR y `updateAdaptiveTagsRow()` solo escribe los valores dentro. Así se retiró `makeTagHtml()`, y así se hizo con `EmptyState`.

   Lo que la historia de esta regla enseña: un componente que **no se importa en ningún sitio** y se anuncia como "la referencia" del marcado es peor que no tenerlo. Nada rompe cuando se desvía, así que se desvía. Pasó con `EventCardList.astro` (D-154).
8. **URLs de Google Drive (`extractDriveImage`):** Un enlace `drive.google.com/file/d/ID/view` no carga en un `<img>`; conviértelo siempre, vía `extractDriveImage()`, al endpoint directo `https://lh3.googleusercontent.com/d/ID=wANCHO` (D-258 — NO al viejo `drive.google.com/thumbnail`, que es un redirect incacheable hacia este mismo destino y costaba ~0,24s por foto en cada carga). Todo `<img>` remoto debe incluir `referrerpolicy="no-referrer"`.
9. **Espaciados verticales en `vh` y de intro en `%`:** Están calibrados a 1440px de ancho / ~1100px de alto para reproducir los píxeles aprobados por el propietario en pantalla 4K. No los reconviertas a píxeles fijos.
10. **Geometría del Header unificada:** Mismo padding superior `pt-[10vh]` y misma fila en todas las páginas. El título colapsa a "M.E.L." por debajo de **440px** (no en `lg`; la cuenta está en `HeaderSimple.astro` y en D-152) y el menú a icono, con gap de 16px. En páginas nuevas **usa `<HeaderSimple />`**, no copies el marcado: estuvo duplicado byte a byte en `exposiciones`, `info` y `404` porque esta misma regla decía "replica el header", y eso es una invitación a que se desincronicen. La home no lo usa —lleva el buscador (`HeaderTitle`) y su título es un campo, no un enlace—, pero la geometría de la fila y el punto de colapso SÍ tienen que coincidir entre ambas: si no, el título salta de sitio al navegar.
11. **Estabilidad de la Galería:** El masonry de la galería usa CSS Grid + `row-span` medido por imagen (`sizeGalleryCard()` en index.astro). No uses CSS multicolumna con scroll infinito porque rebalancea todas las columnas al añadir un lote.
12. **Contexto de Apilamiento para Blend Modes (`isolation: isolate`):** Las capas con `mix-blend-multiply` o `mix-blend-screen` requieren `isolation: isolate` en su contenedor padre directo para evitar desvanecimientos anómalos o comportamientos impredecibles con el fondo del navegador.
13. **Sistema de Estados Vacíos (`EmptyState`):** Utiliza `<EmptyState variant="construction|no-results" />` o su réplica de marcado JS. Implementa el tinte fotográfico duotono (`bg-[var(--mel-primitive-le-900)]` + `mix-blend-screen` sobre imagen en blanco y negro).
14. **La entrada de la portada (`IntroLogo.astro`, D-341) va en la ruta crítica:** sale una vez por visita y solo si la visita empieza en la portada, y lo decide el script del `<head>` de `Layout.astro` ANTES del primer pintado (clase `mel-intro` en `<html>`; la visita la marca `mel-visita` en la memoria de la pestaña, en el primer `astro:page-load` de cualquier página). Por eso el componente es lo PRIMERO del cuerpo de `index.astro`: la portada pesa ~900 KB y el navegador pinta antes de leerla entera. Nada de imágenes ni scripts aparte: SVG en línea, CSS y un script en línea mínimo. Con «reducir movimiento», no sale. Si se cambia la duración (1 s de entrada del logo, 2,05 s de rayas + 0,45 quieto + 1 s de fundido de salida = 3,5 s), volver a medir con Lighthouse con y sin ella (`--force-prefers-reduced-motion` la quita). La intro CMYK anterior (capas Amarilla/Magenta/Cian, regla 14 vieja) está retirada; su historia, en D-341.
15. **Estabilidad de la Navegación Evento → Mapa (NUNCA ALTERAR SSR/ANIMACIONES DE ESTE FLUJO):** No intentar añadir transiciones ni cambiar las clases activas de SSR al navegar desde "Lugar" en la ficha del evento a la vista de Mapa. Cambiar la vista SSR por defecto o el flujo de inicialización rompe los event listeners del panel lateral, dejándolo atascado. Conservar siempre la apertura asíncrona cliente (`populateSidePanel`) y la gestión manual del listener de cierre.
16. **Control Estricto de Commits y Validación:** NUNCA realizar commits en Git, ni crear tags, ni dar por validado un cambio por iniciativa propia. Ningún trabajo se considera validado hasta que el usuario lo revise visualmente y dé su conformidad u orden explícita de commit.

17. **Las fuentes nunca por su nombre a mano (D-284):** Space Grotesk y Lora las descarga Astro al compilar (`fonts` en `astro.config.mjs`) y las sirve desde `/_astro`. Astro les pone un sufijo con hash al nombre de familia, así que `font-family: 'Space Grotesk'` o `'Lora'` escrito a mano **no encuentra la fuente y cae a la del sistema sin avisar** (pasó con `.mel-marker-label`, las etiquetas del mapa). Usa `var(--font-sans)` / `var(--font-serif)`; en un canvas, `getComputedStyle(document.body).fontFamily`. Para una fuente nueva: añadirla a `fonts`, un `<Font>` en `Layout.astro`, y comprobar en el navegador que los textos no cambian de ancho.

---

## Qué Evitar

- Añadir frameworks de UI (React, Vue, Svelte), librerías de animación (GSAP, Framer Motion) o dependencias nuevas sin necesidad clara.
- Reformatear o "limpiar" masivamente `index.astro`: los diffs grandes generan regresiones en estado acoplado.
- Alterar valores de diseño "a ojo": verifica siempre contra Figma o [docs/design-system.md](docs/design-system.md).
- Modificar los problemas aparcados explícitamente sin solicitud previa (ver "Problemas conocidos" en [docs/roadmap.md](docs/roadmap.md)).
- Inventar contenidos o textos: provienen exclusivamente de la hoja de Google Sheets.

---

## Definition of Done (DoD) — Comprobación de Fin de Tarea

Antes de dar cualquier tarea importante por finalizada, debes verificar internamente el siguiente checklist:

- [ ] **El código funciona** y pasa la compilación (`npm run build`).
- [ ] **No existen regresiones conocidas** en escritorio o móvil.
- [ ] **La verificación manual se ha realizado** en navegador real.
- [ ] **La documentación refleja los cambios** y sigue siendo la principal fuente de verdad.
- [ ] **Las decisiones importantes han quedado registradas** en `docs/decisions.md`.
- [ ] **El roadmap está actualizado** en `docs/roadmap.md` si procede.
- [ ] **Si el cambio afecta al comportamiento de navegación, el Contrato de Navegación de `docs/architecture.md` lo refleja.**
- [ ] **Si va a producción, la versión está subida** en `package.json` y con su etiqueta `vX.Y.Z` preparada para el commit (ver «Versionado» en [docs/development.md](docs/development.md#versionado)). El número sale en el pie del menú lateral.

---

## Cómo Realizar y Probar Cambios

1. **Localizar con `grep`:** Busca ids, clases o atributos `data-node-id` / `data-name`.
2. **Consultar Figma:** Verifica nodos de Figma anotados en el código cuando realices ajustes visuales.
3. **La ficha de evento es UNA página, no un espejo.** Vive solo en `src/pages/event/[id].astro`. ~~Actualiza también el overlay SPA de `index.astro`.~~ **Ese overlay no existe**: era el lightbox viejo, se sustituyó por navegación real y su marcado se quedó muerto y oculto hasta que se borró (D-154). Esta regla mandaba durante ese tiempo a editar código que no se renderizaba nunca. Si buscas el espejo que queda, es el de la tarjeta de galería — regla 7.
4. **Prueba local en servidor de desarrollo:**
   ```sh
   npm run dev      # servidor en http://localhost:4321
   ```
5. **Verificación en Navegador:**
   - Comprueba escritorio y móvil (375px; breakpoints `md: 768px` y `lg: 1024px`).
   - Verifica la navegación suave (`ClientRouter`) además de la recarga directa.
   - En entornos sandbox sin renderizado de pantalla, fuerza una captura de pantalla antes de diagnosticar errores de layout (evita falsos positivos con `getBoundingClientRect()` o `requestAnimationFrame`).
6. **Aplicar Definition of Done (DoD)** antes de considerar la tarea finalizada.

---

## Mantenimiento de la Documentación

Cualquier cambio de arquitectura, nuevo componente, regla o decisión de UX debe quedar documentado al finalizar la tarea:
- Decisión técnica / alternativa descartada → [docs/decisions.md](docs/decisions.md)
- **Observación de un usuario usando el sitio** → [docs/insights.md](docs/insights.md).
  Obligatorio cuando el propietario cuente algo que ha visto hacer a alguien, y
  aunque no lleve a ningún cambio. Es lo primero que se pierde: el código dice
  qué hace y `decisions.md` cómo se implementó, pero ninguno recuerda que alguien
  no encontró el buscador — y sin eso, dentro de un año alguien deshace el
  arreglo sin saber que arreglaba algo. Separar siempre lo que dijo un usuario de
  lo que prefiere el propietario.
- Módulo / flujo de datos → [docs/architecture.md](docs/architecture.md)
- Token / componente UI → [docs/design-system.md](docs/design-system.md)
- Tareas completadas / pendientes → [docs/roadmap.md](docs/roadmap.md)
- Comportamiento de navegación → [Contrato de Navegación](docs/architecture.md#contrato-de-navegación-fuente-única-de-verdad)
- Registro cronológico → `git log` (`journal.md` está congelado)

---

## Decisiones

### 2026-07-24 — Stack inicial confirmado

**Decisión:** Astro 7 SSR + `@astrojs/vercel` + Tailwind CSS 4 + Vanilla JS. Sin frameworks de UI (React, Vue, Svelte). Sin base de datos propia.
**Motivo:** Coherencia con el diseño aprobado en Figma. La hoja de Google Sheets es suficiente como CMS para el volumen de datos actual.

### 2026-07-24 — CLAUDE.md como fuente de verdad operativa

**Decisión:** Este archivo reemplaza cualquier instrucción verbal de sesiones anteriores. Las reglas críticas viven aquí, no en la memoria de sesión.
**Consecuencia:** Cualquier regla nueva aprendida de un bug real se añade a la sección "Reglas Importantes" de este archivo.
