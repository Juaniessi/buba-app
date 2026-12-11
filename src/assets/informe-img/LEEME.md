# Dibujos del informe

## Los dibujos originales (ya no los usa la app)

`informe-auto.svg`, `informe-camioneta.svg`, `informe-camion.svg`,
`informe-minibus.svg` e `informe-moto.svg` eran el fondo completo del informe de
cada tipo de vehículo, con **todo el texto convertido en curvas** (no se podía
editar). Desde el informe en HTML, la hoja la dibuja
`src/components/main/FondoInforme.jsx` y los textos están en
`src/components/main/textosInforme.js`.

Estos archivos quedan solo como fuente de los recortes de abajo y como
referencia de cómo era la hoja (las medidas de FondoInforme.jsx salen de acá).

## Recortes (paso 1 del informe en HTML)

| Archivo | Sale de | Qué es |
|---|---|---|
| `logo-bubatec.svg` | `informe-auto.svg` (es igual en los 5) | Logo de Bubatec, en blanco: va sobre la franja azul. |
| `vehiculo-auto.svg` | `informe-auto.svg` | Auto visto desde arriba. |
| `vehiculo-camioneta.svg` | `informe-camioneta.svg` | Camioneta. |
| `vehiculo-camion.svg` | `informe-camion.svg` | Camión. |
| `vehiculo-colectivo.svg` | `informe-minibus.svg` | Colectivo. |
| `vehiculo-moto.svg` | `informe-moto.svg` | Moto. |

Son copias exactas de las curvas del dibujo original, con sus colores, sin las
líneas del fondo que los cruzaban. Se comparó cada uno contra el original.

Se generan con `node scripts/recortar-dibujos.mjs` (desde la carpeta del
proyecto). Si algún día cambia un dibujo original, hay que volver a medir los
grupos y los recuadros que figuran en ese script.

## Camión y colectivo de 3 ejes

`vehiculo-camion-3ejes.svg` y `vehiculo-colectivo-3ejes.svg` son los de 2 ejes
alargados lo que ocupa el bloque del tercer eje en la hoja (`ALTO_TERCER_EJE`,
en `src/components/main/tresEjes.js`). No se cortan ni se pegan pedazos: todo lo
que está debajo de un corte baja, así la caja del camión y la carrocería del
colectivo quedan más largas, enteras y sin uniones. Al colectivo se le agregan
dos ventanillas de cada lado, del mismo tamaño que las originales. Se generan con
`node scripts/vehiculos-3-ejes.mjs`; si cambia ese alto, hay que volver a
correrlo.
