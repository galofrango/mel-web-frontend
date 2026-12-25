# Galería a pantalla completa al bajar — diseño

25/12/2026 · Aprobado por el propietario el 25/12/2026 · Será D-400

## Para qué

Que al recorrer la galería solo se vean carteles. Hoy cabecera y slider se llevan
el 43 % del alto en un iPhone (208 + 80 de 664 px), el 31 % en tablet
(264 + 80 de 1106) y el 38 % en un portátil (200 + 100 de 800).

## Decidido por el propietario

- En la Galería y, desde la misma tarde, en las tarjetas de la Lista (móvil, menos de
  440 px). La tabla de la Lista y el Mapa no cambian.
- En todas las pantallas: móvil, tablet y ordenador.
- Se esconde tras bajar unos 150 px seguidos; vuelve tras subir unos 60.
- Cabecera hacia arriba y slider hacia abajo, deslizando a la vez, sin fundido.
- Al volver sale todo, por encima de los carteles.

- Con una búsqueda fijada se queda la fila del buscador; lo demás se esconde.
- Con «reducir movimiento» no se esconde nada (a revisar más adelante).
- Al volver de una ficha, la galería sale como se dejó. Queda para otra vuelta que la
  interfaz entre con suavidad cuando el cartel termine su viaje.
- Más adelante, quizá, esconderla también al recorrer la galería de abajo arriba.

## Formas de hacerlo

1. **Flotando por encima (elegida).** La galería ocupa siempre toda la pantalla y
   reserva dentro el hueco de la cabecera y el del slider. En reposo se ve igual que
   ahora. Esconder solo mueve las dos franjas: la galería no cambia de tamaño, no se
   recoloca nada y no hay salto.
2. **La galería crece y encoge.** Menos cambios de estructura, pero habría que
   corregir el scroll a mitad de la inercia del dedo, y en iPhone eso da tirones.
   Descartada.

## Propuesto por Claude (corregible)

- **Arriba del todo, siempre visible.** Tampoco se esconde sin resultados o con tan
  pocos carteles que apenas hay scroll.
- **Abajo del todo no vuelve sola**: hay que subir, como en el resto.
- **Solo cuenta el scroll del visitante** (dedo, rueda, teclado, barra). El de los
  tiradores, el buscador, el cambio de ancho y la vuelta de una ficha ni esconde ni
  enseña, y pone a cero la cuenta. El rebote del iPhone, arriba y abajo, no cuenta.
- **No se esconde** con el buscador abierto o escribiendo, ni con un tirador cogido.
- **Teclado**: si el foco entra en la cabecera o el slider, aparecen, y no se
  esconden mientras el foco del teclado siga ahí.
- **Desde arriba del todo** se esconde cuando los carteles ya han llegado al borde de
  la pantalla (unos 200 px, no 150): antes quedaría una franja vacía.
- **Cambiar de vista** la enseña siempre.
- **Duración**: 550 ms con la curva de los viajes (D-392). Eran 320 y al propietario le pareció brusco,
  sobre todo en el móvil.

## Qué se toca

`src/pages/index.astro`, y nada más salvo que las pruebas digan otra cosa: la caja de
`#view-galería`, las dos franjas, y un vigilante del scroll. Del motor `sitio`, las
cuentas que usan el alto de la caja como «lo que se ve»: el viaje al tirador derecho,
y la colocación al volver de una ficha.

## Se da por bueno cuando

- En reposo, los carteles están en los mismos píxeles que en la v1.28.3 (390, 820 y
  1440 de ancho).
- Al esconder y enseñar, ningún cartel cambia de sitio.
- Ninguno de los scrolls automáticos esconde ni enseña nada.
- El primer cartel y el último se ven enteros con la interfaz a la vista.
- Ida y vuelta de la ficha igual que ahora, con la interfaz a la vista y escondida.
- Probado en Chrome y en el motor de Safari; el tacto y el rebote, por el propietario
  en su iPhone.

## Plan

1. Prueba automática y posiciones de la v1.28.3 (`herramientas-medicion/galeria-completa.mjs`).
2. Cabecera y slider flotando, con la galería a toda la pantalla y el motor contando
   solo lo que se ve entre los dos.
3. Vigilante del scroll, buscador fijado, teclado y vuelta de la ficha.
4. Chrome, WebKit y Safari del Mac; revisión del código; prueba del propietario.
