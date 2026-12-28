// @vitest-environment jsdom
/*
 * =============================================================================
 *  Tests de la app completa: se usa como lo haría una persona
 * =============================================================================
 *
 *  La línea de arriba (@vitest-environment jsdom) le pide a Vitest un
 *  "navegador simulado" (jsdom), porque acá se dibuja la app de verdad con
 *  React y se le hacen clics.
 *
 *  Cada test arma una situación (tipo de vehículo, resultado, .txt cargado,
 *  defectos agregados) y guarda el HTML resultante como snapshot. Si un
 *  cambio en el código altera lo que se ve en pantalla, el test falla y
 *  muestra exactamente qué cambió. Ver tests/fileAnalizer.test.js para saber
 *  cómo actualizar los snapshots cuando un cambio es intencional.
 *
 *  Detalles:
 *    - La fecha se fija en el 15/06/2026 para que el cálculo de vencimiento y
 *      la antigüedad del vehículo no cambien según el día en que se corra.
 *    - Las imágenes no se dibujan: en los tests cada import de imagen es solo
 *      un texto con su ruta.
 * =============================================================================
 */
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import App from '../src/App.jsx';

beforeEach(() => {
	// Solo "congelamos" la fecha; los temporizadores siguen andando normales.
	vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-06-15T12:00:00-03:00') });
	// La app escribe varios console.log de depuración: los silenciamos.
	vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
	cleanup(); // desmonta la app entre test y test
	vi.useRealTimers();
	vi.restoreAllMocks();
});

// ---------------------------------------------------------------------------
//  Ayudantes: acciones de "usuario" reutilizables
// ---------------------------------------------------------------------------

/** Dibuja la app y devuelve el contenedor donde quedó. */
function abrirApp() {
	return render(<App />).container;
}

/**
 * Hace clic en un botón de opción (radio) por su id. Los ids son los valores
 * de src/components/dataArrays/radioBtnDB.js: 'Moto', 'Camion', 'Rechazado'...
 */
function elegir(contenedor, id) {
	const opcion = contenedor.querySelector(`input[id="${id}"]`);
	if (!opcion) throw new Error(`No existe la opción con id "${id}"`);
	fireEvent.click(opcion);
}

/**
 * Carga uno de los .txt de tests/fixtures/ en "Seleccione archivo txt" y
 * espera a que la patente aparezca en pantalla.
 */
async function cargarTxt(contenedor, nombre, patente) {
	// Ruta desde la raíz del proyecto (donde se corre `npm test`).
	const contenido = readFileSync(resolve('tests/fixtures', nombre));
	const archivo = new File([contenido], nombre, { type: 'text/plain' });
	const input = contenedor.querySelector('#file-input');
	fireEvent.change(input, { target: { files: [archivo] } });
	await waitFor(() => expect(contenedor.textContent).toContain(patente));
}

/**
 * Agrega un defecto a la lista eligiendo, en orden, la severidad, el grupo,
 * la sección y la descripción (por posición, empezando en 0).
 */
function agregarDefecto(contenedor, { severidad, grupo, seccion, descripcion }) {
	const radio = (name, i) => contenedor.querySelectorAll(`input[name="${name}"]`)[i];
	fireEvent.click(radio('severity', severidad));
	fireEvent.click(radio('group', grupo));
	fireEvent.click(radio('section', seccion));
	fireEvent.click(radio('description', descripcion));
	fireEvent.click(contenedor.querySelector('.send-btn'));
}

// ---------------------------------------------------------------------------
//  Tests
// ---------------------------------------------------------------------------

describe('hoja del informe en HTML (FondoInforme.jsx)', () => {
	const fondo = (app) => app.querySelector('.fondo-informe');

	test('auto, camioneta, camión y colectivo: textos de verdad, no una imagen', () => {
		const app = abrirApp();
		for (const tipo of ['Auto', 'Camioneta', 'Camion', 'Minibus']) {
			elegir(app, tipo);
			expect(fondo(app)).not.toBeNull();
			expect(app.querySelector('.report-img')).toBeNull();
			const texto = fondo(app).textContent;
			// Los textos salen de textosInforme.js.
			expect(texto).toContain('- VIGENCIA DE LA RTO -');
			expect(texto).toContain('Mitre 1184 - Guaymallén, Mendoza');
			expect(texto).toContain('turnos@bubatec.com');
			expect(texto).toContain('RESULTADOS');
			expect(texto).toContain('EJE DELANTERO');
			expect(texto).toContain('Freno de mano:');
			expect(texto).toContain('OPACIDAD');
			// El mail ya está en la hoja: no hace falta el que se ponía encima.
			expect(app.querySelector('.mail-turnos')).toBeNull();
		}
	});

	test('cada tipo muestra su vehículo y el logo', () => {
		const app = abrirApp();
		const dibujos = new Set();
		for (const tipo of ['Auto', 'Camioneta', 'Camion', 'Minibus']) {
			elegir(app, tipo);
			const imagenes = [...fondo(app).querySelectorAll('img')].map((i) => i.getAttribute('src'));
			expect(imagenes).toHaveLength(2); // logo y vehículo
			dibujos.add(imagenes[1]);
		}
		expect(dibujos.size).toBe(4);
	});

	test('la moto tiene su propia hoja: una rueda por eje, sin diésel ni alineación', () => {
		const app = abrirApp();
		elegir(app, 'Moto');
		expect(fondo(app)).not.toBeNull();
		expect(app.querySelector('.report-img')).toBeNull();
		const texto = fondo(app).textContent;
		expect(texto).toContain('turnos@bubatec.com');
		expect(texto).toContain('Luxometro (Kcd)');
		expect(texto).toContain('EJE TRASERO');
		expect(texto).not.toContain('Freno de mano:');
		expect(texto).not.toContain('OPACIDAD');
		expect(texto).not.toContain('ALINEACIÓN');
		expect(texto).not.toContain('Diferencia');
	});
});

