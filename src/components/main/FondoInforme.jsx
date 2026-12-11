/*
 * =============================================================================
 *  FondoInforme.jsx — La hoja del informe, en HTML (sin los valores)
 * =============================================================================
 *
 *  Dibuja la hoja de fondo del informe. Auto, camioneta, camión y colectivo
 *  comparten la misma hoja (solo cambia el dibujo del vehículo); la moto
 *  tiene la suya. Cada hoja tiene la franja
 *  azul con el logo, los recuadros, los títulos y el nombre de cada
 *  casillero. Los valores del .txt los pone Report.jsx encima, igual que
 *  antes.
 *
 *  Reemplaza a las imágenes informe-*.svg, que tenían todo el texto
 *  convertido en curvas. Ahora los textos están en textosInforme.js y se
 *  pueden cambiar. Del dibujo original solo se reutilizan el logo y el
 *  vehículo (ver src/assets/informe-img/LEEME.md).
 *
 *  Medidas: todo está en las unidades del dibujo original, que es un A4 en
 *  puntos (595,28 x 841,89). La hoja entera se escala después para ocupar
 *  698 px de ancho, como la imagen de antes, así que cada texto y cada línea
 *  cae exactamente donde estaba y los valores de encima no se mueven. Las
 *  medidas se tomaron del dibujo original con el navegador (posición de cada
 *  letra, línea y recuadro).
 *
 *  Camión y colectivo de 3 ejes: se suma el bloque del tercer eje debajo del
 *  eje trasero, el vehículo se dibuja más largo y lo de abajo (la alineación
 *  trasera) baja ALTO_TERCER_EJE (ver tresEjes.js).
 *
 *  La moto tiene otra hoja (HojaMoto, más abajo): sin alineación al paso,
 *  con un solo casillero por renglón (una sola rueda) y sin diésel.
 * =============================================================================
 */
import React from 'react';
import logo from '../../assets/informe-img/logo-bubatec.svg';
import vehiculoAuto from '../../assets/informe-img/vehiculo-auto.svg';
import vehiculoCamioneta from '../../assets/informe-img/vehiculo-camioneta.svg';
import vehiculoCamion from '../../assets/informe-img/vehiculo-camion.svg';
import vehiculoColectivo from '../../assets/informe-img/vehiculo-colectivo.svg';
import vehiculoMoto from '../../assets/informe-img/vehiculo-moto.svg';
import vehiculoCamion3Ejes from '../../assets/informe-img/vehiculo-camion-3ejes.svg';
import vehiculoColectivo3Ejes from '../../assets/informe-img/vehiculo-colectivo-3ejes.svg';
import { ALTO_TERCER_EJE } from './tresEjes';
import {
	ENCABEZADO,
	SIN_FOTO,
	DATOS_VEHICULO,
	RESULTADOS,
	LEYENDA_CALIFICACIONES,
	ALINEACION,
	EJES,
	COLUMNA_DERECHA,
} from './textosInforme';

/**
 * Dibujo del vehículo de cada tipo y dónde va (x, y, ancho, alto), con el
 * medio punto de margen que tiene cada recorte (ver scripts/recortar-dibujos.mjs).
 */
const VEHICULOS = {
	Auto: { src: vehiculoAuto, caja: [185.64, 215.67, 131.76, 317.03] },
	Camioneta: { src: vehiculoCamioneta, caja: [182.71, 214.26, 137.87, 317.02] },
	Camion: { src: vehiculoCamion, caja: [186.24, 215.36, 130.16, 314.78] },
	Minibus: { src: vehiculoColectivo, caja: [173.71, 220.59, 155.18, 307.6] },
	Moto: { src: vehiculoMoto, caja: [186.3, 209.49, 129.12, 318.57] },
};

/**
 * Dibujos de 3 ejes (ver scripts/vehiculos-3-ejes.mjs): el mismo lugar, con
 * ALTO_TERCER_EJE más de alto.
 */
const VEHICULOS_3_EJES = {
	Camion: { src: vehiculoCamion3Ejes, caja: [186.24, 215.36, 130.16, 314.78 + ALTO_TERCER_EJE] },
	Minibus: { src: vehiculoColectivo3Ejes, caja: [173.71, 220.59, 155.18, 307.6 + ALTO_TERCER_EJE] },
};

// --- Colores ------------------------------------------------------------------

/** Negro de las etiquetas y gris casi negro de los textos de arriba. */
const NEGRO = '#000';
const CASI_NEGRO = 'rgb(28, 25, 26)';
const BLANCO = '#fff';

/** Azul de la marca: degradado de oscuro a un poco más claro. */
const AZUL = 'rgb(20, 53, 110) 0%, rgb(22, 54, 111) 3.71%, rgb(40, 82, 134) 66.11%, rgb(48, 94, 144) 100%';
/** El mismo azul, que se va volviendo transparente. */
const AZUL_A_TRANSPARENTE =
	'rgba(20, 53, 110, 1) 0%, rgba(22, 54, 111, 0.9629) 3.71%, rgba(40, 82, 134, 0.3389) 66.11%, rgba(48, 94, 144, 0) 100%';
