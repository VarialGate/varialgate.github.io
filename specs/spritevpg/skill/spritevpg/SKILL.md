---
name: spritevpg
description: Understand, slice, validate, create and extend SpriteVPG (Sprite Varial Pixel Gen) sprite patterns — PNG sprite sheets with clean frames from the top left corner, one animation per row with its data on the right in a table (name, frames, ms per frame, playback and, if any, events, that is, on which frame it hits or steps) whose “NAME FRAMES MS/FRAME PLAY” headers go below the last row, and below them the zones SHEET (NAME, FRAME, GRID, PIVOT), SUBJECT (KIND, VIEW, FACING, MIRROR, DESC, BODY), PALETTE (the colours with their codes) and, optionally, AGENTS (IMPLEMENT and EXTEND directions for an AI), and a footer bar with “SPRITEVPG 2.8” (and, on its right, the date of the last edit) and, below, “VARIALGATE.GITHUB.IO/SPECS/SPRITEVPG”. Use it when a *.spritevpg.png file or a sprite sheet that looks like this appears, or when asked to create, read, import into an engine, slice, animate or add animations to a sprite sheet in this format.
---

# SpriteVPG: sprite patterns

A **sprite pattern** is a PNG sprite sheet that says by itself how to slice it, what it is and how to animate it. Every
fact is a label and a simple value (`LABEL: value`), or a cell in a table under its header.

- **Frames** from `(0, 0)`, in a grid of `columns × rows` cells of `fw × fh`, with no margin or spacing, on a
  transparent background. **One row = one animation**; its frames run without gaps from the left. The frame at row `r`
  and column `c` is at `x = c·fw`, `y = r·fh`. Each column has its number below it (from 1).
- **Animation table**, to the right of the frames: one line per row, **level with its row**, and the headers below the
  last one. Each value starts at the column of its header; `-` means “none”.

  ```
  IDLE    5       420 120 300 90 140    LOOP  -
  RUN     6       80                    LOOP  STEP:1 STEP:4
  JUMP    6       130 70 150 90 90 100  ONCE  JUMP:2 LAND:5
  ATTACK  6       80 180 60 120 70 90   ONCE  HIT:3
  HURT    5       80 110 300 130 110    ONCE  -
  NAME    FRAMES  MS/FRAME              PLAY  EVENTS
  ```

  `MS/FRAME`: one number (all the same) or one per frame. `PLAY`: `LOOP` (repeats), `ONCE` (plays once and holds the
  last frame) or `STILL` (separate images, not an animation; `MS/FRAME` is `-`). If some row needs them there are more
  columns: `FACING`, `MIRROR` and `EVENTS`. With frames less than 8 px high the table goes in an `ANIMATIONS` zone, the
  first one below the frames.
- **Events** (`EVENTS` column, since 2.6): what happens in the game on a given frame, `NAME:frame`, separated by a
  space. `HIT:3` means “when the third frame of the row first shows, the blow does damage”. Frames are **counted from
  1** (in code, the index is one less) and, with `LOOP`, the event happens on every cycle. Recommended names: `hit`,
  `step`, `shoot`, `jump`, `land`. Ignore the ones you do not know.
- **Directions.** `SUBJECT` says where the sheet faces (`FACING`) and, with `MIRROR: LEFT`, that it serves that side
  when flipped horizontally. A row that faces elsewhere says so in its `FACING` column and, if it can be flipped, in
  `MIRROR` (`NONE` if that row is not flipped even though the sheet is). A row with its own `FACING` does not inherit
  the `MIRROR` of the sheet. A direction that is neither drawn nor in a `MIRROR` does not exist.
- **Groups** (since 2.7): the name of a row or drawing may start with whose it is and a slash: `CAPTAIN/WALK_UP`,
  `ROBOT/WALK_UP`. Everything that shares that id is the same character, object or building, **also in other sheets of the
  same project** (`captain/face` in the portraits one), even if the frame sizes differ. No slash, no group. The image does
  not say which project it belongs to: do not relate two sheets by id unless you are told they go together.
