# Layerwake

**See how interfaces are built. Make them your own.**

Layerwake is a browser-based tool for designers and frontend developers. Capture one UI component, inspect the spacing, type and color decisions behind it, rebuild your own variant in a live preview, and export design tokens and clean starter code.

**Capture → Inspect → Rebuild → Export**

It runs entirely in the browser. There is no account, no server, no API key and no upload: a capture is a JSON file on your computer.

## Run the app

Node 24 is recommended (`.nvmrc` pins it). Node 20.9 or newer also works.

```bash
npm install
```

```bash
npm run dev
```

Then open <http://localhost:3000>.

| Route        | What it is                                                    |
| ------------ | ------------------------------------------------------------- |
| `/`          | Home, with a live sample, **Try demo** and **Import capture** |
| `/workspace` | The editor (add `?demo=1` to open the demo)                   |
| `/demo`      | An original demo card you can capture with the extension      |
| `/motion`    | Motion Gallery: 100 copyable React motion components          |

### Build for static hosting

```bash
npm run build
```

The static site is written to `out/`. Any static host can serve it.

## Install the capture extension

The extension is a small Manifest V3 extension for Chrome and other Chromium browsers (Edge, Brave, Arc). It asks only for `activeTab` and `scripting`, so it can touch a page only after you click its button on that tab.

```bash
npm run build:extension
```

1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Choose **Load unpacked** and select the `extension/dist` folder.
4. Pin **Layerwake Capture** to the toolbar.

## Walkthrough

1. Start the app and open `/demo`.
2. Click the Layerwake toolbar button, then **Capture component**.
3. Hover the weather card until the outline wraps it, then click. `↑` and `↓` move to the parent or first child, `Enter` picks, `Esc` cancels.
4. Read the capture summary and choose **Download Layerwake JSON**.
5. Open `/workspace` and drop the file on the page, or use **Import capture**.
6. Select `headline` in the layer tree. The same layer is outlined in the preview, and the inspector shows its measured values.
7. Select `root` and change **Corner radius**, or select `action` and change **Fill**. The preview updates as you type. **As measured** shows the original for comparison, and **Reset changes** undoes everything.
8. Switch **Rebuild width test** to **Compact** to see whether your variant overflows.
9. Open **Export**. Copy the CSS variables, download the tokens JSON, or download a self-contained HTML/CSS file and open it in a new tab.

No extension? **Try demo** loads a ready-made capture of the same card.

## What a capture contains

A capture describes one component at one viewport size. The full format is documented in [docs/layerwake/capture-format.md](docs/layerwake/capture-format.md).

| Included                                      | Never included                                  |
| --------------------------------------------- | ----------------------------------------------- |
| Viewport size, each layer's position and size | Page text, form values, attributes              |
| Generic tag names (`div`, `button`, `h2` …)   | The page address, links, image and font URLs    |
| An allowlist of computed styles               | Scripts, stylesheets, cookies, browsing history |
| The length of each piece of text              |                                                 |

Limits: 8 levels deep, 200 layers, 512 KB. A capture that hits a limit is trimmed, and both the extension and the app say so.

Imports are treated as untrusted. The app checks size, schema, structure and every style value against a narrow allowlist, rejects any value that could load a resource, renders with its own elements and structured styles, and escapes edited text in exports. The preview and the exports are generated from the same model, so they agree.

## Motion Gallery

`/motion` is a gallery of 100 small React motion components in eleven groups: text and typography, cards and depth, buttons and actions, navigation and overlays, layout and manipulation, status and feedback, scroll-driven, data and diagrams, inputs and controls, ambient and showcase, and finished patterns. Search covers names, purposes and keywords. Every entry has a live **Preview**, a **Code** tab with a copy button per file, and a link you can share (`/motion#toast-stack`). A link always lands on its card, even if a filter would hide it.

To use one in another React project:

1. Copy every file the Code tab lists into one folder: the component, its CSS, and any small helpers it needs (for example `use-pointer-drag.ts`). The component imports them itself.
2. Use it as the usage example shows. React 18 or newer and TypeScript are the only requirements; there is nothing else to install.
3. Restyle through the `--mg-*` custom properties in the CSS file.

