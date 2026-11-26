# 015 — Qué falta para el siguiente rango, en la tarjeta de sesión

**Estado:** implementada
**Fecha:** 2026-11-26     **Autor:** Toni + Claude
**Parte de:** Bloque 4.1 de [[014-plan-mejoras-nov2026]]

## Problema

Toni: "siempre hago D, cómo evaluar y cómo conseguir A, B o C, y cuán cerca
estoy de la E". La tarjeta que sale al cerrar una sesión muestra la letra
de rango (`rangoSesion()`, E-S) pero nada de por qué esa letra ni qué
cambiaría el resultado.

**Corrección sobre el plan 014:** el bloque 4.1 original asumía que esto
iba sobre el rango del cazador (nivel/XP acumulado, E-S de por vida,
`rangoDe()`/`proximoRango()` en `progreso.js`, que ya existía y ya
calculaba cuántos niveles faltan). Repasando el código no tiene sentido —
ese rango solo sube con meses de constancia, nadie "siempre lo tiene en
D" sesión a sesión. Lo que Toni describe es el rango **de la sesión que
acaba de cerrar** (`rangoSesion()`): E/D/C/B/A/S calculado cada vez según
cuánto se completó y el volumen frente al propio historial. Es ese el que
hay que explicar.

## Para quién

Toni, cada vez que cierra un día de entreno y ve la tarjeta de resultado.

## Decisiones

- **Frase, no gráfico nuevo.** Dos líneas bajo el lema de la tarjeta:
  "Para subir" (qué falta para el rango de encima) y "Margen" (cuántas
  series se pueden fallar sin bajar al rango de debajo) — solo cuando
  aplican. No hace falta ninguna pieza visual nueva.
- **Mismos umbrales que `rangoSesion()`, nunca una copia que pueda
  desincronizarse**: `explicaRango()` vive al lado en `progreso.js` y usa
  las mismas variables (`pct`, `volumen`, `volMedio3`, `volRecordBloque`,
  `huboFallo`) más `completadas`/`totalPlaneado` para dar el número exacto
  de series, no solo el porcentaje.
- **Solo en el día de entreno normal**, no en movilidad ni cardio: esos
  dos llaman a `rangoSesion()` con `volMedio3: null` y
  `volRecordBloque: false` siempre, así que nunca pueden pasar de B —
  mostrar "te falta volumen para A" ahí sería mentira. `rangoInfo` se
  calcula solo donde hay `bloque` (el día de entreno real).
- **Rango S no lleva explicación** (ya es el máximo de esa sesión).

## Criterios de aceptación

- [x] Dado un día con menos del 50% de series completadas (rango E), la
  tarjeta dice cuántas series más harían falta para D.
- [x] Dado un rango D, la tarjeta dice cuántas series más para C **y**
  cuántas se pueden fallar todavía sin bajar a E.
- [x] Dado un rango C, dice cuántas series faltan para completar el día (B
  o más) y el margen sobre D.
- [x] Dado un rango B con historial de volumen del bloque, dice el volumen
  medio de las últimas 3 sesiones que hay que superar para A; sin
  historial todavía, lo dice explícitamente en vez de inventar un número.
- [x] Dado un rango A, dice que para S hace falta además cero fallos esa
  sesión — y si ya hubo un fallo, lo dice en vez de pedir "consigue el
  récord" sin más.
- [x] Dado rango S, no aparece ninguna explicación.
- [x] Movilidad y cardio no muestran esta explicación (no son el caso que
  pidió Toni y el cálculo de A/S no les aplica).

## Fuera de alcance

- El rango de cazador de por vida (nivel/XP, `proximoRango()`) — ya existe
  y no es lo que pidió Toni aquí; si hace falta mostrarlo en algún sitio,
  es una spec distinta.
- Generar la tarjeta para una sesión pasada del Historial — eso es el
  punto 4.2 del plan 014, aparte.

## Verificación

Sintaxis completa de `js/app.js` y `js/progreso.js` validada (`osascript` +
`new Function`), CSS balanceado (501/501 llaves).

Lógica de `explicaRango()` verificada con `osascript` contra los mismos
umbrales de `rangoSesion()`, con números concretos (día de 20 series
planeadas): 6/20 → E, "4 series más para D"; 11/20 → D, "4 para C" / margen
1 sobre E; 14/20 → D, "1 para C" / margen 4; 18/20 → C, "2 para B" / margen
3 sobre D; 20/20 sin historial de volumen → B con aviso de "aún no hay
historial"; 20/20 con volumen por debajo de la media → B con el volumen
medio exacto a superar; 20/20 por encima de la media → A, pide récord para
S; mismo caso con un fallo → A, pide "cero fallos" en vez de "récord"; 20/20
con récord de bloque sin fallos → S, sin explicación (`null`).

**Sin probar en el navegador ni en el móvil real** — falta ver la tarjeta
de verdad al cerrar una sesión y comprobar que el texto cabe bien en
pantalla pequeña. `sw.js` subido a `sistema-v61`.
