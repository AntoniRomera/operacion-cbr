/* ============================================================
   PROGRESO · niveles, rangos, estadísticas y logros
   Nada de esto se guarda por duplicado: el nivel, el rango y las
   estadísticas se calculan siempre desde el historial de series.
   Así no hay contadores que se descuadren con el tiempo.
   ============================================================ */

import { LOGROS } from "../datos/logros.js";

/* XP de una serie: el volumen manda, con un suelo para que las
   series ligeras de aislamiento también sumen algo. */
export const xpDeSerie = (carga, reps) => Math.max(5, Math.round(carga * reps / 10));

/* Bono por cerrar el día entero. Premia terminar, no picotear. */
export const XP_MISION = 100;

/* Salto que propone el motor de progresión cuando el ejercicio no
   trae su propio "incremento" en el catálogo. 2 kg es un término
   medio razonable entre un press pequeño y un básico de pierna. */
export const DEFECTO_INCREMENTO = 2;

/* En los unilaterales una serie marcada son los dos miembros, pero las reps
   que se guardan son las de un lado: sin esto la búlgara valdría la mitad de
   lo que de verdad mueves. Vale tanto para un ejercicio del catálogo como
   para una fila del historial; las filas viejas no traen el campo y se
   quedan contadas como se guardaron. */
export const ladosDe = x => x.lados || (x.unilateral ? 2 : 1);

/* XP acumulada necesaria para estar en el nivel n.
   La curva está ajustada a sesiones reales de esta rutina, que rondan
   los 1.000-1.500 XP: los primeros niveles caen en la primera semana
   y el rango S (nivel 45) pide alrededor de un año de constancia. */
export const umbral = n => (n <= 1 ? 0 : Math.round(60 * Math.pow(n - 1, 2.3)));

export function nivelDe(xp) {
  let nivel = 1;
  while (umbral(nivel + 1) <= xp && nivel < 999) nivel++;
  const base = umbral(nivel), techo = umbral(nivel + 1);
  return {
    nivel, xp,
    enNivel: xp - base,
    paraSubir: techo - base,
    progreso: Math.min(1, (xp - base) / (techo - base))
  };
}

export const RANGOS = [
  { rango: "S", desde: 45 }, { rango: "A", desde: 30 }, { rango: "B", desde: 20 },
  { rango: "C", desde: 10 }, { rango: "D", desde: 5 },  { rango: "E", desde: 1 }
];
export const rangoDe = nivel => RANGOS.find(r => nivel >= r.desde).rango;

/** Cuánto falta para el siguiente rango, o null si ya es S. */
export function proximoRango(nivel) {
  const orden = [...RANGOS].reverse();
  const i = orden.findIndex(r => r.rango === rangoDe(nivel));
  return orden[i + 1] ? { ...orden[i + 1], faltan: orden[i + 1].desde - nivel } : null;
}

/* ---------- récords ----------
   Epley. Sirve para comparar series que no se pueden comparar a ojo:
   60 kg × 12 vale más que 70 × 5, y sin esto no se nota. Por encima de
   quince reps la fórmula se dispara, así que ahí se corta: es una
   referencia para ver progreso, no una marca real de fuerza máxima. */
export const e1RM = (carga, reps) =>
  carga > 0 && reps > 0 ? Math.round(carga * (1 + Math.min(reps, 15) / 30)) : 0;

/* En los corporales no hay 1RM que valga: la carga es tu propio peso.
   Aplicar la fórmula daría 134 kg en unas negativas de dominada, y como
   la carga baja al adelgazar, perder grasa parecería perder fuerza.
   Ahí la marca son las reps, que es lo que de verdad sube. */
export const esCorporal = f => f.implemento === "corporal";

export const e1RMde = f => esCorporal(f) ? 0 : e1RM(f.carga || f.kg || 0, f.reps || 0);

/** La marca que compite consigo misma en cada ejercicio. */
export const marcaDe = f => esCorporal(f) ? (f.reps || 0) : e1RMde(f);
export const unidadMarca = f => esCorporal(f) ? "reps" : "kg estimados";

/** Mejor marca histórica de un ejercicio. */
export function mejorMarca(filas, clave) {
  return filas.reduce((a, f) => f.ej === clave ? Math.max(a, marcaDe(f)) : a, 0);
}