Every component has a reduced-motion path. Previews mount only while their card is on screen, each preview is its own code chunk, and source listings load only when a Code tab opens. Continuous effects also stop in a hidden browser tab and offer Pause.

### How it is put together

```
components/motion/
  catalog.ts             names, categories, keywords and cues (searchable immediately)
  items/<slug>/          <slug>.tsx, <slug>.css and demo.tsx for each component
  shared/                helpers: playback, pointer drag, dismiss, menu keys, reduced motion
  loaders.generated.ts   lazy preview and source loaders (generated)
  sources/<slug>.json    what the Code tab shows (generated)
```

`npm run motion:sources` regenerates the last two from `items/` (it runs automatically before `dev` and `build`). Shared helpers are listed with every component that imports them, with their imports rewritten so the copied files work side by side. A unit test checks that the catalog, the folders and the generated listings agree, that slugs are unique, that Motion components import nothing but React and their own files, that every React UI component's npm packages are declared, and that the Motion collection has exactly 100 entries and the React UI collection 100.

To add a component, add `items/<slug>/` with the three files and an entry in `catalog.ts`, then raise `EXPECTED_TOTAL`.

### React UI collection

The gallery's second collection holds working UI patterns built with [Material UI](https://mui.com/material-ui/) and the free, MIT-licensed [MUI X Community](https://mui.com/x/introduction/licensing/) packages, plus Layerwake originals. Filter it with the collection switch and the Source menu, or open it directly at `/motion?collection=react-ui` (add `&source=mui` or `&source=original`). Each card says whether it is **Built with MUI** (with links to the MUI pages it builds on) or a **Layerwake original**.

- **Packages:** `@mui/material` 9.6, `@mui/x-data-grid`, `@mui/x-date-pickers`, `@mui/x-charts` and `@mui/x-tree-view` 9.19 (all Community, MIT), `@mui/icons-material`, `@emotion/react` and `@emotion/styled`, and `dayjs` for the date adapter. They work with React 18 and Next.js 15 as installed.
- **Copying:** each Code tab lists the exact `npm install` line for that entry (worked out from its imports), the theme provider and every helper it needs.
- **Theme:** `components/motion/shared/mui-theme.tsx` maps Layerwake's tokens to an MUI theme in both modes and follows `<html data-theme>`, so the site's theme switch restyles every example, including menus and popovers in portals. It also turns off transitions and ripples for reduced motion. Inside a gallery stage, dialogs, drawers and snackbars stay within that stage.
- **Loading:** MUI code loads only when a React UI preview comes into view. The home page and the top of the gallery load none.
- **Plan:** the planning IDs, slugs, substitutions and batch status are in `docs/react-ui/PLAN.md`.

`npm run verify:react-ui` checks every entry's main interaction in a browser, overlays across a theme switch, touch at phone width, lazy loading, and that every copied example type-checks in an isolated project and runs on its own.

## Color and theme

Layerwake has two themes, dark and light, with black, white and neutral grays. The accent follows the same idea in both: the highest-contrast ink. In dark that is snow white with near-black labels; in light it is ink black with white labels. Every app-owned color is a token at the top of `app/layerwake.css`, in one dark set (the default) and one light set that `<html data-theme='light'>` switches on.

| Token                            | Dark                              | Light                             | Use                                                       |
| -------------------------------- | --------------------------------- | --------------------------------- | --------------------------------------------------------- |
| `--lw-canvas`                    | `#080808`                         | `#F5F5F5`                         | Page and workspace background                             |
| `--lw-surface`                   | `#121212`                         | `#FFFFFF`                         | Cards, panels, menus, overlays                            |
| `--lw-raised` / `--lw-raised-2`  | `#1B1B1B` / `#262626`             | `#F0F0F0` / `#E6E6E6`             | Hover, nested panels, code panes                          |
| `--lw-text` / `-2` / `-3`        | `#FFFFFF` / `#B8B8B8` / `#8F8F8F` | `#0A0A0A` / `#404040` / `#666666` | Primary, secondary, tertiary text                         |
| `--lw-line` / `--lw-line-strong` | `#303030` / `#474747`             | `#E0E0E0` / `#C2C2C2`             | Dividers and control outlines                             |
| `--lw-accent` / `--lw-on-accent` | `#EAF2FB` / `#080808`             | `#111111` / `#FFFFFF`             | Primary buttons and selected fills, and the label on them |
| `--lw-accent-text`               | `#DCE9F7`                         | `#0A0A0A`                         | Links, focus rings and active indicators                  |