describe('vehículos de 3 ejes (SFF-7733)', () => {
	const textoHoja = (app) => app.querySelector('.fondo-informe').textContent;
	const dibujo = (app) => [...app.querySelectorAll('.fondo-informe img')].pop().getAttribute('src');

	test('camión de 3 ejes: bloque del tercer eje, valores, dibujo largo y lo de abajo corrido', async () => {
		const app = abrirApp();
		elegir(app, 'Camion');
		const dibujo2Ejes = dibujo(app);
		await cargarTxt(app, 'SFF-7733.txt', 'SFF-7733');
		expect(textoHoja(app)).toContain('TERCER EJE');
		// Con 3 ejes, el eje trasero pasa a llamarse segundo eje.
		expect(textoHoja(app)).toContain('SEGUNDO EJE');
		expect(textoHoja(app)).not.toContain('EJE TRASERO');
		expect(app.querySelector('.finalReport.print').classList.contains('tres-ejes')).toBe(true);
		expect(dibujo(app)).not.toBe(dibujo2Ejes);
		// Valores del tercer eje, con sus calificaciones.
		const valor = (clase) => app.querySelector(`.eje3 .${clase}`).textContent;
		expect(valor('e3-peso-izq')).toBe('693.21');
		expect(valor('e3-rend')).toBe('44.41');
		expect(valor('e3-dif')).toBe('13');
		expect(valor('e3-oval-der')).toBe('79.25');
		expect(app.querySelector('.eje3 .e3-dif-eval').textContent).toBe('L');
		expect(app.querySelector('.eje3 .e3-oval-izq-eval').textContent).toBe('M');
		// El peso total suma el tercer eje.
		const resumen = app.querySelector('.weightsTable').textContent;
		expect(resumen).toContain('Eje 3');
		expect(resumen).toContain(String(2349 + 2359 + 709 + 941 + 693 + 717));
	});

	test('colectivo de 3 ejes: también', async () => {
		const app = abrirApp();
		elegir(app, 'Minibus');
		await cargarTxt(app, 'SFF-7733.txt', 'SFF-7733');
		expect(textoHoja(app)).toContain('TERCER EJE');
		expect(app.querySelector('.eje3')).not.toBeNull();
	});

	test('el mismo .txt como auto no muestra el tercer eje', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'SFF-7733.txt', 'SFF-7733');
		expect(textoHoja(app)).not.toContain('TERCER EJE');
		expect(app.querySelector('.eje3')).toBeNull();
		expect(textoHoja(app)).toContain('EJE TRASERO');
		expect(app.querySelector('.finalReport.print').classList.contains('tres-ejes')).toBe(false);
	});

	test('camión de 2 ejes: sin tercer eje', async () => {
		const app = abrirApp();
		elegir(app, 'Camion');
		await cargarTxt(app, 'VCW-112.txt', 'VCW-112');
		expect(textoHoja(app)).not.toContain('TERCER EJE');
		expect(app.querySelector('.weightsTable').textContent).not.toContain('Eje 3');
	});
});

describe('referencias del pie: leyenda del Moderado según el tipo de RTO', () => {
	const moderado = (app) => app.querySelector('.references tbody tr:nth-child(2) .def-col').textContent;

	test('particular: 60 días sin cargo (como siempre)', () => {
		const app = abrirApp();
		expect(moderado(app)).toContain('sin cargo dentro de los sesenta (60) días corridos');
		expect(moderado(app)).toContain('Si el vencimiento coincide con domingo o feriado');
	});

	test('transporte de pasajeros: 15 días corridos y el 50 % del valor de la revisión', () => {
		const app = abrirApp();
		elegir(app, 'traPas');
		expect(moderado(app)).toContain('dentro de los quince (15) días corridos');
		expect(moderado(app)).toContain('abonando el 50 % del valor de la revisión');
		expect(moderado(app)).not.toContain('sesenta (60)');
		// La nota del domingo o feriado sigue igual.
		expect(moderado(app)).toContain('Si el vencimiento coincide con domingo o feriado');
		// Leve y Grave no cambian.
		const filas = [...app.querySelectorAll('.references tbody tr .def-col')].map((td) => td.textContent);
		expect(filas[0]).toContain('no exigen una nueva inspección');
		expect(filas[2]).toContain('Repetirá el pago original');
	});
});

describe('pantalla inicial', () => {
	test('sin archivo cargado (snapshot)', () => {
		expect(abrirApp().innerHTML).toMatchSnapshot();
	});

	test.each(['Moto', 'Camion', 'Minibus', 'Camioneta'])(
		'tipo de vehículo %s sin archivo (snapshot)',
		(tipo) => {
			const app = abrirApp();
			elegir(app, tipo);
			expect(app.innerHTML).toMatchSnapshot();
		}
	);
});

describe('informe con .txt cargado', () => {
	test('auto con KMX-653, resultado automático (snapshot)', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		expect(app.innerHTML).toMatchSnapshot();
	});

	test.each(['Condicional', 'Rechazado'])('auto con KMX-653, %s (snapshot)', async (resultado) => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		elegir(app, resultado);
		expect(app.innerHTML).toMatchSnapshot();
	});

	test('transporte de pasajeros con KMX-653 (snapshot)', async () => {
		const app = abrirApp();
		elegir(app, 'traPas');
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		expect(app.innerHTML).toMatchSnapshot();
	});

	test('camión con VCW-112 (snapshot)', async () => {
		const app = abrirApp();
		elegir(app, 'Camion');
		await cargarTxt(app, 'VCW-112.txt', 'VCW-112');
		expect(app.innerHTML).toMatchSnapshot();
	});

	test('moto con VCW-112 (snapshot)', async () => {
		const app = abrirApp();
		elegir(app, 'Moto');
		await cargarTxt(app, 'VCW-112.txt', 'VCW-112');
		expect(app.innerHTML).toMatchSnapshot();
	});

	test('cargar otro archivo reemplaza al anterior', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		await cargarTxt(app, 'VCW-112.txt', 'VCW-112');
		expect(app.textContent).not.toContain('KMX-653');
	});
});

describe('opciones del formulario', () => {
	test('transporte de pasajeros propone 3 meses de vigencia, y la particular 1 año', () => {
		const app = abrirApp();
		const vigenciaElegida = () =>
			app.querySelector('input[name="dueDateSelector"]:checked')?.id;

		expect(vigenciaElegida()).toBe('1a');
		elegir(app, 'traPas');
		expect(vigenciaElegida()).toBe('3m');
		elegir(app, 'particular');
		expect(vigenciaElegida()).toBe('1a');
	});

	test('la vigencia solo se puede elegir si el resultado es Apto', () => {
		const app = abrirApp();
		const vigencias = () => [...app.querySelectorAll('input[name="dueDateSelector"]')];

		expect(vigencias().every((v) => !v.disabled)).toBe(true);
		elegir(app, 'Condicional');
		expect(vigencias().every((v) => v.disabled)).toBe(true);
	});
});

