/*
 * Tests del paso por la línea (src/components/main/pasoPorLaLinea.js), con
 * .txt reales de tests/fixtures.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { procesarTextoTxt } from '../src/components/txt-navegator/fileAnalizer.js';
import { pasoEnDiasDistintos, puestosDeLaLinea, textoFecha, textoHora } from '../src/components/main/pasoPorLaLinea.js';

const leer = (archivo) => procesarTextoTxt(readFileSync(new URL(`./fixtures/${archivo}`, import.meta.url), 'utf8'));
const resumen = (puestos) =>
	puestos.map((p) =>
		p.paso
			? `${p.numero} ${textoFecha(p.ingreso)} ${textoHora(p.ingreso)}-${textoHora(p.salida)}${p.otroDia ? ' OTRO DÍA' : ''}`
			: `${p.numero} no pasó`,
	);

describe('puestosDeLaLinea', () => {
	test('todo el mismo día: nada marcado (KMX-653, 2 puestos)', () => {
		const puestos = puestosDeLaLinea(leer('KMX-653.txt'));
		expect(resumen(puestos)).toEqual(['1 8/7/2022 12:30-12:33', '2 8/7/2022 12:33-12:41']);
		expect(pasoEnDiasDistintos(puestos)).toBe(false);
	});

	test('puesto 1 un día y los otros al siguiente: se marca el puesto 1 (SFF-7733)', () => {
		const puestos = puestosDeLaLinea(leer('SFF-7733.txt'));
		expect(resumen(puestos)).toEqual([
			'1 10/12/2026 15:50-16:02 OTRO DÍA',
			'2 11/12/2026 08:19-08:21',
			'3 11/12/2026 08:25-08:25',
		]);
		expect(pasoEnDiasDistintos(puestos)).toBe(true);
	});

	test('diez días entre puestos (OMC542_2)', () => {
		const puestos = puestosDeLaLinea(leer('OMC542_2.txt'));
		expect(puestos.map((p) => p.otroDia)).toEqual([true, false, false]);
	});

	test('puesto con la fecha vacía 1/1/0001: no pasó, y no cuenta como otro día (AE991VN)', () => {
		const puestos = puestosDeLaLinea(leer('AE991VN.txt'));
		expect(resumen(puestos)).toEqual(['1 no pasó', '2 26/11/2026 08:42-08:46', '3 26/11/2026 08:47-08:47']);
		expect(pasoEnDiasDistintos(puestos)).toBe(false);
	});

	test('trae el operador de cada puesto (OZT778)', () => {
		expect(puestosDeLaLinea(leer('OZT778.txt')).map((p) => p.operador)).toHaveLength(3);
		expect(puestosDeLaLinea(leer('OZT778.txt')).every((p) => p.operador !== '')).toBe(true);
	});

	test('sin datos de puestos, lista vacía', () => {
		expect(puestosDeLaLinea({ estadísticaDePuestos: {} })).toEqual([]);
		expect(puestosDeLaLinea(null)).toEqual([]);
	});
});