Every text pairing clears 4.5:1 in both themes. Accent marks actions and selection only. Error and warning states use shape and wording instead of a second hue: errors get a solid outline and a round "!" mark, warnings a dashed outline and a triangle. To change the accent (to a blue, say), change `--lw-accent`, `--lw-accent-hover`, `--lw-accent-pressed`, `--lw-on-accent`, `--lw-accent-text`, `--lw-accent-soft` and `--lw-focus` in each set.

Gallery components take the same palette as defaults through `--mg-*` custom properties (`--mg-accent`, `--mg-accent-text`, `--mg-text`, `--mg-raised`, `--mg-line` and so on), so a copied component can be re-themed without editing its CSS. Gallery preview stages stay dark in both themes (`.lw-island-dark`), because the components were designed against a dark stage. Imported captures keep their own measured colors in both themes, and so does the built-in demo capture.

### The theme switch

The sun/moon button is in the header of the home, gallery and demo pages and in the workspace toolbar. It reveals the new theme as a circle growing from the button, across the whole document.

- **It reuses a gallery component.** The Motion Gallery's Theme Transition Panel (starred "Used in this site") has two parts. The panel confines the circle to its own box. `ThemeToggle` runs the same circle over the whole page, using the View Transitions API where it exists. Both take their geometry, duration and easing from `components/motion/shared/circle-reveal.ts`. The panel's Code tab shows the panel, the site integration (`usage-site.tsx`) and every file they need.
- **One state.** `<html data-theme>` is the source of truth, read by every control on every route through `createSiteTheme` (`components/layerwake/theme.ts`). Nothing remounts when it changes.
- **Remembered.** An explicit choice is saved in `localStorage` under `layerwake.theme` and followed across open tabs. First-time visitors get dark. A tiny script in `<head>` applies the saved theme before the first paint, and also sets `<meta name="theme-color">`.
- **Fallbacks.** Without the View Transitions API, or with reduced motion, the theme switches at once. If storage is blocked the switch still works for the session. Fast repeated clicks run in order and the last one wins.

`npm run verify:theme` exercises all of this in a browser.

## Scrollbars

Layerwake restyles the browser's real scrollbars with CSS (`app/layerwake.css`): a snow-white thumb on a near-black track in dark, an ink thumb on a pale track in light, and a quieter neutral thumb in code panes. Firefox and overlay-scrollbar systems get `scrollbar-color`, which keeps the system's auto-hide behavior. Systems with always-visible scrollbars also get a rounded thumb with hover and active states through `::-webkit-scrollbar`. Forced-colors mode is left alone, and captured component previews and exported HTML keep their own scrollbars.

## Commands

