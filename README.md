# NOVA DREAM VII · El día que cambió el jardín

¿Qué hace una criatura cuando la evidencia contradice todo lo que sabe? Este laboratorio compara tres maneras de revisar una explicación y dos maneras de verificar los datos.

## Empieza por el caso 8

[Descarga el ZIP](https://github.com/yassmyss/nova-dream/archive/refs/heads/main.zip), extrae la carpeta completa y abre **index.html**. Funciona sin conexión.

1. Pulsa **Investigar el caso 8**. En la observación 17, las tres estrategias anticipan que la flor estará abierta. El sensor lo confirma. La flor está cerrada.
2. Cambia a **Repetir siempre**. Dos lecturas adicionales desmienten la primera. El dibujo representa el dato aceptado. El panel de realidad muestra el estado físico que ve quien evalúa.
3. Pulsa **Ver desenlace**. Con comprobación selectiva, C agota sus explicaciones en la observación 26 y termina con doce abstenciones. Al verificar siempre, identifica la regla nueva en la observación 27 y acierta los doce casos reservados. El coste pasa de 164 a 192 lecturas.
4. Prueba la semilla 17 con **Regla nueva**. En el protocolo selectivo C identifica provisionalmente una regla en la observación 21. Dos pasos después queda refutada. C amplía sus hipótesis y en la observación 30 encuentra una regla compatible.
5. Con **Fuera de alcance**, ni siquiera el repertorio ampliado puede explicar todos los datos. El deslizador permite revisar cada decisión y el CSV exporta ambos recorridos completos.

## Qué sabe cada estrategia

Las tres parten de la misma regla inicial, dada por conocida. Reciben los mismos datos dentro de cada protocolo. Se utilizan los seis factores de la [etapa VI](APRENDIZ.md). Las primeras doce observaciones pertenecen al jardín original. En la 13 puede cambiar la regla, sin avisar al algoritmo. Se exploran 52 configuraciones y se reservan otras doce para medir aciertos, errores y abstenciones. Los resultados de la reserva no intervienen en el aprendizaje.

- **A · Conserva.** Mantiene la explicación inicial, incluso si falla.
- **B · Revisa.** Ante la primera contradicción aceptada, vuelve a considerar las 452 reglas originales y conserva las compatibles con la evidencia desde ese momento.
- **C · Construye.** Si B se queda sin candidatas, C combina condiciones mediante «si ocurre esto, aplica una regla y, en caso contrario, otra». Al eliminar duplicados y explicaciones ya consideradas, aparecen 512 alternativas nuevas. Se conserva la evidencia desde la primera contradicción.

Cada estrategia predice por mayoría. Si hay empate o ninguna regla compatible, se abstiene. B y C no eliminan posteriormente un dato aceptado. Una sola lectura equivocada puede dejar fuera la regla real. El programa define la gramática para construir alternativas. No hay consciencia, convicciones humanas ni invención autónoma de un lenguaje.

## El coste de confirmar lo esperado

Cada once observaciones, empezando en la sexta, la primera lectura está invertida. En el protocolo selectivo se toman dos lecturas más si alguna estrategia discrepa del sensor o se abstiene. En el exhaustivo siempre se toman tres lecturas. Las dos adicionales son fiables por diseño. Se registra la mayoría. El coste es compartido por las tres estrategias. Cuando una de ellas deja de predecir, el protocolo selectivo verifica todas las observaciones siguientes.

Resultados de C en 100 semillas por escenario. Identificar significa aislar una regla que coincide con la realidad en las 64 combinaciones posibles, una condición más exigente que acertar los doce casos reservados.

| Escenario | Identificaciones al verificar si hay dudas | Lecturas medias | Identificaciones al verificar siempre | Lecturas |
| --- | ---: | ---: | ---: | ---: |
| Solo falla el sensor | 100/100 | 76 | 100/100 | 192 |
| Cambio a otra regla conocida | 98/100 | 147,68 | 100/100 | 192 |
| Regla condicional nueva | 85/100 | 163,74 | 100/100 | 192 |
| Regla fuera de alcance | 0/100 | 166,32 | 0/100 | 192 |

En el último escenario la flor se abre si está activo un número impar de cuatro factores. C termina absteniéndose en los doce casos de cada semilla con ambos protocolos. Verificar los datos no amplía por sí solo las explicaciones disponibles.

[Datos selectivos](crisis.csv) · [Datos exhaustivos](auditoria.csv). El segundo protocolo se añadió después de detectar errores en el primero y usa las mismas semillas. Es una comparación controlada dentro del modelo. Los resultados dependen del patrón de fallos y de que las réplicas sean fiables.

## Reproducción técnica

Con Node.js 24.24.0, desde la carpeta extraída y sin instalar dependencias:

```sh
node --test test.js *.test.js
node crisis.js > selectivo.csv
node crisis.js --todo > exhaustivo.csv
```

En los CSV de lotes, readings cuenta las lecturas compartidas por protocolo, reopened indica revisión, expanded indica ampliación, remaining cuenta reglas compatibles e identified indica identificación exacta. correct, abstain y wrong corresponden a los doce casos reservados. En la descarga del visor, mask codifica los factores con los valores 1, 2, 4, 8, 16 y 32. Los campos vacíos de prediction o rule indican abstención o ausencia de una explicación única.

[Motor](revision.js) · [Visor](change.js) · [Ensayos](crisis.js) · [Pruebas](revision.test.js)

## Archivo

- [I · El precio de una señal](ORIGEN.md) en **origen.html**.
- [II · El nacimiento del otro](OTRO.md) en **otro.html**.
- [III · El dilema de la confianza](CONFIANZA.md) en **confianza.html**.
- [IV · El precio de mentir](MENTIRAS.md) en **mentiras.html**.
- [V · ¿He vuelto?](RETORNO.md) en **retorno.html**.
- [VI · La primera pregunta](APRENDIZ.md) en **aprendiz.html**.
