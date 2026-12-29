# NOVA DREAM · El precio de una señal

En el mundo B nadie puede oír. Aun así, hay criaturas que gastan energía en emitir señales. ¿Qué conserva esa conducta cuando desaparece su posible utilidad social?

Este primer experimento de vida artificial deja que la selección actúe sobre una pequeña red neuronal recurrente. No hay puntos por emitir, colaborar ni sobrevivir. Solo los organismos que reúnen suficiente energía dejan descendencia.

## Entra en el laboratorio

En GitHub elige **Code → Download ZIP**, extrae la carpeta completa y abre **origen.html** en un navegador moderno. Funciona sin internet, servidor, cuentas ni instalación. Para acceder desde un servidor local también puedes ejecutar `python -m http.server 8000` y abrir http://localhost:8000/origen.html.

1. Empieza con la semilla 2. Pausa y avanza un ciclo. Los mundos todavía coinciden porque el campo estaba vacío.
2. Pulsa sobre una criatura. El círculo blanco marca el individuo observado. El color identifica su familia fundadora. Si muere, elige otro.
3. Alterna A y B. Ambos avanzan a la vez. «Señales» solo oculta o muestra el campo azul. Los puntos dorados son nutrientes.
4. Prueba la semilla 3 y descarga el CSV antes de reiniciar. La gráfica muestra hasta 240 muestras de diez en diez ciclos. La descarga conserva todas las muestras de esta sesión más el ciclo actual. Al ocultar la pestaña se detiene el reloj.

## Reglas del mundo

- Mapa de 96 × 60 celdas con bordes conectados. Hay 72 individuos fundadores, 960 depósitos iniciales de alimento y nueve depósitos por ciclo. Cada celda almacena como máximo una ración. Los dos mundos reciben depósitos en las mismas coordenadas.
- Cada organismo tiene 28 pesos. Sus cuatro neuronas calculan la tangente hiperbólica de una suma ponderada de siete entradas. Reciben un sesgo constante, energía normalizada, alimento frontal, diferencia lateral de alimento, señal frontal, diferencia lateral de señal y memoria anterior. Controlan velocidad, giro, emisión y memoria. No hay entrenamiento por gradiente.
- Cada ciclo difunde el campo anterior con peso 0,42 en la celda y 0,11 en cada vecino cardinal. Las emisiones nuevas se añaden después y se perciben a partir del ciclo siguiente. En B ambas entradas de señal permanecen a cero.
- Se sortea quién come primero. Moverse cuesta 0,19 + 0,23 × velocidad. Emitir cuesta 0,16 × intensidad. Comer aporta 6 unidades. Con 84 se reparte la energía a partes iguales entre progenitor y descendiente. Cada peso heredado tiene un 8 % de probabilidad de variar hasta ±0,5 dentro de los límites ±4.
- La muerte llega al agotar energía o cumplir 650 ciclos. No se repuebla un mundo extinto. En el CSV interactivo, cycle es el reloj común y time es el último ciclo activo de ese mundo.

## Primera corrida

Con Node.js 24, sin instalar paquetes, desde la raíz del proyecto:

```sh
node --test test.js
node experiment.js 10 3000 > replica.csv
```

El primer parámetro indica cuántas semillas consecutivas se prueban desde 1 y el segundo fija el límite de ciclos. [Resultados originales](resultados.csv) con Node.js 24.24.0. Las trayectorias pueden variar entre motores matemáticos. La emisión es la media instantánea del último ciclo sobre la población viva, incluidos los recién nacidos con emisión cero.

| Al final del ciclo 3000 | A · Con recepción | B · Sin recepción |
| --- | ---: | ---: |
| Población media de diez mundos | 125,1 | 122,8 |
| Emisión media en la semilla 2 | 0,554 | 0,215 |
| Emisión media en la semilla 3 | 0,046 | 0,639 |

La semilla 3 muestra por qué contar señales no basta. En B la emisión podría persistir por herencia junto a otros rasgos ventajosos. En A un organismo incluso puede seguir su propio rastro. Las poblaciones divergen y con ellas cambia el orden de las interacciones. Diez pares de mundos no prueban una ventaja general ni la aparición de un lenguaje.

El siguiente ensayo debería separar las señales propias de las ajenas y comparar un mismo grupo con señales intactas y con señales redistribuidas al azar. Así se podría estudiar cuánto importa su posición.

## Código

- [world.js](world.js) contiene las reglas y el generador pseudoaleatorio.
- [view.js](view.js) dibuja el hábitat sin modificar la simulación.
- [app.js](app.js) controla el tiempo, el microscopio, la comparación y la descarga.
- [experiment.js](experiment.js) ejecuta lotes sin interfaz. [test.js](test.js) comprueba las reglas.
