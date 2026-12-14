# Images

Real photos for the plankton activities, grouped by what they show. The
activities work **without** any photos (they use drawings made for this
project), so photos are added gradually as we find good ones.

```
images/
  phytoplankton/     plant-like plankton
    diatoms/           round, boat-shaped and chain diatoms
    dinoflagellates/   horned (Ceratium/Tripos), Noctiluca …
    coccolithophores/
  zooplankton/       animal-like plankton that stay plankton all their lives
    copepods/
    arrow-worms/
    jellyfish/         small jellyfish and comb jellies
    radiolarians-forams/
  larvae/            babies that grow up and leave the plankton
    crab/              zoea and megalopa (also lobster)
    fish/
    starfish-urchin/   bipinnaria and pluteus larvae
    copepod-nauplius/
  adults/            grown-ups for "Baby or grown-up?" and the food chain
  not-plankton/      for "Plankton or plastic?" and the tricky squares
    microplastics/
    sand-detritus/
    bubbles/
  scenes/            whole microscope fields with lots of plankton, for counting
  sources.json       where the images come from
  CREDITS.md         who made each image and its licence (generated)
  contact-sheet.html all downloaded images on one page (generated)
```

## Getting the images

```
python3 scripts/fetch_images.py
```

This downloads everything listed in `sources.json` (about 200 candidates),
checks each Wikimedia Commons file's licence as it goes, and writes
`CREDITS.md`. It only keeps **public domain, CC0, CC BY and CC BY-SA** images;
anything NonCommercial, NoDerivatives or GFDL-only is skipped.

Category downloads are a starting point, not a final selection: open
`contact-sheet.html`, delete the ones that aren't right (not plankton, poor
quality, confusing for children), then run

```
python3 scripts/fetch_images.py --rebuild
```

to tidy the credits. Shrink the photos you keep to at most 800 px JPEG
before committing (on a Mac: `sips -s format jpeg -Z 800 photo.png --out photo.jpg`,
then rename its entry in `_credits.json` and run `--rebuild`), so the repository
stays small. Add your own sources to `sources.json` and rerun – files
already downloaded are not fetched again.

## Using a photo in the activities

* **Cards** (sorting, keys, odd one out, matching…): in `data/plankton-types.js`
  set `photo: "images/zooplankton/copepods/noaa-copepod-fish3250.jpg"` for that
  type. Square-ish crops with the organism in the middle work best.
* **Counting samples** (Too many to count): put the photo in `images/scenes/`,
  open `tools/annotate.html`, tap every plankton, and paste the result into
  `data/scenes.js`. A "Real photo" option then appears in the activity.

## Licences in practice

* **Public domain / CC0** – no conditions, but we credit anyway.
* **CC BY** – credit the author (CREDITS.md does this; link to it from any
  page or worksheet that uses the image).
* **CC BY-SA** – as CC BY, and if we *change* the image (e.g. crop it into a
  new picture) the changed version must also be shared as CC BY-SA. Fine for
  this project; marked "(share-alike)" in CREDITS.md.
* NOAA Photo Library images are generally public domain, but some credit
  lines name a non-NOAA photographer – check those before wider use.

## Larger datasets worth knowing about

These are good sources of many labelled single-plankton images (mostly
greyscale), useful for sorting/classifying activities. Check each licence
before use.

| Dataset | What | Licence (as published) |
|---|---|---|
| WHOI-Plankton (Sosik et al.) | 3.5 million IFCB images of phytoplankton, 100+ classes, Martha's Vineyard | MIT |
| ZooCAMNet (SEANOE) | Zooplankton from the ZooCAM | CC BY |
| DAPlankton | 110k expert-labelled images, Baltic | CC BY 4.0 |
| PlanktoShare (Pi-10) | 50k+ images from the Greater North Sea and NE Atlantic | check record on Zenodo |
| ZooScanNet, FlowCAMNet (SEANOE) | Large zooplankton sets | CC BY-NC – non-commercial only |
