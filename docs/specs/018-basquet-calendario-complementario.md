# 018 — Básquet, nuevo calendario y días "complementarios"

**Estado:** implementada
**Fecha:** 2026-11-26     **Autor:** Toni + Claude
**Parte de:** Bloque 4.4 de [[014-plan-mejoras-nov2026]]

## Problema

Toni añade básquet 1:30 h los lunes y miércoles. Eso le obliga a mover el
resto de la semana: empuje pasa a martes (donde hoy está tirón), piernas a
jueves, y añade un segundo empuje entre viernes y domingo, el día que le
toque jugar. Hoy la rutina no tiene sitio para "esto se repite esta semana
pero no cuenta como un día nuevo" — solo existe la repesca, que es otra
cosa (lo que se quedó sin hacer, no una repetición deliberada de un
patrón). Básquet tampoco encaja como ejercicio de peso×series×reps.

## Para quién

Toni, en las semanas que juega básquet y quiere que su calendario de
entreno lo refleje sin romper cómo se mide "semana cerrada".

## De dónde sale cada pieza (repaso del código antes de diseñar)

- **El mecanismo para actividad "por tiempo, sin barra" ya existe**: la
  spec 009 (Cardio suelto) construyó exactamente esto para sombra de
  boxeo/juego de pies/comba — tarjeta siempre visible en Misiones, no
  cuenta como núcleo, `dia: -1` como sentinela, XP fijo solo si se
  completa. **Básquet no necesita inventar un tipo de misión nuevo**, soy
  yo quien en el plan 014 había asumido que esto seguía pendiente — estaba
  equivocado, ya se hizo en septiembre.
- **Pero básquet no puede ser un cuarto bloque dentro del mismo catálogo
  `CARDIO`**: ese catálogo da el XP fijo (`XP_CARDIO`) solo si se completan
  **los tres bloques de boxeo** en la misma sesión. Si básquet fuera un
  cuarto bloque ahí, un día de básquet sin hacer sombra/pies/comba nunca
  puntuaría, y un día de boxeo sin jugar al básquet tampoco. Son
  actividades independientes que no se hacen juntas.
