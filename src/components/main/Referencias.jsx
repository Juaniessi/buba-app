/*
 * =============================================================================
 *  Referencias.jsx — Tabla de referencias de severidades (pie del informe)
 * =============================================================================
 *
 *  Explica qué significa cada severidad (Leve, Moderado, Grave). Va al pie de
 *  la hoja 1 (Report.jsx) y se repite al pie de cada hoja extra de
 *  observaciones (DefectList.jsx). La posición la da la clase "references"
 *  en styles/informeStyle.scss.
 *
 *  Los textos están en textosInforme.js (REFERENCIAS). En la RTO de
 *  transporte de pasajeros cambia la del Moderado: 15 días corridos y el 50 %
 *  del valor de la revisión.
 * =============================================================================
 */
import React from 'react';
import { REFERENCIAS } from './textosInforme';

/**
 * @param {{transportePasajeros?: boolean}} props Si es la RTO de transporte
 *   de pasajeros (cambia la leyenda del Moderado).
 */
function Referencias({ transportePasajeros = false }) {
	return (
		<table className="references print">
			<thead>
				<tr className="reference-headers"></tr>
			</thead>
			<tbody>
				<tr>
					<td className="def-name minor">Leve</td>
					<td className="def-col">{REFERENCIAS.leve}</td>
				</tr>
				<tr>
					<td className="def-name orange">Moderado</td>
					<td className="def-col">
						{transportePasajeros ? REFERENCIAS.moderadoTransporte : REFERENCIAS.moderado}
						<br />
						<b>{REFERENCIAS.notaVencimiento}</b>
					</td>
				</tr>
				<tr>
					<td className="def-name black">
						<b>Grave</b>
					</td>
					<td className="def-col">{REFERENCIAS.grave}</td>
				</tr>
			</tbody>
			<tfoot>
				<tr></tr>
			</tfoot>
		</table>
	);
}

export default Referencias;
