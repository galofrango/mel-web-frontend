/**
 * Clases de estado del Design System que necesitan MÁS de un componente.
 *
 * Nace de un desajuste real: al cambiar el pulsado del botón phantom (Figma
 * 111:3934, de "el icono cambia de color" a "una placa detrás"), el cambio se
 * aplicó en `IconButton.astro` y `MenuItem.astro` (hoy ya un IconButton) se quedó atrás — pintaba los
 * mismos tokens a mano porque no puede anidar el componente (ver abajo). Dos
 * copias, una actualizada. Aquí hay una sola.
 *
 * Por qué son DOS cadenas y no una con el prefijo calculado: Tailwind encuentra
 * las clases leyendo el código fuente como texto. Una cadena montada con
 * `${prefijo}hover:...` no aparece literal en ninguna parte, así que Tailwind no
 * generaría esa utilidad y la clase quedaría escrita en el HTML sin ningún CSS
 * detrás. Es el fallo clásico de este framework, y es silencioso.
 *
 * (`PHANTOM_ESTADOS_GRUPO`, la versión para un hueco de icono dentro de otro
 * botón, se borró en D-361: el botón de menú ya es un IconButton de verdad.)
 *
 * D-358 — Los estados son los del componente «Button» de Figma (111:3929), uno
 * a uno: `PRIMARIO_ESTADOS` = Filled Tinted (hover y pulsado oscurecen o aclaran
 * el MISMO tono, ya no saltan al rojo) y `PHANTOM_ESTADOS` = Ghost Tinted (placa
 * `bg-tinted-ghost` detrás en hover y pulsado). Todos llevan borde de 1px
 * transparente —el de Figma— para medir lo mismo que un botón con contorno al
 * lado, sin sombra («hasta nueva orden») y con el anillo de foco `.mel-foco`
 * (global.css). Para cambiar un color de botón: aquí o en el token, nunca en
 * cada componente.
 *
 * `.mel-pulsado` es el pulsado que SOBREVIVE al dedo (ver `Layout.astro`): en un
 * teléfono, `:active` se suelta al levantar el dedo, así que si la acción tarda
 * te quedas sin saber si has acertado. Lo pone el JS solo en punteros táctiles,
 * de modo que en escritorio esto nunca llega a activarse.
 */

export const PHANTOM_ESTADOS =
  'text-mel-text-tinted border border-transparent ' +
  'hover:bg-mel-bg-tinted-ghost hover:text-mel-text-subtle ' +
  'active:bg-mel-bg-tinted-ghost active:text-mel-text-default ' +
  '[&.mel-pulsado]:bg-mel-bg-tinted-ghost [&.mel-pulsado]:text-mel-text-default ' +
  'disabled:bg-transparent disabled:text-mel-text-disabled disabled:cursor-default mel-foco';

// Ghost Red (D-361): la X de una búsqueda fijada, en rojo para que no se olvide
// que hay un filtro puesto. Placa `bg-red-ghost` en hover y pulsado.
export const PHANTOM_ROJO_ESTADOS =
  'text-mel-text-red border border-transparent ' +
  'hover:bg-mel-bg-red-ghost hover:text-mel-text-red-hover ' +
  'active:bg-mel-bg-red-ghost active:text-mel-text-red-pressed ' +
  '[&.mel-pulsado]:bg-mel-bg-red-ghost [&.mel-pulsado]:text-mel-text-red-pressed ' +
  'disabled:bg-transparent disabled:text-mel-text-disabled disabled:cursor-default mel-foco';

export const PRIMARIO_ESTADOS =
  'bg-mel-bg-tinted text-mel-text-on-tinted border border-transparent ' +
  'hover:bg-mel-bg-tinted-hover ' +
  'active:bg-mel-bg-tinted-pressed [&.mel-pulsado]:bg-mel-bg-tinted-pressed ' +
  'disabled:bg-mel-bg-disabled disabled:text-mel-text-disabled disabled:cursor-default mel-foco';

/**
 * Propiedad «Shadow=Yes» del Button de Figma (D-361): `Effects/Shadow/Button
 * Tinted` (-4 4 0) en reposo, hover y foco; sin sombra al pulsar ni desactivado.
 * La usa `IconButton` con `shadow`.
 */
export const SOMBRA_BOTON =
  'shadow-[-4px_4px_0_var(--mel-shadow-tinted)] ' +
  'active:shadow-none [&.mel-pulsado]:shadow-none disabled:shadow-none';