/** Franja de los ejes, mitad izquierda (más gradual). */
const AZUL_EJE_IZQ =
	'rgba(20, 53, 110, 1) 0%, rgba(24, 58, 114, 0.9605) 3.95%, rgba(33, 73, 126, 0.8123) 18.77%, rgba(42, 85, 136, 0.6391) 36.09%, rgba(47, 92, 142, 0.4195) 58.05%, rgba(48, 94, 144, 0) 100%';
/** Franja de los ejes, mitad derecha. */
const AZUL_EJE_DER =
	'rgba(20, 53, 110, 1) 0%, rgba(28, 65, 120, 0.8364) 16.36%, rgba(39, 80, 133, 0.5722) 42.78%, rgba(46, 90, 141, 0.2979) 70.21%, rgba(48, 94, 144, 0) 100%';
const degradado = (paradas, hacia = 'right') => `linear-gradient(to ${hacia}, ${paradas})`;

// --- Piezas -------------------------------------------------------------------

/**
 * Con letra Roboto y line-height 1, la línea de base queda a 0,8418 del alto
 * de la letra desde arriba de la caja. Sirve para ubicar cada texto por su
 * línea de base, que es lo que se midió en el dibujo.
 */
const BASE = 0.8418;

const FUENTE = { R: 'Roboto', M: 'RobotoMedium', B: 'RobotoBold' };

/**
 * Un texto.
 * @param {number} x Dónde empieza (o el centro, si se pasa `ancho`).
 * @param {number} b Línea de base.
 * @param {number} t Tamaño de letra.
 * @param {number} [ancho] Si viene, el texto se centra en un espacio de ese
 *   ancho que empieza en `x`.
 * @param {'arriba'|'abajo'} [girado] Texto vertical: 'arriba' se lee de abajo
 *   hacia arriba (IZQUIERDO) y 'abajo', de arriba hacia abajo (DERECHO). En
 *   los dos, `x` es la línea de base y `b` donde empieza el texto.
 */
function Texto({ x, b, t = 7.47, peso = 'R', color = NEGRO, ancho, espaciado, girado, children }) {
	// Al girar, la caja gira sobre su esquina de arriba a la izquierda; se
	// corre para que la línea de base caiga en `x`.
	const left = girado === 'arriba' ? x - BASE * t : girado === 'abajo' ? x + BASE * t : x;
	const estilo = {
		left,
		top: girado ? b : b - BASE * t,
		fontSize: t,
		fontFamily: FUENTE[peso],
		color,
		letterSpacing: espaciado,
		width: ancho,
		textAlign: ancho ? 'center' : undefined,
		// El espaciado se suma también después de la última letra; para que el
		// texto quede centrado, se agrega lo mismo adelante.
		paddingLeft: ancho && espaciado ? espaciado : undefined,
	};
	return (
		<div className={girado ? `fi-texto fi-girado-${girado}` : 'fi-texto'} style={estilo}>
			{children}
		</div>
	);
}

/** Línea horizontal (las rayas de los casilleros y los separadores). */
function Linea({ x, y, w, grosor = 0.55, color = NEGRO, fondo }) {
	return <div className="fi-caja" style={{ left: x, top: y, width: w, height: grosor, background: fondo || color }} />;
}

/** Línea de trazo centrado sobre `y` (como en el dibujo original). */
function Trazo({ x, y, w, grosor = 0.75, fondo }) {
	return <Linea x={x} y={y - grosor / 2} w={w} grosor={grosor} fondo={fondo} />;
}

/**
 * Recuadro con borde (el borde va centrado sobre el contorno, como en el
 * dibujo original). `lados` deja abiertos los que no se dibujan.
 */
function Recuadro({ x, y, w, h, grosor = 1, color, degradadoBorde, fondo, lados = 'tlbr' }) {
	const borde = (l) => (lados.includes(l) ? grosor : 0);
	return (
		<div
			className="fi-caja"
			style={{
				left: x - grosor / 2,
				top: y - grosor / 2,
				width: w + grosor,
				height: h + grosor,
				borderStyle: 'solid',
				borderColor: color,
				borderWidth: `${borde('t')}px ${borde('r')}px ${borde('b')}px ${borde('l')}px`,
				borderImage: degradadoBorde ? `${degradadoBorde} 1` : undefined,
				background: fondo,
			}}
		/>
	);
}

/** Franja de color (sin borde). */
function Franja({ x, y, w, h, fondo }) {
	return <div className="fi-caja" style={{ left: x, top: y, width: w, height: h, background: fondo }} />;
}

// --- Bloques ------------------------------------------------------------------

