# NOVA DREAM II · El nacimiento del otro

¿Qué cambia cuando una criatura puede entregar parte de su energía a otra?

Dos poblaciones empiezan con los mismos 72 organismos. En **A** la red neuronal de cada individuo puede ordenar una cesión. En **B** se calcula la misma decisión pero se bloquea la transferencia. No hay recompensa por compartir. Ambas poblaciones se enfrentan a las mismas estaciones.

## Cómo observar el experimento

Descarga el [ZIP del repositorio](https://github.com/yassmyss/nova-dream/archive/refs/heads/main.zip), extrae la carpeta completa y abre **index.html**. La aplicación funciona sin conexión. Puedes volver al [primer experimento](ORIGEN.md) desde la cabecera o abriendo **origen.html**.

1. Prueba la semilla **2**. Pausa, elige una criatura y mira cuánto ha dado y recibido. Usa +1 ciclo para inspeccionar las flechas de intercambio. Las flechas solo se dibujan cuando ambos participantes sobreviven al ciclo y la conexión no cruza el borde.
2. Cambia de A a B sin detener el tiempo. El gráfico muestra las últimas 240 muestras, tomadas cada diez ciclos. La pestaña en segundo plano detiene el reloj.
3. Observa los ciclos 600 a 800. Al pasar del declive a la escasez, los depósitos de alimento por ciclo bajan de ocho a tres. La población puede sobrevivir, reducirse o desaparecer.
4. **Guardar mundos** pausa y descarga un JSON. **Abrir mundos** restaura ambos estados, sus generadores aleatorios, contadores, memoria, registro y muestras. Pulsa Iniciar para continuar. La velocidad, selección y pestaña visible son preferencias de la interfaz y quedan fuera de la copia. No hay guardado automático.
5. Descarga el CSV para analizar ambos mundos o la crónica para leer los hitos. Al reiniciar o cerrar se pierde lo que no hayas guardado.

## Reglas y límites

- Cada año dura 800 ciclos. Brote, abundancia, declive y escasez duran 200 cada uno, con 10, 16, 8 y 3 depósitos por ciclo. Cada celda almacena una ración de seis unidades. Las coordenadas se repiten entre A y B aunque la comida disponible cambia según el consumo.
- En una superficie de 96 × 60 con bordes conectados, cada criatura identifica a la más cercana a menos de tres celdas. La red recibe 13 entradas que incluyen alimento, energía, dos campos de señales, memoria interna, presencia y energía de la vecina, reconocimiento del último donante y una asociación aprendida.
- Seis salidas controlan velocidad, giro, señales azul y violeta, memoria y decisión de ceder. Cada señal cuesta 0,12 veces su intensidad. Cada celda conserva un 42 % de su señal y recibe el 11 % de cada vecino cardinal. No hay significados prefijados.
- Si la última salida supera 0,65 y hay más de dos unidades de energía, A puede transferir dos a su vecino. Las decisiones se toman antes de mover a nadie. En caso de varios donantes se recuerda al último procesado. Una devolución cuenta si el destinatario fue el último donante en los 80 ciclos previos. Puede haber varias devoluciones por un solo regalo. Dos cesiones simultáneas sin historia previa no cuentan como devoluciones.
- Cada organismo retiene el 97 % de su asociación anterior y suma el 3 % de la diferencia percibida entre señales, multiplicada por 1 al comer o por −0,1 si no come. Este aprendizaje sencillo puede influir en la siguiente decisión. Al dividirse con 84 unidades, la descendencia hereda la mitad del valor aprendido y 78 pesos con un 8 % de probabilidad individual de mutar. Los recuerdos de individuos no se heredan. La edad máxima es de 650 ciclos.
- La crónica registra estaciones, primeras cesiones y devoluciones, primera cesión entre linajes, cada 500 cesiones, récords de generación y extinciones. Es una selección de hitos. El CSV contiene contadores acumulados, no un registro de cada interacción.

## Tres años en veinte mundos

[Datos de la primera ejecución](estaciones.csv) con Node.js 24.24.0, semillas 1 a 10, 2400 ciclos. Para reproducirlos desde la carpeta del proyecto sin instalar paquetes adicionales:

```sh
node --test test.js social.test.js
node pares.js 10 2400 > replica.csv
```

| Semilla | Población A | Población B | Cesiones A | Devoluciones A |
| --- | ---: | ---: | ---: | ---: |
| 2 | 32 | 25 | 22 628 | 14 426 |
| 6 | 63 | 34 | 9 226 | 1 625 |
| 10 | 31 | 71 | 1 276 | 394 |

Al final de la última estación de escasez, A tenía más individuos en cinco pares, menos en cuatro y los mismos en uno. Las medias finales fueron 38,7 y 39,6. Este corte temporal y diez semillas no permiten concluir que compartir favorezca la supervivencia.

Los intercambios pueden repetirse por proximidad, parentesco o activación constante de una salida. Para estudiar reciprocidad sería útil repetir la prueba con las identidades recordadas barajadas, manteniendo la posibilidad de dar. El modelo no evalúa intenciones ni consciencia.

## Código

[Motor](social.js) · [Interfaz](lab.js) · [Dibujo compartido](view.js) · [Ensayos por lotes](pares.js) · [Pruebas de la segunda etapa](social.test.js)

En el CSV, gifts cuenta cesiones, cross las que cruzan linajes fundadores y returns las devoluciones. generation es el máximo histórico. En la descarga interactiva cycle es el reloj común y time se detiene si ese mundo se extingue. Para replicar trayectorias exactas conviene usar el mismo motor y versión de JavaScript.
