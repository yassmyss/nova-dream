# NOVA DREAM III · El dilema de la confianza

¿Sobrevive mejor una población si puede recordar quién compartió energía con ella?

En el ciclo 1711 del ensayo 8 desapareció el último individuo del mundo A. Su gemelo B llegó al final del tercer año con seis supervivientes. En otras condiciones se invirtieron los papeles.

## Repite el ensayo

1. [Descarga el ZIP](https://github.com/yassmyss/nova-dream/archive/refs/heads/main.zip), extrae la carpeta completa y abre **confianza.html**. Funciona sin conexión.
2. Elige la semilla **8** y escasez **Severa · 1**. Pulsa **Aplicar y reiniciar** y después **Ir al ciclo 2400**. Mantén visible la pestaña. Puedes pausar y avanzar de ciclo en ciclo.
3. Alterna A y B. Selecciona una criatura para ver su peso heredado y sus últimos saldos. Prueba después la semilla **4** con **Sin depósitos · 0**. En ese caso B se extingue en el ciclo 1012 y A sobrevive al ensayo.
4. **Guardar mundos** descarga un JSON con ambas poblaciones, memorias, azar, crónicas y muestras. **Abrir mundos** restaura el ensayo en pausa. Guarda antes de cerrar o reiniciar. Puedes exportar también el CSV y las crónicas.

La cabecera da acceso a [I · El precio de una señal](ORIGEN.md) en **origen.html** y [II · El nacimiento del otro](OTRO.md) en **otro.html**. Las copias JSON de cada etapa se abren en su propia página.

## Qué se compara

Ambos mundos comienzan con 72 criaturas idénticas por pareja y la misma secuencia de depósitos. Conservan las [reglas de energía, reproducción, señales y aprendizaje de II](OTRO.md). En III ambos pueden dar dos unidades y reconocen candidatos a menos de tres celdas, incluso al otro lado de un borde.

- **A · Con historial.** Cada individuo lleva hasta 12 cuentas personales. Recibir suma uno y dar resta uno. El saldo se multiplica por 0,985 por cada ciclo transcurrido y se descarta tras 160 ciclos sin intercambio. Cada posible receptor obtiene una puntuación igual a `peso × tanh(saldo / 3) − distancia² / 9`. Gana la más alta. El peso inicial está entre −2 y 2 y puede variar hasta ±0,12 al heredarse dentro de esos límites. Los saldos no se heredan.
- **B · Por cercanía.** El sistema anota los intercambios, pero presenta saldo cero al organismo. Gana el vecino más cercano. En ambos grupos se desempata por orden de recorrido y la red todavía puede decidir no entregar nada.
- **Interpretación.** En A el saldo transformado del destinatario también entra en la red en lugar del indicador del último donante de II. Por eso se mide el efecto conjunto del historial sobre elección y comportamiento. El modelo no separa ambos mecanismos ni mide confianza psicológica.

«Con alternativas» cuenta cesiones con dos o más candidatos. «Más lejos» cuenta las que eligieron a alguien estrictamente más distante. Las devoluciones usan el mismo criterio de 80 ciclos de II. Las flechas muestran cesiones recientes entre supervivientes que no cruzan los bordes. El gráfico conserva en pantalla las últimas 240 muestras. El CSV incluye una muestra cada diez ciclos y la final.

## Resultados de tres años simulados

Cada año tiene cuatro estaciones de 200 ciclos. Las tres primeras aportan 10, 16 y 8 depósitos por ciclo. Solo se varía la cuarta. Los nutrientes acumulados permanecen disponibles incluso cuando no hay depósitos nuevos. Un mundo sin individuos no se repuebla.

| Depósitos por ciclo en escasez | Extinciones A | Extinciones B | Población final media A | Población final media B |
| --- | ---: | ---: | ---: | ---: |
| 3 | 0/10 | 0/10 | 45,2 | 46,0 |
| 1 | 1/10 | 0/10 | 23,1 | 40,3 |
| 0 | 3/10 | 2/10 | 11,4 | 15,3 |

[Datos de los 60 mundos](extinciones.csv). Las medias incluyen los ceros. Se repitieron las semillas 1 a 10 en los tres escenarios, por lo que las corridas de una misma semilla comparten parte de su historia. Seis extinciones en este conjunto no bastan para afirmar que recordar intercambios cause extinciones en general.

## Reproducción técnica

Con Node.js 24.24.0, desde la carpeta extraída y sin instalar paquetes:

```sh
node --test test.js social.test.js trust.test.js
node extinction.js 10 2400 > replica.csv
```

El primer argumento fija el número de semillas desde 1 y el segundo el máximo de ciclos. En el CSV, winter indica los depósitos por ciclo de escasez, choices las cesiones con alternativas, detours las dirigidas a alguien más lejano, minimum la menor población viva registrada, extinct la extinción (1 o 0) y time el último ciclo activo. La interfaz incluye además el reloj común cycle. Distintos motores de JavaScript pueden producir trayectorias distintas.

[Motor de II y III](social.js) · [Interfaz](lab.js) · [Ensayos](extinction.js) · [Pruebas de III](trust.test.js)