/** Franja azul de arriba: logo, título, vigencia, dirección y teléfono. */
function Encabezado() {
	return (
		<>
			<Franja x={13.24} y={12.29} w={567.86} h={86.57} fondo={degradado(AZUL)} />
			<img className="fi-caja" src={logo} alt="Bubatec" style={{ left: 58.62, top: 22.16, width: 62.3, height: 67.33 }} />
			{/* Título: 5 unidades más arriba que en el dibujo original, para dejar
			    lugar a las dos fechas de la segunda revisión (pedido el 16/11/2026). */}
			<Texto x={147.4} ancho={227.8} b={32.67} t={11.32} peso="M" color={BLANCO} espaciado={1.6}>
				{ENCABEZADO.titulo}
			</Texto>
			<Texto x={162.84} b={53.03} t={11.3} color={BLANCO}>{ENCABEZADO.inicio}</Texto>
			<Linea x={198.81} y={52.92} w={54.55} grosor={0.81} color={BLANCO} />
			<Texto x={258.92} b={53.03} t={11.3} color={BLANCO}>{ENCABEZADO.fin}</Texto>
			<Linea x={291.13} y={52.92} w={54.54} grosor={0.81} color={BLANCO} />
			<Texto x={349.13} b={53.03} t={11.3} color={BLANCO}>{ENCABEZADO.asterisco}</Texto>
			<Texto x={150} ancho={227.8} b={69.51} t={9.28} peso="B" color={BLANCO}>
				{ENCABEZADO.direccion}
			</Texto>
			<Texto x={150} ancho={227.8} b={80.3} t={9.25} color={BLANCO}>
				<span className="fi-negrita">Tel:</span> {ENCABEZADO.telefono} - <span className="fi-negrita">Mail:</span>{' '}
				{ENCABEZADO.mail}
			</Texto>
		</>
	);
}

/** Renglón de datos del vehículo (debajo de la franja azul). */
function DatosVehiculo() {
	const t = 9;
	return (
		<>
			<Recuadro x={13.81} y={98.07} w={566.86} h={35.57} degradadoBorde={degradado(AZUL)} />
			<Texto x={22.85} b={119.07} t={t} color={CASI_NEGRO}>{DATOS_VEHICULO.patente}</Texto>
			<Texto x={110.68} b={119.07} t={t} color={CASI_NEGRO}>{DATOS_VEHICULO.marca}</Texto>
			<Texto x={229.79} b={119.07} t={t} color={CASI_NEGRO}>{DATOS_VEHICULO.modelo}</Texto>
			<Texto x={343.77} b={119.07} t={t} color={CASI_NEGRO}>{DATOS_VEHICULO.km}</Texto>
		</>
	);
}

/**
 * Recuadro de la foto, arriba a la derecha, sobre la punta de la franja azul.
 *
 * Es 16:9, como las fotos que se sacan (1920 × 1080), y del alto de la franja
 * azul. Antes era 4:3 (161,48 × 121,11) y bajaba hasta el renglón de la
 * patente; se cambió el 11/12/2026, cuando las fotos pasaron a ser 16:9.
 * La foto llena el recuadro (si alguna no fuera 16:9, se recorta lo que sobra
 * en vez de deformarse). Sin foto, dice "Foto del vehículo" en el medio.
 */
export const RECUADRO_FOTO = { x: 427.2, y: 12.29, w: 153.9, h: 86.57 };

function RecuadroFoto({ foto }) {
	const { x, y, w, h } = RECUADRO_FOTO;
	return (
		<>
			<Recuadro x={x} y={y} w={w} h={h} color={NEGRO} fondo={BLANCO} />
			{foto ? (
				<img className="fi-caja fi-foto" src={foto} alt="Foto del vehículo" style={{ left: x, top: y, width: w, height: h }} />
			) : (
				<Texto x={x} ancho={w} b={y + h / 2 + 3} t={9}>
					{SIN_FOTO}
				</Texto>
			)}
			{/* El borde va encima de la foto, para que se vea entero. */}
			{foto && <Recuadro x={x} y={y} w={w} h={h} color={NEGRO} />}
		</>
	);
}

/**
 * Franja "RESULTADOS" y la leyenda de calificaciones. En la hoja de la moto
 * están corridas un poco (dx, dy), como en su dibujo original.
 */
function Resultados({ dx = 0, dy = 0 }) {
	return (
		<div className="fi-grupo" style={{ transform: `translate(${dx}px, ${dy}px)` }}>
			<Franja x={13.82} y={141.18} w={189.14} h={16.29} fondo={degradado(AZUL_A_TRANSPARENTE)} />
			<Franja x={384.88} y={141.18} w={195.74} h={16.29} fondo={degradado(AZUL_A_TRANSPARENTE, 'left')} />
			<Recuadro x={13.81} y={141.18} w={566.86} h={16.29} degradadoBorde={degradado(AZUL)} />
			<Texto x={144.25} ancho={290} b={153.98} t={12.34} color={CASI_NEGRO} espaciado={9.58}>
				{RESULTADOS}
			</Texto>
			<Recuadro x={13.93} y={164.1} w={566.92} h={15.86} grosor={0.75} degradadoBorde={degradado(AZUL)} />
			<Texto x={13.93} ancho={566.92} b={174.3} t={8.02} color={CASI_NEGRO}>
				{LEYENDA_CALIFICACIONES.map(([texto, negrita], i) =>
					negrita ? (
						<span className="fi-negrita" key={i}>
							{texto}
						</span>
					) : (
						<span key={i}>{texto}</span>
					)
				)}
			</Texto>
		</div>
	);
}

/**
 * Corchetes arriba y abajo del vehículo, con la alineación al paso. Con 3
 * ejes, el de abajo (y la alineación trasera) baja `bajar`.
 */
