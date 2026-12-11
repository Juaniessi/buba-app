/*
 * =============================================================================
 *  pasoPorLaLinea.js — Por qué puestos pasó el vehículo, cuándo y con quién
 * =============================================================================
 *
 *  Lo usa el resumen de arriba a la derecha (WeigthSum.jsx, no se imprime).
 *  Marca los puestos que son de un día distinto al del último puesto: así se
 *  ve enseguida un .txt raro, como el SFF-7733 (puesto 1 un día y los puestos
 *  2 y 3 al día siguiente). No se marca por horas: a veces un vehículo se
 *  demora un par de horas en la línea, y eso no es raro.
 * =============================================================================
 */

/** Cantidad máxima de puestos que trae el .txt (códigos 80001 a 80030). */
const CANTIDAD_DE_PUESTOS = 10;

/**
 * Arma la lista de puestos del .txt.
 *
 * Un puesto se lista si el .txt trae su operador (código 8000x). Si vino con
 * la fecha vacía de la línea ("1/1/0001"), el vehículo no pasó por él.
 *
 * @param {object} datos Los datos del .txt (ver fileAnalizer.js).
 * @returns {{
 *   numero: number,
 *   ingreso: Date|undefined,
 *   salida: Date|undefined,
 *   operador: string,
 *   paso: boolean,
 *   otroDia: boolean,
 * }[]}
 */
export function puestosDeLaLinea(datos) {
	const estadistica = datos?.estadísticaDePuestos ?? {};
	const puestos = [];
	for (let numero = 1; numero <= CANTIDAD_DE_PUESTOS; numero++) {
		const operador = estadistica['operadorPuesto' + numero];
		if (operador === undefined) continue;
		const ingreso = estadistica['fechaDeIngresoAlPuesto' + numero];
		const salida = estadistica['fechaDeSalidaDelPuesto' + numero];
		puestos.push({
			numero,
			ingreso,
			salida,
			operador,
			paso: esFecha(ingreso),
			otroDia: false,
		});
	}

	// El día del informe es el del último puesto por el que pasó.
	const pasados = puestos.filter((p) => p.paso);
	const ultimo = pasados[pasados.length - 1];
	for (const puesto of pasados) puesto.otroDia = !mismoDia(puesto.ingreso, ultimo.ingreso);
	return puestos;
}

/**
 * true si el vehículo pasó por la línea en días distintos.
 *
 * @param {ReturnType<typeof puestosDeLaLinea>} puestos
 */
export function pasoEnDiasDistintos(puestos) {
	return puestos.some((p) => p.otroDia);
}

/** Fecha como "10/12/2026". */
export function textoFecha(fecha) {
	if (!esFecha(fecha)) return '';
	return `${fecha.getDate()}/${fecha.getMonth() + 1}/${fecha.getFullYear()}`;
}

/** Hora como "08:05". */
export function textoHora(fecha) {
	if (!esFecha(fecha)) return '';
	const dos = (n) => String(n).padStart(2, '0');
	return `${dos(fecha.getHours())}:${dos(fecha.getMinutes())}`;
}

function esFecha(valor) {
	return valor instanceof Date && !Number.isNaN(valor.getTime());
}

function mismoDia(a, b) {
	return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