describe('botón "Imprimir informe"', () => {
	/**
	 * Reemplaza window.print y el portapapeles por versiones de prueba, que
	 * solo registran si se usaron. `copiaFalla` simula que el navegador no da
	 * permiso para copiar.
	 */
	function prepararImpresion({ copiaFalla = false } = {}) {
		const imprimir = vi.spyOn(window, 'print').mockImplementation(() => {});
		const copiar = vi.fn(() =>
			copiaFalla ? Promise.reject(new Error('sin permiso')) : Promise.resolve()
		);
		Object.defineProperty(navigator, 'clipboard', {
			value: { writeText: copiar },
			configurable: true,
		});
		vi.spyOn(console, 'error').mockImplementation(() => {});
		return { imprimir, copiar };
	}

	test('sin .txt cargado, imprime igual', () => {
		// Antes, sin .txt, el botón no hacía nada.
		const { imprimir, copiar } = prepararImpresion();
		const app = abrirApp();
		fireEvent.click(app.querySelector('#print-btn'));
		expect(imprimir).toHaveBeenCalledTimes(1);
		expect(copiar).not.toHaveBeenCalled();
	});

	test('con .txt, copia la patente y después imprime', async () => {
		const { imprimir, copiar } = prepararImpresion();
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		fireEvent.click(app.querySelector('#print-btn'));
		expect(copiar).toHaveBeenCalledWith('KMX-653');
		await waitFor(() => expect(imprimir).toHaveBeenCalledTimes(1));
	});

	test('en una segunda revisión copia la patente con "_2" (para el nombre del PDF)', async () => {
		const { copiar } = prepararImpresion();
		const app = abrirApp();
		await cargarTxt(app, 'OMC542_2.txt', 'OMC542');
		fireEvent.click(app.querySelector('#print-btn'));
		expect(copiar).toHaveBeenCalledWith('OMC542_2');
	});

	test('si no se puede copiar la patente, imprime igual', async () => {
		// Antes, si el navegador no daba permiso para copiar, no imprimía.
		const { imprimir } = prepararImpresion({ copiaFalla: true });
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		fireEvent.click(app.querySelector('#print-btn'));
		await waitFor(() => expect(imprimir).toHaveBeenCalledTimes(1));
	});
});

describe('botón "Reiniciar todos los campos"', () => {
	test('deja la pantalla exactamente como al abrir la app', async () => {
		// Cómo se ve la app recién abierta, para comparar.
		const pantallaInicial = abrirApp().innerHTML;
		cleanup();

		// Cambiamos todo lo que se puede cambiar...
		const app = abrirApp();
		elegir(app, 'Camioneta');
		elegir(app, '4x4');
		elegir(app, 'traPas');
		elegir(app, 'Rechazado');
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		agregarDefecto(app, { severidad: 2, grupo: 0, seccion: 0, descripcion: 0 });
		fireEvent.click(app.querySelectorAll('input[name="severity"]')[1]);
		fireEvent.change(app.querySelector('#unlisted-defect'), {
			target: { value: 'Texto a medio escribir' },
		});

		// ...y reiniciamos.
		fireEvent.click(app.querySelector('#reset-btn'));

		expect(app.innerHTML).toBe(pantallaInicial);
		// El texto de un <textarea> no aparece en innerHTML: lo revisamos aparte.
		// (Antes de este cambio, "Reiniciar" no lo borraba.)
		expect(app.querySelector('#unlisted-defect').value).toBe('');
		expect(app.querySelector('#file-input').value).toBe('');
	});
});

describe('resultado de la RTO automático', () => {
	/** El resultado que está marcado y el que sale impreso. */
	const marcado = (app) => app.querySelector('input[name="dateCalcBtn"]:checked')?.id;
	const impreso = (app) => app.querySelector('.result-rto').textContent;

	test('sigue a los defectos: Moderado → Condicional, Grave → Rechazado', async () => {
		const app = abrirApp();
		expect(app.querySelector('#resultado-automatico').checked).toBe(true);
		expect(marcado(app)).toBe('Apto'); // sin defectos

		// VCW-112 como moto: solo una observación Leve → sigue Apto.
		elegir(app, 'Moto');
		await cargarTxt(app, 'VCW-112.txt', 'VCW-112');
		expect(marcado(app)).toBe('Apto');

		agregarDefecto(app, { severidad: 1, grupo: 0, seccion: 0, descripcion: 0 }); // Moderado
		expect(marcado(app)).toBe('Condicional');
		expect(impreso(app)).toBe('Resultado RTO: Condicional');

		agregarDefecto(app, { severidad: 2, grupo: 1, seccion: 0, descripcion: 0 }); // Grave
		expect(marcado(app)).toBe('Rechazado');

		// Al quitar el grave vuelve a Condicional.
		const filas = [...app.querySelectorAll('.lista-final tr.item-lista')];
		const grave = filas.find((tr) => tr.querySelector('.severidad-col').textContent === 'Grave');
		fireEvent.click(grave.querySelector('.erase-btn'));
		expect(marcado(app)).toBe('Condicional');
	});

	test('cambiar la severidad de un defecto también cambia el resultado', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653'); // trae dos Moderado automáticos
		expect(marcado(app)).toBe('Condicional');
		// La tabla se reordena después de cada cambio: se busca de nuevo cada vez.
		const moderado = () => [...app.querySelectorAll('.severidad-select')].find((s) => s.value === 'Moderado');
		while (moderado()) fireEvent.change(moderado(), { target: { value: 'Leve' } });
		expect(marcado(app)).toBe('Apto');
	});

	test('elegir un resultado a mano lo pasa a manual, y ahí queda fijo', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		elegir(app, 'SoloInforme');
		expect(app.querySelector('#resultado-automatico').checked).toBe(false);
		expect(marcado(app)).toBe('SoloInforme');

		// Agregar un Grave ya no lo mueve.
		agregarDefecto(app, { severidad: 2, grupo: 0, seccion: 0, descripcion: 0 });
		expect(marcado(app)).toBe('SoloInforme');

		// Volver a tildar "Automático" recalcula.
		fireEvent.click(app.querySelector('#resultado-automatico'));
		expect(marcado(app)).toBe('Rechazado');
	});

	test('destildar "Automático" deja fijo el resultado que había', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		fireEvent.click(app.querySelector('#resultado-automatico'));
		expect(marcado(app)).toBe('Condicional');
		// La tabla se reordena después de cada cambio: se busca de nuevo cada vez.
		const moderado = () => [...app.querySelectorAll('.severidad-select')].find((s) => s.value === 'Moderado');
		while (moderado()) fireEvent.change(moderado(), { target: { value: 'Leve' } });
		expect(marcado(app)).toBe('Condicional'); // no se movió
	});

	test('las automáticas ocultas con el filtro no cuentan', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		expect(marcado(app)).toBe('Condicional');
		fireEvent.click(app.querySelector('#mostrar-automaticas'));
		expect(marcado(app)).toBe('Apto');
	});

	test('Reiniciar vuelve a automático', async () => {
		const app = abrirApp();
		elegir(app, 'Rechazado');
		fireEvent.click(app.querySelector('#reset-btn'));
		expect(app.querySelector('#resultado-automatico').checked).toBe(true);
		expect(marcado(app)).toBe('Apto');
	});
});