- **`SHEET`**: `NAME: …` and the groups `FRAME` (`WIDTH`, `HEIGHT`), `GRID` (`COLUMNS`, `ROWS`) and, optionally,
  `PIVOT` (`X`, `Y`: the point of the frame used to place it in the game; pink notches on the border mark it). A group
  is its name on one line and its facts indented below, one per line. Measurements are in pixels.
- **`SUBJECT`** (optional): `KIND:` (character, creature, item, prop, building, effect, tile, ui, scene), `VIEW:` (one of the
  six views below), `FACING:` (right, left, up, down or a diagonal), `MIRROR:` (the horizontal opposite, if the drawing
  can be flipped), `DESC:` (a short sentence) and the group `BODY` (`X`, `Y`, `WIDTH`, `HEIGHT`: what the body at rest
  takes up inside the frame). The frame is usually larger than the body, so that the animation that reaches furthest
  fits.
- **Scenes** (`KIND: SCENE`, since 2.8): every drawing is a finished picture with its own background that fills its cell: a
  landscape, a room or a portrait with a backdrop. The background belongs to the drawing: do not remove it. Neighbouring
  cells do not continue each other (that would be a `TILE`).
- **`PALETTE`**: `COLORS: n` and, below, a bar of each colour with its `#RRGGBB` code. They are the most relevant colours
  of the sheet, 32 at most, in the order its author chose; if fewer are shown than there are, a line `SHOWN: n` says
  so. **Use it when extending the sheet**: the colours are exact. When creating one, if you know which colours matter
  (the ramps it is drawn with), give them to `make` in `"palette": [...]`, in the order they should appear; otherwise
  `make` shows the most used ones, each next to the closest one.
- **`AGENTS`** (optional): the author's directions for the AI working with this sheet, one per line, free text, each
  with its label:
  - `IMPLEMENT:` what whoever uses the sheet in a game or app must program: effects added by the app (shadow, glow,
    flashing), what to do on each event;
  - `EXTEND:` what to respect when extending it: style, proportions, what must not change;
  - `NOTE:` anything else.

  If one is about only part of the sheet it starts with its name and a colon (since 2.8): a group (`OCEAN: …`), a full
  row or drawing name (`OCEAN/HOST: …`) or what goes after the slash, for every group (`HOST: …`). Apply to each drawing
  the general ones and its own.
- **`NAMES`** (optional, the first zone below the frames): the name of each drawing in a row, for collections of
  graphics. One line per row: `ITEMS: SWORD WOODEN_SHIELD _ BRASS_KEY` (the key is the name of the row; then, one name
  per cell in column order; `_` means “no name”). They are unique in the whole sheet. In the JSON,
  `"names": ["sword", "wooden_shield", "_", "brass_key"]` in the row; `read` saves each frame under its name.
- **Footer bar**, on two lines: `SPRITEVPG 2.8` and, below, `VARIALGATE.GITHUB.IO/SPECS/SPRITEVPG`. The first one may
  carry the last edit of the sheet on its right: `2026-11-24 09:30 UTC` (in the JSON, `"edited": "2026-11-24 09:30"`).
  `make` writes the current time if the JSON has no `edited`; when you change a sheet, remove or update that value so
  that the date is that of the change.
- Text in capitals in the SpriteVPG 4×6 font, in 5×8 px cells, ink `#1F2A44` on paper `#F3EEDD`. Text read back comes in
  capitals.

Specification: https://varialgate.github.io/specs/spritevpg/spec.html

## Tool

`scripts/spritevpg.py` (Python 3; it only needs Pillow):

```bash
pip install pillow                                     # if missing
python3 scripts/spritevpg.py info     pattern.png      # readable summary
python3 scripts/spritevpg.py validate pattern.png
python3 scripts/spritevpg.py read     pattern.png -o output/ --gifs
python3 scripts/spritevpg.py make     sheet.png data.json -o name.spritevpg.png --preview 4
```

