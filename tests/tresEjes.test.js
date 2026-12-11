/*
 * =============================================================================
 *  Tests de la detección de vehículos de 3 ejes (src/components/main/tresEjes.js)
 * =============================================================================
 */
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { procesarTextoTxt } from '../src/components/txt-navegator/fileAnalizer.js';
import { tieneTresEjes, mostrarTercerEje } from '../src/components/main/tresEjes.js';

const leer = (nombre) => procesarTextoTxt(readFileSync(new URL(`./fixtures/${nombre}`, import.meta.url), 'utf8'));

describe('tieneTresEjes', () => {
	test('SFF-7733 (Peterbilt 387): el .txt dice 3 ejes', () => {
		expect(tieneTresEjes(leer('SFF-7733.txt'))).toBe(true);
	});

	test('los de 2 ejes, no', () => {
		for (const archivo of ['KMX-653.txt', 'VCW-112.txt', 'OMC542.txt', 'AE991VN.txt']) {
			expect(tieneTresEjes(leer(archivo))).toBe(false);
		}
	});

	test('si la cantidad de ejes viene vacía, alcanza con que traiga frenos del tercer eje', () => {
		const datos = leer('SFF-7733.txt');
		datos.header.cantidadDeEjes = '';
		expect(tieneTresEjes(datos)).toBe(true);
		datos.frenosEje_3 = { rendimientoDelEje: 0, fuerzaDeFrenadoLadoIzquierdo: '', fuerzaDeFrenadoLadoDerecho: 0 };
		expect(tieneTresEjes(datos)).toBe(false);
	});

	test('sin .txt, no', () => {
		expect(tieneTresEjes(null)).toBe(false);
	});
});

describe('mostrarTercerEje', () => {
	test('solo en camión y colectivo', () => {
		const datos = leer('SFF-7733.txt');
		expect(mostrarTercerEje('Camion', datos)).toBe(true);
		expect(mostrarTercerEje('Minibus', datos)).toBe(true);
		expect(mostrarTercerEje('Auto', datos)).toBe(false);
		expect(mostrarTercerEje('Camioneta', datos)).toBe(false);
		expect(mostrarTercerEje('Moto', datos)).toBe(false);
	});
});