describe('segunda revisión', () => {
	/** Lo que dice el hueco de INICIO (una fecha, o las dos apiladas). */
	const inicio = (app) => [...app.querySelectorAll('.start-date')].map((p) => p.textContent);
	const fin = (app) => app.querySelector('.end-date').textContent;

	test('primera revisión: no hay aviso y la vigencia se cuenta desde hoy', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'OMC542.txt', 'OMC542');
		expect(app.querySelector('#aviso-segunda')).toBeNull();
		elegir(app, 'Apto');
		expect(inicio(app)).toEqual(['6/11/2026']);
		expect(fin(app)).toBe('6/11/2027'); // patentada en 2014 → 1 año
	});

	test('Apto: salen las dos fechas y la vigencia se cuenta desde la primera', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'OMC542_2.txt', 'OMC542');
		// En el informe sale la patente sin el "_2".
		expect(app.querySelector('.plate').textContent).toBe('OMC542');
		expect(app.querySelector('#aviso-segunda').textContent).toContain('la primera fue el 6/11/2026');
		// Se detecta solo: no hay casillas.
		expect(app.querySelector('#aviso-segunda input')).toBeNull();

		elegir(app, 'Apto');
		expect(inicio(app)).toEqual(['1ª 6/11/2026', '2ª 16/11/2026']);
		expect(app.querySelector('.start-date.primera').textContent).toBe('1ª 6/11/2026');
		expect(app.querySelector('.start-date.segunda').textContent).toBe('2ª 16/11/2026');
		expect(fin(app)).toBe('6/11/2027');
		expect(app.querySelector('#aviso-segunda').textContent).toContain('desde la primera revisión');
	});

	test('OZT778 (Sprinter): todas las luces en 0 → bajas y altas en naranja (M), Condicional', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'OZT778.txt', 'OZT778');
		const nota = (clase) => app.querySelector(`.${clase} span`);
		for (const clase of ['left-low-eval', 'right-low-eval', 'left-high-eval', 'right-high-eval']) {
			expect(nota(clase).textContent).toBe('M');
			expect(nota(clase).className).toBe('moderate');
		}
		expect(app.textContent).toContain('Ninguna luz baja funciona.');
		expect(app.textContent).toContain('Ninguna luz alta funciona.');
		expect(app.querySelector('.result-rto').textContent).toBe('Resultado RTO: Condicional');
	});

	test('VFD395 (504 diésel): opacidad Grave → Rechazado', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'VFD395.txt', 'VFD395');
		expect(app.querySelector('.opacity-eval span').textContent).toBe('G');
		expect(app.textContent).toContain('Alto nivel de opacidad en emisiones.');
		expect(app.querySelector('.result-rto').textContent).toBe('Resultado RTO: Rechazado');
	});

	test('colectivo que no pasó por el puesto 1 (fecha 1/1/0001): no es segunda revisión', async () => {
		// Caso real del 26/11/2026: salía "1ª 1/1/1901" y FIN 1/4/1901.
		const app = abrirApp();
		elegir(app, 'Minibus');
		elegir(app, 'traPas');
		await cargarTxt(app, 'AE991VN.txt', 'AE991VN');
		elegir(app, 'Apto');
		expect(app.querySelector('#aviso-segunda')).toBeNull();
		expect(inicio(app)).toEqual(['26/11/2026']);
		// Patente AE 991 (Mercosur, 2020): menos de 10 años → 3 meses.
		expect(fin(app)).toBe('26/2/2027');
		expect(app.textContent).not.toContain('1901');
	});

	test('un .txt sin las fechas de los puestos no rompe el informe', async () => {
		const sinFechas = readFileSync(resolve('tests/fixtures', 'OMC542.txt'), 'latin1')
			.split('\r\n')
			.filter((linea) => !/^800\d\d=/.test(linea))
			.join('\r\n');
		const app = abrirApp();
		fireEvent.change(app.querySelector('#file-input'), {
			target: { files: [new File([sinFechas], 'sin-fechas.txt', { type: 'text/plain' })] },
		});
		await waitFor(() => expect(app.textContent).toContain('OMC542'));
		expect(inicio(app)).toEqual(['']);
		expect(fin(app)).toBe('');
		expect(app.querySelector('#aviso-segunda')).toBeNull();
	});

	test('si no es Apto, el vencimiento se cuenta desde hoy (y lo avisa)', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'OMC542_2.txt', 'OMC542');
		elegir(app, 'Condicional');
		expect(app.querySelector('#aviso-segunda').textContent).toContain('desde la revisión de hoy');
		// Las dos fechas salen igual: es una segunda revisión.
		expect(inicio(app)).toEqual(['1ª 6/11/2026', '2ª 16/11/2026']);
		expect(fin(app)).toBe('15/1/2027'); // 60 días
	});
});

