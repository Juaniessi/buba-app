# buba-app — lo que tiene que saber un Claude que recién llega

Claude lee este archivo solo al abrir una sesión en esta carpeta. Viaja con el
repo, así que vale igual en cualquier PC. **Es la memoria del proyecto:** si
algo cambia (una regla, una decisión, un pendiente), se actualiza acá en el
mismo cambio, no en la memoria local de Claude, que queda en una sola PC.

Última actualización: 28/12/2026.

---

## 1. Qué es

Una página web de **Bubatec** (planta de RTO, revisión técnica obligatoria, en
Guaymallén, Mendoza). Juan la escribió cuando estaba aprendiendo a programar.

1. El operador elige el tipo de vehículo y carga el **.txt** que devuelve la
   línea de revisión (equipos de CVA) y la foto del vehículo.
2. La app arma el **informe** listo para imprimir o guardar como PDF: los
   valores medidos con su calificación (A apto, L leve, M moderado, G grave),
   las observaciones, el resultado (Apto, Condicional, Rechazado) y la
   vigencia.
3. Arriba a la derecha muestra un resumen que **no se imprime** (pesos,
   frenos, suspensión, paso por la línea).

- Publicada en **https://juaniessi.github.io/buba-app/** (GitHub Pages, rama
  `gh-pages`).
- **Vite + React 18** desde el 16/11/2026 (antes era Create React App).
- Tests con **Vitest**. Usan .txt reales de `tests/fixtures/`, con el nombre
  de los operadores reemplazado por "Operador". **El repo es público**: antes
  de sumar un .txt (también en `src/assets/examples/`), reemplazar los
  operadores (códigos 80003, 80006, 80009… hasta 80030) sin cambiar los fines
  de línea, que son los de Windows (`sed` de Git Bash los rompe).

## 2. Cómo se trabaja (reglas que no se rompen)

- **Todo en español**: los textos, los comentarios del código, los mensajes
  a Juan. Cada archivo lleva un comentario de cabecera, y cada función su
  JSDoc. Se explica el *porqué* en castellano llano: Juan quiere poder
  entender el código después. Los mensajes de commit van en inglés.
- **Nombres completos, nunca abreviados**, como quedaron establecidos.
- **Ante la duda, preguntar.** Antes de proponer algo, preguntar si ya se
  trabajó.
- **Rama de integración.** Un proyecto grande se hace por pasos: un PR por
  paso contra una rama de integración, y un solo merge a `main` al final.
  **Fijarse siempre que la base del PR sea la rama de integración** (el
  11/12 un PR fue a `main` por error).
- **PRs sin `gh`.** No hay `gh` instalado y el navegador de Claude no tiene
  sesión de GitHub. Se pushea la rama y se le da a Juan un link de
  comparación con el título y la descripción ya cargados
  (`https://github.com/Juaniessi/buba-app/compare/<base>...<rama>?expand=1&title=...&body=...`,
  con `encodeURIComponent`). Juan crea y mergea el PR en su navegador.
- **Credenciales.** No se guardan autorizaciones de GitHub en la PC: el repo
  tiene `credential.credentialStore = none`. Cada push puede pedir
  autorizar; si un push queda colgado, es eso.
- **Deploy**: `npm run deploy` publica **la rama que esté abierta**, así que
  solo desde `main` y después de `git pull`. Para confirmar que salió,
  comparar el nombre de `assets/index-*.js` del sitio con el del build. Juan
  a veces pide que lo corra Claude.
- A Juan le cuestan los pasos por terminal: si tiene que hacer algo él,
  darle los pasos **desde la web de GitHub**.
- Archivos con contraseñas: nunca copiarlos a una carpeta que sincroniza con
  la nube sin releerlos justo antes.
- **Prettier** no tiene configuración en el repo: correrlo sin opciones pasa
  todo a comillas dobles y espacios. El estilo del repo es **tabulaciones,
  comillas simples, ancho 120** (`npx prettier --use-tabs --single-quote
  --print-width 120`).

Comandos: `npm start` (servidor en `http://localhost:3000/buba-app/`),
`npm test`, `npm run build`, `npm run deploy`.

## 3. Dónde está cada cosa

