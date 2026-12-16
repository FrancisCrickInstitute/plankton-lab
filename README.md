# Plankton lab – outreach activities

Web activities about plankton for primary school children (KS1–KS2), focused on
recognising, counting, classifying and measuring. In the style of the
[Crick image-analysis outreach](https://github.com/FrancisCrickInstitute/image-analysis-outreach)
activities. This repo is a sandbox for testing ideas. All the activities are in
one place so we can switch between them, and later decide which ones get their
own repo.

**Start here:** open `index.html` in a web browser. No installation or internet
connection is needed (only the font comes from the web, and it falls back to a
system font).

## Activities

| | Activity | Skill |
|---|---|---|
| | [Meet the plankton](activities/meet-the-plankton.html) | Getting to know plankton (five types: drawings beside real photos, sizes) |
| ⭐ | [Too many to count!](activities/too-many-to-count.html) | Counting & estimating (sub-sampling) |
| | [Plankton spotter](activities/spotter-grid.html) | Counting |
| | [Count by type](activities/count-by-type.html) | Counting with a key, charts |
| | [Winter or spring?](activities/then-and-now.html) | Comparing samples |
| | [Plankton or plastic?](activities/plankton-or-plastic.html) | Recognising |
| | [Odd one out](activities/odd-one-out.html) | Recognising, reasoning |
| | [Plankton Guess Who](activities/guess-who.html) | Classifying with a key |
| | [Sorting hoops](activities/sort-hoops.html) | Grouping |
| | [Plankton ruler](activities/ruler.html) | Measuring with a scale bar |
| | [Baby or grown-up?](activities/baby-or-grown-up.html) | Life cycles |
| | [Build a food chain](activities/food-chain.html) | Food chains |
| | [Plankton colour detective](activities/colour-detective.html) | Image analysis (fluorescence) |
| | [Children vs computer](activities/children-vs-computer.html) | Image analysis (classifiers) |

Curriculum links and a suggested session plan are in
[docs/activity-notes.md](docs/activity-notes.md).

## How it's built

Plain HTML, CSS and JavaScript – no build step, no frameworks. It works from
`file://`, a USB stick, or GitHub Pages (Settings → Pages → deploy from `main`).

```
index.html               home page with all activities
activities/*.html        one page per activity (self-contained script at the bottom)
css/style.css            shared look
js/plankton-art.js       SVG drawings of every plankton type (made for this project)
js/common.js             header + activity switcher, sample generator, click-to-mark, charts
data/plankton-types.js   names, groups, sizes and facts for each type; which types the activities use
data/activities.js       list of activities (home page + switcher menu)
data/photos.js           real photos shown beside the drawings in "Meet the plankton"
data/scenes.js           real photo samples for "Too many to count" (empty for now)
images/                  real photos, grouped; see images/README.md
scripts/fetch_images.py  downloads openly licensed photos + writes credits
scripts/version_assets.py  stamps links to .js/.css files so browsers fetch new copies
tools/choose-plankton.html  every example with its drawing and all its photos, for tutors to choose which to use
tools/gallery.html       every drawing and its variations (for checking)
tools/annotate.html      mark plankton on a real photo to make a counting answer key
```

Samples are drawn fresh each time, so the answer key (how many of each type
there are, and where) is always known exactly. To add a new activity, copy one
of the pages in `activities/` and add it to `data/activities.js`.

The activities use only the plankton listed in `PLANKTON_INCLUDED` at the top
of `data/plankton-types.js`. Change that list and every activity follows: each
builds its samples, cards and questions from it, and an activity that can't work
with the list (for example "Plankton or plastic?" with no plastic) stays on the
home page with a "Requires different selection of plankton" banner.
`tools/choose-plankton.html` shows every type to pick from.

## Images and licences

* The plankton **drawings** are original to this project (CC BY 4.0).
* **Photos** are collected with `scripts/fetch_images.py` from public domain and
  Creative Commons sources (NOAA, Wikimedia Commons, USGS). Each one's author
  and licence go into `images/CREDITS.md`. See [images/README.md](images/README.md).

## Licence

* **Code** (HTML, CSS, JavaScript, `scripts/`, `tools/`): [MIT](LICENSE).
* **Teaching content** (plankton drawings, activity text, facts and teacher
  notes, `docs/`): [CC BY 4.0](LICENSE-CONTENT.md). Reuse and adapt freely, with credit.
* **Photos from other sources** in `images/` keep their own licences: see
  [images/CREDITS.md](images/CREDITS.md).