- **`nucleo(prog)` ya filtra días por `suelto: true`** (así funciona hoy
  la repesca) — pero reusar `suelto` para el empuje complementario tendría
  un efecto secundario no querido: en los días `suelto`, `pintarDia()`
  oculta los ejercicios ya hechos esta semana en otro día
  (`registradosSemana`, pensado para que la repesca solo ofrezca "lo que
  falta"). El empuje complementario de Toni tiene que ser el día de
  empuje **completo**, no "lo que falta de empuje" — así que necesita su
  propio flag, no heredar el de la repesca.
- **Programas son un catálogo seleccionable** (`PROGRAMAS` en
  `datos/rutina.js`, cambiable desde Perfil) — esto ya resuelve "¿se toca
  ppl3 o se hace aparte?": se añade un programa nuevo, ppl3 y ppl6 no se
  tocan.

## Decisiones

- **Básquet es una tarjeta independiente, paralela a "Cardio"**, no un
  bloque dentro de ese catálogo. Nuevo `datos/basquet.js` con un único
  bloque (`rondas: 1, segundosRonda: 5400` — 1:30 h sin "rondas" de
  verdad, es un bloque continuo) y su propio XP fijo. Sentinela de
  historial `dia: -2` (distinto de `-1` cardio y `0` movilidad). Mismo
  patrón exacto que cardio: tarjeta siempre visible, se marca hecho el
  día que se juega, no hace falta para cerrar semana.
  - **XP propuesto: 120** (frente a 60 de un bloque de boxeo de pocos
    minutos) — es una sesión mucho más larga; número de partida, se
    ajusta si en la práctica se queda corto o largo.
  - Hay que acordarse de excluir también `dia === -2` del conteo de
    "días de la semana" en `P.contexto()` (`js/progreso.js`), igual que ya
    se tuvo que arreglar para `dia === -1` en la Corrección de la spec 009
    — si no, básquet infla el logro de "semana perfecta" igual que hacía
    cardio antes de ese arreglo. Y en `filaSesion()` (Historial), sumar
    `dia === -2` a la condición `suelta` para que no le pinte columna de
    carga/series como a un día de fuerza.
- **Nuevo flag `complementario: true` en un día del calendario**, distinto
  de `suelto`. Cambio mínimo: `nucleo = prog => prog.dias.filter(d =>
  !d.suelto && !d.complementario).map(d => d.n)` — no cuenta para cerrar
  semana, exactamente igual que hoy no cuenta la repesca. Todo lo demás
  (lista de ejercicios completa, `rangoSesion`, XP, volumen) funciona
  exactamente como un día núcleo normal — un complementario es un día de
  verdad, solo que no hace falta para pasar de semana. Se añade una
  etiqueta visual ("Complementario" en vez de "Misión diaria") para que no
  se confunda con un día núcleo al mirarlo.
- **Programa nuevo, no se toca ppl3/ppl6**: `PROGRAMAS.ppl_basquet`,
  seleccionable desde Perfil como cualquier otro. Sin día de repesca (Toni
  pidió quitarla para este calendario — la repetición deliberada de
  empuje la sustituye).
- **Calendario del programa nuevo** (con el hueco de Tirón todavía abierto,
  ver más abajo):

  | Día | Cuándo | Patrón | Núcleo |
  |---|---|---|---|
  | 1 | Martes | Empuje | Sí |
  | 2 | Jueves | Piernas y core | Sí |
  | 3 | Viernes-domingo · 1º día libre | Tirón | Sí |
  | 4 | Viernes-domingo · 2º día libre | Empuje (otra vez) | **No** — `complementario: true` |

  Toni eligió que Tirón se haga flexible igual que el empuje repetido
  (el primer hueco libre del tramo viernes-domingo es Tirón, el segundo
  Empuje complementario), en vez de un día fijo o compartir día con el
  básquet.

  Básquet (lunes y miércoles) no ocupa fila de este calendario: es la
  tarjeta aparte, independiente de qué programa tenga activo.

## Criterios de aceptación

- [x] Dado el programa "PPL + Básquet" activo, el calendario de Misiones
  muestra martes=Empuje, jueves=Piernas, viernes-domingo (1º día
  libre)=Tirón, y viernes-domingo (2º día libre)=Empuje marcado como
  complementario.
- [x] El día complementario de empuje tiene la lista de ejercicios
  completa de `PATRON_EMPUJE` (no "lo que falta"), y su tarjeta dice
  "Complementario" en vez de "Misión diaria".
- [x] Cerrar el día complementario no cierra la semana por sí solo si
  faltan los núcleo; cerrar los 3 núcleo (empuje, piernas, tirón) cierra
  la semana aunque el complementario no se haya hecho.
- [x] El complementario cuenta XP, volumen y rango de sesión exactamente
  igual que un día núcleo normal (no usa `suelto`, así que no hereda nada
  de la lógica de "lo que falta" de la repesca).
- [x] Nueva tarjeta "Básquet" en Misiones, siempre visible, independiente
  de la tarjeta "Cardio"; marcarla hecha no exige nada de sombra/pies/comba
  y viceversa (catálogo y XP separados, `dia: -2` propio).
- [x] Jugar al básquet varias veces en la misma semana, o completar el día
  complementario, no dispara el logro de "semana perfecta" por sí solo
  (mismo criterio que ya se protegió para cardio en la Corrección de la
  spec 009 — generalizado aquí a básquet y a cualquier complementario del
  programa activo).
- [x] El Historial muestra las sesiones de básquet sin columna de carga,
  igual que cardio y movilidad.
- [x] El programa ppl3 y ppl6 siguen exactamente igual que antes — nada de
  esto se nota si Toni no cambia de programa (`nucleo()` solo cambia de
  comportamiento para un día que tenga `complementario: true`, y ninguno
  de los dos lo tiene).

## Fuera de alcance

- Partir de verdad `PATRON_PIERNAS` en dos sub-rutinas — Toni lo puso como
  ejemplo de cuándo se usaría "complementario", no como algo que pida
  ahora. Si llega a hacer falta, es decidir qué ejercicios va en cada
  mitad, en una spec aparte.
- Cronómetro en vivo para el bloque de básquet (cuenta atrás de 1:30 h) —
  mismo criterio que cardio: se anota la duración, no se cronometra dentro
  de la app.
- Tocar ppl3/ppl6 o la repesca que ya usan — se quedan tal cual, para
  cuando Toni no esté en temporada de básquet.

## Cómo se despliega y cómo se deshace

Programa nuevo y seleccionable: Toni puede volver a ppl3/ppl6 desde Perfil
en cualquier momento sin perder historial. Para deshacer del todo,
revertir el commit.

## Verificación

Sintaxis completa de `js/app.js`, `js/progreso.js`, `datos/rutina.js` y
`datos/basquet.js` validada (`osascript` + `new Function`).

Verificado con `osascript`, con la misma estructura de datos que quedó en
el código: `nucleo(PROGRAMAS.ppl_basquet)` da `[1,2,3]` (sin el día 4
complementario); el día 4 resuelve con el patrón de empuje completo
(`complementario: true`, mismo ejercicio que el día 1) y con un
`sesionId` distinto al del día 1 para el mismo ejercicio, así que marcar
"banca" en un día no afecta al otro; `diasTransversales` calculado en
`revisarLogros()` da `[-1, -2, 4]` para este programa. Con eso: una
semana con solo el día 1 (empuje) + el complementario + básquet cuenta 1
solo día real (no 3); los 3 núcleo reales cuentan 3 y cierran semana; y
añadir encima el complementario, básquet y cardio a una semana ya
completa con los 3 núcleo sigue contando 3, no 6 — el escenario que antes
hubiera disparado "semana perfecta" en falso (2 núcleo + complementario
= 3 "días distintos" sin haber hecho el tercer núcleo de verdad) queda
cubierto.

**Sin probar en el navegador ni en el móvil real** — falta cambiar de
programa a "PPL + Básquet" desde Perfil de verdad, ver las cuatro
tarjetas del calendario, abrir y cerrar un día complementario, y abrir y
cerrar la tarjeta de Básquet. `sw.js` subido a `sistema-v64`.

## Ampliación — tarjeta de Cardio opcional (2026-11-26)

Toni: "quita el cardio si tenemos básquet activo, creo que nunca lo he
llegado a usar, déjalo como un check para mostrarlo o no". No se borra el
catálogo `datos/cardio.js` ni `cerrarCardio()` — sigue existiendo por si
algún día lo usa — solo se puede ocultar la tarjeta del tablero de
Misiones.

Nuevo `E.mostrarCardio` (booleano, `true` por defecto) y checkbox en
Perfil → Programa ("Tarjeta de Cardio", mismo estilo de botón `.arma` que
ya usan los programas). Al cambiar a "PPL + Básquet" **la primera vez**
(mientras `E.mostrarCardio` nunca se haya tocado a mano), se pone a
`false` automáticamente — si Toni luego la reactiva a mano, no se le
vuelve a tocar en cambios de programa posteriores.

**Sin probar en el navegador ni en el móvil real.** `sw.js` subido a
`sistema-v65`.
