/*
 * =============================================================================
 *  tresEjes.js — Vehículos de 3 ejes (camión y colectivo)
 * =============================================================================
 *
 *  Algunos camiones y colectivos tienen 3 ejes. El .txt lo dice en la
 *  cantidad de ejes (código 10210) y trae los frenos del tercer eje (códigos
 *  52xxx, frenosEje_3). Suspensión del tercer eje no trae.
 *
 *  Cuando es de 3 ejes, la hoja suma un bloque "TERCER EJE" debajo del eje
 *  trasero (ver FondoInforme.jsx), el dibujo del vehículo se alarga (ver
 *  scripts/vehiculos-3-ejes.mjs) y todo lo que estaba debajo (la alineación
 *  trasera y la tabla de observaciones) baja lo que ocupa ese bloque. Las
 *  observaciones que no entren en la hoja 1 pasan solas a la hoja 2.
 * =============================================================================
 */

/** Tipos de vehículo que pueden tener 3 ejes. */
export const TIPOS_CON_TERCER_EJE = ['Camion', 'Minibus'];

/**
 * Alto que ocupa el bloque del tercer eje, en unidades del dibujo de la hoja
 * (puntos del A4; ver FondoInforme.jsx). Es lo que baja todo lo de abajo y
 * lo que se alarga el dibujo del vehículo.
 */
export const ALTO_TERCER_EJE = 120;

/** El mismo alto, en píxeles de la pantalla (la hoja se escala a 698 px). */
export const ALTO_TERCER_EJE_PX = ALTO_TERCER_EJE * (698 / 595.28);

/**
 * ¿El vehículo del .txt tiene 3 ejes?
 *
 * Sí, si el .txt dice 3 en la cantidad de ejes, o si trae datos de frenos
 * del tercer eje (por si la cantidad de ejes viene vacía).
 *
 * @param {object|null} datos Los datos del .txt (txtRender).
 * @returns {boolean}
 */
export function tieneTresEjes(datos) {
	if (!datos) return false;
	if (Number(datos.header?.cantidadDeEjes) === 3) return true;
	const eje3 = datos.frenosEje_3 ?? {};
	return [eje3.rendimientoDelEje, eje3.fuerzaDeFrenadoLadoIzquierdo, eje3.fuerzaDeFrenadoLadoDerecho].some(
		(valor) => typeof valor === 'number' && valor > 0
	);
}

/**
 * ¿Hay que mostrar el tercer eje en el informe? Solo en camión y colectivo,
 * y solo si el .txt es de un vehículo de 3 ejes.
 *
 * @param {string} tipo Tipo de vehículo elegido.
 * @param {object|null} datos Los datos del .txt.
 * @returns {boolean}
 */
export function mostrarTercerEje(tipo, datos) {
	return TIPOS_CON_TERCER_EJE.includes(tipo) && tieneTresEjes(datos);
}
