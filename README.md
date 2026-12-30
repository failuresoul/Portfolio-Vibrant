# The Lantern Crown

Portfolio of Nurul Absar Shadik, built as a 3D medieval realm where every kingdom holds real projects or papers. The plain version is at https://shadikwebsite.netlify.app.

![Skipping through the opening, picking a kingdom on the map, flying there and opening its page](docs/journey.gif)

## Controls

| Action | Mouse and keyboard | Touch | Gamepad |
|---|---|---|---|
| Move over the map | Drag, or WASD and arrow keys | Drag with one finger | Left stick |
| Zoom | Wheel, `+` and `-` | Pinch | |
| Turn | Right-drag, `Q` and `E` | | |
| Pick a kingdom | Click, or `Tab` | Tap | A |
| Travel there | Travel button, or `Enter` | Travel button | A again |
| Close or go back | `Esc` closes panels | Close button | B |
| List of all pages | "All places" in the top bar | same | Start |

Skip buttons are on screen during every cutscene, and `Esc` also skips the opening. Sound is off until you turn it on. Visitors without WebGL 2, with reduced motion, data saving or little memory get a parchment map with the same pages.

## Local development

Needs Node 22.

```sh
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run lint` | Checks the code with oxlint |
| `npm test` | Unit tests (vitest) |
| `npm run build` | Builds to `dist` and writes one HTML file per page. Lists missing facts as `TODO` |
| `npm run test:e2e` | Browser test of the finished build. Uses your installed Chrome |
| `npm run content:sync` | Copies the content from the professional site in `../Portfolio`, or from a path you pass |

## How the content works

- `content/realm.config.json` belongs to this site: kingdoms, map positions, colors, lore, quests and demo links.
- Every other file in `content/` comes from the professional site. Edit it there and run `npm run content:sync`, because the sync overwrites it.
- A value that starts with `TODO` never reaches the browser. The page leaves it out, and the build prints it.
- `src/lib/realm.js` joins these files into one object during the build. Pages import it from `src/lib/content.js`.

### Add an episode

1. Add the project or paper on the professional site and run `npm run content:sync`.
2. Put its `slug` (project) or `id` (paper) into `projects` or `publications` of one kingdom in `content/realm.config.json`.
3. Run `npm test`. It fails if something belongs to no kingdom or to two.

### Add a kingdom

1. Add an entry to `kingdoms` in `content/realm.config.json` with `id`, `name`, `plain`, `season`, `lore`, `color`, `icon`, `position` (0 to 100 on both axes), `projects` and `publications`.
2. For a new `icon`, draw it in `src/lib/icons.js` and build its landmark in `src/scenes/realm/landmarks.js`.
3. Change the number of kingdoms and seasons in `tests/realm.test.js`.

## Where things are

| Path | Holds |
|---|---|
| `src/pages` | One file per page |
| `src/ui` | Parchment, HUD, map and other interface parts |
| `src/scenes` | 3D: the opening, and the war table in `realm/` |
| `src/store/useGame.js` | Progress and settings, saved in the browser |
| `scripts` | Content loading, sync and prerendering |

## Deploy

Netlify builds the `main` branch with the settings in `netlify.toml`. For a new Netlify site:

1. Import the repository. No build settings or environment variables are needed.
2. Turn on form detection under Forms, then deploy again. The contact form is called `raven-post`.
3. Add an email notification for that form, so messages reach your inbox.

Netlify passes the site's address to the build, which uses it for canonical links, `sitemap.xml` and the preview image. Files in `public/audio` and `public/textures` are cached for a year: give a changed file a new name.

## Assets

Sources and licenses of every font, sound and graphic are in [ASSETS.md](ASSETS.md).
