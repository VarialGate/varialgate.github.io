---
name: spritevpg
description: Entender, recortar, validar, generar y ampliar sprite patterns SpriteVPG (Sprite Varial Pixel Gen) — hojas de sprites PNG con los frames limpios desde la esquina de arriba a la izquierda, una animación por fila con sus datos a la derecha en una tabla (nombre, frames, ms por frame, reproducción y, si los hay, los eventos: en qué frame golpea o pisa) cuyas cabeceras «NAME FRAMES MS/FRAME PLAY» van debajo de la última fila, y debajo las zonas SHEET (NAME, FRAME, GRID, PIVOT), SUBJECT (KIND, VIEW, FACING, MIRROR, DESC, BODY), PALETTE (los colores con su código) y, opcionalmente, AGENTS (indicaciones IMPLEMENT y EXTEND para una IA), y una barra final con «SPRITEVPG 2.8» (y, a su derecha, la fecha de la última edición) y, debajo, «VARIALGATE.GITHUB.IO/SPECS/SPRITEVPG». Úsalo cuando aparezca un fichero *.spritevpg.png o una hoja de sprites con ese aspecto, o cuando se pida crear, leer, importar en un motor, recortar, animar o añadir animaciones a una hoja de sprites en este formato.
---

# SpriteVPG: sprite patterns

Un **sprite pattern** es una hoja de sprites PNG que dice ella misma cómo se corta, qué es y cómo se anima. Todo dato
es una etiqueta y un valor simple (`ETIQUETA: valor`), o una celda de una tabla bajo su cabecera.

- **Frames** desde `(0, 0)`, en rejilla de `columnas × filas` celdas de `fw × fh`, sin margen ni separación, con
  fondo transparente. **Una fila = una animación**; sus frames van seguidos desde la izquierda. El frame de la fila
  `r` y la columna `c` está en `x = c·fw`, `y = r·fh`. Bajo cada columna va su número (desde 1).
- **Tabla de animaciones**, a la derecha de los frames: una línea por fila, **a la altura de su fila**, y las
  cabeceras debajo de la última. Cada valor empieza en la columna de su cabecera; `-` es «no tiene».

  ```
  IDLE    5       420 120 300 90 140    LOOP  -
  RUN     6       80                    LOOP  STEP:1 STEP:4
  JUMP    6       130 70 150 90 90 100  ONCE  JUMP:2 LAND:5
  ATTACK  6       80 180 60 120 70 90   ONCE  HIT:3
  HURT    5       80 110 300 130 110    ONCE  -
  NAME    FRAMES  MS/FRAME              PLAY  EVENTS
  ```

  `MS/FRAME`: un número (todos igual) o uno por frame. `PLAY`: `LOOP` (en bucle), `ONCE` (una vez, se queda en el
  último frame) o `STILL` (imágenes sueltas, no una animación; `MS/FRAME` es `-`). Si alguna fila lo necesita hay
  más columnas: `FACING`, `MIRROR` y `EVENTS`. Con frames de menos de 8 px de alto la tabla va en una zona `ANIMATIONS`,
  la primera bajo los frames.
- **Eventos** (columna `EVENTS`, desde la 2.6): lo que pasa en el juego en un frame concreto, `NOMBRE:frame`, separados
  por un espacio. `HIT:3` es «al empezar a verse el tercer frame de la fila, el golpe hace daño». Los frames se
  cuentan **desde 1** (en código, el índice es uno menos) y, con `LOOP`, ocurre en cada vuelta. Nombres recomendados:
  `hit`, `step`, `shoot`, `jump`, `land`. Ignora los que no conozcas.
- **Direcciones.** `SUBJECT` dice hacia dónde mira la hoja (`FACING`) y, con `MIRROR: LEFT`, que volteada en
  horizontal sirve para ese lado. Una fila que mira a otro sitio lo dice en su columna `FACING`, y si se voltea, en
  `MIRROR` (`NONE` si esa fila no se voltea aunque la hoja sí). Una fila con `FACING` propio no hereda el `MIRROR` de
  la hoja. Una dirección que no está dibujada ni en un `MIRROR` no existe.
- **Grupos** (desde la 2.7): un nombre de fila o de dibujo puede llevar delante de quién es y una barra:
  `CAPTAIN/WALK_UP`, `ROBOT/WALK_UP`. Todo lo que comparte ese id es del mismo personaje, objeto o edificio, **también en
  otras hojas del mismo proyecto** (`captain/face` en la de retratos), aunque los frames midan distinto. Sin barra, no
  hay grupo. La imagen no dice de qué proyecto es: no relaciones dos hojas por su id si no te dicen que van juntas.
