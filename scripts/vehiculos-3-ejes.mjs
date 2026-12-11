// Arma los dibujos del camión y del colectivo de 3 ejes a partir de los de
// 2 ejes (src/assets/informe-img/vehiculo-{camion,colectivo}.svg).
//
// El vehículo se alarga lo que ocupa el bloque del tercer eje en la hoja
// (ALTO_TERCER_EJE, en src/components/main/tresEjes.js).
//
// Cómo se alarga, sin cortar ni pegar pedazos de dibujo:
//   - Se eligen uno o más "cortes" (una altura y cuánto se abre ahí).
//   - Cada punto del dibujo que queda debajo de un corte baja lo que se abre
//     ese corte. Una pieza que cruza el corte (la caja del camión, la
//     carrocería del colectivo) queda simplemente más larga: sigue siendo una
//     sola pieza, sin uniones.
//   - Los cortes van en zonas parejas del dibujo (bordes rectos), así nada se
//     deforma.
//   - Si hace falta, se agregan piezas repetidas en el hueco que abre el
//     corte (las ventanillas del colectivo), del mismo tamaño que las
//     originales.
//
// Antes (hasta el 11/12/2026) se recortaba una franja del dibujo y se pegaban
// copias. Se veían rayitas en las uniones del camión, y en el colectivo las
// ventanillas copiadas quedaban apenas más grandes que las originales.
//
// Uso, desde la carpeta del proyecto: node scripts/vehiculos-3-ejes.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import { ALTO_TERCER_EJE } from '../src/components/main/tresEjes.js';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CARPETA = path.join(raiz, 'src/assets/informe-img');

/** Paso entre ventanillas laterales del colectivo (332,5 → 387,6 → 442,7). */
const PASO_VENTANILLA = 55.1;

const VEHICULOS = {
	// Un corte en el medio de la caja, a la altura de las rayas.
	camion: {
		cortes: [{ y: 425, abre: ALTO_TERCER_EJE }],
		repetir: [],
	},
	colectivo: {
		cortes: [
			// En el hueco entre la ventanilla 387,6-437,1 y la de atrás
			// (442,7): entran dos ventanillas más de cada lado.
			{ y: 439.9, abre: 2 * PASO_VENTANILLA },
			// Lo que falta para llegar al alto pedido, dentro de la última
			// ventanilla (que ya es más larga que las otras).
			{ y: 473, abre: ALTO_TERCER_EJE - 2 * PASO_VENTANILLA },
		],
		// Las ventanillas que empiezan en 387,6 se copian 1 y 2 pasos más
		// abajo, en el hueco del primer corte.
		repetir: [{ desdeY: 387.6, copias: [PASO_VENTANILLA, 2 * PASO_VENTANILLA] }],
	},
};

const r = (v) => +v.toFixed(3);