describe('vigencia automática (RTO particular)', () => {
	const vigenciaMarcada = (app) => app.querySelector('input[name="dueDateSelector"]:checked')?.id ?? null;
	const aviso = (app) => app.querySelector('#aviso-vigencia');
	const vence = (app) => app.querySelector('.end-date').textContent;

	test('se calcula por la patente: KMX-653 (2011) tiene más de 7 años → 1 año', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		elegir(app, 'Apto'); // KMX-653 sale Condicional por sus defectos; lo pasamos a Apto
		expect(vigenciaMarcada(app)).toBe('1a');
		expect(app.querySelector('#vigencia-automatica').checked).toBe(true);
		expect(aviso(app).className).toContain('info');
		expect(aviso(app).textContent).toContain('más de 7 años');
		expect(vence(app)).toBe('8/7/2023');
	});

	test('patente que no está en la tabla: aviso, ninguna marcada y sin vencimiento', async () => {
		const app = abrirApp();
		elegir(app, 'Moto');
		await cargarTxt(app, 'VCW-112.txt', 'VCW-112'); // sale Apto; "VC" no está en la tabla
		expect(vigenciaMarcada(app)).toBeNull();
		expect(aviso(app).className).toContain('alerta');
		expect(aviso(app).textContent).toContain('no está en la tabla de patentes');
		expect(app.querySelectorAll('.falta-elegir')).toHaveLength(2); // 2 A y 1 A
		expect(vence(app)).toBe('');

		// Al elegirla a mano, pasa a manual y aparece el vencimiento.
		elegir(app, '2a');
		expect(vigenciaMarcada(app)).toBe('2a');
		expect(app.querySelector('#vigencia-automatica').checked).toBe(false);
		expect(aviso(app).textContent).toBe('Vigencia elegida a mano.');
		expect(vence(app)).toBe('13/9/2024');
	});

	test('destildar "Automática" la deja fija y avisa qué daba la automática', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		elegir(app, 'Apto');
		fireEvent.click(app.querySelector('#vigencia-automatica'));
		expect(vigenciaMarcada(app)).toBe('1a');
		expect(aviso(app).className).toContain('manual');
		expect(aviso(app).textContent).toBe('Vigencia elegida a mano. La automática daba 1 año.');
	});

	const opciones = (app) => [...app.querySelectorAll('input[name="dueDateSelector"]')].map((i) => i.id);

	test('particular: solo 2 A y 1 A (6 M es de plataforma)', async () => {
		const app = abrirApp();
		expect(opciones(app)).toEqual(['2a', '1a']);
	});

	test('transporte de pasajeros: solo 3 M y 2 M, y se calcula por antigüedad', async () => {
		const app = abrirApp();
		elegir(app, 'traPas');
		expect(opciones(app)).toEqual(['3m', '2m']);
		expect(app.querySelector('#plataforma')).toBeNull(); // plataforma es solo de particular
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		elegir(app, 'Apto');
		// KMX-653 (patentada en 2011) tiene más de 10 años → 2 meses.
		expect(vigenciaMarcada(app)).toBe('2m');
		expect(app.querySelector('#vigencia-automatica').checked).toBe(true);
		expect(aviso(app).textContent).toContain('más de 10 años');
		expect(vence(app)).toBe('8/9/2022');
	});

	test('plataforma: 1 A (0 km) o 6 M, siempre a mano', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		elegir(app, 'Apto');
		fireEvent.click(app.querySelector('#plataforma'));

		expect(opciones(app)).toEqual(['1a', '6m']);
		expect(vigenciaMarcada(app)).toBeNull(); // no se puede saber si es 0 km
		expect(app.querySelector('#vigencia-automatica')).toBeNull();
		expect(aviso(app).className).toContain('alerta');
		expect(aviso(app).textContent).toContain('1 año si el vehículo es 0 km; 6 meses si no es 0 km');
		expect(app.querySelectorAll('.falta-elegir')).toHaveLength(2);
		expect(vence(app)).toBe('');

		elegir(app, '6m');
		expect(vigenciaMarcada(app)).toBe('6m');
		expect(vence(app)).toBe('8/1/2023');

		// Destildando plataforma vuelve la vigencia automática por antigüedad.
		fireEvent.click(app.querySelector('#plataforma'));
		expect(opciones(app)).toEqual(['2a', '1a']);
		expect(vigenciaMarcada(app)).toBe('1a');
	});

	test('carga: solo en auto, camioneta y camión particulares, y arranca sin tildar', () => {
		const app = abrirApp();
		const carga = () => app.querySelector('#carga');
		for (const tipo of ['Minibus', 'Moto']) {
			elegir(app, tipo);
			expect(carga()).toBeNull();
		}
		for (const tipo of ['Auto', 'Camioneta', 'Camion']) {
			elegir(app, tipo);
			expect(carga().checked).toBe(false);
			fireEvent.click(carga()); // al pasar al otro tipo vuelve a quedar sin tildar
		}
		elegir(app, 'traPas');
		expect(carga()).toBeNull();
	});

	test.each(['Auto', 'Camioneta'])('carga (%s): siempre 1 año, aunque se haya elegido 2 a mano', async (tipo) => {
		const app = abrirApp();
		elegir(app, tipo);
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		elegir(app, 'Apto');
		elegir(app, '2a');
		expect(vence(app)).toBe('8/7/2024');

		fireEvent.click(app.querySelector('#carga'));
		expect(opciones(app)).toEqual(['1a']);
		expect(vigenciaMarcada(app)).toBe('1a');
		expect(vence(app)).toBe('8/7/2023');
		expect(aviso(app).textContent).toContain('Vehículo de carga: siempre 1 año');

		fireEvent.click(app.querySelector('#carga'));
		expect(opciones(app)).toEqual(['2a', '1a']);
	});

	test('carga: 1 año también si la patente no está en la tabla', async () => {
		const app = abrirApp();
		elegir(app, 'Camion');
		await cargarTxt(app, 'VCW-112.txt', 'VCW-112');
		elegir(app, 'Apto');
		expect(vence(app)).toBe(''); // sin la casilla, hay que elegirla a mano
		fireEvent.click(app.querySelector('#carga'));
		expect(vigenciaMarcada(app)).toBe('1a');
		expect(vence(app)).not.toBe('');
	});

	test('carga y plataforma no pueden estar tildadas juntas', () => {
		const app = abrirApp();
		elegir(app, 'Camioneta');
		const tildadas = () => ['plataforma', 'carga'].filter((id) => app.querySelector(`#${id}`).checked);
		fireEvent.click(app.querySelector('#plataforma'));
		expect(tildadas()).toEqual(['plataforma']);
		fireEvent.click(app.querySelector('#carga'));
		expect(tildadas()).toEqual(['carga']);
		fireEvent.click(app.querySelector('#plataforma'));
		expect(tildadas()).toEqual(['plataforma']);
	});

	test('sin resultado Apto, no hay aviso de vigencia', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653'); // Condicional
		expect(aviso(app)).toBeNull();
	});
});

describe('observaciones automáticas', () => {
	const AUTO = '.lista-final tr[data-automatica="si"]';
	const MANUAL = '.lista-final tr[data-automatica="no"]';
	const descripciones = (app, filas) =>
		[...app.querySelectorAll(`${filas} .descripcion-col`)].map((td) => td.textContent);

	test('al cargar el .txt aparecen solas, con la marca "auto"', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		expect(descripciones(app, AUTO)).toEqual([
			'Eje trasero rueda derecha frena menos (pedal).',
			'Freno de mano, eje trasero. Rueda derecha frena menos.',
		]);
		expect(app.querySelectorAll(`${AUTO} .marca-auto`)).toHaveLength(2);
		expect(app.querySelectorAll(`${MANUAL} .marca-auto`)).toHaveLength(0);
	});

	test('el filtro las oculta sin borrarlas, y las manuales siguen', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		agregarDefecto(app, { severidad: 0, grupo: 0, seccion: 0, descripcion: 0 });
		const filtro = app.querySelector('#mostrar-automaticas');
		expect(filtro.checked).toBe(true); // tildado por defecto

		fireEvent.click(filtro);
		expect(app.querySelectorAll(AUTO)).toHaveLength(0);
		expect(app.querySelectorAll(MANUAL)).toHaveLength(1);

		fireEvent.click(filtro);
		expect(app.querySelectorAll(AUTO)).toHaveLength(2);
	});

	test('Regenerar: pide confirmación y recupera las automáticas, sin tocar las manuales', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		agregarDefecto(app, { severidad: 0, grupo: 0, seccion: 0, descripcion: 0 });
		// Se borra una automática por error y a otra se le cambia la severidad.
		fireEvent.click(app.querySelector(`${AUTO} .erase-btn`));
		fireEvent.change(app.querySelector(`${AUTO} .severidad-select`), { target: { value: 'Leve' } });
		expect(app.querySelectorAll(AUTO)).toHaveLength(1);

		// Si se cancela el aviso, no cambia nada.
		const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false);
		fireEvent.click(app.querySelector('#regenerar-btn'));
		expect(confirmar).toHaveBeenCalledTimes(1);
		expect(confirmar.mock.calls[0][0]).toContain('revisá las severidades');
		expect(app.querySelectorAll(AUTO)).toHaveLength(1);

		// Si se acepta, vuelven las dos, con su severidad calculada.
		confirmar.mockReturnValue(true);
		fireEvent.click(app.querySelector('#regenerar-btn'));
		expect(app.querySelectorAll(AUTO)).toHaveLength(2);
		expect([...app.querySelectorAll(`${AUTO} .severidad-col`)].map((td) => td.textContent)).toEqual([
			'Moderado',
			'Moderado',
		]);
		expect(app.querySelectorAll(MANUAL)).toHaveLength(1); // la manual sigue
	});

	test('"Filtrar frases automáticas" (tildado por defecto) saca solo las frases, no grupos ni secciones', () => {
		const app = abrirApp();
		const opciones = (name) =>
			[...app.querySelectorAll(`input[name="${name}"]`)].map((i) => i.parentElement.textContent.trim());
		const filtro = app.querySelector('#filtrar-frases-automaticas');
		expect(filtro.checked).toBe(true);

		// Emisiones sigue estando aunque todas sus frases sean automáticas:
		// en Ruido queda "Otros" para informar cualquier otra cosa.
		expect(opciones('group')).toContain('Emisiones');
		fireEvent.click(app.querySelector('input[id="emisiones"]'));
		expect(opciones('section')).toEqual(expect.arrayContaining(['Gases', 'Ruido']));
		fireEvent.click(app.querySelector('input[id="ruido"]'));
		expect(opciones('description')).toEqual(['Otros']);
		// En Frenos están todas las secciones, sin las frases automáticas.
		fireEvent.click(app.querySelector('input[id="freno"]'));
		expect(opciones('section')).toContain('Diferencia de frenado');
		expect(opciones('section')).toContain('Ovalidad o Alabebeo');
		fireEvent.click(app.querySelector('input[id="ovalAlab"]'));
		expect(opciones('description')).toContain('Disco de freno delantero izquierdo alabeado.');
		expect(opciones('description')).not.toContain('Ovalidad o alabeo en freno delantero izquierdo.');

		// Destildado, aparece todo.
		fireEvent.click(filtro);
		expect(opciones('description')).toContain('Ovalidad o alabeo en freno delantero izquierdo.');
	});

	test('en motos, la fuerza mínima no es automática: se sigue ofreciendo', () => {
		const app = abrirApp();
		elegir(app, 'Moto');
		fireEvent.click(app.querySelector('input[id="frenos"]'));
		const secciones = [...app.querySelectorAll('input[name="section"]')].map((i) => i.parentElement.textContent.trim());
		expect(secciones.some((s) => /fuerza/i.test(s))).toBe(true);
	});

	test('sin .txt, el botón Regenerar está deshabilitado', () => {
		const app = abrirApp();
		expect(app.querySelector('#regenerar-btn').disabled).toBe(true);
	});
});