- **`SHEET`**: `NAME: …` y los grupos `FRAME` (`WIDTH`, `HEIGHT`), `GRID` (`COLUMNS`, `ROWS`) y, opcional, `PIVOT`
  (`X`, `Y`: el punto del frame por el que se coloca en el juego; lo marcan unas muescas rosas en el borde). Un grupo
  es su nombre en una línea y sus datos sangrados debajo, uno por línea. Las medidas van en píxeles.
- **`SUBJECT`** (opcional): `KIND:` (character, creature, item, prop, building, effect, tile, ui, scene), `VIEW:` (una de
  las seis vistas de abajo), `FACING:` (right, left, up, down o una diagonal), `MIRROR:` (la dirección contraria en
  horizontal, si el dibujo se puede voltear), `DESC:` (frase breve) y el grupo `BODY` (`X`, `Y`, `WIDTH`, `HEIGHT`: lo
  que ocupa el cuerpo quieto dentro del frame). El frame suele ser mayor que el cuerpo, para que quepa la animación
  que más se sale.
- **Escenas** (`KIND: SCENE`, desde la 2.8): cada dibujo es una imagen terminada, con su propio fondo, que llena su celda:
  un paisaje, un interior o un retrato con fondo. El fondo es del dibujo: no lo quites. Una celda no continúa en la de al
  lado (eso sería un `TILE`).
- **`PALETTE`**: `COLORS: n` y, debajo, una barra de cada color con su código `#RRGGBB`. Son los colores más
  relevantes de la hoja, 32 como mucho, en el orden que quiso su autor; si se enseñan menos de los que hay, una
  línea `SHOWN: n` lo avisa. **Úsala al ampliar la hoja**: son colores exactos. Al generar una, si sabes cuáles
  son los colores importantes (las rampas con las que está dibujada), dáselos a `make` en `"palette": [...]`, en
  el orden en que deben verse; si no, `make` enseña los más usados, cada uno junto al más parecido.
- **`AGENTS`** (opcional): las indicaciones del autor para la IA que trabaje con esta hoja, una por línea, texto
  libre, cada una con su etiqueta:
  - `IMPLEMENT:` qué debe programar quien use la hoja en un juego o una app: efectos que añade la
    aplicación (sombra, brillo, parpadeo), qué hacer cuando ocurre un evento;
  - `EXTEND:` qué respetar al ampliarla: estilo, proporciones, lo que no debe cambiar;
  - `NOTE:` cualquier otra cosa.

  Si una es solo de una parte de la hoja, empieza por su nombre y dos puntos (desde la 2.8): un grupo (`OCEAN: …`), el
  nombre completo de una fila o un dibujo (`OCEAN/HOST: …`) o lo que va tras la barra, para todos los grupos (`HOST: …`).
  A cada dibujo le tocan las generales y las suyas.
- **`NAMES`** (opcional, la primera zona bajo los frames): el nombre de cada dibujo de una fila, para colecciones
  de gráficos. Una línea por fila: `ITEMS: SWORD WOODEN_SHIELD _ BRASS_KEY` (la clave es el nombre de la fila;
  después, un nombre por celda en el orden de las columnas; `_` es «sin nombre»). Son únicos en toda la hoja. En
  el JSON, `"names": ["sword", "wooden_shield", "_", "brass_key"]` en la fila; `read` guarda cada frame con su
  nombre.
- **Barra final**, en dos líneas: `SPRITEVPG 2.8` y, debajo, `VARIALGATE.GITHUB.IO/SPECS/SPRITEVPG`. En la primera, a la derecha, puede ir la última edición de la hoja: `2026-11-24 09:30 UTC` (en el JSON, `"edited": "2026-11-24 09:30"`). `make` pone la hora actual si el JSON no trae `edited`; al modificar una hoja, quita o actualiza ese dato para que la fecha sea la del cambio.
- Texto en mayúsculas con la fuente SpriteVPG 4×6, en celdas de 5×8 px, tinta `#1F2A44` sobre papel `#F3EEDD`. Lo
  leído vuelve en mayúsculas.

Especificación: https://varialgate.github.io/specs/spritevpg/spec.html

## Herramienta

`scripts/spritevpg.py` (Python 3; solo necesita Pillow):

```bash
pip install pillow                                     # si falta
python3 scripts/spritevpg.py --lang es info     patron.png       # resumen legible
python3 scripts/spritevpg.py --lang es validate patron.png
python3 scripts/spritevpg.py --lang es read     patron.png -o salida/ --gifs
python3 scripts/spritevpg.py --lang es make     hoja.png datos.json -o nombre.spritevpg.png --preview 4
```

Lee los datos del propio dibujo: funciona con PNG sin metadatos y con copias ampliadas a escala entera. No funciona con
JPEG ni con imágenes reescaladas con suavizado. Los mensajes salen en inglés si no pones `--lang es` (o si el sistema no está en
español).

