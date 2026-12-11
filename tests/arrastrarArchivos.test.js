/*
 * Tests de arrastrarArchivos.js: qué es cada archivo que se suelta en la página.
 */
import { describe, expect, test } from 'vitest';
import { arrastraArchivos, clasificarArchivos } from '../src/components/main/arrastrarArchivos.js';

const archivo = (nombre, tipo) => new File(['x'], nombre, { type: tipo });

describe('clasificarArchivos', () => {
	test('el .txt y la foto juntos', () => {
		const txt = archivo('SFF-7733.txt', 'text/plain');
		const foto = archivo('foto.jpg', 'image/jpeg');
		expect(clasificarArchivos([foto, txt])).toEqual({ txt, foto, otros: [] });
	});

	test('un .txt sin tipo (Windows a veces no lo manda) se reconoce por la extensión', () => {
		const txt = archivo('ABC123.TXT', '');
		expect(clasificarArchivos([txt]).txt).toBe(txt);
	});

	test('png sí; pdf, gif o un segundo .txt van a "otros"', () => {
		const png = archivo('foto.png', 'image/png');
		const pdf = archivo('informe.pdf', 'application/pdf');
		const gif = archivo('a.gif', 'image/gif');
		const txt1 = archivo('uno.txt', 'text/plain');
		const txt2 = archivo('dos.txt', 'text/plain');
		const r = clasificarArchivos([pdf, png, gif, txt1, txt2]);
		expect(r.foto).toBe(png);
		expect(r.txt).toBe(txt1);
		expect(r.otros).toEqual([pdf, gif, txt2]);
	});

	test('nada soltado', () => {
		expect(clasificarArchivos(undefined)).toEqual({ txt: null, foto: null, otros: [] });
	});
});

describe('arrastraArchivos', () => {
	test('solo cuando lo arrastrado son archivos', () => {
		expect(arrastraArchivos({ dataTransfer: { types: ['Files'] } })).toBe(true);
		expect(arrastraArchivos({ dataTransfer: { types: ['text/plain'] } })).toBe(false);
		expect(arrastraArchivos({})).toBe(false);
	});
});