function Alineacion({ bajar = 0 }) {
	return (
		<>
			<Recuadro x={187.95} y={199.38} w={126.46} h={18.91} grosor={0.75} lados="tlr" degradadoBorde={degradado(AZUL)} />
			<Texto x={155.82} b={193.26}>{ALINEACION.delantera}</Texto>
			<div className="fi-grupo" style={{ transform: `translate(0px, ${bajar}px)` }}>
				<Recuadro x={187.95} y={518.25} w={126.46} h={18.91} grosor={0.75} lados="lbr" degradadoBorde={degradado(AZUL, 'left')} />
				<Texto x={160.37} b={554.15}>{ALINEACION.trasera}</Texto>
			</div>
		</>
	);
}

/** Franja con el nombre de un eje ("EJE DELANTERO" / "EJE TRASERO"). */
function FranjaEje({ y, titulo, xTitulo, anchoTitulo }) {
	return (
		<>
			<Franja x={18.8} y={y} w={379.84} h={12.96} fondo={degradado(AZUL_EJE_IZQ)} />
			<Franja x={222.53} y={y} w={176.43} h={12.96} fondo={degradado(AZUL_EJE_DER, 'left')} />
			<Texto x={xTitulo} ancho={anchoTitulo} b={y + 8.79} t={7.67} peso="M" color={BLANCO}>
				{titulo}
			</Texto>
			<Trazo x={36.92} y={y + 12.02} w={151.28} fondo={degradado(AZUL)} />
		</>
	);
}

/**
 * Un renglón de un eje: la etiqueta. Las rayas de los valores van aparte, en
 * píxeles (ver RayasDeCasilleros); izq y der quedan como referencia de
 * dónde estaban en el dibujo original.
 */
function Renglon({ x = 41.05, b, texto }) {
	return <Texto x={x} b={b}>{texto}</Texto>;
}

/** Bloque del eje delantero. */
function EjeDelantero() {
	return (
		<>
			<FranjaEje y={220.2} titulo={EJES.delantero} xTitulo={119.48} anchoTitulo={55.21} />
			<Texto x={25.32} b={319.73} girado="arriba" espaciado={0.97}>{EJES.izquierdo}</Texto>
			<Texto x={389.65} b={273.68} girado="abajo" espaciado={0.97}>{EJES.derecho}</Texto>
			<Renglon x={36.58} b={243.47} texto={EJES.peso} izq={[155.77, 243.38]} der={[322.61, 243.38]} />
			<Renglon x={37.17} b={257.71} texto={EJES.suspension} izq={[156.36, 261.51]} der={[322.18, 261.41]} />
			<Texto x={37.17} b={269.57}>{EJES.frenos}</Texto>
			<Trazo x={36.55} y={271.24} w={31.33} grosor={0.5} fondo={NEGRO} />
			<Renglon b={282.34} texto={EJES.rendimiento} izq={[156.36, 288.06]} />
			<Renglon b={296.13} texto={EJES.diferencia} izq={[156.36, 301.86]} />
			<Renglon b={309.85} texto={EJES.fuerza} izq={[156.36, 315.57]} der={[322.64, 316.19]} />
			<Renglon b={324.32} texto={EJES.resistencia} izq={[156.36, 330.03]} der={[322.61, 330.03]} />
			<Renglon x={40.87} b={338.77} texto={EJES.ovalidad} izq={[156.36, 344.5]} der={[322.61, 343.92]} />
		</>
	);
}

/**
 * Bloque del eje trasero (con el freno de mano). En un vehículo de 3 ejes ya
 * no es el último: se llama "SEGUNDO EJE".
 */
function EjeTrasero({ segundo = false }) {
	return (
		<>
			{segundo ? (
				<FranjaEje y={350.18} titulo={EJES.segundo} xTitulo={123} anchoTitulo={60} />
			) : (
				<FranjaEje y={350.18} titulo={EJES.trasero} xTitulo={130.2} anchoTitulo={45.65} />
			)}
			<Texto x={25.32} b={462.14} girado="arriba" espaciado={0.97}>{EJES.izquierdo}</Texto>
			<Texto x={389.65} b={417.58} girado="abajo" espaciado={0.97}>{EJES.derecho}</Texto>
			<Renglon x={36.58} b={373.92} texto={EJES.peso} izq={[155.77, 373.82]} der={[323.04, 373.82]} />
			<Renglon x={37.17} b={388.87} texto={EJES.suspension} izq={[156.36, 392.58]} der={[322.64, 392.58]} />
			<Texto x={37.17} b={400.45}>{EJES.frenos}</Texto>
			<Trazo x={36.55} y={402.11} w={31.33} grosor={0.5} fondo={NEGRO} />
			<Renglon b={414.24} texto={EJES.rendimiento} izq={[156.42, 417.48]} />
			<Renglon b={427.92} texto={EJES.diferencia} izq={[156.4, 431.16]} />
			<Renglon b={442.16} texto={EJES.fuerza} izq={[156.39, 445.63]} der={[322.64, 445.63]} />
			<Renglon b={456.09} texto={EJES.resistencia} izq={[156.36, 459]} der={[322.63, 459.5]} />
			<Renglon x={40.87} b={470} texto={EJES.ovalidad} izq={[156.37, 472.92]} der={[322.63, 473.42]} />
			<Texto x={37.17} b={483.28}>{EJES.frenoDeMano}</Texto>
			<Trazo x={35.62} y={484.96} w={60.24} grosor={0.5} fondo={NEGRO} />
			<Renglon x={40.05} b={496.5} texto={EJES.rendimiento} izq={[156.36, 499.42]} />
			<Renglon x={40.05} b={511.43} texto={EJES.diferencia} izq={[156.36, 514.35]} />
			<Renglon x={40.05} b={526.81} texto={EJES.fuerza} izq={[156.36, 529.73]} der={[323.05, 530.28]} />
		</>
	);
}