| Command                    | What it does                                                                                                                                                                                                                   |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run dev`              | Start the app locally                                                                                                                                                                                                          |
| `npm run build`            | Build the static site into `out/`                                                                                                                                                                                              |
| `npm run build:extension`  | Build the extension into `extension/dist`                                                                                                                                                                                      |
| `npm test`                 | Unit tests for capture validation, the CSS allowlist and export escaping                                                                                                                                                       |
| `npm run typecheck`        | TypeScript check                                                                                                                                                                                                               |
| `npm run lint`             | ESLint                                                                                                                                                                                                                         |
| `npm run verify:layerwake` | Browser run of the whole loop against `out/` (needs Playwright, see below)                                                                                                                                                     |
| `npm run verify:motion`    | Browser run of the Motion Gallery and scrollbars: every preview and code tab, a primary interaction for each component added after the first 24, reduced motion, mobile, and building all 100 copied examples outside the repo |
| `npm run verify:theme`     | Browser run of the site-wide theme switch: the circle's origin and size, saved choice and first paint, tab sync, reduced motion and failing transitions, rapid clicks, and edits surviving a switch                            |
| `npm run verify:react-ui`  | Browser run of the React UI collection: each entry's main interaction, overlays across a theme switch, phone touch, lazy loading, and copied examples type-checked and run outside the repo                                    |
| `npm run motion:sources`   | Regenerate the gallery's source listing (add `-- --check` to verify)                                                                                                                                                           |
| `npm run demo:capture`     | Regenerate the bundled demo capture from the live demo page                                                                                                                                                                    |

The browser scripts need Playwright, which is not a project dependency:

```bash
npm i --no-save playwright && npx playwright install chromium
```

## Where things live

```
app/                      routes (/, /workspace, /demo) and layerwake.css (CSS custom properties)
components/layerwake/     workspace, tree, inspector, preview renderer, export panel
components/motion/        Motion Gallery page, registry, shared helpers and the components in items/
lib/layerwake/
  schema.ts               capture format, limits and tag allowlist
  css-values.ts           the CSS property and value allowlist
  validate.ts             import validation
  collect.ts              DOM capture (used by the extension)
  model.ts                normalized component model, layout rules, tokens
  export.ts               CSS variables, tokens JSON, HTML/CSS
extension/                Manifest V3 extension (popup + picker)
docs/layerwake/           capture format reference
```

## Known limitations

- One component, one viewport. A capture cannot tell which values were authored as fixed, fluid or responsive, so the rebuild is an approximation. The width test exercises the rebuild, not the source page.
- Flex, grid and block stacks are rebuilt. Tables, `display: contents`, floats and sticky positioning are simplified, and absolute positioning is pinned to its measured offset. Each case is flagged in the preview and on the layer.
- Grid columns are rebuilt as proportional `fr` tracks. Grid rows, named areas and auto-placement details are not captured.
- Not captured: pseudo-elements, transforms, transitions, filters, hover and focus states, media queries, shadow DOM content and frame content.
- Images, SVGs, video, canvas and frames become striped placeholder slots. Form controls become empty boxes. Background images are dropped; gradients are kept.
- Text is replaced by neutral placeholder copy of similar length, so wrapping can differ slightly from the source. Fonts are referenced by name only and are never downloaded.
- Editing works on tokens. A spacing or color value shared by several layers changes everywhere it is used; the inspector shows how many layers share it.
- Chromium browsers only. The extension cannot run on browser pages, the extension store or built-in viewers.
- Out of scope for this release: screenshot analysis, full-page reconstruction, crawling a URL, accounts, cloud projects and framework-specific code export.

## Contribution ideas

Good first changes, roughly from small to large:

- Add a property to the allowlist (for example `text-shadow` or `aspect-ratio`): one validator in `css-values.ts`, one declaration in `model.ts`, one test.
- Improve inferred names in `nameNodes` (for example, detect avatars or dividers).
- Capture `::before` and `::after` as extra layers.
- Add per-layer overrides so a shared token can be split.
- Add syntax highlighting to the code view.
- Support dark canvas backgrounds in the preview for light-on-dark components.

Please keep the privacy rule intact: a capture must never contain page copy, attributes or URLs. See [CONTRIBUTING.md](CONTRIBUTING.md) for the repository's general workflow.

## License and attribution

[MIT](LICENCE.md).

Layerwake was built on top of a fork of [Motion-Primitives](https://github.com/ibelick/motion-primitives) by ibelick, which is MIT licensed. Its site pages and components have been removed, but the project setup and Git history descend from it, so the original copyright notice in `LICENCE.md` is kept.

The React UI collection depends on [Material UI](https://github.com/mui/material-ui) and [MUI X](https://github.com/mui/mui-x) Community packages (MIT, © Call-Em-All and MUI contributors). They are used as packages through their public APIs; no MUI source is copied into this repository. Several entries follow composition patterns shown in MUI's documentation (for example the transfer list and grouped autocomplete), credited on each card through its documentation links. Date handling uses [Day.js](https://github.com/iamkun/dayjs) (MIT).