## Entender un sprite pattern

- Con herramienta: `info`. Di qué es (tipo, vista, hacia dónde mira, descripción), el tamaño de frame, la rejilla y,
  por fila, la animación, sus frames, su duración y cómo se reproduce.
- Solo mirando la imagen: lee la tabla (cada valor bajo su cabecera, que está en la última línea) y las zonas; cada dato lleva su etiqueta. Si la letra se ve pequeña o borrosa, pide la
  copia ampliada (`@4x`). No inventes lo que no puedas leer.

## Recortar e importar

- `read -o salida/ --gifs` deja `<nombre>.sheet.png` (la hoja sin márgenes), una carpeta por fila con sus frames
  (`walk/0.png`…), un GIF por animación y `<nombre>.card.json` (los datos leídos, listos para volver a pasárselos a
  `make`).
- **Sigue las indicaciones `IMPLEMENT` de la zona `AGENTS`** (las da `info` como «Al usarla en una app»): implementa en el
  código los efectos que pidan (sombra, brillo, sacudida al golpear). Si alguna no se puede cumplir en
  ese motor, dilo; no la ignores en silencio.
- **Eventos:** engancha cada uno a su frame (en Godot, una pista de método en `AnimationPlayer` o la señal
  `frame_changed`; en Unity, un `AnimationEvent`), no a un temporizador aparte. No los pongas tú si la hoja no los trae.
- **Direcciones:** usa la fila cuyo `FACING` (el suyo o el de `SUBJECT`) es la dirección que necesitas; si no hay,
  la fila cuyo `MIRROR` lo es, dibujada volteada en horizontal alrededor del `PIVOT`.
- Si la hoja lleva `PIVOT`, coloca cada frame por ese punto (no por la esquina de la celda); y si lleva `BODY`, usa
  ese rectángulo, no la celda entera, para lo que ocupa el personaje (colisión, selección).
- En un motor no hace falta recortar: los frames empiezan en 0,0.
  - Unity: Grid By Cell Size, offset 0.
  - Godot: «Añadir frames desde hoja», sin offset.
  - Tiled: margin 0, spacing 0.

## Generar un sprite pattern

1. **Hoja limpia**: frames del mismo tamaño en rejilla desde `(0, 0)`, fondo transparente, una fila por animación, con
   los frames seguidos desde la izquierda. **Un único tamaño de celda** para toda la hoja, el que pida la animación
   que más se sale: si el personaje quieto ocupa 16 px, usa celdas de 24 o 32. Si una animación necesita más sitio,
   agranda todas las celdas, no solo su fila; el cuerpo va en el mismo sitio de la celda en todas las filas (no hace
   falta centrarlo: si el ataque se sale por la derecha, deja el cuerpo a la izquierda). Nunca encojas un frame para
   que quepa. Si una animación es desproporcionada, saca el efecto (espadazo, proyectil) a otra hoja de tipo
   `effect` y dilo en `agents.implement`.
2. **Datos** para la herramienta, en un JSON (parte de `templates/card.template.json`). Ese JSON es solo la manera
   de pasarle los datos: el formato es la imagen, y no hay que entregarlo con ella.

   ```json
   { "name": "Robot", "kind": "character", "view": "side", "facing": "right", "mirror": "left",
     "description": "Robot blanco pequeño con una pantalla por cara, antena roja y un puño con muelle",
     "agents": { "implement": [ "En hit, parar la animación 60 ms y sacudir un poco la cámara." ],
                 "extend": [ "Contorno oscuro de 1 px, luz arriba a la izquierda, 10 colores como mucho." ] },
     "frame": { "w": 40, "h": 40 }, "body": "auto", "pivot": "auto",
     "rows": [ { "name": "idle", "ms": [420, 120, 300, 90, 140], "loop": "loop" },
               { "name": "attack", "ms": [80, 180, 60, 120, 70, 90], "loop": "once", "events": { "hit": [3] } },
               { "name": "items" } ] }
   ```

   Una entrada por fila, en orden. `ms`: un número (todos los frames igual) o una lista (uno por frame). Sin `ms`,
   imágenes sueltas. Nombres de fila en minúsculas: `[a-z0-9_-]`, y si la hoja reúne varios personajes u objetos,
   con su grupo delante: `captain/walk_up`. `kind`, `view`, `facing` y `description` son
   opcionales, pero ponlos siempre que los sepas: es lo que le dice a otra IA qué está importando. `mirror`: la
   dirección contraria en horizontal de `facing`, si el dibujo sirve volteado. Con varias direcciones, cada fila
   lleva la suya: `{ "name": "walk_up", "ms": 110, "loop": "loop", "facing": "up" }`,
   `{ "name": "walk_side", …, "facing": "right", "mirror": "left" }` (la herramienta lo escribe en las columnas `FACING` y
   `MIRROR` de la tabla). No lo repitas en `agents`.
   `events`: en qué frames pasa algo, contando desde 1: `{"step": [1, 4]}`. Ponlos cuando se vean en el dibujo (el
   frame en que el golpe llega, en el que apoya el pie); si dudas, pregúntalo.
   `palette` es opcional: los colores más importantes, en el orden en que deben verse, 32 como mucho y de la hoja. Sin
   ella, la herramienta enseña los más usados.
   `body` y `pivot`: con `"auto"` la herramienta mide el primer frame de la fila `idle` (o de la primera) y pone el
   apoyo en el centro de su base. `body` es el **cuerpo quieto sin lo que sobresale** (arma, lanza, capa, efecto): si
   la figura lleva algo así, dalo a mano (`{"x":5,"y":16,"w":18,"h":32}` y `{"x":14,"y":47}`).
   `agents`: lo que tendría que saber otra IA y no está en los datos. En `implement`, lo que debe programar quien
   la use (efectos que añade la aplicación, qué hacer cuando ocurre un evento); en `extend`, el estilo (contorno, tonos, luz),
   las proporciones y lo que no debe cambiar. Pocas líneas, concretas. No repitas la vista ni el tamaño. Si nombras
   un frame, cuenta desde 1 y mejor con palabras («el tercer frame»).
