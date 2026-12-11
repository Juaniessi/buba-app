# Dibujos del informe

## Los que se usan hoy (se van a reemplazar)

`informe-auto.svg`, `informe-camioneta.svg`, `informe-camion.svg`,
`informe-minibus.svg` e `informe-moto.svg` son el fondo completo del informe de
cada tipo de vehículo: encabezado, recuadros, títulos, el dibujo del vehículo y
la tabla de referencias. **Todo el texto está convertido en curvas**, así que
no se puede editar. Los valores del .txt se ubican encima, en posiciones fijas
(ver `src/styles/informeStyle.scss`).

El plan es rearmar el informe en HTML, con todos los textos editables. De estos
dibujos solo se reutilizan el logo y el vehículo de cada tipo, que están
recortados en los archivos de abajo.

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
