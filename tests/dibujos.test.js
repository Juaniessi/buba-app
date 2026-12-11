/*
 * =============================================================================
 *  Tests de los dibujos recortados (src/assets/informe-img/)
 * =============================================================================
 *
 *  El logo y los vehículos se recortaron de los dibujos del informe con
 *  scripts/recortar-dibujos.mjs. Estos tests comprueban que cada archivo sea
 *  un SVG válido, con su recuadro (viewBox) y sus curvas, y sin texto.
 * =============================================================================
 */
// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, test } from 'vitest';

const leer = (nombre) => readFileSync(resolve('src/assets/informe-img', nombre), 'utf8');
const parsear = (texto) => new DOMParser().parseFromString(texto, 'image/svg+xml');

describe('dibujos recortados', () => {
	const ARCHIVOS = {
		'logo-bubatec.svg': 22,
		'vehiculo-auto.svg': 1,
		'vehiculo-camioneta.svg': 1,
		'vehiculo-camion.svg': 1,
		'vehiculo-colectivo.svg': 1,
		'vehiculo-moto.svg': 1,
	};

	for (const [archivo, minimo] of Object.entries(ARCHIVOS)) {
		test(`${archivo}: SVG válido, con recuadro y curvas`, () => {
			const doc = parsear(leer(archivo));
			expect(doc.querySelector('parsererror')).toBeNull();
			const svg = doc.querySelector('svg');
			const viewBox = svg.getAttribute('viewBox').split(' ').map(Number);
			expect(viewBox).toHaveLength(4);
			expect(viewBox[2]).toBeGreaterThan(50); // ancho
			expect(viewBox[3]).toBeGreaterThan(50); // alto
			expect(doc.querySelectorAll('path,polygon,rect,circle,ellipse').length).toBeGreaterThanOrEqual(minimo);
			expect(doc.querySelectorAll('text')).toHaveLength(0);
		});
	}

	test('el logo es blanco (va sobre la franja azul)', () => {
		expect(leer('logo-bubatec.svg')).toContain('.st165{fill:#FFFFFF;}');
	});
});