| Archivo | Qué hace |
|---|---|
| `src/components/txt-navegator/fileAnalizer.js` | Lee el .txt y lo pasa a un objeto. |
| `src/components/txt-navegator/constantCollections.js` | Código del .txt → nombre del dato. **Manda sobre la planilla de CVA.** |
| `src/components/main/Main.jsx` | El formulario: tipo, resultado, vigencia, observaciones. |
| `src/components/main/arrastrarArchivos.js` | Arrastrar y soltar: el .txt y la foto (juntos o por separado) se sueltan en cualquier lugar de la página; Main.jsx escucha y carga cada uno. |
| `src/components/main/Report.jsx` | El informe: pone cada valor en su lugar sobre la hoja. |
| `src/components/main/FondoInforme.jsx` + `textosInforme.js` + `src/styles/fondoInforme.scss` | La **hoja del informe en HTML** (ver punto 5). Todo texto fijo está en `textosInforme.js`. |
| `src/components/main/evaluaciones.js` | Límites y calificación (A/L/M/G) de cada medición. |
| `src/components/main/observacionesAutomaticas.js` | Las observaciones que salen solas de las mediciones. |
| `src/components/main/observaciones.js`, `DefectList.jsx`, `hojas.js` | Lista de observaciones y reparto en hojas (si no entran en la hoja 1, sigue la hoja 2). |
| `src/components/main/vigencia.js` | Fechas de vigencia. |
| `src/components/main/tresEjes.js` | Detección de camión y colectivo de 3 ejes. |
| `src/components/main/WeigthSum.jsx` + `pasoPorLaLinea.js` | Resumen de arriba a la derecha (no se imprime). |
| `src/components/main/Referencias.jsx` | Pie con el significado de Leve, Moderado y Grave. |
| `src/assets/informe-img/` | Logo y dibujos de los vehículos (ver su `LEEME.md`). |
| `scripts/` | Generan los dibujos: `recortar-dibujos.mjs` y `vehiculos-3-ejes.mjs`. |

## 4. Reglas de negocio ya acordadas con Juan

**Observaciones automáticas** (desde el 16/11/2026):
- Cuando una medición sale L, M o G, se agrega la frase de defecto que le
  corresponde, con esa severidad. Cada fila dice si es automática o manual.
  "Regenerar" rehace solo las automáticas.
- Ovalidad, resistencia a la rodadura, luces auxiliares y alineación de
  faros tienen frases propias, nuevas.
- **Fuerza de frenado**: si las dos ruedas de un eje suman menos de 1 kN, va
  la frase "no cumplen con la fuerza mínima requerida (1 kN)" como Moderado.
  En motos nunca se agrega sola.
- Diferencia de frenado: el Leve arranca en 10 adelante y 12 atrás y en el
  freno de mano.
- Luces: intensidad 0 = lámpara quemada. Las luces se evalúan **de a pares**:
  una quemada es Leve, las dos es Moderado ("Ninguna luz … funciona").
- **Tercer eje** (camión y colectivo de 3 ejes): mismas reglas y **mismas
  frases que el eje trasero**. Si los dos ejes dan la misma frase, queda una
  sola, con la severidad más grave.

**Opciones por tipo de vehículo** (se vuelven a su valor inicial al cambiar
de tipo). Al cambiar una opción, o el tipo, con un .txt ya cargado, las
observaciones automáticas se rehacen solas; las manuales no se tocan. Esto es
así desde el 11/12/2026: antes había que tocar "Regenerar", y por eso un
camión con "No susp. ni Rueda frenada" seguía en Rechazado.
- **Camión y colectivo, "No susp. ni Rueda frenada"** (`bigTruck`): no
  califica la suspensión ni la resistencia a la rodadura (quedan A). La
  **ovalidad usa otros límites: Leve desde 60, Moderado desde 85, Grave desde
  95** (`brakeOvalCamionGrande`, `limiteOvalidad`). Sin la opción, la ovalidad
  común es 35 / 50 / 90.
- **Auto y camioneta, "Integral"** (`4x4`): solo descuenta la resistencia a
  la rodadura. Todo lo demás se califica igual.
- **Moto, 2 o 4 tiempos**: cambia el límite de HC, y con eso puede cambiar el
  resultado.
- Los renglones que una opción deja sin calificar se ven **en gris** en el
  informe, también impreso: franja gris sobre el renglón (`RenglonesBloqueados`
  en `FondoInforme.jsx`) y valor y nota apagados (clase `bloqueado`). La
  moto no bloquea nada: 2 o 4 tiempos solo cambia el límite de HC (desde el
  11/12/2026).

**Resultado automático**: un Grave → Rechazado; un Moderado → Condicional;
si no, Apto. Si el operador elige el resultado a mano, pasa a manual.

**Vigencia**:
- Particular: 2 años, o 1 año según la antigüedad.
- Casilla "Carga" (solo particular, en auto, camioneta y camión; hay autos
  de carga, sin asientos traseros): **siempre 1 año, nunca 2**, con
  cualquier antigüedad y aunque la patente no esté en la tabla.
  Se tilda a mano y arranca sin tildar también en Camión (así lo eligió Juan
  el 28/12/2026): el .txt no dice si es de carga.
- **Condicional particular que vuelve** (definido por Juan el 28/12/2026):
  - Dentro de los 60 días corridos (el día 60 incluido): es segunda revisión
    y, si sale Apto, la vigencia se cuenta desde la **primera**.
  - Después de los 60 días: es una **revisión nueva**. Paga de nuevo y todo se
    cuenta desde ese día (`PLAZO_CONDICIONAL` en `evaluaciones.js`).
  - En transporte de pasajeros (15 días) no se definió qué pasa después del
    plazo: la app no lo controla. Preguntar antes de tocarlo.
- **Vencimiento en domingo o feriado**: la fecha **no se modifica**. Solo se
  le avisa al cliente, en el pie del informe, que venga el día hábil anterior.
- Casilla "Plataforma (Uber, Cabify, Maxim)": 1 año si es 0 km, 6 meses si
  no (se elige a mano).
