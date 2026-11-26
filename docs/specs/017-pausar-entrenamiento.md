# 017 — Pausar el entrenamiento

**Estado:** implementada
**Fecha:** 2026-11-26     **Autor:** Toni + Claude
**Parte de:** Bloque 4.3 de [[014-plan-mejoras-nov2026]]

## Problema

Toni entrena durante la jornada laboral. Le interrumpen para seguir
trabajando o para una reunión, y hoy no hay forma de pausar: el reloj de
sesión sigue corriendo y, al cerrar el día, ese rato fuera se contaría
como "descanso extra" en el desglose de tiempo — ensucia la estadística
sin que haya pasado nada de entreno de verdad.

**Corrección sobre el plan 014:** el bloque 4.3 original (tal como se
había anotado) hablaba de "ejercicios para home office, más tiempo
disponible" — Toni aclaró que es justo lo contrario: menos tiempo
disponible porque le interrumpen, y lo que pide es poder pausar.

## Para quién

Toni, cualquier día que entrena en horario de oficina y le llaman.

## Decisiones

- **La pausa vive en el mismo sitio que el reloj de sesión** (`E.iniciada`,
  `js/app.js`), no es una pantalla ni un estado nuevo de la misión: un
  botón junto al reloj, en la cabecera del día.
- **El tiempo pausado no cuenta como nada** — ni como efectivo, ni como
  descanso, ni como extra. Nueva `P.sinPausas(desde, hasta, pausas)` en
  `progreso.js`, que recorta cualquier tramo de tiempo contra una lista de
  intervalos de pausa antes de calcular nada; `desgloseTiempo()` la usa en
  cada hueco y en el total.
- **Independiente del modelo de marcas por serie.** `sinPausas` no sabe
  nada de `marcasTiempo` ni de series — solo recorta un rango de tiempo
  contra pausas. Cuando se haga el rediseño de "empezar/terminar serie"
  (punto 1.2 del plan 014, todavía sin hacer), esta pieza no hay que
  tocarla: sigue sirviendo igual.
- **Reanudar es obligatorio para que cuente bien, pero no bloqueante**: si
  Toni cierra el día (Arise) sin haber pulsado "Reanudar" antes, la pausa
  se da por cerrada en ese instante automáticamente — no hay pantalla de
  aviso ni se le obliga a reanudar primero.
- **Solo en el día de entreno normal.** Movilidad y cardio no muestran el
  botón (no tienen reloj de sesión visible hoy); se limpia el estado de
  pausa al cerrar esas sesiones por si quedó algo a medias, pero no se ha
  construido la pausa para ellas porque no se ha pedido.
- **Vaciar el día** (botón "Día vaciado") también limpia cualquier pausa
  pendiente, igual que ya limpiaba `E.iniciada`.

## Criterios de aceptación

- [x] Dado un día de entreno ya empezado, aparece un botón "⏸ Pausar"
  junto al reloj de sesión.
- [x] Al pulsarlo, el reloj se queda clavado en el tiempo que llevaba —no
  sigue subiendo mientras está pausado— y el botón pasa a "▶ Reanudar".
- [x] Al pulsar "Reanudar", el reloj sigue exactamente desde donde se
  quedó, como si el tiempo pausado no hubiera existido.
- [x] Al cerrar la sesión, el desglose de tiempo final (TOTAL, EFECT.,
  DESC., EXTRA) no incluye nada del tiempo pausado, en ningún concepto.
- [x] Si se cierra la sesión estando todavía en pausa (sin pulsar
  "Reanudar" antes), el tiempo se corta ahí — no se cuenta nada de lo que
  pasó desde que se pausó hasta el cierre.
- [x] Varias pausas en la misma sesión se acumulan todas, no solo la
  última.

## Fuera de alcance

- Pausar movilidad o cardio — no tienen reloj de sesión visible hoy ni se
  ha pedido.
- Pausar o congelar el descanso entre series (`empezarDescanso`) mientras
  la sesión está en pausa general — si cae el descanso de una serie
  mientras Toni está en una reunión, el contador de descanso sigue su
  curso normal (es un temporizador aparte, de interés menor: como mucho
  vibra sin que se note). No se ha tocado.
- El rediseño de "empezar/terminar serie" (punto 1.2 del plan 014) — sigue
  pendiente, aparte.

## Verificación

Sintaxis completa de `js/app.js` y `js/progreso.js` validada (`osascript`
+ `new Function`), CSS balanceado (504/504 llaves).

`sinPausas()` y `desgloseTiempo()` verificados con `osascript`, usando la
misma implementación que quedó en el código: (1) caso de control sin
pausas, igual que antes del cambio; (2) la misma sesión con una reunión de
600 s metida en medio del hueco entre marcar la serie y cerrar — el
resultado sale idéntico al caso sin pausas, la reunión no aparece en
ningún concepto; (3) pausa todavía abierta (sin reanudar) en el momento de
cerrar — el total se corta justo donde empezó la pausa. El reloj en vivo
(`sinPausas` aplicado con la pausa abierta extendida hasta "ahora" en cada
tic) se queda clavado en el segundo exacto en que se pausó, comprobado a
los 30 s y a los 90 s de pausa.

**Sin probar en el navegador ni en el móvil real** — falta pulsar de
verdad "Pausar"/"Reanudar" en mitad de una sesión y comprobar que el
reloj se congela en pantalla y que la tarjeta final sale bien.
`sw.js` subido a `sistema-v63`.