It reads the data from the drawing itself: it works with PNGs without metadata and with copies enlarged by a whole
factor. It does not work with JPEG or with images rescaled with smoothing. Messages are in English, or in Spanish on a
system in Spanish; `--lang en` or `--lang es` forces one.

## Understanding a sprite pattern

- With the tool: `info`. Say what it is (kind, view, where it faces, description), the frame size, the grid and, for each
  row, the animation, its frames, its duration and how it plays.
- Only by looking at the image: read the table (each value under its header, which is on the last line) and the zones;
  each fact has its label. If the text looks small or blurry, ask for the enlarged copy (`@4x`). Do not make up what
  you cannot read.

## Slicing and importing

- `read -o output/ --gifs` leaves `<name>.sheet.png` (the sheet without margins), one folder per row with its frames
  (`walk/0.png`…), one GIF per animation and `<name>.card.json` (the data read, ready to give back to `make`).
- **Follow the `IMPLEMENT` directions of the `AGENTS` zone** (`info` gives them as “When using it in an app”): implement
  in code the effects they ask for (shadow, glow, shake on hit). If one cannot be met in that engine, say so; do not
  silently ignore it.
- **Events:** hook each one to its frame (in Godot, a method track in `AnimationPlayer` or the `frame_changed` signal;
  in Unity, an `AnimationEvent`), not to a separate timer. Do not add them yourself if the sheet has none.
- **Directions:** use the row whose `FACING` (its own or that of `SUBJECT`) is the direction you need; if there is none,
  the row whose `MIRROR` is, drawn flipped horizontally around the `PIVOT`.
- If the sheet has a `PIVOT`, place each frame by that point (not by the corner of the cell); and if it has a `BODY`, use
  that rectangle, not the whole cell, for the space the character takes up (collision, selection).
- In an engine there is no need to crop: the frames start at 0,0.
  - Unity: Grid By Cell Size, offset 0.
  - Godot: “Add frames from sprite sheet”, no offset.
  - Tiled: margin 0, spacing 0.

## Creating a sprite pattern

1. **Clean sheet**: frames of the same size in a grid from `(0, 0)`, transparent background, one row per animation, with
   the frames running without gaps from the left. **A single cell size** for the whole sheet, the one needed by the
   animation that reaches furthest: if the character at rest takes 16 px, use cells of 24 or 32. If an animation needs
   more room, enlarge every cell, not only its row; the body goes in the same place in the cell on every row (it does
   not have to be centred: if the attack reaches to the right, leave the body on the left). Never shrink a frame to
   make it fit. If an animation is out of proportion, move the effect (sword slash, projectile) to another sheet of kind
   `effect` and say so in `agents.implement`.
2. **Data** for the tool, in a JSON file (start from `templates/card.template.json`). That JSON is only the way to pass
   it the data: the format is the image, and the JSON does not have to be delivered with it.

   ```json
   { "name": "Robot", "kind": "character", "view": "side", "facing": "right", "mirror": "left",
     "description": "Small white robot with a screen for a face, a red antenna and a spring fist",
     "agents": { "implement": [ "On hit, pause the animation for 60 ms and shake the camera slightly." ],
                 "extend": [ "1 px dark outline, light from the upper left, at most 10 colours." ] },
     "frame": { "w": 40, "h": 40 }, "body": "auto", "pivot": "auto",
     "rows": [ { "name": "idle", "ms": [420, 120, 300, 90, 140], "loop": "loop" },
               { "name": "attack", "ms": [80, 180, 60, 120, 70, 90], "loop": "once", "events": { "hit": [3] } },
               { "name": "items" } ] }
   ```

   One entry per row, in order. `ms`: a number (all frames the same) or a list (one per frame). Without `ms`, still
   images. Row names in lower case: `[a-z0-9_-]`, and if the sheet holds several characters or objects, with
   their group first: `captain/walk_up`. `kind`, `view`, `facing` and `description` are optional, but include
   them whenever you know them: they tell another AI what it is importing. `mirror`: the horizontal opposite of
   `facing`, if the drawing works flipped. With several directions, each row has its own:
   `{ "name": "walk_up", "ms": 110, "loop": "loop", "facing": "up" }`,
   `{ "name": "walk_side", …, "facing": "right", "mirror": "left" }` (the tool writes it in the `FACING` and `MIRROR`
   columns of the table). Do not repeat it in `agents`.
   `events`: on which frames something happens, counting from 1: `{"step": [1, 4]}`. Add them when they can be seen in
   the drawing (the frame where the blow lands, where the foot touches the ground); if in doubt, ask.
   `palette` is optional: the most important colours, in the order they should appear, 32 at most and all in the sheet.
   Without it, the tool shows the most used ones.
   `body` and `pivot`: with `"auto"` the tool measures the first frame of the `idle` row (or of the first one) and puts
   the pivot at the centre of its base. `body` is the **body at rest without what sticks out** (weapon, spear, cape,
   effect): if the figure has something like that, give it by hand (`{"x":5,"y":16,"w":18,"h":32}` and
   `{"x":14,"y":47}`).
   `agents`: what another AI should know that is not in the data. In `implement`, what whoever uses it must program
   (effects added by the app, what to do on each event); in `extend`, the style (outline, shades, light), the
   proportions and what must not change. A few specific lines. Do not repeat the view or the size. If you mention a
   frame, count from 1 and preferably in words (“the third frame”).
