/*
 * =============================================================================
 *  arrastrarArchivos.js — Qué hacer con los archivos que se sueltan en la página
 * =============================================================================
 *
 *  El .txt y la foto se pueden arrastrar y soltar en cualquier lugar de la
 *  página (Main.jsx escucha el evento). Acá se decide qué es cada archivo:
 *  un .txt va como .txt de la línea, una foto jpg o png va como foto del
 *  vehículo. Se pueden soltar los dos juntos.
 * =============================================================================
 */

/** Fotos que se aceptan (lo mismo que el botón "Seleccione la foto"). */
const TIPOS_DE_FOTO = ['image/jpeg', 'image/png'];

/**
 * Separa los archivos soltados.
 *
 * @param {FileList|File[]} archivos
 * @returns {{txt: File|null, foto: File|null, otros: File[]}} El primer .txt,
 *   la primera foto, y los que no son ni una cosa ni la otra (o sobran).
 */
export function clasificarArchivos(archivos) {
	const resultado = { txt: null, foto: null, otros: [] };
	for (const archivo of Array.from(archivos ?? [])) {
		if (!resultado.txt && esTxt(archivo)) resultado.txt = archivo;
		else if (!resultado.foto && TIPOS_DE_FOTO.includes(archivo.type)) resultado.foto = archivo;
		else resultado.otros.push(archivo);
	}
	return resultado;
}

/** true si el archivo es un .txt (por la extensión o por el tipo). */
function esTxt(archivo) {
	return /\.txt$/i.test(archivo.name) || archivo.type === 'text/plain';
}

/**
 * true si lo que se está arrastrando son archivos (y no, por ejemplo, un
 * texto seleccionado de la misma página).
 *
 * @param {DragEvent} evento
 */
export function arrastraArchivos(evento) {
	return Array.from(evento.dataTransfer?.types ?? []).includes('Files');
}
