/*
 * Real photo samples for "Too many to count!".
 *
 * Make an entry with tools/annotate.html (open it in a browser, load a photo,
 * tap every plankton, then copy the text it gives you and paste it in the list
 * below). Put the photo itself in images/scenes/ and add its licence to
 * images/CREDITS.md.
 *
 * Each entry looks like:
 * {
 *   name: "North Sea net sample",
 *   image: "images/scenes/north-sea-01.jpg",   // path from the repo root
 *   width: 1600, height: 1067,                   // photo size in pixels
 *   items: [ { x: 120, y: 340, r: 25, type: "copepod" }, ... ]
 * }
 * `type` can be any id from data/plankton-types.js, or "plankton" if you
 * don't want to name it, or "other" for things that are not plankton.
 *
 * While this list is empty the activity uses drawn samples only.
 */
window.PLANKTON_SCENES = [
];