/**
 * Rango de la sesión que se acaba de cerrar (E a S), determinista: a
 * igualdad de datos, siempre el mismo rango. No compara entre
 * ejercicios distintos, solo contra el propio historial del bloque.
 *   E <50% series de trabajo · D 50-74% · C 75-99% · B 100%
 *   A 100% y volumen por encima de la media de sus 3 últimas sesiones
 *   S 100%, récord de volumen del bloque, ningún ejercicio fallado
 */
export function rangoSesion({ pct, volumen, volMedio3, volRecordBloque, huboFallo }) {
  if (pct < 0.5) return "E";
  if (pct < 0.75) return "D";
  if (pct < 1) return "C";
  if (volRecordBloque && !huboFallo) return "S";
  if (volMedio3 != null && volumen > volMedio3) return "A";
  return "B";
}

/**
 * Qué cambiaría el rango de esta sesión, con los mismos umbrales que
 * rangoSesion() en frase — para que la tarjeta diga algo más que la
 * letra. "margen" es cuánto se puede fallar sin bajar al rango de
 * abajo (lo que pidió Toni para D: "cuán cerca estoy de la E"),
 * generalizado a cada rango que tiene uno debajo.
 */
export function explicaRango({ rango, completadas, totalPlaneado, volumen, volMedio3, volRecordBloque, huboFallo }) {
  const umbralD = Math.ceil(totalPlaneado * 0.5);
  const umbralC = Math.ceil(totalPlaneado * 0.75);
  if (rango === "E") {
    return { subir: `${Math.max(0, umbralD - completadas)} serie(s) más para llegar a D.` };
  }
  if (rango === "D") {
    return {
      subir: `${Math.max(0, umbralC - completadas)} serie(s) más para C.`,
      margen: `Puedes fallar ${Math.max(0, completadas - umbralD)} serie(s) más sin bajar a E.`
    };
  }
  if (rango === "C") {
    return {
      subir: `Completa las ${Math.max(0, totalPlaneado - completadas)} serie(s) que faltan para subir a B (o más, según el volumen).`,
      margen: `Puedes fallar ${Math.max(0, completadas - umbralC)} serie(s) más sin bajar a D.`
    };
  }
  if (rango === "B") {
    return {
      subir: volMedio3 != null
        ? `Supera tu volumen medio de las últimas 3 sesiones de este bloque (${Math.round(volMedio3)} kg) para subir a A.`
        : `Aún no hay suficiente historial de este bloque para calcular el salto a A.`
    };
  }
  if (rango === "A") {
    return {
      subir: huboFallo
        ? `Para S hace falta además no fallar ninguna serie — hoy hubo al menos una.`
        : `Consigue el récord de volumen de este bloque para subir a S.`
    };
  }
  return null;
}

/* ---------- estadísticas desde el historial ---------- */
export function estadisticas(filas) {
  const sesiones = new Map(), ejercicios = new Set();
  let volumen = 0, reps = 0, xp = 0, kgMax = 0;

  for (const f of filas) {
    /* Los minutos van repetidos en cada fila de la sesión: se toma uno. */
    const clave = `${f.f}|${f.dia}`;
    if (!sesiones.has(clave)) sesiones.set(clave, f.minutos || 0);
    else if (f.minutos) sesiones.set(clave, f.minutos);
    if (f.ej) ejercicios.add(f.ej);
    volumen += f.volumen || 0;
    reps += (f.reps || 0) * (f.series || 0) * ladosDe(f);
    xp += f.xp || 0;
    /* Fuerza es peso levantado, no peso propio: si contaran los
       corporales, unas flexiones marcarían más que la banca. */
    if (f.implemento !== "corporal") kgMax = Math.max(kgMax, f.carga || f.kg || 0);
  }
  /* El bono de misión no está en las filas: se reconstruye por sesión. */
  xp += sesiones.size * XP_MISION;
  const minutos = [...sesiones.values()].reduce((a, b) => a + b, 0);

  return {
    sesiones: sesiones.size, series: filas.length, volumen, reps, xp, kgMax, minutos,
    ejerciciosDistintos: ejercicios.size,
    ...nivelDe(xp),
    rango: rangoDe(nivelDe(xp).nivel)
  };
}

