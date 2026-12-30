# Assets

Every font, model, texture and sound on the site, with its source and license. Add a row before adding a file.

## Fonts

Latin subsets in `src/assets/fonts`, with their license texts.

| Asset | Source URL | License | Used where |
|---|---|---|---|
| Cinzel 600 | https://www.npmjs.com/package/@fontsource/cinzel | SIL OFL 1.1 | Headings, labels |
| Cinzel Decorative 700 | https://www.npmjs.com/package/@fontsource/cinzel-decorative | SIL OFL 1.1 | Main title only |
| EB Garamond 400, 400 italic, 600 | https://www.npmjs.com/package/@fontsource/eb-garamond | SIL OFL 1.1 | Body text |

## Sounds

All in `public/audio`, trimmed, adjusted in volume and converted to mono MP3.

| Asset | Source URL | License | Used where |
|---|---|---|---|
| `hover` (wood_02), `click` (lock_02), `parchment` (book_03), `seal-crack` (stones_04), `fire` (spell_fire_03) | https://opengameart.org/content/80-cc0-rpg-sfx by rubberduck | CC0 | Buttons, panels, seals, opening |
| `wind` | Made with ffmpeg from filtered noise | Original | Flights between kingdoms |
| `sword` (seax-unsheathe-02) | https://opengameart.org/content/fantasy-weapons-and-apparel-sfx-library | CC0 | Travel button |
| `strike` (metal_02 from the RPG pack, mixed with the first drum hit) | https://opengameart.org/content/80-cc0-rpg-sfx and https://opengameart.org/content/horde-war-drums-loop | CC0 | Opening: letters of the name |
| `drums` (first 4 seconds) | https://opengameart.org/content/horde-war-drums-loop by William Hector | CC0 | Chapter card, opening |
| `raven` (6.5 to 8.9 s) | https://commons.wikimedia.org/wiki/File:Yellowstone_sound_library_-_Common_Raven_-_001.mp3 by NPS/David Restivo | Public domain (US National Park Service) | Toast, start of a flight |
| `realm` music (first 94 s, made into a loop) | https://opengameart.org/content/medieval-exploration by RandomMind | CC0 | Background music |

## Graphics

| Asset | Source URL | License | Used where |
|---|---|---|---|
| Lantern sigil | Drawn in code (`src/ui/Sigil.jsx`, `public/favicon.svg`) | Original | Title screen, HUD, toasts, tab icon |
| Parchment map and kingdom icons | Drawn in code (`src/ui/RealmMap.jsx`, `src/lib/icons.js`) | Original | `/realm` in 2D, banners, kingdom pages |
| War table: hall, land, seven landmarks, banners, raven, gates, clouds | Built in code (`src/scenes/realm`), no model files | Original | `/realm` in 3D |
| Kingdom landscapes and episode shields | Drawn in code (`src/ui/Vista.jsx`, `src/ui/SigilArt.jsx`) | Original | `/kingdom/...` |
| README texts and their pictures | https://github.com/failuresoul, pictures load from raw.githubusercontent.com | The site owner's own repositories | Episode pages |
| Opening scene: table, letter, candle, map, towers, snow, embers | Built in code (`src/scenes`), sigil in `public/textures/sigil.svg` | Original | `/` |
| Parchment, iron and cloth textures | SVG noise, saved as tiles in `src/assets/textures` | Original | Panels, buttons, HUD, footer |
| Wax seal, icons, quill and lantern cursors | Drawn in code (`src/ui`, `src/styles/tokens.css`) | Original | Interface |
| Preview image and README animation | Made from this site (`public/og.png`, `docs/journey.gif`) | Original | Link previews, README |
