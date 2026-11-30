# Firebird website concept

A concept redesign of the Firebird Brewing Co. website, published at
https://martyneast.co.uk/demos/firebird/ and described in
`src/content/projects/firebird-redesign.md`.

It is a concept only, not the official Firebird website. Every page shows a
notice saying so and asks search engines not to index it.

## Where things are

| Path | What it is |
| --- | --- |
| `demos/firebird/source/*.dc.html` | The page designs, exported from the Claude design canvas "Firebird Website Concept". |
| `demos/firebird/render.js` | The small renderer that fills in each page template, on top of Preact. |
| `demos/firebird/concept.css` | The concept notice at the top of every page. |
| `demos/firebird/fonts.css` | Self-hosted Bebas Neue, Josefin Sans and Barlow (Google Fonts, SIL Open Font License). |
| `scripts/build-firebird.mjs` | Turns the designs into the published pages. |
| `public/demos/firebird/` | The published demo. Built files: do not edit by hand. Images live in `img/`, fonts in `fonts/`. |

## Changing a page

1. Edit the design in `demos/firebird/source/` (or export it again from the canvas).
2. Run `npm run demo:firebird`.
3. Commit both the source and the rebuilt files under `public/demos/firebird/`.

The build fails if a design links to a page or image that does not exist.
