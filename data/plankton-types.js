/*
 * Plankton (and not-plankton) types used by every activity.
 *
 * Each type is drawn by js/plankton-art.js. To use a real photo instead of
 * the drawing on cards (sorting, keys, matching...), set `photo` to a path
 * relative to the repo root, e.g. "images/zooplankton/copepods/copepod-01.jpg",
 * and record its licence in images/CREDITS.md.
 *
 * fullName: the scientific-sounding name, shown as a small note when `name` is simpler
 * group:   "phyto"  = plant-like plankton (makes its own food with sunlight)
 *          "zoo"    = animal-like plankton
 *          "none"   = not plankton / not alive
 * stage:   "forever" = stays plankton all its life
 *          "larva"   = a baby that will grow up and leave the plankton
 * sizeUm:  typical length in micrometres (1000 µm = 1 mm)
 * scene:   relative size when drawn in a sample (1 = medium)
 * plastic: true for microplastics
 */

/*
 * The plankton (and not-plankton) the activities use. Change this list to
 * change every activity: each one builds its samples, cards and questions from
 * it, and an activity that can't work with the list is marked as off (see `needs` in
 * data/activities.js). tools/choose-plankton.html shows every type to pick from.
 * Set it to null to use every type.
 */
window.PLANKTON_INCLUDED = [
  "diatomPennate", "dinoflagellate", "copepod", "jellyfish", "bristleWormLarva",
  "sandGrain", "plasticFragment", "plasticFibre"
];