for (const [nombre, { cortes, repetir }] of Object.entries(VEHICULOS)) {
	const total = cortes.reduce((s, c) => s + c.abre, 0);
	if (Math.abs(total - ALTO_TERCER_EJE) > 1e-9) throw new Error(`${nombre}: los cortes suman ${total}`);

	/** Dónde queda una altura del dibujo original. */
	const bajar = (y) => y + cortes.reduce((s, c) => (y > c.y ? s + c.abre : s), 0);

	const texto = fs.readFileSync(path.join(CARPETA, `vehiculo-${nombre}.svg`), 'utf8');
	const dom = new JSDOM(texto, { contentType: 'image/svg+xml' });
	const doc = dom.window.document;
	const svg = doc.documentElement;

	// Piezas a repetir: se eligen antes de mover nada (por su altura original).
	const nuevas = [];
	for (const { desdeY, copias } of repetir) {
		for (const pieza of doc.querySelectorAll('polygon')) {
			const ys = puntos(pieza.getAttribute('points')).map(([, y]) => y);
			if (Math.abs(Math.min(...ys) - desdeY) > 0.05) continue;
			for (const dy of copias) {
				const copia = pieza.cloneNode(true);
				copia.setAttribute('points', formatoPuntos(puntos(pieza.getAttribute('points')).map(([x, y]) => [x, y + dy])));
				nuevas.push([pieza, copia]);
			}
		}
	}
	if (repetir.length && !nuevas.length) throw new Error(`${nombre}: no encontré las piezas a repetir`);

	// Mover los puntos de cada pieza.
	for (const e of doc.querySelectorAll('rect')) {
		const y1 = Number(e.getAttribute('y'));
		const y2 = y1 + Number(e.getAttribute('height'));
		e.setAttribute('y', r(bajar(y1)));
		e.setAttribute('height', r(bajar(y2) - bajar(y1)));
	}
	for (const e of doc.querySelectorAll('polygon, polyline')) {
		e.setAttribute('points', formatoPuntos(puntos(e.getAttribute('points')).map(([x, y]) => [x, bajar(y)])));
	}
	for (const e of doc.querySelectorAll('path')) {
		e.setAttribute('d', moverPath(e.getAttribute('d'), bajar));
	}
	for (const e of doc.querySelectorAll('radialGradient, linearGradient')) {
		for (const atributo of ['cy', 'fy', 'y1', 'y2']) {
			if (e.hasAttribute(atributo)) e.setAttribute(atributo, r(bajar(Number(e.getAttribute(atributo)))));
		}
	}
	if (doc.querySelector('[transform]')) throw new Error(`${nombre}: hay un transform; este script no lo contempla`);

	// Las copias ya están en su lugar final (en el hueco del corte): van
	// después de mover, al lado de su original.
	for (const [original, copia] of nuevas) original.after(copia);

	const [x, y, w, h] = svg.getAttribute('viewBox').split(/\s+/).map(Number);
	svg.setAttribute('viewBox', `${x} ${y} ${w} ${r(h + ALTO_TERCER_EJE)}`);

	const salida = `vehiculo-${nombre}-3ejes.svg`;
	const comentario = `<!-- ${nombre} de 3 ejes: vehiculo-${nombre}.svg alargado ${ALTO_TERCER_EJE} unidades (cortes en ${cortes
		.map((c) => `${c.y} +${r(c.abre)}`)
		.join(', ')}). Lo genera scripts/vehiculos-3-ejes.mjs -->`;
	const resultado = `<?xml version="1.0" encoding="utf-8"?>\n${comentario}\n${svg.outerHTML}\n`;
	fs.writeFileSync(path.join(CARPETA, salida), resultado);
	console.log(salida, `${nuevas.length} piezas repetidas`, resultado.length, 'bytes');
}

// =============================================================================
//  Ayudas
// =============================================================================

/** "x1,y1 x2,y2 ..." → [[x1, y1], [x2, y2], ...] */
function puntos(texto) {
	const n = (texto.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi) || []).map(Number);
	const lista = [];
	for (let i = 0; i + 1 < n.length; i += 2) lista.push([n[i], n[i + 1]]);
	return lista;
}

function formatoPuntos(lista) {
	return lista.map(([x, y]) => `${r(x)},${r(y)}`).join(' ');
}

/**
 * Pasa un path a coordenadas absolutas y aplica `bajar` a cada altura.
 * Soporta todos los comandos de SVG (M L H V C S Q T A Z, en mayúscula o
 * minúscula).
 */
function moverPath(d, bajar) {
	const fichas = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi);
	const CANTIDAD = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
	let i = 0;
	let cmd = '';
	let cx = 0;
	let cy = 0;
	let inicioX = 0;
	let inicioY = 0;
	const salida = [];
	const num = () => Number(fichas[i++]);
	while (i < fichas.length) {
		if (/[a-zA-Z]/.test(fichas[i])) cmd = fichas[i++];
		else if (cmd === 'M') cmd = 'L';
		else if (cmd === 'm') cmd = 'l';
		const C = cmd.toUpperCase();
		const rel = cmd !== C;
		if (C === 'Z') {
			salida.push('Z');
			cx = inicioX;
			cy = inicioY;
			continue;
		}
		const v = Array.from({ length: CANTIDAD[C] }, num);
		const par = (k) => [rel ? cx + v[k] : v[k], rel ? cy + v[k + 1] : v[k + 1]];
		let pts;
		if (C === 'H') {
			cx = rel ? cx + v[0] : v[0];
			salida.push(`H${r(cx)}`);
			continue;
		}
		if (C === 'V') {
			cy = rel ? cy + v[0] : v[0];
			salida.push(`V${r(bajar(cy))}`);
			continue;
		}
		if (C === 'A') {
			const [x, y] = par(5);
			salida.push(`A${v.slice(0, 5).map(r).join(' ')} ${r(x)} ${r(bajar(y))}`);
			cx = x;
			cy = y;
			continue;
		}
		pts = [];
		for (let k = 0; k < v.length; k += 2) pts.push(par(k));
		salida.push(C + pts.map(([x, y]) => `${r(x)},${r(bajar(y))}`).join(' '));
		[cx, cy] = pts[pts.length - 1];
		if (C === 'M') [inicioX, inicioY] = [cx, cy];
	}
	return salida.join('');
}
