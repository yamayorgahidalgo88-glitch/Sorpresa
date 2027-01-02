# Islas Brisalma: arquitectura y plan

Juego original de refugio de animales: construir, rescatar, criar, explorar y repoblar. **No es una copia de Wonder Zoo**: comparte género y sistemas, pero el nombre, el mundo, los personajes, la historia, el arte, los mapas, la música y los números son propios.

## 1. Tecnología

| Opción | A favor | En contra |
|---|---|---|
| Unity + C# | Editor visual, tiendas de recursos, buen soporte móvil | Aquí no hay editor: no se podría compilar, abrir ni probar nada de lo que se escriba |
| **Web 3D (three.js) + envoltorio Android/iOS** | Se prueba de verdad en cada cambio, se juega desde un enlace, misma base que GREVOS | Menos herramientas visuales; hay que vigilar el rendimiento |

Elegida: web 3D. Las reglas (`src/systems`, `src/data`) no dependen del 3D, así que se podrían pasar a Unity sin rediseñarlas.

## 2. Capas

```
blender/   generadores de modelos: animales (musculatura, piel, pelaje, esqueleto, animaciones), personas, edificios, entorno y buggy
assets/    lo que sale de blender/ (.glb compactos)
data/      especies, edificios, misiones, islas (solo datos: añadir contenido = añadir una entrada)
core/      estado guardable, guardado, eventos
systems/   sim (reglas y dinero), visitors (visitas), animalAI (conducta), expedition (islas)   -> sin 3D, se prueban con Node
render/    mesh (modelador), animals, props, world (refugio: escena, cámara, dedos), wild (islas de expedición), glb (lector)
audio/     música y efectos sintetizados
ui/        iconos, pantallas y trip (mandos de la expedición)
main.js    une todo y lleva el bucle
```

- La interfaz **nunca** cambia el estado: llama a una acción de `sim`, que comprueba, cobra y responde `{ok}` o `{err}`. Por eso no se puede cobrar dos veces ni quedarse a medias.
- `sim` avisa por eventos; el 3D, el sonido y la interfaz reaccionan.
- **Tiempo:** el juego tiene reloj propio que solo suma. Al volver se calcula lo que pasó fuera (hasta 3 días). Atrasar la hora del móvil no da ni quita nada.
- **Guardado:** dos copias alternas con suma de control; si una se estropea se usa la otra. Se guarda cada 10 s, tras cada acción y al salir. Hay código para llevar la partida a otro dispositivo.

## 3. Qué se sabe del juego que sirve de inspiración