3. `make hoja.png datos.json -o <nombre>.spritevpg.png --preview 4`. Enseña la copia `@4x`, y entrégala siempre
   junto a la nativa cuando los frames son pequeños (16 px o menos): es la que se lee.
4. Nombres de fila de 24 caracteres como mucho, sin espacios. No cambies el tamaño de los frames por el texto: la
   herramienta ensancha la imagen para que la línea de cada fila quede a su altura.

## Las seis vistas

| `view` | Qué se ve | Frase para el prompt de un modelo de imagen |
| --- | --- | --- |
| `side` | De lado, a la altura de los ojos | side view: seen straight from the side at eye level, the top is not visible |
| `front` | De frente, a la altura de los ojos | front view: seen straight from the front at eye level, the top is not visible |
| `three-quarter` | Desde arriba a 45°: techo y fachada (RPG de 16 bits) | three-quarter top-down view (3/4 overhead, like a classic 16-bit RPG): seen from above at about 45 degrees, showing the top and the front face, with the top taking about a third of the height |
| `near-top-down` | Casi desde encima: techo y una franja de fachada (gestión de colonias) | near top-down view (like a colony management game): seen from almost directly above, mostly the top is visible plus a thin strip of the front face at the bottom |
| `top-down` | Desde arriba del todo | top-down view: seen from directly above, only roofs, tree crowns and tops are visible; walls, trunks and front faces are not visible at all |
| `isometric` | En diagonal, proyección 2:1 | isometric view: 2:1 pixel art isometric projection, the top is a diamond and two side faces are visible |

## Ampliar un patrón (otra animación con el mismo estilo)

1. `read` el patrón: hoja limpia, frames y datos.
2. Genera los frames nuevos **forzando la vista de `view`** y la dirección de `facing`, y **siguiendo las
   indicaciones `EXTEND` de `AGENTS`** y **usando solo los colores de `PALETTE`** (añádelas al prompt, traducidas al inglés si hace falta). Con un modelo de imagen:
   pásale un frame existente ampliado (a escala entera) como referencia en la primera celda de una plantilla, fondo
   magenta `#FF00FF`, y un prompt como: «Pixel art sprite sheet of the same character as in the first cell:
   <animación>. Draw every frame in <frase de la vista>, facing <facing>. Use exactly this same camera angle in every
   frame. Same size, proportions, colors and outline in every frame; one frame per cell. Background solid magenta
   #FF00FF.»
3. Reduce a la resolución nativa, quita el magenta y recorta cada frame a `fw × fh`.
4. Añade una fila a la hoja limpia y una entrada a `rows`, y `make`.

## Reglas

- Nada dentro de la zona de frames salvo frames. Los frames mandan sobre el texto: nunca se mueven ni se agrandan
  por los márgenes.
- Lo leído vuelve en mayúsculas (nombre, descripción, indicaciones): no dependas de mayúsculas y minúsculas. En un
  texto, «el frame 3» es el tercero de su fila.
- PNG siempre; nunca JPEG. Ampliar solo a escala entera y sin suavizado.
- El formato 2.x solo lleva esto. Sáltate las zonas y las columnas de la tabla que no conozcas. Las cajas de golpe por frame no forman parte: si
  hacen falta, pregúntalas; no las inventes.
