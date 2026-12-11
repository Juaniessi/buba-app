// Recorta de los 5 dibujos del informe (src/assets/informe-img/informe-*.svg)
// el vehículo de cada uno y el logo de Bubatec, como SVG aparte.
// Los índices y recuadros se midieron en el navegador (getBBox, unidades del SVG).
// Uso, desde la carpeta del proyecto: node scripts/recortar-dibujos.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const ORIGEN = path.join(raiz, 'src/assets/informe-img');
const DESTINO = path.join(raiz, 'src/assets/informe-img');
const MARGEN = 0.5; // unidades del SVG alrededor del recorte

// Grupo de primer nivel (contando solo los <g>) que tiene el vehículo.
const VEHICULOS = {
	auto: { grupo: 1, salida: 'vehiculo-auto.svg' },
	camioneta: { grupo: 1, salida: 'vehiculo-camioneta.svg' },
	camion: { grupo: 1, salida: 'vehiculo-camion.svg' },
	minibus: { grupo: 53, salida: 'vehiculo-colectivo.svg' },
	moto: { grupo: 52, salida: 'vehiculo-moto.svg' },
};
// Logo: hojas 3 a 24 (en orden de documento) del dibujo del auto.
const LOGO = { de: 'auto', desde: 3, hasta: 24, salida: 'logo-bubatec.svg' };
const HOJAS = 'path,polygon,rect,polyline,circle,ellipse,line';

/** Arma un SVG nuevo con los elementos dados, sus estilos y sus degradados. */
function armarSvg(doc, elementos) {
	const svgOrigen = doc.querySelector('svg');
	// Clases usadas
	const clases = new Set();
	for (const el of elementos) {
		for (const e of [el, ...el.querySelectorAll('*')]) {
			(e.getAttribute('class') || '').split(/\s+/).filter(Boolean).forEach((c) => clases.add(c));
		}
	}
	// Reglas de estilo que usan esas clases (".st1,.st2{...}")
	const css = [...doc.querySelectorAll('style')].map((s) => s.textContent).join('\n');
	const reglas = [];
	for (const [, selectores, cuerpo] of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
		const usados = selectores.split(',').map((s) => s.trim()).filter((s) => clases.has(s.replace(/^\./, '')));
		if (usados.length) reglas.push(`${usados.join(',')}{${cuerpo}}`);
	}
	// Degradados y otros elementos referenciados con url(#id) o href="#id"
	const ids = new Set();
	const buscarRefs = (texto) => {
		for (const [, id] of String(texto).matchAll(/url\(#([^)]+)\)/g)) ids.add(id);
	};
	reglas.forEach(buscarRefs);
	for (const el of elementos) {
		for (const e of [el, ...el.querySelectorAll('*')]) {
			for (const a of e.attributes) buscarRefs(a.value);
		}
	}
	const defs = [];
	const vistos = new Set();
	const pendientes = [...ids];
	while (pendientes.length) {
		const id = pendientes.pop();
		if (vistos.has(id)) continue;
		vistos.add(id);
		const def = doc.getElementById(id);
		if (!def) continue;
		// ¿Ya está adentro de lo que se copia? Entonces no hace falta repetirlo.
		if (elementos.some((el) => el === def || el.contains(def))) continue;
		defs.push(def);
		const href = def.getAttribute('xlink:href') || def.getAttribute('href');
		if (href && href.startsWith('#')) pendientes.push(href.slice(1));
		for (const a of def.attributes) buscarRefs(a.value), ids.forEach((i) => !vistos.has(i) && pendientes.push(i));
	}
	const ser = (el) => el.outerHTML;
	return { reglas, defs: defs.map(ser), cuerpo: elementos.map(ser), ns: svgOrigen.getAttribute('xmlns:xlink') };
}

/** Escribe el SVG con el recuadro dado (x, y, ancho, alto en unidades del SVG). */
function escribir(archivo, { reglas, defs, cuerpo }, [x, y, w, h], comentario) {
	const vb = [x - MARGEN, y - MARGEN, w + 2 * MARGEN, h + 2 * MARGEN].map((v) => +v.toFixed(2)).join(' ');
	const svg = [
		'<?xml version="1.0" encoding="utf-8"?>',
		`<!-- ${comentario} -->`,
		`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${vb}">`,
		`<style type="text/css">\n${reglas.join('\n')}\n</style>`,
		defs.length ? `<defs>\n${defs.join('\n')}\n</defs>` : '',
		...cuerpo,
		'</svg>',
		'',
	]
		.filter(Boolean)
		.join('\n');
	fs.writeFileSync(path.join(DESTINO, archivo), svg);
	return svg.length;
}

// Recuadro de cada recorte (x, y, ancho, alto), medido en el navegador con
// getBBox() sobre el dibujo original, en las unidades del SVG (595 x 842).
const RECUADROS = {
	auto: [186.14, 216.17, 130.76, 316.03],
	camioneta: [183.21, 214.76, 136.87, 316.02],
	camion: [186.74, 215.86, 129.16, 313.78],
	minibus: [174.21, 221.09, 154.18, 306.6],
	moto: [186.8, 209.99, 128.12, 317.57],
	logo: [59.12, 22.66, 61.3, 66.33],
};

for (const [nombre, v] of Object.entries(VEHICULOS)) {
	const texto = fs.readFileSync(path.join(ORIGEN, `informe-${nombre}.svg`), 'utf8');
	const doc = new JSDOM(texto, { contentType: 'image/svg+xml' }).window.document;
	const grupos = [...doc.querySelector('svg').children].filter((e) => e.tagName === 'g');
	const partes = armarSvg(doc, [grupos[v.grupo]]);
	const bytes = escribir(v.salida, partes, RECUADROS[nombre], `Vehículo recortado de informe-${nombre}.svg (grupo ${v.grupo}). Ver src/assets/informe-img/LEEME.md`);
	console.log(v.salida, bytes, 'bytes,', partes.reglas.length, 'estilos,', partes.defs.length, 'defs');
}

{
	const texto = fs.readFileSync(path.join(ORIGEN, `informe-${LOGO.de}.svg`), 'utf8');
	const doc = new JSDOM(texto, { contentType: 'image/svg+xml' }).window.document;
	const hojas = [...doc.querySelectorAll(HOJAS)].slice(LOGO.desde, LOGO.hasta + 1);
	const partes = armarSvg(doc, hojas);
	const bytes = escribir(LOGO.salida, partes, RECUADROS.logo, `Logo de Bubatec recortado de informe-${LOGO.de}.svg. Ver src/assets/informe-img/LEEME.md`);
	console.log(LOGO.salida, bytes, 'bytes,', hojas.length, 'curvas,', partes.reglas.length, 'estilos,', partes.defs.length, 'defs');
}