window.PLANKTON_TYPES = {
  diatomCentric: {
    name: "Round diatom", group: "phyto", stage: "forever", sizeUm: 120, scene: 0.55,
    fact: "Diatoms live inside glass shells shaped like pillboxes. They make food from sunlight, like plants.",
    photo: null
  },
  diatomPennate: {
    name: "Boat diatom", group: "phyto", stage: "forever", sizeUm: 90, scene: 0.55,
    fact: "Boat-shaped diatoms can glide along slowly. Their glass shell has tiny lines like a pattern.",
    photo: null
  },
  diatomChain: {
    name: "Chain diatom", group: "phyto", stage: "forever", sizeUm: 200, scene: 0.8,
    fact: "Some diatoms join together in chains. The long bristles help them float.",
    photo: null
  },
  dinoflagellate: {
    name: "Horned plankton", fullName: "Horned dinoflagellate", group: "phyto", stage: "forever", sizeUm: 250, scene: 0.7,
    fact: "Horned plankton spin through the water with two tiny whips. Some of their relatives glow blue at night!",
    photo: null
  },
  coccolithophore: {
    name: "Coccolithophore", group: "phyto", stage: "forever", sizeUm: 10, scene: 0.4,
    fact: "Coccolithophores are covered in chalky plates. The White Cliffs of Dover are made of them!",
    photo: null
  },
  copepod: {
    name: "Copepod", group: "zoo", stage: "forever", sizeUm: 1500, scene: 1.0,
    fact: "Copepods are tiny relatives of crabs. They are probably the most common animals on Earth.",
    photo: null
  },
  arrowWorm: {
    name: "Arrow worm", group: "zoo", stage: "forever", sizeUm: 15000, scene: 1.3,
    fact: "Arrow worms are see-through hunters. They grab copepods with spiny hooks on their heads.",
    photo: null
  },
  jellyfish: {
    name: "Little jellyfish", group: "zoo", stage: "forever", sizeUm: 5000, scene: 0.9,
    fact: "Jellyfish are plankton even when grown up – they can't swim against the current.",
    photo: null
  },
  radiolarian: {
    name: "Radiolarian", group: "zoo", stage: "forever", sizeUm: 200, scene: 0.7,
    fact: "Radiolarians are single cells with glassy skeletons shaped like stars.",
    photo: null
  },
  foraminifera: {
    name: "Foram", group: "zoo", stage: "forever", sizeUm: 400, scene: 0.6,
    fact: "Forams build shells made of little rooms, adding a bigger room as they grow.",
    photo: null
  },
  crabLarva: {
    name: "Crab larva (zoea)", group: "zoo", stage: "larva", adult: "crab", sizeUm: 2000, scene: 0.9,
    fact: "Baby crabs float in the plankton with a long spike on their back. Later they sink and become crabs.",
    photo: null
  },
  fishLarva: {
    name: "Fish larva", group: "zoo", stage: "larva", adult: "fish", sizeUm: 5000, scene: 1.2,
    fact: "Baby fish hatch with a bag of yolk for food, like a packed lunch.",
    photo: null
  },
  starfishLarva: {
    name: "Starfish larva", group: "zoo", stage: "larva", adult: "starfish", sizeUm: 800, scene: 0.75,
    fact: "Baby starfish look nothing like stars! They swim with tiny hairs before settling down.",
    photo: null
  },
  urchinLarva: {
    name: "Sea urchin larva", group: "zoo", stage: "larva", adult: "urchin", sizeUm: 500, scene: 0.75,
    fact: "Sea urchin babies have long arms held up by tiny rods, like a tent.",
    photo: null
  },
  nauplius: {
    name: "Copepod baby (nauplius)", group: "zoo", stage: "larva", adult: "copepod", sizeUm: 200, scene: 0.45,
    fact: "Copepods hatch as tiny swimmers with 3 pairs of legs. They grow up but stay in the plankton.",
    photo: null
  },
  bristleWormLarva: {
    name: "Bristle worm larva (Platynereis)", group: "zoo", stage: "larva", adult: "bristleWorm", sizeUm: 200, scene: 0.5,
    fact: "This baby sea worm swims with a ring of tiny hairs. It finds the light with eyes made of just two cells each.",
    photo: null
  },

  /* Not plankton */
  plasticFragment: {
    name: "Plastic bit", group: "none", plastic: true, sizeUm: 800, scene: 0.55,
    fact: "Small pieces of plastic are called microplastics. Plankton animals can eat them by mistake.",
    photo: null
  },
  plasticFibre: {
    name: "Plastic fibre", group: "none", plastic: true, sizeUm: 3000, scene: 1.1,
    fact: "Fibres from clothes wash into the sea. They are one of the commonest microplastics.",
    photo: null
  },
  sandGrain: {
    name: "Grain of sand", group: "none", sizeUm: 500, scene: 0.5,
    fact: "Sand is broken-up rock and shell. It is not alive.",
    photo: null
  },
  bubble: {
    name: "Air bubble", group: "none", sizeUm: 300, scene: 0.45,
    fact: "Bubbles get trapped when we put water on a microscope slide. They can fool scientists!",
    photo: null
  },
  detritus: {
    name: "Marine snow", group: "none", sizeUm: 600, scene: 0.6,
    fact: "Marine snow is fluffy bits of dead plankton and poo, slowly sinking to the sea floor.",
    photo: null
  },

  /* Grown-ups and food-chain animals (not drawn in samples) */
  crab: { name: "Crab", group: "adult", sizeUm: 80000, photo: null },
  fish: { name: "Herring", group: "adult", sizeUm: 300000, photo: null },
  starfish: { name: "Starfish", group: "adult", sizeUm: 150000, photo: null },
  urchin: { name: "Sea urchin", group: "adult", sizeUm: 60000, photo: null },
  bristleWorm: { name: "Bristle worm", group: "adult", sizeUm: 40000, photo: null },
  copepodAdult: { name: "Grown-up copepod", group: "adult", sizeUm: 1500, photo: null },
  puffin: { name: "Puffin", group: "adult", sizeUm: 300000, photo: null },
  seal: { name: "Seal", group: "adult", sizeUm: 1800000, photo: null },
  sun: { name: "Sun", group: "other", photo: null }
};

/*
 * Handy lists, built from the groups above so that a new type joins them
 * without further edits. PLANKTON_LISTS holds only the included types;
 * PLANKTON_ALL_LISTS holds every type, for the staff tools.
 */
window.planktonLists = function (included) {
  const keep = (t) => !included || included.includes(t);
  const types = Object.keys(window.PLANKTON_TYPES).filter(keep);
  const where = (fn) => types.filter((t) => fn(window.PLANKTON_TYPES[t]));
  const L = {
    phyto: where((i) => i.group === "phyto"),
    zooForever: where((i) => i.group === "zoo" && i.stage !== "larva"),
    larvae: where((i) => i.group === "zoo" && i.stage === "larva"),
    notPlankton: where((i) => i.group === "none"),
    plastic: where((i) => i.plastic)
  };
  L.zoo = L.zooForever.concat(L.larvae);
  L.plankton = L.phyto.concat(L.zoo);
  return L;
};
window.PLANKTON_ALL_LISTS = window.planktonLists(null);
window.PLANKTON_LISTS = window.planktonLists(window.PLANKTON_INCLUDED);
