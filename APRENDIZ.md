# NOVA DREAM VI · La primera pregunta

«¿Se abrirá la flor con viento y calor, pero sin luz ni lluvia ni niebla ni sonido?»

Es la primera pregunta de la semilla 17. El programa la construye al elegir un fenómeno y una combinación de condiciones. Su objetivo es descubrir las reglas de un jardín con un máximo de 30 observaciones.

## Visita el jardín

[Descarga el ZIP](https://github.com/yassmyss/nova-dream/archive/refs/heads/main.zip), extrae la carpeta completa y abre **aprendiz.html**. Funciona sin conexión.

1. Deja la semilla 17. El grupo A muestra la pregunta que ha elegido y cuántas reglas predicen cada respuesta. Las dos frases bajo la barra son ejemplos de reglas rivales.
2. Pulsa **Hacer la prueba**. Solo se observa el fenómeno marcado. La ilustración es decorativa, los demás elementos no revelan información. **Siguiente pregunta** muestra la decisión posterior.
3. Cambia al grupo B en el mismo paso o mueve el deslizador para revisar el cuaderno. **Ver desenlace** lleva al final de las dos investigaciones. El panel indica cuántas pruebas necesitó cada grupo.
4. Pulsa **Mostrar reglas reales** para contrastar las conclusiones. En esta semilla, A predice correctamente 36 de 36 casos reservados y B acierta 29.
5. Para volver a una sesión, introduce su semilla, pulsa **Nuevo mundo** y selecciona el paso. La descarga CSV incluye los recorridos completos, incluso si estás revisando una pregunta anterior.

## Cómo se construye una pregunta

Hay seis factores binarios, luz, lluvia, viento, calor, niebla y sonido. El motor genera 452 reglas distintas combinando de una a tres condiciones presentes o ausentes mediante «y» u «o». Para cada semilla se escoge una regla por fenómeno. Una prueba fija los seis factores y permite observar solo la flor, la laguna o las luciérnagas.

De las 64 configuraciones, 52 se pueden probar y 12 quedan ocultas para evaluar predicciones sobre los tres fenómenos. El evaluador conoce las respuestas de estos 36 casos. La función que decide las preguntas solo recibe las configuraciones disponibles, su memoria de hipótesis y un generador de desempates. El marcador y las soluciones reveladas en pantalla no intervienen en el aprendizaje.

- **A · Por información.** Para cada prueba posible calcula qué proporción de las reglas aún compatibles daría un sí. Elige la que maximiza la entropía binaria de esa respuesta. Una división del 50 % frente al 50 % aporta un bit de información esperada. Si ninguna prueba distingue hipótesis, se detiene.
- **B · Al azar.** Elige al azar entre las pruebas disponibles. Puede elegir preguntas cuya respuesta ya sea unánime.
- **Ambos** descartan las reglas contradichas, evitan repetir pruebas y dejan de investigar fenómenos resueltos. Cuando una investigación termina pronto, se conserva su última predicción para las comparaciones posteriores.

La estructura de las preguntas, los fenómenos y el criterio de selección están programados. La combinación concreta se calcula durante el ensayo. El agente puede adaptar su investigación pero no inventa conceptos ni decide sus propios objetivos. Una curiosidad reproducible es que invertir todas las respuestas puede conservar el recorrido. La gramática incluye la regla opuesta a cada hipótesis, así que los tamaños de las dos ramas se intercambian sin modificar la información esperada.

## Resultados en cien jardines

[Datos por semilla y presupuesto](preguntas.csv). Cada porcentaje resume 3600 predicciones, con medio acierto cuando hay empate. Se emplean las mismas semillas 1 a 100 y las mismas reservas para ambas estrategias.

| Pruebas disponibles | A · Información | B · Azar |
| ---: | ---: | ---: |
| 0 | 50,00 % | 50,00 % |
| 10 | 82,11 % | 79,89 % |
| 20 | 92,89 % | 85,40 % |
| 30 | 98,76 % | 88,29 % |

Con 30 pruebas A identificó de forma única las tres reglas en 66 mundos. B no lo consiguió en ninguno. Es posible acertar los casos reservados aun conservando varias explicaciones. Esta ventaja se midió en un entorno determinista cuyas reglas están incluidas en la gramática. No permite extrapolar a fenómenos reales con ruido o causas desconocidas.

## Reproducción técnica

Con Node.js 24.24.0, desde la carpeta extraída y sin instalar dependencias:

```sh
node --test test.js *.test.js
node preguntas.js > replica.csv
```

En los resultados, used indica las pruebas consumidas, identified los fenómenos con una única regla compatible y brier el error cuadrático medio de las probabilidades, donde menos es mejor. En el CSV del visor, mask codifica los factores en el orden indicado con valores 1, 2, 4, 8, 16 y 32. Se suman los presentes. yes y no cuentan reglas antes de observar. Las tres columnas de fenómenos indican las reglas restantes después de la respuesta.

[Motor](inquiry.js) · [Visor](questions.js) · [Ilustración](garden.js) · [Ensayos](preguntas.js) · [Pruebas](inquiry.test.js)

## Archivo

- [I · El precio de una señal](ORIGEN.md) en **origen.html**.
- [II · El nacimiento del otro](OTRO.md) en **otro.html**.
- [III · El dilema de la confianza](CONFIANZA.md) en **confianza.html**.
- [IV · El precio de mentir](MENTIRAS.md) en **mentiras.html**.
- [V · ¿He vuelto?](RETORNO.md) en **retorno.html**.