/**
 * Inicio del bloque del tercer eje (arriba de su franja). Los renglones van
 * a la misma distancia que en el eje trasero, sin el de suspensión (el .txt
 * no la trae para el tercer eje) y sin freno de mano.
 */
const Y_TERCER_EJE = 541;

/** Bloque del tercer eje (solo camión y colectivo de 3 ejes). */
function TercerEje() {
	const y = Y_TERCER_EJE;
	return (
		<>
			<FranjaEje y={y} titulo={EJES.tercero} xTitulo={123} anchoTitulo={60} />
			<Texto x={25.32} b={y + 84.1} girado="arriba" espaciado={0.97}>{EJES.izquierdo}</Texto>
			<Texto x={389.65} b={y + 42.9} girado="abajo" espaciado={0.97}>{EJES.derecho}</Texto>
			<Renglon x={36.58} b={y + 23.74} texto={EJES.peso} izq={[155.77, y + 23.64]} der={[323.04, y + 23.64]} />
			<Texto x={37.17} b={y + 35.32}>{EJES.frenos}</Texto>
			<Trazo x={36.55} y={y + 36.98} w={31.33} grosor={0.5} fondo={NEGRO} />
			<Renglon b={y + 49.11} texto={EJES.rendimiento} izq={[156.42, y + 52.35]} />
			<Renglon b={y + 62.79} texto={EJES.diferencia} izq={[156.4, y + 66.03]} />
			<Renglon b={y + 77.03} texto={EJES.fuerza} izq={[156.39, y + 80.5]} der={[322.64, y + 80.5]} />
			<Renglon b={y + 90.96} texto={EJES.resistencia} izq={[156.36, y + 93.87]} der={[322.63, y + 94.37]} />
			<Renglon x={40.87} b={y + 104.87} texto={EJES.ovalidad} izq={[156.37, y + 107.79]} der={[322.63, y + 108.29]} />
		</>
	);
}

/** Franja de título de la columna derecha (azul que se aclara hacia la izquierda). */
function FranjaDerecha({ y, b, texto }) {
	return (
		<>
			<Franja x={416.21} y={y} w={149.05} h={12.96} fondo={degradado(AZUL_A_TRANSPARENTE, 'left')} />
			<Texto x={texto[0]} b={b}>{texto[1]}</Texto>
		</>
	);
}

/** Columna derecha: luxómetro, sonómetro y gases. */
function ColumnaDerecha() {
	const C = COLUMNA_DERECHA;
	const separador = (y, x = 416.18, w = 149.08) => <Trazo x={x} y={y} w={w} fondo={degradado(AZUL)} />;
	return (
		<>
			<Recuadro x={411.5} y={201.86} w={162.04} h={352.53} grosor={0.75} degradadoBorde={degradado(AZUL)} />
			{/* Luxómetro */}
			<FranjaDerecha y={205.5} b={215.05} texto={[421.63, C.luxometro]} />
			{separador(218.32, 416.56, 148.7)}
			<Texto x={416.98} b={228.09}>{C.intensidad}</Texto>
			{separador(230.49)}
			<Texto x={480.88} b={242.16}>{C.izquierda}</Texto>
			<Texto x={533.07} b={242.16}>{C.derecha}</Texto>
			<Texto x={425.93} b={258.37}>{C.baja}</Texto>
			<Texto x={425.57} b={274.59}>{C.alta}</Texto>
			<Texto x={427.48} b={290.95}>{C.aux}</Texto>
			<Texto x={420.55} b={308.27}>{C.alineacionLuces}</Texto>
			{separador(311.68)}
			<Texto x={481.49} b={321.35}>{C.izquierda}</Texto>
			<Texto x={533.69} b={321.35}>{C.derecha}</Texto>
			<Texto x={422.37} b={337.56}>{C.vertical}</Texto>
			<Texto x={417.12} b={353.85}>{C.horizontal}</Texto>
			{/* Sonómetro */}
			<FranjaDerecha y={367.27} b={375.8} texto={[420.31, C.sonometro]} />
			{separador(381.07, 416.56, 148.7)}
			<Texto x={444.96} b={395.25}>{C.intensidadSonora[0]}</Texto>
			<Texto x={451.1} b={404.28}>{C.intensidadSonora[1]}</Texto>
			{/* Gases */}
			<FranjaDerecha y={412.29} b={420.83} texto={[419.1, C.gases]} />
			{separador(425.02, 416.56, 148.7)}
			<Texto x={419.37} b={435.94}>{C.naftaGas}</Texto>
			{separador(438.89)}
			<Texto x={455.95} b={456.78}>{C.co}</Texto>
			<Texto x={451.31} b={473.06}>{C.hc}</Texto>
			<Texto x={449.76} b={489.31}>{C.nox}</Texto>
			<Texto x={419.36} b={504.14}>{C.diesel}</Texto>
			{separador(507.45)}
			<Texto x={445.71} b={521.34}>{C.opacidad[0]}</Texto>
			<Texto x={446.32} b={530.34}>{C.opacidad[1]}</Texto>
		</>
	);
}