- Transporte de pasajeros: 3 meses hasta 10 años de antigüedad, 2 meses si
  es más viejo. Juan escribió "3 años / 2" y se tomó como meses, por los
  carteles viejos de la app: confirmarlo si vuelve a salir.
- Leyenda de Moderado en transporte de pasajeros: nueva inspección dentro de
  **15 días corridos, abonando el 50 % del valor de la revisión**. Las otras
  leyendas no cambian.

## 5. El .txt de la línea (lo aprendido a los golpes)

- **La planilla de códigos de CVA ("Ultimate2020") está mal.** Seguirla a
  ciegas le costó a Juan dos tardes de arreglos. Mandan
  `constantCollections.js` y los .txt reales. Por ejemplo, las luces son
  70002 a 70009, no 70010 a 70017 como dice la planilla.
- **Puestos de la línea**: 80001 a 80030, de a tres por puesto (fecha de
  ingreso, fecha de salida, operador).
  - Un puesto por el que el vehículo no pasó viene con **`1/1/0001
    00:00:00`**. No es una fecha: la app lo trata como vacío (años
    anteriores a 1990).
- **Segunda revisión**: cuando vuelve un Condicional, el software de CVA
  reescribe solo las fechas de los puestos que se repiten. El puesto 1
  conserva la fecha de la primera revisión, y el código 16002 viene vacío.
  - **Problema conocido**: un vehículo que empezó un día y terminó al
    siguiente (SFF-7733) se toma como segunda revisión.
  - **No se toca** hasta que Juan consulte con CVA si la línea puede llenar
    el 16002. Por eso existe el recuadro de paso por la línea, que marca en
    naranja los puestos de otro día.
- **3 ejes**: el código 10210 dice la cantidad de ejes; el tercer eje trae
  frenos y peso (`frenosEje_3`) pero **no suspensión**. La hoja de 3 ejes
  sale solo en camión y colectivo.
- Las patentes ya no llevan guion en el medio ("OMC542").

## 6. El informe en HTML (proyecto de diciembre 2026)

Antes, el fondo de cada informe era una imagen SVG con los textos
convertidos en dibujo, así que no se podía editar. Ahora la hoja es HTML.
Solo se reutilizan como imagen el **logo** y los **dibujos de los
vehículos**.

- La hoja está en las unidades del dibujo original (A4 en puntos, 595,28 ×
  841,89) y se escala a 698 px. Para pasar de unidades a px:
  **px ≈ 11 + unidades × 1,17256**.
- **Recuadro de la foto**: 16:9, porque las fotos son de 1920 × 1080, y del
  alto de la franja azul (`RECUADRO_FOTO` en `FondoInforme.jsx`). Antes era
  4:3 y bajaba hasta el renglón de la patente. La foto va dentro de la hoja
  y lo llena; sin foto dice "Foto del vehículo".
- **Rayas de los casilleros** (desde el 11/12/2026): van **fuera del lienzo
  escalado, en píxeles enteros** (`RayasDeCasilleros` en `FondoInforme.jsx`).
  Dentro del lienzo medían 0,6 px y el navegador a veces no las dibujaba.
  Son grises (50 %), de 1 px, y van **2 px debajo de la línea de base del
  número**; las calificaciones (A, L, M, G) quedan **1 px por encima de la
  raya** (`p > span` en `informeStyle.scss`). Si se mueve un valor, hay que
  mover su línea de base en `BASE_DE`.
- Las posiciones se midieron sobre el SVG viejo con `getBoundingClientRect`.
  `getBBox` no sirve, porque ignora el `transform` del propio elemento.
- **3 ejes**:
  - Aparece el bloque "TERCER EJE" y el eje trasero pasa a llamarse
    "SEGUNDO EJE".
  - El dibujo se alarga.
  - La alineación trasera y la tabla de observaciones bajan 120 unidades
    (140,71 px), así que en la hoja 1 entran menos observaciones.
  - La alineación sigue diciendo "ALINEACIÓN TRASERA". Si Juan la quiere
    distinta, preguntar.

**Rama de integración: `informe-html`.** Terminado: pasó a `main` con el PR #31 y se publicó el 11/12/2026.

| Paso | Qué hizo | PR |
|---|---|---|
| 1 | Logo y dibujos recortados | #24 (fue a `main` por error; no molesta) |
| 2 | Hoja en HTML | #25 |
| 2b | Hoja de la moto | #26 |
| 3 | Leyenda de transporte de pasajeros | #27 |
| 4 | 3 ejes | #28 |
| 5 | Recuadro de paso por la línea y este `CLAUDE.md` | #29 y #30 |

## 7. Pendientes (al 11/12/2026)

1. Que Juan pruebe una impresión real del informe nuevo.
2. Segunda revisión: esperar la respuesta de CVA sobre el código 16002.
3. Decidir si un 0 en la suspensión cuenta como "no se midió". En camiones
   la suspensión puede venir en 0 y hoy da "Ambos amortiguadores …
   defectuosos" (Moderado).
4. Ofrecidos a Juan, sin respuesta:
   - que el deploy se haga solo al mergear;
   - borrar las ramas viejas ya mergeadas.
