# 016 — Generar tarjeta desde el Historial

**Estado:** implementada
**Fecha:** 2026-11-26     **Autor:** Toni + Claude
**Parte de:** Bloque 4.2 de [[014-plan-mejoras-nov2026]]

## Problema

La tarjeta compartible (imagen PNG, spec 002) solo se genera justo al
cerrar una sesión — si Toni quiere compartir o guardar una sesión de hace
dos semanas, no puede.

## Para quién

Toni, al revisar el Historial y querer una tarjeta de un día ya pasado.

## Decisiones

- **Con los datos de ese día exacto, no recalculados.** El rango de la
  sesión (`rangoSesion()`) ya se fija y se guarda en cada fila al cerrar
  (spec 002: "queda fijado para siempre, no recalculado cada vez que se
  mire ese día"). La tarjeta histórica reconstruye el mismo objeto que
  `resultadoSesion` a partir de esas filas guardadas (`tarjetaDeSesion()`),
  no vuelve a correr `rangoSesion()` con el estado de hoy.
- **Solo Historial → Entreno, solo días de programa** (`s.dia >= 1`) — no
  cardio ni movilidad. Esas dos sesiones "sueltas" no tienen carga ni
  series×reps que mostrar en la tabla ni en la tarjeta tal como está
  pensada; se deja fuera de alcance, no se ha pedido.
- **Reutilizar la pantalla de resultado entera**, no una vista nueva: se
  rellena `resultadoSesion` con los datos históricos y se navega a
  `vista: "resultado"` — mismo `pintarResultado()`, mismo
  `dibujarTarjeta()`/`compartirTarjeta()` que ya existían, cero código de
  dibujo duplicado.
- **"Continuar" vuelve a donde estabas**, no siempre a Misiones: nuevo
  `resultadoVolverA`, puesto a `"historial"` cuando la tarjeta se generó
  desde ahí y repuesto a `"misiones"` al salir — antes estaba fijo a
  Misiones porque solo existía el caso de cerrar sesión en caliente.
- **Si el día del programa ya no existe** (p. ej. veniste de PPL6 y ahora
  estás en PPL3), se cae al mismo criterio que ya usa `pintarHistorial`:
  nombre del primer ejercicio en vez del nombre del día, sin insignia de
  bloque — no es un caso nuevo, es el mismo que ya se maneja en la lista.

## Criterios de aceptación

- [x] Dado un día de entreno ya cerrado en el Historial, al abrir su
  detalle aparece un botón "Generar tarjeta".
- [x] Al pulsarlo, se ve la misma pantalla de resultado que al cerrar una
  sesión en caliente, con el rango, volumen, minutos, series, XP y lista
  de ejercicios (incluidos los fallados) **de ese día concreto**, no del
  estado actual.
- [x] Desde ahí, "Descargar tarjeta" genera la misma imagen PNG que ya
  generaba la sesión en caliente (mismo `dibujarTarjeta`).
- [x] "Continuar" vuelve al Historial, no a Misiones.
- [x] No aparece el botón en sesiones de cardio o movilidad.
- [x] Una sesión de un programa que ya no está activo sigue generando
  tarjeta (sin insignia de bloque, con el nombre del ejercicio como
  título) en vez de romperse.

## Fuera de alcance

- Tarjeta desde Historial → Nutrición — no se ha pedido, y el formato de
  tarjeta actual (volumen, series, XP de entreno) no tiene un equivalente
  pensado para comida/suplementos.
- Tarjeta desde cardio o movilidad.

## Verificación

Sintaxis completa de `js/app.js` validada (`osascript` + `new Function`),
CSS balanceado (502/502 llaves).

`tarjetaDeSesion()` verificado con `osascript` contra un historial de
ejemplo (sentadilla + plancha + búlgara fallada, un solo día): bloque,
nombre de día, lema, rango y XP reconstruidos correctamente (XP = suma de
las filas + bono de misión), búlgara marcada unilateral y fallada, plancha
marcada en segundos — y el caso de un día de un programa que ya no existe,
que cae al nombre del ejercicio sin romperse. También verificado el
parseo de la clave `"fecha|dia"` del botón, incluido el caso de día
negativo (cardio), aunque el botón no se pinte ahí.

**Sin probar en el navegador ni en el móvil real** — falta comprobar a
mano que el botón aparece bien dentro del detalle de la sesión y que la
tarjeta descargada se ve igual que la de una sesión recién cerrada.
`sw.js` subido a `sistema-v62`.