/* ---------- racha ----------
   Días de gracia entre sesiones: la rutina tiene descansos, así que
   contar días seguidos castigaría por descansar. Lo que rompe la racha
   es desaparecer, no tomarse el domingo libre. */
export const DIAS_GRACIA = 4;

export function racha(filas) {
  const dias = [...new Set(filas.map(f => f.f))].sort();
  if (!dias.length) {
    return { actual: 0, mejor: 0, diasDesde: null, rota: false, enRiesgo: false, margen: DIAS_GRACIA };
  }

  let cadena = 1, mejor = 1;
  for (let i = 1; i < dias.length; i++) {
    const hueco = Math.round((new Date(dias[i]) - new Date(dias[i - 1])) / 86400000);
    cadena = hueco <= DIAS_GRACIA ? cadena + 1 : 1;
    mejor = Math.max(mejor, cadena);
  }

  const hoy = new Date(new Date().toISOString().slice(0, 10));
  const diasDesde = Math.round((hoy - new Date(dias[dias.length - 1])) / 86400000);
  const rota = diasDesde > DIAS_GRACIA;

  return {
    actual: rota ? 0 : cadena,
    perdida: rota ? cadena : 0,       // lo que había justo antes de romperse
    mejor, diasDesde, rota,
    enRiesgo: !rota && diasDesde >= DIAS_GRACIA - 1,
    margen: Math.max(0, DIAS_GRACIA - diasDesde)
  };
}

/** Sesiones agrupadas, de más reciente a más antigua. */
export function sesiones(filas) {
  const mapa = new Map();
  for (const f of filas) {
    const clave = `${f.f}|${f.dia}`;
    if (!mapa.has(clave)) mapa.set(clave, { f: f.f, dia: f.dia, volumen: 0, series: 0, minutos: f.minutos || 0, filas: [] });
    const s = mapa.get(clave);
    s.volumen += f.volumen || 0;
    s.series += f.series || 0;
    if (f.minutos) s.minutos = f.minutos;
    s.filas.push(f);
  }
  return [...mapa.values()].sort((a, b) => (a.f < b.f ? 1 : a.f > b.f ? -1 : b.dia - a.dia));
}

/** Fuerza, resistencia y demás, en la escala del Sistema. */
export function atributos(st, r = { actual: 0 }) {
  const horas = st.minutos / 60;
  return [
    { clave: "FUE", nombre: "Fuerza",      valor: st.kgMax,                        sufijo: " kg" },
    { clave: "RES", nombre: "Resistencia", valor: st.reps,                         sufijo: " reps" },
    { clave: "VOL", nombre: "Volumen",     valor: +(st.volumen / 1000).toFixed(1), sufijo: " t" },
    { clave: "CON", nombre: "Constancia",  valor: st.sesiones,                     sufijo: " ses." },
    { clave: "TMP", nombre: "Bajo la barra", valor: horas >= 10 ? Math.round(horas) : +horas.toFixed(1), sufijo: " h" },
    { clave: "RCH", nombre: "Racha",       valor: r.actual,                        sufijo: r.actual === 1 ? " ses." : " ses." }
  ];
}

/**
 * Contexto que reciben las condiciones de los logros.
 * `ultima` solo llega justo después de terminar una sesión.
 */
export function contexto({ estado, filas, ultima = null, diasNucleo = 3, diasTransversales = [-1] }) {
  const st = estadisticas(filas);
  /* El cardio suelto (dia:-1), el básquet (dia:-2) y cualquier día
     "complementario" del programa activo (spec 018: se repite un
     patrón en la semana, cuenta XP/volumen pero no para cerrar
     semana) son transversales, no días de programa que cuenten para
     "días distintos" de la semana — si no, "semana perfecta" se
     dispararía sin hacer el último día núcleo real. Movilidad (dia:0)
     sí cuenta a propósito: su cierre ya pasa diasNucleo=1 cuando está
     completa. */
  const diasSemana = new Set(filas.filter(f => f.semana === estado.semana && !diasTransversales.includes(f.dia)).map(f => f.dia));
  return {
    ...st,
    semana: estado.semana,
    diasEstaSemana: diasSemana.size,
    diasNucleo,
    tecnicasVistas: (estado.tecnicas || []).length,
    racha: racha(filas),
    ultima
  };
}