| Mecánica | Estado | Fuente |
|---|---|---|
| Conducir un jeep por zonas y rescatar animales de un furtivo | Confirmada | [Gamezebo](https://www.gamezebo.com/reviews/wonder-zoo-review/), [Pocket Gamer](https://www.pocketgamer.com/wonder-zoo-animal-rescue/) |
| Cebos de pago que aseguran la captura | Confirmada | [Gamezebo](https://www.gamezebo.com/reviews/wonder-zoo-review/) |
| Monedas al recoger de edificios y recintos, y por misiones | Confirmada | [Guía de Gamezebo](https://www.gamezebo.com/walkthroughs/wonder-zoo-walkthrough/) |
| Cruces con criaturas legendarias, dinosaurios y viaje a la prehistoria, repoblar zonas y guardianes | Confirmada en el texto de la tienda | [AppFollow](https://apps.appfollow.io/android/wonder-zoo-animal-rescue-game/com.gameloft.android.ANMP.GloftZRHM?country=gr) |
| Combustible, tres tipos de ayudante, cuatro animales por recinto, siete mapas, helicóptero con cajas, corazones sociales | **Sin verificar**: salen de tu encargo; no encontré fuente | |

Sirve para entender el género. Lo confirmado no se copia tal cual: cada sistema tiene aquí su propia versión.

## 4. Cómo se hace cada sistema

| Sistema | En Islas Brisalma | 3D | Animación | IA | Servidor |
|---|---|---|---|---|---|
| Construcción | Cuadrícula de 40×40, 25 parcelas, fantasma verde/rojo, mover, girar, guardar, vender | Sí | Sí | | |
| Animales | Un modelo por especie; pasean, comen, duermen, se bañan y juegan | Sí | Sí | Sí | |
| Hábitats | Por **plazas**: 6, 8 o 10 según nivel; cada especie ocupa 1, 2 o 3 | Sí | | | |
| Visitantes | Sed, hambre, caprichos y animal favorito; buscan camino y valoran | Sí | Sí | Sí | |
| Rescate | Avisos por radio; el globo correo trae la caja | Sí | Sí | | |
| Expediciones | Buggy anfibio con batería; seguir rastros, no asustar, cebos; **ganarse la confianza** en vez de una tirada suelta | Sí | Sí | Sí | |
| Equipo | Rastreo, cuidado y exploración; tres personas con nivel | Sí | | | |
| Cría | Nido del faro, espera, herencia de rasgos; cruces con criaturas de leyenda propias | Sí | Sí | | |
| Dinosaurios | La **Marea Antigua**: un reloj de mareas abre islas de otra época | Sí | Sí | Sí | |
| Repoblación | Soltar familias en su isla; la población crece y despierta a su guardián | Sí | Sí | | |
| Cajas y premios | El globo suelta cajas; premio diario | Sí | Sí | | |
| Social | Perfil, vecinos y visitas con partida simulada; interfaz `SocialApi` lista para un servidor real | | | | Sí, para gente real |

## 5. Etapas

Cada etapa se da por buena solo si pasan sus pruebas de reglas y una partida automática con dedos.

1. **Base (HECHA):** escena, cámara, controles, construcción, animales, visitantes, economía, rescates por globo, 19 misiones, niveles, álbum, sonido, guardado.
2. **Expediciones (HECHA con 4 islas):** buggy, huellas, miedo, confianza, cebos, batería, equipo, cajas perdidas. Faltan tres islas, que llegan con las especies de la etapa 7.
3. **Cría y cruces (HECHA con 3 criaturas):** nido con hasta 3 parejas a la vez, tres dones heredables, cruces cuya probabilidad sube con cada fallo, cuaderno de combinaciones y 4 misiones. Las otras tres criaturas llegan en la etapa 7.
4. **Repoblación (HECHA con 4 guardianes):** soltar parejas en su isla, población que arraiga con 4 y crece hasta 30 (también con el juego cerrado), guardián que despierta con 12 de cada especie, bendición de 3 niveles, regalo cada 8 horas, fauna libre visible en las expediciones y 4 misiones. **Ojo para la etapa 5:** al jugador simulado le sobran monedas al final (unas 326.000); la Marea Antigua debe darles uso.
5. **Marea Antigua:** islas prehistóricas, dinosaurios, hábitats y misiones.
6. **Premios y social:** cajas, premio diario, objetos, perfil, vecinos simulados, expediciones en pareja.
7. **Contenido:** 40 especies o más, más edificios y adornos, historia completa de Madame Ortiga.
8. **Móvil:** app de Android sin conexión, pruebas en móviles reales, ahorro de batería; después iOS.

### Cómo se añade
- **Isla:** una entrada en `data/islands.js` (relieve, colores, vegetación, especies). La misma función `height` sirve para las reglas y para el 3D.
- **Persona:** ficha en `blender/personas.py` y `blender/personas.sh carpeta`. Todas comparten esqueleto y animaciones.
- **Edificio:** función en `blender/edificios.py`, `blender/edificios.sh carpeta nombre`, su nombre en `MODELS` de `render/props.js` y entrada en `data/buildings.js`.
- **Entorno** (vallas, rocas, orillas, comederos, caminos, muelle, barca): función en `blender/entorno.py` y su nombre en `PIEZAS`; `blender/entorno.sh carpeta`. Todas comparten textura y `envGeo` las junta en una sola malla.
- **Guardián:** modelo como un animal más y entrada en `data/guardians.js`; su bendición se aplica con `sim.blessing(isla)`.
- **Cruce:** entrada en `data/crosses.js` y especie con `legend: true`.
- **Animal:** función en `blender/especies.py`, `blender/hacer.sh carpeta especie`, entrada en `data/species.js` y otra en `WILD` (qué le gusta, lo asustadizo que es, lo que corre).

## 6. Cuándo está completo

- Funcionan los 12 sistemas de la tabla 4 y se alimentan entre sí: expedición → refugio → cría → repoblación → guardián.
- Siete islas jugables y al menos una prehistórica.
- 40 especies con modelo y andares propios, y 6 criaturas de leyenda.
- Historia con final y más de 80 misiones.
- Ningún botón sin función ni pantalla vacía (lo comprueba la prueba automática).
- Se puede acabar sin pagar (lo comprueba el jugador simulado).
- Se juega sin conexión y a 30 imágenes por segundo en un móvil de gama media.

## 7. Cómo se prueba

- `npm test`: reglas y un jugador simulado que completa todas las misiones.
- `npm run e2e`: partida con dedos en un móvil simulado, con capturas.
- `npm start`: abre el juego en `localhost:8123`.
