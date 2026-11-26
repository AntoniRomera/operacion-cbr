/* ============================================================
   BÁSQUET
   Sesión larga y continua, no por rondas cortas como el cardio de
   boxeo (datos/cardio.js) — por eso es una tarjeta aparte, con su
   propio XP: mezclarlo en el mismo catálogo exigiría jugar Y hacer
   sombra/pies/comba el mismo día para puntuar nada. Ver spec 018.
   ============================================================ */

export const XP_BASQUET = 120;

export const BASQUET = [
  {
    clave: "partido", nombre: "Partido / pachanga", grupo: "Cardio",
    minutos: 90,
    musculos: ["Sistema cardiovascular", "Gemelo", "Cuádriceps"],
    claves: [
      "Calienta tobillos y rodillas antes de saltar o cambiar de dirección en frío.",
      "Hidrátate durante el partido, no solo al acabar.",
      "Si notas el tobillo inestable al aterrizar, para y revísalo — no sigas jugando sobre un esguince.",
      "Cuenta como sesión larga: la próxima sesión de fuerza, escucha si el cuerpo pide más descanso."
    ]
  }
];