/**
 * Segundos reales entre dos instantes, sin contar lo que caiga dentro de
 * una pausa (reunión, te llaman del trabajo...) — ni como descanso ni
 * como efectivo: tiempo que no pasó para la sesión. `pausas` es
 * `[{inicio, fin}]` en ms epoch; una pausa sin `fin` (todavía abierta) se
 * trata como si llegara hasta `hastaTs`.
 */
export function sinPausas(desdeTs, hastaTs, pausas = []) {
  let bruto = Math.max(0, hastaTs - desdeTs);
  for (const p of pausas) {
    const ini = Math.max(desdeTs, p.inicio);
    const fin = Math.min(hastaTs, p.fin ?? hastaTs);
    if (fin > ini) bruto -= (fin - ini);
  }
  return Math.max(0, bruto) / 1000;
}

/**
 * Desglose del tiempo de una sesión: total = efectivo + descansos +
 * descanso extra (spec 012, corrección 2026-11-26). Cada serie deja una
 * marca `{inicio, fin, descansoSeg}` — el instante en que se tocó
 * "empezar" y el instante en que se tocó "terminar" (o el mismo para
 * las dos si se marcó con el toque largo, sin cronometrar) — y el
 * descanso programado justo después. El tramo `fin - inicio` de cada
 * marca es tiempo efectivo real, siempre; el hueco entre el `fin` de una
 * marca y el `inicio` de la siguiente se reparte entre "descanso
 * respetado" (hasta lo programado) y "extra" (lo que pasa de ahí) si
 * había descanso programado detrás de la marca anterior, o cuenta como
 * efectivo si no lo había (p. ej. antes de la primera serie). `marcas`
 * tiene que venir en orden cronológico. Las `pausas` (parar porque te
 * llaman del trabajo) se descuentan de cada tramo antes de repartirlo,
 * así que no cuentan en ningún concepto.
 *
 * Marcas de antes de este cambio solo traen `ts` (un único instante):
 * se tratan como si `inicio` y `fin` fueran ese mismo instante — mismo
 * criterio que el toque largo, efectivo 0 para esa marca en vez de
 * inventar una duración que no se guardó.
 */
export function desgloseTiempo(iniciadaISO, marcas, finTs, pausas = []) {
  if (!iniciadaISO) return null;
  const inicio = new Date(iniciadaISO).getTime();
  let descansos = 0, extra = 0, efectivo = 0, anterior = inicio, progAnterior = 0;
  for (const m of marcas) {
    const mInicio = m.inicio ?? m.ts, mFin = m.fin ?? m.ts;
    const hueco = sinPausas(anterior, mInicio, pausas);
    if (progAnterior > 0) {
      descansos += Math.min(hueco, progAnterior);
      extra += Math.max(0, hueco - progAnterior);
    } else {
      efectivo += hueco;
    }
    efectivo += sinPausas(mInicio, mFin, pausas);
    anterior = mFin;
    progAnterior = m.descansoSeg || 0;
  }
  const huecoFinal = sinPausas(anterior, finTs, pausas);
  if (progAnterior > 0) {
    descansos += Math.min(huecoFinal, progAnterior);
    extra += Math.max(0, huecoFinal - progAnterior);
  } else {
    efectivo += huecoFinal;
  }
  const total = sinPausas(inicio, finTs, pausas);
  return {
    totalSeg: Math.round(total),
    efectivoSeg: Math.round(Math.min(total, efectivo)),
    descansosSeg: Math.round(descansos),
    extraSeg: Math.round(extra)
  };
}

/** Devuelve los logros recién desbloqueados, sin repetir los que ya estaban. */
export function evaluar(ctx, desbloqueados = []) {
  const ya = new Set(desbloqueados);
  const nuevos = [];
  for (const l of LOGROS) {
    if (ya.has(l.id)) continue;
    let cumple = false;
    try { cumple = !!l.cond(ctx); }
    catch (e) { console.warn(`Logro "${l.id}" ha fallado al evaluarse:`, e); }
    if (cumple) nuevos.push(l);
  }
  return nuevos;
}
