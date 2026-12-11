/*
 * =============================================================================
 *  WeigthSum.jsx — Resumen rápido del .txt (no se imprime)
 * =============================================================================
 *
 *  Muestra arriba de todo, apenas se carga un .txt, unas tablitas con los
 *  datos que el operador mira primero: año de fabricación, alineación, gases,
 *  combustible, suspensión, frenos y peso por eje. Al lado, en otra caja, el
 *  paso por la línea: fecha, hora y operador de cada puesto, con los puestos
 *  de otro día marcados (ver pasoPorLaLinea.js).
 *
 *  Está dentro del formulario con id "no-print", así que no sale en el
 *  informe impreso. Sin .txt cargado no muestra nada.
 * =============================================================================
 */
import React from 'react';
import { mostrarTercerEje } from './tresEjes';
import { pasoEnDiasDistintos, puestosDeLaLinea, textoFecha, textoHora } from './pasoPorLaLinea';

/** A partir de cuántos años de antigüedad el año de fabricación se pinta en rojo. */
const AÑOS_HASTA_ANTIGUO = 10;

/**
 * Pasa un peso del .txt a kilos enteros.
 *
 * @param {number|''} peso
 * @returns {number}
 */
function kilos(peso) {
	return Math.round(Number(peso));
}

/**
 * @param {{tipo: string, txtRender: object|null}} props
 *   txtRender son los datos del .txt (ver fileAnalizer.js), o null.
 */
