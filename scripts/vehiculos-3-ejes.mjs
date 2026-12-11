// Arma los dibujos del camión y del colectivo de 3 ejes a partir de los de
// 2 ejes (src/assets/informe-img/vehiculo-{camion,colectivo}.svg).
//
// El vehículo se alarga lo que ocupa el bloque del tercer eje en la hoja
// (ALTO_TERCER_EJE, en src/components/main/tresEjes.js). Para no deformarlo,
// se elige una franja pareja del dibujo (la caja del camión, una ventanilla
// del colectivo) y se intercalan copias de esa franja debajo de ella: lo de
// arriba queda igual, lo de abajo baja, y en el medio quedan las copias
// (apenas estiradas para que sumen justo el alto pedido).
//
// Uso, desde la carpeta del proyecto: node scripts/vehiculos-3-ejes.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALTO_TERCER_EJE } from '../src/components/main/tresEjes.js';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CARPETA = path.join(raiz, 'src/assets/informe-img');

// Franja que se repite (desde, hasta), en unidades del dibujo.
const VEHICULOS = {
	camion: { franja: [400, 460] }, // caja con rayas longitudinales
	colectivo: { franja: [387.6, 442.7] }, // una ventanilla completa, sin la escotilla del techo
};

// Cada parte se monta sobre la anterior, para que no quede una rayita clara
// en las uniones: si los bordes (suavizados) de dos partes apenas se tocan,
// los dos son medio transparentes y se ve el fondo. Montándolas, detrás del
// borde de cada parte queda la anterior, llena. Las franjas elegidas son
// parejas en sus puntas, así que el pedazo montado es igual al de abajo.
const SOLAPE = 2;

for (const [nombre, { franja }] of Object.entries(VEHICULOS)) {
	const texto = fs.readFileSync(path.join(CARPETA, `vehiculo-${nombre}.svg`), 'utf8');
	const [, x, y, w, h] = /viewBox="([\d.-]+) ([\d.-]+) ([\d.-]+) ([\d.-]+)"/.exec(texto).map(Number);
	const estilo = /<style[\s\S]*?<\/style>/.exec(texto)[0];
	const cuerpo = texto
		.slice(texto.indexOf('</style>') + '</style>'.length, texto.lastIndexOf('</svg>'))
		.trim();

	const [ya, yb] = franja;
	const alto = yb - ya;
	const copias = Math.max(1, Math.round(ALTO_TERCER_EJE / alto));
	const escala = ALTO_TERCER_EJE / (copias * alto);
	const r = (v) => +v.toFixed(3);
	const recorte = (id, y1, y2) =>
		`<clipPath id="${id}" clipPathUnits="userSpaceOnUse"><rect x="${x}" y="${r(y1)}" width="${w}" height="${r(y2 - y1)}"/></clipPath>`;

	const partes = [
		// Arriba: igual que el original, hasta el final de la franja.
		`<g clip-path="url(#arriba)"><use href="#vehiculo"/></g>`,
		// Copias de la franja, una debajo de la otra.
		...Array.from({ length: copias }, (_, j) => {
			const desde = yb + j * alto * escala;
			return `<g transform="translate(0 ${r(desde)}) scale(1 ${r(escala)}) translate(0 ${r(-ya)})"><g clip-path="url(#franja)"><use href="#vehiculo"/></g></g>`;
		}),
		// Abajo: lo que seguía después de la franja, corrido el alto pedido.
		`<g transform="translate(0 ${ALTO_TERCER_EJE})"><g clip-path="url(#abajo)"><use href="#vehiculo"/></g></g>`,
	];

	const svg = [
		'<?xml version="1.0" encoding="utf-8"?>',
		`<!-- ${nombre} de 3 ejes: vehiculo-${nombre}.svg alargado ${ALTO_TERCER_EJE} unidades repitiendo la franja ${ya}-${yb}. Lo genera scripts/vehiculos-3-ejes.mjs -->`,
		`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${x} ${y} ${w} ${r(h + ALTO_TERCER_EJE)}">`,
		estilo,
		'<defs>',
		`<g id="vehiculo">\n${cuerpo}\n</g>`,
		recorte('arriba', y - 1, yb + SOLAPE),
		recorte('franja', ya - SOLAPE, yb + SOLAPE),
		recorte('abajo', yb - SOLAPE, y + h + 1),
		'</defs>',
		...partes,
		'</svg>',
		'',
	].join('\n');
	const salida = `vehiculo-${nombre}-3ejes.svg`;
	fs.writeFileSync(path.join(CARPETA, salida), svg);
	console.log(salida, `${copias} copias de la franja ${ya}-${yb}, estiradas x${r(escala)}`, svg.length, 'bytes');
}