// --- Hoja de la moto -----------------------------------------------------------
//  Mismo encabezado, datos y foto que la hoja general; lo demás está corrido y
//  cambia: un solo casillero por renglón (una sola rueda), sin alineación al
//  paso, sin la fila de diferencia, sin freno de mano y sin diésel.

/** Un renglón de un eje de la moto: la etiqueta (la raya, en RayasDeCasilleros). */
function RenglonMoto({ x = 41.39, b, texto }) {
	return <Texto x={x} b={b}>{texto}</Texto>;
}

/** Ejes delantero y trasero de la moto. */
function EjesMoto() {
	return (
		<>
			<div className="fi-grupo" style={{ transform: 'translate(0.34px, 0px)' }}>
				<FranjaEje y={215.69} titulo={EJES.delantero} xTitulo={119.47} anchoTitulo={55.23} />
				<FranjaEje y={349.67} titulo={EJES.trasero} xTitulo={130.19} anchoTitulo={45.65} />
			</div>
			<RenglonMoto x={36.92} b={244.96} texto={EJES.peso} raya={[156.11, 244.87]} />
			<RenglonMoto x={37.51} b={259.29} texto={EJES.suspension} raya={[156.7, 263]} />
			<Texto x={37.51} b={271.07}>{EJES.frenos}</Texto>
			<Trazo x={36.89} y={272.73} w={31.33} grosor={0.5} fondo={NEGRO} />
			<RenglonMoto b={283.83} texto={EJES.rendimiento} raya={[156.7, 289.55]} />
			<RenglonMoto b={311.34} texto={EJES.fuerza} raya={[156.7, 317.06]} />
			<RenglonMoto b={325.81} texto={EJES.resistencia} raya={[156.7, 331.53]} />
			<RenglonMoto x={41.22} b={340.27} texto={EJES.ovalidad} raya={[156.7, 345.99]} />
			<RenglonMoto x={36.92} b={375.41} texto={EJES.peso} raya={[156.11, 375.32]} />
			<RenglonMoto x={37.51} b={390.36} texto={EJES.suspension} raya={[156.7, 394.07]} />
			<Texto x={37.51} b={401.94}>{EJES.frenos}</Texto>
			<Trazo x={36.89} y={403.6} w={31.33} grosor={0.5} fondo={NEGRO} />
			<RenglonMoto b={415.73} texto={EJES.rendimiento} raya={[156.76, 418.97]} />
			<RenglonMoto b={443.65} texto={EJES.fuerza} raya={[156.73, 447.12]} />
			<RenglonMoto b={457.58} texto={EJES.resistencia} raya={[156.7, 460.49]} />
			<RenglonMoto x={41.22} b={471.49} texto={EJES.ovalidad} raya={[156.71, 474.41]} />
		</>
	);
}

/** Columna derecha de la moto: luxómetro, sonómetro y gases (sin diésel). */
function ColumnaDerechaMoto() {
	const C = COLUMNA_DERECHA;
	const separador = (y, x = 416.52, w = 149.08) => <Trazo x={x} y={y} w={w} fondo={degradado(AZUL)} />;
	const franja = (y) => <Franja x={416.55} y={y} w={149.05} h={12.96} fondo={degradado(AZUL_A_TRANSPARENTE, 'left')} />;
	return (
		<>
			<Recuadro x={411.84} y={206.35} w={162.04} h={352.53} grosor={0.75} degradadoBorde={degradado(AZUL)} />
			{/* Luxómetro */}
			{franja(209.99)}
			<Texto x={421.97} b={219.54}>{C.luxometroMoto}</Texto>
			{separador(222.81, 416.9, 148.7)}
			<Texto x={417.32} b={232.67}>{C.intensidad}</Texto>
			{separador(234.98)}
			<Texto x={426.27} b={258.86}>{C.baja}</Texto>
			<Texto x={425.91} b={275.08}>{C.alta}</Texto>
			<Texto x={427.82} b={291.44}>{C.aux}</Texto>
			<Texto x={420.89} b={312.85}>{C.alineacionLuces}</Texto>
			{separador(316.17)}
			<Texto x={422.71} b={338.05}>{C.vertical}</Texto>
			<Texto x={417.46} b={354.34}>{C.horizontal}</Texto>
			{/* Sonómetro */}
			{franja(371.76)}
			<Texto x={420.66} b={380.29}>{C.sonometro}</Texto>
			{separador(385.56, 416.9, 148.7)}
			<Texto x={445.3} b={396.75}>{C.intensidadSonora[0]}</Texto>
			<Texto x={451.44} b={405.77}>{C.intensidadSonora[1]}</Texto>
			{/* Gases */}
			{franja(416.78)}
			<Texto x={419.44} b={425.32}>{C.gases}</Texto>
			{separador(429.51, 416.9, 148.7)}
			<Texto x={419.71} b={440.44}>{C.naftaGas}</Texto>
			{separador(443.38)}
			<Texto x={456.29} b={456.27}>{C.co}</Texto>
			<Texto x={451.65} b={472.55}>{C.hc}</Texto>
			<Texto x={450.1} b={488.81}>{C.nox}</Texto>
		</>
	);
}

