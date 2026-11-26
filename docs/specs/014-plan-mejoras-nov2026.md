# 014 — Plan de mejoras (lote de noviembre 2026)

**Estado:** plan — no es una spec. Cada bloque se convierte en spec propia (o en
"Corrección"/"Ampliación" de una spec existente) cuando le toque, siguiendo
`/especificacion`.
**Fecha:** 2026-11-26     **Autor:** Toni + Claude

## De dónde sale esto

Toni pegó nueve notas sueltas (mezcla de bugs y de ideas), agrupadas en
bloques según cuánto se sabía ya y cuánto había que investigar primero. El
Bloque 2 original (sugerencia de bajar peso "no realista") se retira del
plan a petición de Toni — no se retoma sin que lo pida de nuevo. Se
mantiene la numeración 1/3/4 para no perder la trazabilidad con lo ya
escrito.

## Bloque 1 — Bugs con causa ya localizada en el código

### 1.1 Búlgara con barra no sube — causa real distinta de la de v59 (RESUELTO)

El fix de v59 (escalón no montable → `indexOf` da -1) no era la causa de
este fallo: Toni confirmó que seguía pasando con la app ya actualizada.
Causa real, encontrada al repasarlo: `pesoDe()` tiene un efecto secundario
para "ausencia larga" (3+ sesiones sin tocar el ejercicio) que se repetía
en **cada repintado** mientras la ausencia siguiera siendo cierta — así que
un "+" manual quedaba deshecho en el repintado siguiente, dentro de la
misma interacción, sin que se viera ningún estado intermedio. Como búlgara
se entrena con menos frecuencia que sentadilla, era el ejercicio donde más
fácilmente se cumplían las 3 sesiones de ausencia.

**Corregido** en `js/app.js` (`pesoDe()` ahora corrige una sola vez por
ausencia concreta, recordándolo en `E.ausenciaCorregida`). Detalle completo
y verificación con `osascript` (reproducido el bug con la lógica vieja,
confirmado el arreglo con la nueva, incluidas dos pulsaciones seguidas): ver
la Corrección de la spec 007, 2026-11-26. `sw.js` subido a `sistema-v60`.

**Sin probar en el navegador ni en el móvil real** — pendiente de que Toni
lo confirme entrenando pierna con v60 cargada.

### 1.2 Tiempos efectivos mal calculados

Causa real, vista en `progreso.js:desgloseTiempo()` (líneas 225-250): cada
serie marcada deja **una sola marca de tiempo** (el instante de "hecha"),
con el descanso programado que le sigue. El hueco entre dos marcas
consecutivas se reparte entero entre `descansos` y `extra` — no hay ningún
hueco que se clasifique como "trabajando la serie", así que `efectivoSeg`
sale casi siempre ~0. No es un error de aritmética puntual: **falta un
segundo instante** (inicio de la serie) para poder restar "cuánto duró la
serie" del hueco antes de repartir el resto en descanso/extra.

**HECHO.** Rediseñado tal como lo pedía Toni: primer toque "empezar
serie", segundo toque "terminar" (el tramo entre los dos es el tiempo
efectivo real), toque largo (550 ms) para marcarla hecha al instante con
efectivo 0. `desgloseTiempo()` rediseñado para el nuevo formato de marca
(`{inicio, fin}`), con compatibilidad hacia atrás para marcas del formato
viejo. Detalle, decisiones y verificación: Corrección de la spec 012,
2026-11-26. `sw.js` v66.

**Sin probar en el navegador ni en el móvil real** — el toque largo en
particular no se puede simular desde aquí.

## Bloque 3 — Catálogo/rutina del día de pierna

**Hecho (2026-11-26):**
- Añadido `aduccion` al catálogo (`datos/ejercicios.js`) — interior del
  muslo, mismo patrón corporal que `abduccion` (que ya existía).
- Añadido al día de pierna y reordenado `PATRON_PIERNAS`
  (`datos/rutina.js`): compuestos primero (sentadilla, rumano, búlgara) →
  hip thrust (subido, ahora con los compuestos) → aislamiento (gemelo,
  rodillas, aducción nueva, puente de glúteo) → plancha (core) al final.
- Razonamiento completo, series/reps/descanso elegidos y verificación de
  sintaxis: Ampliación de la spec 007, 2026-11-26. `sw.js` v60.
- **Pendiente:** validar la lista final con Toni a simple vista (criterio
  cualitativo, mismo patrón que la revisión de grupos musculares de
  2026-09-21) — en concreto, si el hueco de `aduccion` entre `rodillas` y
  `puente1` tiene sentido entrenándolo de verdad.

**Todavía sin hacer, mismo bloque:**
- **Poco bíceps, revisar equilibrio muscular por ejercicio**: no es un bug
  de código, es una revisión de programación — cuánto volumen semanal
  tiene cada grupo muscular en `rutina.js` hoy, y si bíceps se queda corto
  frente al resto (`curl` solo aparece una vez en `PATRON_TIRON`, frente a
  3-4 ejercicios por grupo en pecho/espalda/pierna). Se hace como
  diagnóstico (contar series/semana por músculo) + propuesta de ajuste,
  enseñando el resultado a Toni antes de fijarlo.