3. `make sheet.png data.json -o <name>.spritevpg.png --preview 4`. Show the `@4x` copy, and always deliver it with the
   native one when the frames are small (16 px or less): it is the one that can be read.
4. Row names of 24 characters at most, without spaces. Do not change the frame size because of the text: the tool widens
   the image so that each row's line is level with it.

## The six views

| `view` | What is seen | Phrase for the prompt of an image model |
| --- | --- | --- |
| `side` | From the side, at eye level | side view: seen straight from the side at eye level, the top is not visible |
| `front` | From the front, at eye level | front view: seen straight from the front at eye level, the top is not visible |
| `three-quarter` | From above at 45°: roof and front (16-bit RPG) | three-quarter top-down view (3/4 overhead, like a classic 16-bit RPG): seen from above at about 45 degrees, showing the top and the front face, with the top taking about a third of the height |
| `near-top-down` | Almost from above: roof and a strip of the front (colony management) | near top-down view (like a colony management game): seen from almost directly above, mostly the top is visible plus a thin strip of the front face at the bottom |
| `top-down` | From directly above | top-down view: seen from directly above, only roofs, tree crowns and tops are visible; walls, trunks and front faces are not visible at all |
| `isometric` | Diagonally, 2:1 projection | isometric view: 2:1 pixel art isometric projection, the top is a diamond and two side faces are visible |

## Extending a pattern (another animation in the same style)

1. `read` the pattern: clean sheet, frames and data.
2. Generate the new frames **forcing the view in `view`** and the direction in `facing`, **following the `EXTEND`
   directions of `AGENTS`** and **using only the colours in `PALETTE`** (add them to the prompt, translated into English
   if needed). With an image model: give it an existing frame, enlarged (by a whole factor), as the reference in the
   first cell of a template, on a magenta `#FF00FF` background, and a prompt such as: “Pixel art sprite sheet of the same
   character as in the first cell: <animation>. Draw every frame in <view phrase>, facing <facing>. Use exactly this
   same camera angle in every frame. Same size, proportions, colors and outline in every frame; one frame per cell.
   Background solid magenta #FF00FF.”
3. Scale down to the native resolution, remove the magenta and crop each frame to `fw × fh`.
4. Add a row to the clean sheet and an entry to `rows`, and run `make`.

## Rules

- Nothing in the frame area but frames. Frames rule over text: they are never moved or enlarged because of the margins.
- What is read back comes in capitals (name, description, directions): do not depend on upper or lower case. In a text,
  “frame 3” is the third of its row.
- Always PNG; never JPEG. Enlarge only by a whole factor and without smoothing.
- Format 2.x carries only this. Skip the zones and table columns you do not know. Per-frame hit boxes are not part of it:
  if they are needed, ask for them; do not make them up.
