# NOVA DREAM V · ¿He vuelto?

Un camino circular y una sucesión de paisajes idénticos pueden producir exactamente las mismas observaciones. ¿Qué tendría que hacer una criatura para distinguirlos?

Este laboratorio explora una parte de una pregunta más amplia sobre los límites de lo que se puede averiguar desde dentro de un mundo. La criatura recibe dos datos por paso, un símbolo y la presencia o ausencia de una marca. No recibe el mapa, el tipo de camino ni su longitud.

## El error de la semilla 17

[Descarga el ZIP](https://github.com/yassmyss/nova-dream/archive/refs/heads/main.zip), extrae la carpeta completa y abre **retorno.html**. Funciona sin conexión.

1. Deja la semilla 17, la ruta 1 y el camino A. Selecciona **1 · Rápida**, pulsa **Reiniciar** y después **Ver desenlace**. Tres símbolos iguales bastan para que la criatura proponga un período de un paso y se equivoque.
2. Cambia a **8 · Prudente**, reinicia y pulsa **Siguiente hallazgo** varias veces. La predicción falla en la lectura 4. En la 56 reconoce dos bloques de 28 y deja una marca. En la 84 vuelve a verla.
3. Cambia al camino B. Los símbolos son idénticos. Esta vez falta la marca. Compara los dictámenes con el control **Sin dejar marcas**.
4. Activa **Mostrar la estructura** para contrastar la conclusión con el entorno real. En C puedes avanzar hasta las 256 lecturas. El CSV incluye los seis recorridos completos de la configuración activa, incluso si detienes la reproducción.

La luz blanca identifica el símbolo actual. Un rombo dorado encima de una casilla indica escritura o presencia de una marca. Las dos rutas son secuencias independientes para cada semilla. Cada camino deja de avanzar cuando llega a su conclusión. Las opciones se aplican al reiniciar.

## Qué está programado y qué se infiere

El entorno genera cinco símbolos posibles. En A el camino se cierra tras 9 a 32 celdas. En B la misma decoración se repite sobre celdas distintas. En C se generan símbolos pseudoaleatorios sin imponer un período dentro del recorrido. Las marcas son persistentes, locales y no se copian.

El algoritmo de exploración es deliberadamente sencillo. Avanza en una dirección. Busca el período más corto que explique toda su memoria desde el inicio y exige al menos dos bloques completos. Cuando encuentra un candidato, puede marcar la celda. Predice cada símbolo siguiente antes de observarlo. Una discrepancia descarta la propuesta. Al completar un bloque de predicciones y alcanzar el mínimo exigido, comprueba la marca.

El período y el momento de la prueba se calculan a partir de las observaciones. El repertorio de hipótesis, el uso de marcas y las reglas de decisión los diseñamos de antemano. Las frases del cuaderno son descripciones de esos pasos. El agente no inventa el método ni tiene acceso al código de su entorno.

## El efecto de esperar antes de concluir

En el [primer lote](recorridos.csv), semillas 1–100, ocho de los 200 anillos se confundieron con paisajes repetidos. Tras ver esos errores, aumentamos el umbral a ocho predicciones y comparamos ambas reglas en otras 100 semillas, con dos rutas por semilla. Cada fila resume 200 recorridos con marcas.

| Entorno · semillas 101–200 | [Regla rápida](reserva.csv) | [Regla prudente](prudente.csv) |
| --- | --- | --- |
| Anillo | 194 retornos, 6 paisajes repetidos | 200 retornos |
| Paisaje repetido | 200 paisajes repetidos | 200 paisajes repetidos |
| Camino aleatorio | 194 sin conclusión, 6 paisajes repetidos | 200 sin conclusión |

Sin marcas, A y B producen el mismo historial de símbolos y quedan indistinguibles. Hay una limitación adicional. Cuando un patrón corto aparece por casualidad, la ausencia de marca no descarta que exista un anillo más largo. El umbral prudente reduce ese problema en la muestra, sin garantizar que siempre funcione.

Recuperar una marca aporta evidencia de retorno si se respetan las reglas de persistencia y localidad. Si el entorno copiara las marcas junto al paisaje, la prueba perdería su capacidad de distinguir ambos casos. Nada aquí demuestra que se pueda detectar una simulación desde dentro ni que exista consciencia.

## Reproducción

Con Node.js 24.24.0, sin instalar paquetes:

```sh
node --test test.js *.test.js
node recorrer.js > lote-inicial.csv
node recorrer.js --reserva > lote-rapido.csv
node recorrer.js --reserva --prudente > lote-prudente.csv
```

En los CSV de lotes, axis 0 y 1 corresponden a rutas 1 y 2. active indica si se permiten marcas. size es la longitud del bloque del entorno cuando existe. period es el período estimado. hits cuenta las predicciones acertadas de la última hipótesis y rejections las hipótesis descartadas. Los resultados return, copy, ambiguous y unknown representan retorno probable, paisaje repetido, origen incierto y ausencia de conclusión.

[Motor](horizon.js) · [Visor](viewer.js) · [Pruebas](horizon.test.js) · [Ensayos](recorrer.js)

## Experimentos anteriores

- [I · El precio de una señal](ORIGEN.md) en **origen.html**.
- [II · El nacimiento del otro](OTRO.md) en **otro.html**.
- [III · El dilema de la confianza](CONFIANZA.md) en **confianza.html**.
- [IV · El precio de mentir](MENTIRAS.md) en **mentiras.html**.
