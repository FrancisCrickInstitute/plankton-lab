/*
 * The list of activities shown on the home page and in the switcher menu.
 *
 * needs(L): whether the activity works with the included plankton, given
 * PLANKTON_LISTS. If not, the home page marks it as needing a different
 * selection, the menu leaves it out, and needsText says what it's missing.
 */
window.ACTIVITIES = [
  { id: "meet-the-plankton", title: "Meet the plankton", icon: "jellyfish", skill: "Getting to know plankton",
    years: "Y1–Y6", blurb: "Meet some plankton as drawings and real photos, and find out how big they are.",
    needs: (L) => L.plankton.length >= 1, needsText: "at least one kind of plankton" },
  { id: "too-many-to-count", title: "Too many to count!", icon: "copepod", skill: "Counting & estimating",
    years: "Y2–Y6", status: "main",
    blurb: "A sample with hundreds of plankton. Count a few squares, multiply up, and see how close you get.",
    needs: (L) => L.plankton.length >= 1, needsText: "at least one kind of plankton" },
  { id: "spotter-grid", title: "Plankton spotter", icon: "diatomChain", skill: "Counting & estimating",
    years: "Y1–Y4", blurb: "Click every square that has plankton in it. Watch out for things that aren't plankton!",
    needs: (L) => L.plankton.length >= 1, needsText: "at least one kind of plankton" },
  { id: "count-by-type", title: "Count by type", icon: "dinoflagellate", skill: "Counting & estimating",
    years: "Y1–Y6", blurb: "Use the key to spot each kind of plankton, tally them and build a chart.",
    needs: (L) => L.plankton.length >= 3, needsText: "at least 3 kinds of plankton" },
  { id: "then-and-now", title: "Winter or spring?", icon: "diatomCentric", skill: "Counting & estimating",
    years: "Y3–Y6", blurb: "Count plant-like and animal-like plankton in samples from different months. What changes?",
    needs: (L) => L.phyto.length >= 1 && L.zoo.length >= 1, needsText: "plant-like and animal-like plankton" },
  { id: "plankton-or-plastic", title: "Plankton or plastic?", icon: "plasticFragment", skill: "Recognising",
    years: "Y1–Y6", blurb: "Find all the bits of plastic hiding among the plankton.",
    needs: (L) => L.plastic.length >= 1 && L.plankton.length >= 1, needsText: "plastic bits or fibres" },
  { id: "odd-one-out", title: "Odd one out", icon: "radiolarian", skill: "Recognising",
    years: "Y1–Y6", blurb: "Which one doesn't belong? There can be more than one good answer.",
    needs: (L) => (L.phyto.length >= 2 && L.zoo.length >= 1) || (L.zoo.length >= 2 && L.phyto.length >= 1) || (L.plankton.length >= 2 && L.notPlankton.length >= 1) || (L.zooForever.length >= 2 && L.larvae.length >= 1) || (L.larvae.length >= 2 && L.zooForever.length >= 1), needsText: "two groups to compare, such as plant-like and animal-like plankton" },
  { id: "guess-who", title: "Plankton Guess Who", icon: "crabLarva", skill: "Classifying",
    years: "Y3–Y6", blurb: "Answer yes/no questions in a branching key to name a mystery plankton.",
    needs: (L) => L.plankton.length >= 2, needsText: "at least 2 kinds of plankton" },
  { id: "sort-hoops", title: "Sorting hoops", icon: "foraminifera", skill: "Classifying",
    years: "Y1–Y6", blurb: "Drag plankton into groups – your own groups first, then the scientists' groups.",
    needs: (L) => L.plankton.length >= 2, needsText: "at least 2 kinds of plankton" },
  { id: "ruler", title: "Plankton ruler", icon: "arrowWorm", skill: "Measuring",
    years: "Y4–Y6", blurb: "Measure plankton with a scale bar and put them in size order.",
    needs: (L) => L.plankton.length >= 2, needsText: "at least 2 kinds of plankton" },
  { id: "baby-or-grown-up", title: "Baby or grown-up?", icon: "starfishLarva", skill: "Life cycles & food chains",
    years: "Y2–Y6", blurb: "Match each plankton baby to the animal it grows into.",
    needs: (L) => L.larvae.length >= 3, needsText: "at least 3 plankton babies (larvae)" },
  { id: "food-chain", title: "Build a food chain", icon: "fish", skill: "Life cycles & food chains",
    years: "Y2–Y6", blurb: "Put the sea food chain in order, from plant-like plankton to the top predator.",
    needs: (L) => L.phyto.length >= 1 && L.plankton.includes("copepod"), needsText: "plant-like plankton and copepods" },
  { id: "colour-detective", title: "Plankton colour detective", icon: "diatomPennate", skill: "Image analysis",
    years: "Y3–Y6", blurb: "Shine a blue light: plant-like plankton glow red! Use the glow to count them.",
    needs: (L) => L.phyto.length >= 1 && L.zoo.length >= 1, needsText: "plant-like and animal-like plankton" },
  { id: "children-vs-computer", title: "Children vs computer", icon: "bubble", skill: "Image analysis",
    years: "Y4–Y6", blurb: "Label the pictures, then see where a computer got confused.",
    needs: (L) => L.plankton.length + L.notPlankton.length >= 4, needsText: "at least 4 kinds of plankton and not-plankton" }
];
