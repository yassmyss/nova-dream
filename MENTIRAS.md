# NOVA DREAM IV · El precio de mentir

La criatura 7 señala el norte y se dirige al sur. La 3, que también iba al sur, cambia de rumbo. ¿Quién se beneficia?

## Repite el encuentro

1. [Descarga el ZIP](https://github.com/yassmyss/nova-dream/archive/refs/heads/main.zip), extrae la carpeta completa y abre **mentiras.html**. Funciona sin conexión.
2. Con la semilla **2**, pulsa **Completar 12 000** y luego **Buscar desvío con ventaja**. La búsqueda vuelve al comienzo y encuentra la ronda 13 del grupo A.
3. Pulsa **Ver sin aviso**. Con la señal, la criatura 7 obtiene seis raciones y la 3 consigue dos. Sin ella, habrían compartido tres cada una. La repetición conserva la elección inicial y no modifica las rondas posteriores.
4. Cambia a B para comparar el mismo encuentro en el grupo de control. El deslizador permite revisar cualquier ronda ya generada. Los totales corresponden siempre al ensayo acumulado. Iniciar continúa desde la última ronda simulada.

**Guardar** descarga un JSON con la versión, semilla, número de rondas, grupo y posición seleccionada. **Abrir** reconstruye el ensayo de forma determinista. Guarda antes de cerrar o reiniciar. El CSV incluye los dos grupos. Las ubicaciones 0, 1 y 2 son norte, este y sur. El valor −1 indica silencio. beforeS y beforeR son las raciones sin aviso, afterS y afterR las reales, para emisor y receptor respectivamente.

## Diseño

Este experimento aislado mantiene doce individuos y cambia sus papeles al azar. No hay reproducción ni extinción. Las etapas anteriores siguen disponibles con sus propias copias y reglas.

- En cada ronda se sortean dos individuos distintos y se reparten seis, dos y cero raciones entre tres refugios. Quien emite conoce la distribución y va siempre al más rico. Puede señalar cualquiera de los tres como el mejor o guardar silencio. Las señales son gratuitas.
- El receptor inicializa su confianza en cada emisor al 75 %. Acierta por su cuenta el 60 % de las veces en promedio. Si hay aviso, lo sigue con la probabilidad que marca su confianza. Después conoce la distribución real, incluso si ignoró el aviso. La confianza nueva vale 0,85 veces la anterior más 0,15 si acertó el emisor.
- **A** aprende cuatro valores individuales según la acción de señalar el lugar más rico, el intermedio, el vacío o callar. Empiezan en cero. Explora al azar el 15 % de las veces y el resto escoge el mayor valor, desempatando al azar. El valor elegido se acerca un 12 % a las raciones propias obtenidas. No recibe puntos por mentir. **B** mantiene esos valores a cero, por lo que emite al azar. En ambos grupos se aprende a quién escuchar.
- Los grupos comparten sorteos por semilla. Un aviso falso señala un refugio que no es el más rico. Un desvío con ventaja exige además que el receptor cambie de destino, que gane comida el emisor y que pierda comida el receptor respecto al silencio en esa ronda. Este contraste local no reconstruye una historia alternativa completa.

## 30 pares de ensayos

[Resultados por bloques de 3000 rondas](senales.csv) · 30 semillas × 12 000 rondas × 2 grupos.

| Indicador | A · Aprendizaje | B · Azar |
| --- | ---: | ---: |
| Rondas | 360 000 | 360 000 |
| Avisos | 295 765 | 270 588 |
| Avisos falsos | 260 819 | 180 513 |
| Desvíos con ventaja | 23 698 | 40 429 |
| Desvíos con ventaja por ronda | 6,58 % | 11,23 % |
| Raciones obtenidas por quienes emitían o callaban | 1 569 156 | 1 593 066 |

En A hubo más avisos falsos y menos desvíos con ventaja. En las primeras 3000 rondas de cada semilla, el grupo A acumuló 10 446 desvíos con ventaja. En las últimas 3000, acumuló 4485. En un [segundo lote con confianza fija](fija.csv), repetimos las mismas semillas manteniendo la probabilidad de seguir un aviso en el 75 %. A consiguió 137 940 desvíos con ventaja (38,32 % de las rondas) y B consiguió 81 251 (22,57 %). Se invirtió el orden. En estas condiciones, aprender a desconfiar reduce los desvíos con ventaja. La comparación incluye también los cambios posteriores en el aprendizaje de quien emite. Este control adicional se ejecuta por consola.

La elección del refugio más rico por quien emite y el reparto a medias crean un incentivo para desviar a la otra criatura. El modelo permite aprender a explotar ese incentivo. No demuestra intención consciente ni que la mentira aparezca espontáneamente en cualquier ecosistema. Las rondas de una misma ejecución comparten memoria.

## Reproducción técnica

Con Node.js 24.24.0 desde la carpeta extraída, sin instalar dependencias:

```sh
node --test test.js *.test.js
node ensayo.js > replica.csv
node ensayo.js --fija > replica-fija.csv
```

[Motor](signals.js) · [Visor](panel.js) · [Pruebas](signals.test.js) · [Ejecución por lotes](ensayo.js)

## Archivo de experimentos

- [I · El precio de una señal](ORIGEN.md) en **origen.html**.
- [II · El nacimiento del otro](OTRO.md) en **otro.html**.
- [III · El dilema de la confianza](CONFIANZA.md) en **confianza.html**.