describe('lista de defectos', () => {
	// Al cargar un .txt aparecen también observaciones automáticas. Estos tests
	// prueban la carga manual, así que miran solo las filas manuales.
	const M = '.lista-final tr[data-automatica="no"]';
	test('agregar tres defectos y borrar uno (snapshot)', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');

		agregarDefecto(app, { severidad: 1, grupo: 0, seccion: 0, descripcion: 0 });
		// Emisiones › Ruido › "Otros" (la frase de ruido es automática y no se ofrece).
		agregarDefecto(app, { severidad: 2, grupo: 2, seccion: 1, descripcion: 0 });
		expect(app.querySelectorAll(`${M} .erase-btn`)).toHaveLength(2);

		// Un defecto "no listado": último grupo + texto libre.
		const grupos = app.querySelectorAll('input[name="group"]');
		fireEvent.click(grupos[grupos.length - 1]);
		fireEvent.change(app.querySelector('#unlisted-defect'), {
			target: { value: 'Defecto de prueba' },
		});
		fireEvent.click(app.querySelector('.send-btn'));
		expect(app.querySelectorAll(`${M} .erase-btn`)).toHaveLength(3);
		expect(app.textContent).toContain('Defecto de prueba');
		expect(app.innerHTML).toMatchSnapshot('con 3 defectos');

		fireEvent.click(app.querySelector(`${M} .erase-btn`));
		expect(app.querySelectorAll(`${M} .erase-btn`)).toHaveLength(2);
		expect(app.innerHTML).toMatchSnapshot('después de borrar uno');
	});

	test('la papelera borra el defecto de esa fila (la tabla va de grave a leve)', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		// Se cargan primero uno leve y después uno grave...
		agregarDefecto(app, { severidad: 0, grupo: 0, seccion: 0, descripcion: 0 });
		agregarDefecto(app, { severidad: 2, grupo: 1, seccion: 0, descripcion: 0 });
		const severidades = () =>
			[...app.querySelectorAll(`${M} .severidad-col`)].map((td) => td.textContent);
		// ...pero la tabla muestra primero el grave.
		expect(severidades()).toEqual(['Grave', 'Leve']);

		// Borrar la primera fila tiene que borrar el grave, no el primero cargado.
		fireEvent.click(app.querySelector(`${M} .erase-btn`));
		expect(severidades()).toEqual(['Leve']);
	});

	test('el selector cambia la severidad de esa fila y la tabla se reordena', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		agregarDefecto(app, { severidad: 0, grupo: 0, seccion: 0, descripcion: 0 }); // Leve
		agregarDefecto(app, { severidad: 1, grupo: 1, seccion: 0, descripcion: 0 }); // Moderado
		const severidades = () =>
			[...app.querySelectorAll(`${M} .severidad-col`)].map((td) => td.textContent);
		expect(severidades()).toEqual(['Moderado', 'Leve']);

		// La segunda fila (la leve) pasa a grave: tiene que subir al primer lugar.
		const selectores = app.querySelectorAll(`${M} .severidad-select`);
		expect(selectores[1].value).toBe('Leve');
		fireEvent.change(selectores[1], { target: { value: 'Grave' } });

		expect(severidades()).toEqual(['Grave', 'Moderado']);
		expect(app.querySelectorAll(`${M} .severidad-select`)[0].value).toBe('Grave');
	});

	test('las notas adicionales no tienen selector de severidad', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		fireEvent.click(app.querySelector('#note'));
		fireEvent.change(app.querySelector('#unlisted-defect'), { target: { value: 'Una nota' } });
		fireEvent.click(app.querySelector('.send-btn'));

		expect(app.querySelectorAll(`${M} .erase-btn`)).toHaveLength(1);
		expect(app.querySelectorAll(`${M} .severidad-select`)).toHaveLength(0);
	});

	test('pasar de auto a moto borra el informe y los defectos', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		agregarDefecto(app, { severidad: 1, grupo: 0, seccion: 0, descripcion: 0 });

		elegir(app, 'Moto');

		expect(app.querySelectorAll(`${M} .erase-btn`)).toHaveLength(0);
		expect(app.querySelector('.txtRenderAuto')).toBeNull();
	});

	test('cargar un .txt nuevo borra los defectos cargados a mano', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		agregarDefecto(app, { severidad: 1, grupo: 0, seccion: 0, descripcion: 0 });
		expect(app.querySelectorAll(`${M} .erase-btn`)).toHaveLength(1);

		await cargarTxt(app, 'VCW-112.txt', 'VCW-112');
		expect(app.querySelectorAll(`${M} .erase-btn`)).toHaveLength(0);
	});
});

