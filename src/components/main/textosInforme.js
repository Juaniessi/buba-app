/*
 * =============================================================================
 *  textosInforme.js — Textos fijos de la hoja del informe
 * =============================================================================
 *
 *  Todo lo que dice la hoja impresa y no sale del .txt: el título, la
 *  dirección, el teléfono, el mail, la leyenda de calificaciones y el nombre
 *  de cada casillero. Para cambiar una palabra del informe, se cambia acá.
 *
 *  Antes estos textos estaban dibujados (convertidos en curvas) dentro de las
 *  imágenes de fondo, y no se podían editar. Ver FondoInforme.jsx.
 *
 *  Ojo con el largo: la hoja tiene medidas fijas (es un A4), así que un texto
 *  mucho más largo que el actual puede pisar lo que tiene al lado.
 * =============================================================================
 */

/** Franja azul de arriba. */
export const ENCABEZADO = {
	titulo: '- VIGENCIA DE LA RTO -',
	inicio: 'INICIO:',
	fin: '/ FIN:',
	asterisco: '(*)',
	direccion: 'Mitre 1184 - Guaymallén, Mendoza',
	telefono: '(261) 719-8290',
	mail: 'turnos@bubatec.com',
};

/** Recuadro de la foto, cuando todavía no se cargó ninguna. */
export const SIN_FOTO = 'Foto del vehículo';

/** Renglón de datos del vehículo, debajo de la franja azul. */
export const DATOS_VEHICULO = {
	patente: 'Patente:',
	marca: '/ Marca:',
	modelo: '/ Modelo:',
	km: '/ Km:',
};

/** Franja del título de resultados. */
export const RESULTADOS = 'RESULTADOS';

/**
 * Leyenda de calificaciones. Cada parte es [texto, negrita]; se escriben una
 * detrás de la otra.
 */
export const LEYENDA_CALIFICACIONES = [
	['(A)', true],
	[' Apto - ', false],
	['(L)', true],
	[' Defecto ', false],
	['Leve', true],
	[' - ', false],
	['(M)', true],
	[' Defecto ', false],
	['Moderado', true],
	[' - ', false],
	['(G)', true],
	[' Defecto ', false],
	['Grave', true],
	[' (rechazado)', false],
];

/** Alineación al paso, arriba y abajo del dibujo del vehículo. */
export const ALINEACION = {
	delantera: 'ALINEACIÓN DELANTERA [m/km] :',
	trasera: 'ALINEACIÓN TRASERA [m/km] :',
};

/** Bloques de cada eje (columna izquierda). */
export const EJES = {
	delantero: 'EJE DELANTERO',
	trasero: 'EJE TRASERO',
	/** Camión y colectivo de 3 ejes: el eje trasero pasa a ser el segundo. */
	segundo: 'SEGUNDO EJE',
	tercero: 'TERCER EJE',
	izquierdo: 'IZQUIERDO',
	derecho: 'DERECHO',
	peso: 'Peso [kg]',
	suspension: 'Rend. suspensión [%]',
	frenos: 'Frenos:',
	rendimiento: 'Rendimiento [%]',
	diferencia: 'Diferencia [%]',
	fuerza: 'Fuerza de frenado [kN]',
	resistencia: 'Resistencia [kN]',
	ovalidad: 'Ovalidad [%]',
	frenoDeMano: 'Freno de mano:',
};

/**
 * Tabla de referencias del pie (qué significa cada severidad). La del
 * Moderado cambia en la RTO de transporte de pasajeros: la nueva inspección
 * es a los 15 días corridos y se paga el 50 % del valor de la revisión.
 * Las demás son iguales para los dos tipos de RTO.
 *
 * notaVencimiento: la fecha de vencimiento no se modifica aunque caiga domingo
 * o feriado; solo se le avisa al cliente que venga el día hábil anterior.
 */
export const REFERENCIAS = {
	leve: 'Son defectos que no exigen una nueva inspección, pero que deberán subsanarse antes de la siguiente revisión.',
	moderado:
		'Exigen una nueva inspección sin cargo dentro de los sesenta (60) días corridos a partir de la verificación. Pasando el tiempo estipulado de “circulación originaria”, repetirá el pago original.',
	moderadoTransporte:
		'Exigen una nueva inspección dentro de los quince (15) días corridos a partir de la verificación, abonando el 50 % del valor de la revisión.',
	notaVencimiento:
		'(*) Si el vencimiento coincide con domingo o feriado, deberá presentarse el día hábil inmediato anterior.',
	grave:
		'Exigen una nueva inspección atento a la gravedad que registra la unidad. Repetirá el pago original. Esta calificación no permite la circulación del vehículo. Una vez reparada la unidad se someterá a la segunda inspección.',
};

/** Columna derecha: luxómetro, sonómetro y gases. */
export const COLUMNA_DERECHA = {
	luxometro: 'Luxometro [Kcd]',
	/** En la hoja de la moto, el dibujo original lo tenía con paréntesis. */
	luxometroMoto: 'Luxometro (Kcd)',
	intensidad: 'Intensidad Lumínica',
	izquierda: 'IZQUIERDA',
	derecha: 'DERECHA',
	baja: 'BAJA',
	alta: 'ALTA',
	aux: 'AUX',
	alineacionLuces: 'Alineación Luz Baja',
	vertical: 'VERTICAL',
	horizontal: 'HORIZONTAL',
	sonometro: 'Sonómetro',
	intensidadSonora: ['INTENSIDAD', 'SONORA'],
	gases: 'Gases',
	naftaGas: 'Nafta / Gas',
	co: 'CO [%]',
	hc: 'HC [ppm]',
	nox: 'Nox [ppm]',
	diesel: 'Diesel',
	opacidad: ['OPACIDAD', 'PROMEDIO'],
};
