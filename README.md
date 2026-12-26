# Amanda Huang's portfolio

Plain HTML, CSS and JavaScript. There is nothing to install or build.

**Preview:** open `site/index.html` in a browser.
**Publish:** push to `main`. GitHub puts the `site` folder live automatically.

## Where to edit
| To change | Open |
|---|---|
| Projects, featured picks (`FEATURED`), groups and links | `site/data.js` |
| All-work page | `site/work.html` |
| Bag items: hover labels, position, size, tilt | `ITEMS` at the top of `site/bag.js` |
| Keychain charms | `site/charms.js` (pictures are `site/img/charm-*.webp`; each group in `site/data.js` names its charm) |
| Intro and contact text | `site/index.html` |
| About Me draft with the draggable keychain (not linked from the menu yet) | `site/me.html` |
| Resume | Replace `site/resume.pdf`, and `site/img/resume.webp` (the preview phones show) |
| Fonts and colors | `site/site.css` (font link is in `site/index.html`) |

## Swapping in your own photos
Save a cutout with a transparent background over the file of the same name in `site/img`.
Most items have two versions: `book-x.webp` is the blue X-ray, `book.webp` is the color shown on hover.
`phone.webp` and `bag.webp` have only one.

## Before going live
- Optional: swap the earphones' built-in loop for a real song (see the note above `tune` in `site/bag.js`).

`parked/` holds code that is not on the site right now (the rotating 3D bag).