describe('hoja 2 (observaciones que no entran en la hoja 1)', () => {
	// jsdom no calcula alturas (todo mide 0). Para probar el reparto se simula
	// que cada fila mide 19 px y el encabezado 16 px, como en el navegador.
	// En la hoja 1 entran entonces (235 − 16) / 19 = 11 filas (ver hojas.js).
	beforeEach(() => {
		vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function () {
			const alto = this.tagName === 'TR' ? 19 : this.tagName === 'THEAD' ? 16 : 0;
			return { x: 0, y: 0, top: 0, left: 0, right: 0, width: 0, bottom: alto, height: alto, toJSON() {} };
		});
	});

	const numero = (app) => app.querySelector('#hoja-numero').textContent;
	const hojasExtra = (app) => [...app.querySelectorAll('.hoja-extra')];
	/** Agrega n defectos leves iguales. */
	const agregarLeves = (app, n) => {
		for (let i = 0; i < n; i++) {
			agregarDefecto(app, { severidad: 0, grupo: 1, seccion: 1, descripcion: 0 });
		}
	};

	test('con pocas observaciones dice "Hoja 1 de 1" y no hay hoja 2', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653'); // 2 automáticas
		expect(numero(app)).toBe('Hoja 1 de 1');
		expect(hojasExtra(app)).toHaveLength(0);
	});

	test('las que no entran pasan a la hoja 2, con patente, fecha y referencias', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653'); // 2 automáticas (Moderado)
		agregarLeves(app, 10);
		// 12 filas: 11 en la hoja 1 y 1 en la hoja 2 (la última: una Leve).
		await waitFor(() =>
			expect(numero(app)).toBe('Hoja 1 de 2 (las observaciones siguen en la hoja 2)')
		);
		expect(app.querySelector('table.lista-final').querySelectorAll('tbody tr')).toHaveLength(11);
		expect(hojasExtra(app)).toHaveLength(1);
		const [hoja2] = hojasExtra(app);
		expect(hoja2.querySelectorAll('table.lista-final tbody tr')).toHaveLength(1);
		expect(hoja2.querySelector('.severidad-col.yellow').textContent).toBe('Leve');
		expect(hoja2.querySelector('.hoja-patente').textContent).toBe('KMX-653');
		expect(hoja2.querySelector('.hoja-fecha').textContent).toBe('8/7/2022');
		expect(hoja2.querySelector('.hoja-de').textContent).toBe('Hoja 2 de 2');
		expect(hoja2.querySelector('.references')).not.toBeNull();
		expect(hoja2.querySelector('.marca-de-agua')).toBeNull(); // no es transporte de pasajeros
		// Todas siguen en la lista (para editarlas, copiarlas para SIRTO, etc.).
		expect(app.querySelectorAll('tr.item-lista')).toHaveLength(12);

		// Al borrar una, vuelve a entrar todo en la hoja 1.
		fireEvent.click(hoja2.querySelector('.erase-btn'));
		await waitFor(() => expect(numero(app)).toBe('Hoja 1 de 1'));
		expect(hojasExtra(app)).toHaveLength(0);
	});

	test('si son muchas, sigue en la hoja 3', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		// Hoja 2: (825 − 16) / 19 = 42 filas. 2 + 52 = 54 → 11 + 42 + 1.
		agregarLeves(app, 52);
		await waitFor(() => expect(hojasExtra(app)).toHaveLength(2));
		expect(numero(app)).toContain('Hoja 1 de 3');
		expect(hojasExtra(app).map((h) => h.querySelector('.hoja-de').textContent)).toEqual([
			'Hoja 2 de 3',
			'Hoja 3 de 3',
		]);
		expect(hojasExtra(app).map((h) => h.querySelectorAll('tr.item-lista').length)).toEqual([42, 1]);
	});

	test('si una fila mide distinto en cada hoja, el reparto no se cuelga', async () => {
		// En la hoja 1 cada fila mide 19 px y en la hoja 2, 5 px: con 12 filas,
		// el reparto iría y vendría para siempre (11+1 → 12 → 11+1 …).
		vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function () {
			const enHojaExtra = this.closest?.('.hoja-extra');
			const alto = this.tagName === 'TR' ? (enHojaExtra ? 5 : 19) : this.tagName === 'THEAD' ? 16 : 0;
			return { x: 0, y: 0, top: 0, left: 0, right: 0, width: 0, bottom: alto, height: alto, toJSON() {} };
		});
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		agregarLeves(app, 10);
		// No tira "Maximum update depth exceeded" y todas las filas siguen ahí.
		expect(app.querySelectorAll('tr.item-lista')).toHaveLength(12);
		expect(numero(app)).toMatch(/^Hoja 1 de [12]/);
	});

	test('en transporte de pasajeros, la hoja 2 también lleva la marca de agua', async () => {
		const app = abrirApp();
		elegir(app, 'traPas');
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		agregarLeves(app, 10);
		await waitFor(() => expect(hojasExtra(app)).toHaveLength(1));
		expect(hojasExtra(app)[0].querySelector('.marca-de-agua')).not.toBeNull();
	});
});

describe('condiciones de aprobación', () => {
	test('el botón abre la hoja; se cierra con la X, tocando afuera o con Escape', () => {
		const app = abrirApp();
		const hoja = () => document.querySelector('.condiciones-hoja');
		const abrir = () => fireEvent.click(app.querySelector('#condiciones-btn'));
		expect(hoja()).toBeNull();

		abrir();
		expect(hoja().textContent).toContain('Cómo se decide el resultado');
		// Los números salen de las tablas de evaluaciones.js
		expect(hoja().textContent).toContain('Opacidad (diésel)≥ 0,2≥ 0,25≥ 5');
		expect(hoja().textContent).toContain('Una sola del par quemada');
		expect(hoja().textContent).toContain('hasta 1991: ≥ 900');
		// Tocar la hoja no la cierra
		fireEvent.click(hoja());
		expect(hoja()).not.toBeNull();
		fireEvent.click(document.querySelector('.condiciones-cerrar'));
		expect(hoja()).toBeNull();

		abrir();
		fireEvent.click(document.querySelector('.condiciones-fondo'));
		expect(hoja()).toBeNull();

		abrir();
		fireEvent.keyDown(window, { key: 'Escape' });
		expect(hoja()).toBeNull();
	});
});

describe('condiciones de aprobación: imprimir', () => {
	test('"Imprimir / PDF" imprime solo la hoja y después deja todo como estaba', () => {
		const app = abrirApp();
		fireEvent.click(app.querySelector('#condiciones-btn'));
		const durante = {};
		const imprimir = vi.spyOn(window, 'print').mockImplementation(() => {
			durante.clase = document.body.classList.contains('imprimiendo-condiciones');
			durante.titulo = document.title;
		});
		const tituloAntes = document.title;

		fireEvent.click(document.querySelector('#condiciones-imprimir'));

		expect(imprimir).toHaveBeenCalledTimes(1);
		expect(durante).toEqual({ clase: true, titulo: 'Condiciones de aprobación' });
		expect(document.body.classList.contains('imprimiendo-condiciones')).toBe(false);
		expect(document.title).toBe(tituloAntes);
		imprimir.mockRestore();
	});
});