// --- Rayas de los casilleros ------------------------------------------------------
//  Van en píxeles, fuera del lienzo escalado: dentro del lienzo cada raya
//  medía unos 0,6 px y caía entre dos píxeles, y el navegador a veces no la
//  dibujaba (faltaban rayas). Acá cada raya mide 1 px justo, es gris (50 %) y
//  se ubica por el valor que lleva encima: 2 px debajo de la línea de base
//  del número. Las calificaciones (A, L, M, G) quedan 1 px por encima de la
//  raya (informeStyle.scss, `p > span`).

/** Gris de las rayas: negro al 50 %. */
const GRIS_RAYA = 'rgb(128, 128, 128)';

/** Distancia entre la línea de base del número y su raya, en px. */
const DEBAJO_DEL_NUMERO = 2;

/** Ancho de las rayas de los valores medidos, en px. */
const ANCHO_RAYA = 28;

/** Columnas de las rayas, en px desde el borde izquierdo de la hoja (por dentro del borde). */
const COLUMNA = { izq: 183, der: 378, luzIzq: 544, luzDer: 604, derecha: 576 };

/**
 * Línea de base, en px, de cada valor (la ponen informeStyle.scss y
 * Report.jsx). Auto, camión y moto comparten los renglones.
 */
const BASE_DE = {
	datos: 149,
	alineacionDelantera: 237,
	alineacionTrasera: 660,
	peso: 296,
	suspension: 316,
	rendimiento: 348,
	diferencia: 364,
	fuerza: 379,
	resistencia: 397,
	ovalidad: 413,
	pesoTrasero: 447,
	suspensionTrasera: 469,
	rendimientoTrasero: 499,
	diferenciaTrasera: 515,
	fuerzaTrasera: 531,
	resistenciaTrasera: 548,
	ovalidadTrasera: 564,
	manoRendimiento: 596,
	manoDiferencia: 612,
	manoFuerza: 631,
	luzBaja: 313,
	luzAlta: 331,
	luzAux: 351,
	luzVertical: 404,
	luzHorizontal: 424,
	sonido: 483,
	co: 545,
	hc: 565,
	nox: 585, // hoy sin valor: sigue el paso de CO y HC
	opacidad: 631,
	// Tercer eje (camión y colectivo de 3 ejes)
	pesoTercero: 671,
	rendimientoTercero: 704,
	diferenciaTercera: 720,
	fuerzaTercera: 737,
	resistenciaTercera: 753,
	ovalidadTercera: 769,
};

/** Cuánto baja la alineación trasera con 3 ejes, en px (ver tresEjes.js). */
const BAJA_ALINEACION_3_EJES = 141;

/**
 * Las rayas de una hoja: [izquierda px, línea de base del valor px, ancho px].
 *
 * @param {'Moto'|string} tipo
 * @param {boolean} conTercerEje
 */
function rayasDeLaHoja(tipo, conTercerEje) {
	const B = BASE_DE;
	const { izq, der, luzIzq, luzDer, derecha } = COLUMNA;
	const datos = [
		[67, B.datos, 57], // patente
		[172, B.datos, 95], // marca
		[317, B.datos, 81], // modelo
		[431, B.datos, 52], // km
	];
	if (tipo === 'Moto') {
		const ejes = [B.peso, B.suspension, B.rendimiento, B.fuerza, B.resistencia, B.ovalidad, B.pesoTrasero,
			B.suspensionTrasera, B.rendimientoTrasero, B.fuerzaTrasera, B.resistenciaTrasera, B.ovalidadTrasera];
		const columna = [B.luzBaja, B.luzAlta, B.luzAux, B.luzVertical, B.luzHorizontal];
		return [
			...datos,
			...ejes.map((b) => [izq, b, ANCHO_RAYA]),
			...columna.map((b) => [luzIzq, b, ANCHO_RAYA]),
			...[B.sonido, B.co, B.hc, B.nox].map((b) => [derecha, b, ANCHO_RAYA]),
		];
	}
	// Renglones con valor de los dos lados, y los que tienen uno solo (izquierda).
	const dosLados = [B.peso, B.suspension, B.fuerza, B.resistencia, B.ovalidad, B.pesoTrasero, B.suspensionTrasera,
		B.fuerzaTrasera, B.resistenciaTrasera, B.ovalidadTrasera, B.manoFuerza];
	const unLado = [B.rendimiento, B.diferencia, B.rendimientoTrasero, B.diferenciaTrasera, B.manoRendimiento,
		B.manoDiferencia];
	if (conTercerEje) {
		dosLados.push(B.pesoTercero, B.fuerzaTercera, B.resistenciaTercera, B.ovalidadTercera);
		unLado.push(B.rendimientoTercero, B.diferenciaTercera);
	}
	const luces = [B.luzBaja, B.luzAlta, B.luzAux, B.luzVertical, B.luzHorizontal];
	return [
		...datos,
		[321, B.alineacionDelantera, 37],
		[314, B.alineacionTrasera + (conTercerEje ? BAJA_ALINEACION_3_EJES : 0), 36],
		...dosLados.flatMap((b) => [[izq, b, ANCHO_RAYA], [der, b, ANCHO_RAYA]]),
		...unLado.map((b) => [izq, b, ANCHO_RAYA]),
		...luces.flatMap((b) => [[luzIzq, b, ANCHO_RAYA], [luzDer, b, ANCHO_RAYA]]),
		...[B.sonido, B.co, B.hc, B.nox, B.opacidad].map((b) => [derecha, b, ANCHO_RAYA]),
	];
}