function WeightSum({ tipo, txtRender }) {
	if (txtRender === null) return <main>{''}</main>;

	const delantero = txtRender.suspensionEjeDelantero;
	const trasero = txtRender.suspensionEjeTrasero;

	// Peso por eje y total, sumando lo que pesó cada rueda en la balanza.
	const pesoDelantero = kilos(delantero.pesoLadoIzquierdo) + kilos(delantero.pesoLadoDerecho);
	const pesoTrasero = kilos(trasero.pesoLadoIzquierdo) + kilos(trasero.pesoLadoDerecho);
	// Camión o colectivo de 3 ejes: el tercer eje se pesa en el frenómetro
	// (frenosEje_3) y también va al total.
	const tresEjes = mostrarTercerEje(tipo, txtRender);
	const pesoTercero = tresEjes
		? kilos(txtRender.frenosEje_3.pesoLadoIzquierdo) + kilos(txtRender.frenosEje_3.pesoLadoDerecho)
		: 0;
	const pesoTotal = pesoDelantero + pesoTrasero + pesoTercero;

	const puestos = puestosDeLaLinea(txtRender);
	const diasDistintos = pasoEnDiasDistintos(puestos);

	const antiguedad = new Date().getFullYear() - txtRender.header.añoDeFabricacion;

	return (
		<main className="resumen-txt">
			<div className="weightsTable">
				{/* Año, alineación, gases y combustible */}
				<table className="subgroup">
					<tbody>
						<tr>
							<td className="report-table table-cat">Año de fab</td>
							{/* En rojo ("peligro") si tiene más de 10 años */}
							<td
								className={
									antiguedad <= AÑOS_HASTA_ANTIGUO
										? 'report-table table-info'
										: 'report-table peligro'
								}>
								{txtRender.header.añoDeFabricacion}
							</td>
						</tr>
						<tr>
							<td className="report-table table-cat">Alineción (m/km)</td>
							<td className="report-table table-info">
								{txtRender.alineacion.resultadoAlineacionEje1}
							</td>
						</tr>
						<tr>
							<td className="report-table table-cat">Gases (%)</td>
							<td className="report-table table-info">
								{/* Opacidad -1 = no se midió (motor naftero): se muestra el CO */}
								{txtRender.opacimetro.resultadoMedicionOpacidad === -1 ? (
									<div>{txtRender.analizadorDeGases.resultadoMonoxidoDeCarbonoEnAltaRPM}</div>
								) : (
									<div>{txtRender.opacimetro.resultadoMedicionOpacidad}</div>
								)}
							</td>
						</tr>
						<tr>
							<td className="report-table table-cat">Combustible</td>
							<td className="report-table table-info">{txtRender.header.combustible}</td>
						</tr>
					</tbody>
				</table>

				{/* Rendimiento de la suspensión de cada rueda */}
				<table className="subgroup">
					<tbody>
						<tr>
							<td className="report-table table-cat" rowSpan={2}>
								Suspensión (%)
							</td>
							<td className="report-table table-name">D Izq</td>
							<td className="report-table table-name">D Der</td>
							<td className="report-table table-name">T Izq</td>
							<td className="report-table table-name">T Der</td>
						</tr>
						<tr>
							<td className="report-table table-info">{delantero.rendimientoDelanteroIzquierdo}</td>
							<td className="report-table table-info">{delantero.rendimientoDelanteroDerecho}</td>
							<td className="report-table table-info">{trasero.rendimientoTraseroIzquierdo}</td>
							<td className="report-table table-info">{trasero.rendimientoTraseroDerecho}</td>
						</tr>
					</tbody>
				</table>

				{/* Rendimiento de frenos por eje y diferencia entre lados */}
				<table className="subgroup">
					<tbody>
						<tr>
							<td className="report-table table-cat" rowSpan={2}>
								Frenos (%)
							</td>
							<td className="report-table table-name">Ren Del</td>
							<td className="report-table table-name">Ren Tra</td>
							<td className="report-table table-name">Dif Del</td>
							<td className="report-table table-name">Dif Tra</td>
						</tr>
						<tr>
							<td className="report-table table-info">{txtRender.frenosEje_1.rendimientoDelEje}</td>
							<td className="report-table table-info">{txtRender.frenosEje_2.rendimientoDelEje}</td>
							<td className="report-table table-info">
								{txtRender.frenosEje_1.diferenciaFzaFrenadoLadoALado}
							</td>
							<td className="report-table table-info">
								{txtRender.frenosEje_2.diferenciaFzaFrenadoLadoALado}
							</td>
						</tr>
					</tbody>
				</table>

				{/* Peso total y por eje */}
				<table className="subgroup">
					<tbody>
						<tr>
							<td className="report-table table-cat" rowSpan={2}>
								Peso (kg)
							</td>
							<td className="report-table table-name">Total</td>
							<td className="report-table table-name">Eje del</td>
							<td className="report-table table-name">Eje tra</td>
							{tresEjes && <td className="report-table table-name">Eje 3</td>}
						</tr>
						<tr>
							<td className="report-table table-info">{pesoTotal}</td>
							<td className="report-table table-info">{pesoDelantero}</td>
							<td className="report-table table-info">{pesoTrasero}</td>
							{tresEjes && <td className="report-table table-info">{pesoTercero}</td>}
						</tr>
					</tbody>
				</table>
			</div>

			{/* Paso por la línea: cuándo y con quién pasó por cada puesto. Va en su
			    propia caja, al lado del resumen, para no tapar los botones de abajo. */}
			{puestos.length > 0 && (
				<div className="weightsTable">
					<table className="subgroup paso-linea">
						<tbody>
							<tr>
								<td className="report-table table-name">Puesto</td>
								<td className="report-table table-name">Fecha</td>
								<td className="report-table table-name">Entrada</td>
								<td className="report-table table-name">Salida</td>
								<td className="report-table table-name">Operador</td>
							</tr>
							{puestos.map((p) => (
								<tr key={p.numero} className={p.paso ? (p.otroDia ? 'otro-dia' : '') : 'no-paso'}>
									<td className="report-table table-info">{p.numero}</td>
									{p.paso ? (
										<>
											<td className="report-table table-info">{textoFecha(p.ingreso)}</td>
											<td className="report-table table-info">{textoHora(p.ingreso)}</td>
											<td className="report-table table-info">{textoHora(p.salida)}</td>
										</>
									) : (
										<td className="report-table table-info" colSpan={3}>
											no pasó
										</td>
									)}
									<td className="report-table table-info">{p.operador}</td>
								</tr>
							))}
							{diasDistintos && (
								<tr className="otro-dia">
									<td className="report-table table-info" colSpan={5}>
										Pasó por la línea en días distintos
									</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>
			)}
		</main>
	);
}

export default WeightSum;