describe('camión grande: "No susp. ni Rueda frenada" (SFF-7733)', () => {
	const marcado = (app) => app.querySelector('input[name="dateCalcBtn"]:checked')?.id;
	const filas = (app) => [...app.querySelectorAll('tr.item-lista')].map((f) => f.textContent);

	test('elegida después de cargar el .txt, rehace las observaciones y el resultado', async () => {
		const app = abrirApp();
		elegir(app, 'Camion');
		await cargarTxt(app, 'SFF-7733.txt', 'SFF-7733');
		// Normal: la resistencia a la rodadura delantera izquierda (4,02) es Grave.
		expect(marcado(app)).toBe('Rechazado');
		expect(filas(app).some((f) => f.includes('Resistencia a la rodadura'))).toBe(true);

		elegir(app, 'bigTruck');
		// Sin resistencia a la rodadura ni suspensión, y la ovalidad con los
		// límites de camión grande (60 / 85 / 95): 80,7 y 84,75 son Leve.
		expect(filas(app).some((f) => f.includes('Resistencia a la rodadura'))).toBe(false);
		expect(filas(app).some((f) => f.includes('amortiguadores'))).toBe(false);
		const ovalidad = filas(app).filter((f) => f.includes('Ovalidad o alabeo'));
		expect(ovalidad.length).toBeGreaterThan(0);
		expect(ovalidad.every((f) => f.includes('Leve'))).toBe(true);
		expect(marcado(app)).toBe('Apto');
		// En la hoja, la ovalidad del tercer eje (81,42) también pasa a L.
		expect(app.querySelector('.eje3 .e3-oval-izq-eval').textContent).toBe('L');

		// Y al volver a Normal, vuelve todo.
		elegir(app, 'smallTruck');
		expect(marcado(app)).toBe('Rechazado');
	});

	test('cambiar el tipo de vehículo con el .txt cargado rehace las observaciones', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'SFF-7733.txt', 'SFF-7733');
		// Como auto, la diferencia del tercer eje (13 %) no cuenta.
		expect(filas(app).some((f) => f.includes('rueda derecha frena menos'))).toBe(false);
		elegir(app, 'Camion');
		expect(filas(app).some((f) => f.includes('rueda derecha frena menos'))).toBe(true);
	});
});

describe('recuadro de la foto', () => {
	test('sin foto: un solo texto, "Foto del vehículo"', () => {
		const app = abrirApp();
		const hoja = app.querySelector('.fondo-informe');
		expect(hoja.textContent.match(/Foto del vehículo/g)).toHaveLength(1);
		expect(app.querySelector('.fi-foto')).toBeNull();
		expect(app.textContent).not.toContain('foto del auto');
	});

	test('con foto: la foto ocupa el recuadro 16:9 y el texto se va', async () => {
		const app = abrirApp();
		const foto = new File(['x'], 'foto.jpg', { type: 'image/jpeg' });
		globalThis.URL.createObjectURL ??= () => 'blob:foto';
		fireEvent.change(app.querySelector('#image_uploads'), { target: { files: [foto] } });
		const img = await waitFor(() => {
			const i = app.querySelector('.fi-foto');
			expect(i).not.toBeNull();
			return i;
		});
		const ancho = parseFloat(img.style.width);
		const alto = parseFloat(img.style.height);
		expect(ancho / alto).toBeCloseTo(16 / 9, 2);
		expect(app.querySelector('.fondo-informe').textContent).not.toContain('Foto del vehículo');
	});
});

describe('arrastrar y soltar', () => {
	test('el .txt y la foto juntos, soltados en cualquier lugar de la página', async () => {
		const app = abrirApp();
		elegir(app, 'Camion');
		globalThis.URL.createObjectURL ??= () => 'blob:foto';
		const txt = new File([readFileSync(resolve('tests/fixtures', 'SFF-7733.txt'))], 'SFF-7733.txt', { type: 'text/plain' });
		const foto = new File(['x'], 'foto.jpg', { type: 'image/jpeg' });
		const dataTransfer = { files: [foto, txt], types: ['Files'] };

		// Mientras se arrastra, los dos botones se marcan.
		fireEvent.dragEnter(window, { dataTransfer });
		expect(app.querySelectorAll('.soltar-aca')).toHaveLength(2);

		fireEvent.drop(window, { dataTransfer });
		await waitFor(() => expect(app.textContent).toContain('SFF-7733'));
		expect(app.querySelector('.fi-foto')).not.toBeNull();
		expect(app.querySelector('.fondo-informe').textContent).toContain('TERCER EJE');
		expect(app.querySelectorAll('.soltar-aca')).toHaveLength(0);
	});
});

describe('rayas de los casilleros', () => {
	// Van en píxeles enteros, fuera del lienzo escalado (ver RayasDeCasilleros
	// en FondoInforme.jsx): una por casillero de cada hoja.
	test.each([
		['Auto', 'KMX-653.txt', 'KMX-653', 49],
		['Camion', 'SFF-7733.txt', 'SFF-7733', 59],
		['Moto', 'VCW-112.txt', 'VCW-112', 25],
	])('%s: %i rayas', async (tipo, archivo, patente, cantidad) => {
		const app = abrirApp();
		elegir(app, tipo);
		await cargarTxt(app, archivo, patente);
		const rayas = app.querySelectorAll('.fondo-informe .fi-raya');
		expect(rayas).toHaveLength(cantidad);
		for (const raya of rayas) {
			expect(Number.isInteger(parseFloat(raya.style.left))).toBe(true);
			expect(Number.isInteger(parseFloat(raya.style.top))).toBe(true);
		}
	});
});

describe('renglones que no se califican, en gris', () => {
	const bloqueados = (app) =>
		[...app.querySelectorAll('.finalReport.print p.bloqueado')].map((p) => p.className.replace(' bloqueado', ''));

	test('camión de 3 ejes con "No susp. ni Rueda frenada": suspensión y resistencia (también del tercer eje)', async () => {
		const app = abrirApp();
		elegir(app, 'Camion');
		await cargarTxt(app, 'SFF-7733.txt', 'SFF-7733');
		expect(app.querySelectorAll('.fi-bloqueado')).toHaveLength(0);
		elegir(app, 'bigTruck');
		// 2 de suspensión y 3 de resistencia, cada uno con su parte izquierda y derecha.
		expect(app.querySelectorAll('.fi-bloqueado')).toHaveLength(10);
		expect(bloqueados(app)).toHaveLength(20);
		expect(bloqueados(app)).toContain('e3-resist-izq');
		expect(bloqueados(app)).not.toContain('e3-oval-izq');
	});

	test('auto con "Integral": solo la resistencia', async () => {
		const app = abrirApp();
		await cargarTxt(app, 'KMX-653.txt', 'KMX-653');
		elegir(app, '4x4');
		expect(app.querySelectorAll('.fi-bloqueado')).toHaveLength(4);
		expect(app.querySelectorAll('.resistance-rod p.bloqueado')).toHaveLength(8);
		expect(app.querySelectorAll('.suspention p.bloqueado')).toHaveLength(0);
	});
});