## Bloque 4 — Features grandes, planificadas una a una

### 4.1 Progresión de rango — HECHO, y era otra cosa de lo que pensaba este plan

Al escribir la spec se vio que esto no iba del rango de cazador (nivel/XP
de por vida, que ya tenía su propio cálculo de "cuánto falta" y nadie
"siempre tiene en D" sesión a sesión), sino del **rango de la sesión que
se acaba de cerrar** (`rangoSesion()`, letra que ya salía en la tarjeta sin
explicación). Implementado `explicaRango()` en `js/progreso.js` + texto
nuevo en la tarjeta de resultado: qué falta para subir y, cuando aplica,
cuántas series se pueden fallar sin bajar al rango de debajo. Detalle,
criterios y verificación: spec 015. `sw.js` v61.

**Sin probar en el navegador ni en el móvil real** — falta ver la tarjeta
de verdad y que el texto cabe bien en pantalla pequeña.

### 4.2 Generar tarjeta desde el Historial — HECHO

Botón "Generar tarjeta" en cada sesión de entreno del Historial (no en
cardio/movilidad). Reconstruye la tarjeta con los datos **de ese día
exacto** (rango ya fijado al cerrar, no recalculado con el estado de hoy)
y reutiliza entera la pantalla de resultado que ya existía — cero dibujo
duplicado. "Continuar" ahora vuelve a donde estabas, no siempre a
Misiones. Detalle, criterios y verificación: spec 016. `sw.js` v62.

**Sin probar en el navegador ni en el móvil real.**

### 4.3 Pausar el entrenamiento — HECHO, y era lo contrario de lo que decía el plan

Toni aclaró: no es "más tiempo en home office", es lo contrario — entrena
en horario de oficina, le interrumpen (seguir trabajando, una reunión), y
necesita poder pausar sin que ese rato ensucie el desglose de tiempo.

Botón "⏸ Pausar" / "▶ Reanudar" junto al reloj de sesión. Nueva
`P.sinPausas()` en `progreso.js`, que recorta cualquier pausa del cálculo
de tiempo (ni efectivo, ni descanso, ni extra) — independiente del modelo
de marcas por serie, así que no habrá que rehacerla cuando se aborde el
punto 1.2 (rediseño de empezar/terminar serie). Si se cierra la sesión sin
reanudar antes, la pausa se da por cerrada automáticamente en ese
instante. Detalle, criterios y verificación: spec 017. `sw.js` v63.

**Sin probar en el navegador ni en el móvil real.**

### 4.4 Básquet + reestructuración de calendario + "complementario" — RESUELTO, falta un dato

Al repasar el código antes de escribir la spec, dos de las asunciones del
plan original eran erróneas: el "tipo de misión por tiempo" del Bloque C
**ya existe** (spec 009, cardio suelto — implementada en septiembre, no
pendiente), y "complementario" no puede reusar el flag `suelto` de la
repesca porque ese flag también oculta ejercicios ya hechos esta semana
(pensado para "lo que falta", no para "el día completo otra vez").

Diseño completo, con calendario, catálogo nuevo de básquet (tarjeta
propia, independiente de "Cardio"), el flag `complementario` nuevo
(cuenta XP/volumen/rango normal, no cuenta para cerrar semana) y un
programa seleccionable nuevo que no toca ppl3/ppl6: spec 018.

**HECHO.** Toni eligió que Tirón se haga flexible también en el tramo
viernes-domingo (primer hueco libre = Tirón, segundo = Empuje
complementario). Programa nuevo "PPL + Básquet" (`ppl_basquet`,
seleccionable desde Perfil, ppl3/ppl6 intactos), tarjeta "Básquet"
independiente de "Cardio", flag `complementario` en `nucleo()` y en
`revisarLogros()`/`contexto()` (para que ni básquet ni el complementario
infle "semana perfecta", mismo bug que ya se arregló para cardio en la
spec 009). Detalle, criterios y verificación: spec 018. `sw.js` v64.

**Sin probar en el navegador ni en el móvil real.**

## Orden propuesto

1. Toni confirma 1.1 entrenando pierna con v60+ — no es trabajo, es esperar.
2. 1.2 hecho (Corrección de la spec 012, `sw.js` v66).
3. Bloque 4 completo: 4.1 (spec 015), 4.2 (spec 016), 4.3 (spec 017) y 4.4
   (spec 018) hechos.
4. Queda pendiente, sin tocar todavía: cerrar el Bloque 3 (revisión de
   volumen de bíceps en `rutina.js`) y validar a ojo la lista de pierna
   nueva.

## Fuera de alcance de este plan

- El Bloque 2 original (sugerencia de peso "no realista") — retirado a
  petición de Toni, no se retoma sin que lo pida de nuevo.
- Nada del Bloque 4 se implementa todavía — son fichas de planificación,
  no autorización para empezar código.