/**
 * Las rayas de los casilleros, en píxeles enteros (ver arriba).
 *
 * Las columnas ya están medidas desde adentro de la hoja. La línea de base de
 * los valores se mide desde arriba del informe, y la hoja (.fondo-informe)
 * empieza 10 px más abajo y tiene 1 px de borde: por eso se le restan 11.
 */
function RayasDeCasilleros({ tipo, conTercerEje }) {
	return rayasDeLaHoja(tipo, conTercerEje).map(([x, base, ancho], i) => (
		<div
			key={i}
			className="fi-raya"
			style={{ left: x, top: base + DEBAJO_DEL_NUMERO - 11, width: ancho, background: GRIS_RAYA }}
		/>
	));
}

// --- Renglones que no se califican ---------------------------------------------
//  Con "No susp. ni Rueda frenada" (camión y colectivo) la suspensión y la
//  resistencia a la rodadura no se califican; con "Integral" (auto y
//  camioneta), la resistencia. Esos renglones se tapan con una franja gris,
//  a cada lado del vehículo, para que se vea que quedaron fuera. La franja
//  multiplica su gris con lo de abajo, así la etiqueta se sigue leyendo; los
//  valores se apagan aparte (Report.jsx, clase "bloqueado").

/** Gris de la franja. */
const GRIS_BLOQUEADO = 'rgb(205, 205, 205)';

/** Las dos partes de la franja (izquierda: etiqueta, nota y valor; derecha: valor y nota), en px. */
const TRAMOS_BLOQUEADO = [
	[40, 175],
	[373, 52],
];

/**
 * Franjas grises sobre los renglones que no se califican.
 *
 * @param {{suspension?: boolean, resistencia?: boolean}} bloqueados
 * @param {boolean} conTercerEje
 */
function RenglonesBloqueados({ bloqueados, conTercerEje }) {
	const B = BASE_DE;
	const bases = [];
	if (bloqueados.suspension) bases.push(B.suspension, B.suspensionTrasera);
	if (bloqueados.resistencia) {
		bases.push(B.resistencia, B.resistenciaTrasera);
		if (conTercerEje) bases.push(B.resistenciaTercera);
	}
	// De 12 px arriba de la línea de base a 4 px abajo (tapa la raya y la
	// nota); -11 por el lugar de la hoja (ver RayasDeCasilleros).
	return bases.flatMap((base) =>
		TRAMOS_BLOQUEADO.map(([x, ancho]) => (
			<div
				key={`${base}-${x}`}
				className="fi-bloqueado"
				style={{ left: x, top: base - 12 - 11, width: ancho, height: 16, background: GRIS_BLOQUEADO }}
			/>
		)),
	);
}

/**
 * La hoja de fondo del informe.
 *
 * @param {{tipo: string, tresEjes?: boolean, foto?: string|null}} props Tipo de vehículo ('Auto',
 *   'Camioneta', 'Camion', 'Minibus' o 'Moto'): elige la hoja y el dibujo.
 *   `tresEjes`: camión o colectivo de 3 ejes (ver tresEjes.js).
 *   `foto`: la foto del vehículo que cargó el operador (una URL), o nada.
 *   `bloqueados`: renglones que no se califican por la opción elegida
 *   (ver RenglonesBloqueados).
 */
function FondoInforme({ tipo, tresEjes = false, foto = null, bloqueados = {} }) {
	const conTercerEje = tresEjes && VEHICULOS_3_EJES[tipo] !== undefined;
	const vehiculo = (conTercerEje ? VEHICULOS_3_EJES[tipo] : VEHICULOS[tipo]) ?? VEHICULOS.Auto;
	const [vx, vy, vw, vh] = vehiculo.caja;
	return (
		<div className="fondo-informe" data-testid="fondo-informe">
			<div className="fi-lienzo">
				<Encabezado />
				<DatosVehiculo />
				<RecuadroFoto foto={foto} />
				{tipo === 'Moto' ? (
					<>
						<Resultados dx={0.34} dy={0.49} />
						<EjesMoto />
						<ColumnaDerechaMoto />
					</>
				) : (
					<>
						<Resultados />
						<Alineacion bajar={conTercerEje ? ALTO_TERCER_EJE : 0} />
						<EjeDelantero />
						<EjeTrasero segundo={conTercerEje} />
						{conTercerEje && <TercerEje />}
						<ColumnaDerecha />
					</>
				)}
				<img className="fi-caja" src={vehiculo.src} alt="" style={{ left: vx, top: vy, width: vw, height: vh }} />
			</div>
			<RayasDeCasilleros tipo={tipo} conTercerEje={conTercerEje} />
			{tipo !== 'Moto' && <RenglonesBloqueados bloqueados={bloqueados} conTercerEje={conTercerEje} />}
		</div>
	);
}

export default FondoInforme;
