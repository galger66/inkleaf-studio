/**
 * Options shown in the form.
 * Trim sizes are common print sizes, not a live list of what KDP currently sells.
 */

export const TRIMS = [
  {
    id: "letter",
    label: "8.5 × 11 in",
    w: 8.5,
    h: 11,
    note: "A common activity-book size. Confirm KDP offers it for your marketplace and binding.",
  },
  {
    id: "square",
    label: "8.5 × 8.5 in",
    w: 8.5,
    h: 8.5,
    note: "A common square trim. Confirm it in KDP before you lock the layout.",
  },
  {
    id: "trade",
    label: "6 × 9 in",
    w: 6,
    h: 9,
    note: "A common trade size. The canvas is smaller, so subjects are fit inside it.",
  },
  {
    id: "large",
    label: "8 × 10 in",
    w: 8,
    h: 10,
    note: "A common art trim. Confirm it in KDP before you upload.",
  },
];

export const THEMES = [
  { id: "animals", label: "Animals", hint: "Cats, dogs, owls, bears, and other original creatures." },
  { id: "nature", label: "Nature", hint: "Trees, mountains, mushrooms, and cactus scenes." },
  { id: "ocean", label: "Ocean", hint: "Fish, whales, octopuses, and sailboats." },
  { id: "space", label: "Space", hint: "Rockets, planets, and a generic astronaut. No brand marks." },
  { id: "vehicles", label: "Vehicles", hint: "Cars, trains, and hot-air balloons." },
  { id: "garden", label: "Garden", hint: "Flowers, a watering can, a sunflower, and a bee." },
  { id: "treats", label: "Treats", hint: "Cupcakes, ice cream, apples, and a teapot." },
  { id: "squish", label: "Soft pals", hint: "One chubby animal or snack per page. Original shapes, not a toy brand." },
  { id: "christmas", label: "Christmas", hint: "Trees, snowmen, gifts, and other generic holiday shapes." },
  { id: "jewish", label: "Jewish holidays", hint: "Menorah, dreidel, challah, shofar, and other holiday objects. No Hebrew letters, so nothing is spelled wrong." },
  { id: "hanukkah", label: "Hanukkah", hint: "Menorah, dreidel, sufganiyah, latke, gelt, and an oil jar. The dreidel face is blank so the letters are not invented." },
  { id: "heritage", label: "Kwanzaa and Juneteenth", hint: "Kinara, corn, a unity cup, a mat, a gift, a plain freedom star, and a peace dove. Not a copy of the Juneteenth flag, and no portraits of real people." },
  { id: "world", label: "World friends", hint: "Lamps, fans, drums, a menorah, pattern tiles, and friends in everyday clothes. Original shapes, not trademarks." },
  { id: "patterns", label: "Patterns", hint: "Mandalas and geometric medallions. Strong choice for adults." },
];

export const DIFFICULTIES = [
  { id: "easy", label: "Easy", hint: "Large shapes and thick lines. Best for young children." },
  { id: "medium", label: "Medium", hint: "A clear subject plus a few extra shapes to color." },
  { id: "detailed", label: "Detailed", hint: "More interior lines for older children and adults." },
  { id: "intricate", label: "Intricate", hint: "Fine pattern work. Best for adult coloring books." },
];

export const STYLES = [
  { id: "classic", label: "Classic ink", hint: "Even outlines and white interiors. The usual coloring-page look." },
  { id: "bold", label: "Bold marker", hint: "Thicker lines and simpler detail." },
  { id: "fine", label: "Fine pen", hint: "Thinner lines and one extra level of detail." },
  { id: "double", label: "Double line", hint: "Each line is drawn twice. Best on line-art pages, not flat color." },
];

export const MARGINS = [
  { id: "0.375", label: "0.375 in" },
  { id: "0.5", label: "0.5 in (starting point)" },
  { id: "0.625", label: "0.625 in" },
  { id: "0.75", label: "0.75 in" },
  { id: "1", label: "1 in" },
];

export const PAGE_MIN = 4;
export const PAGE_MAX = 40;

export const EXAMPLES = [
  {
    id: "soft-pals",
    label: "Soft pals book",
    title: "Soft Pals Coloring Book",
    subtitle: "Chubby animals and snacks",
    audience: "children",
    theme: "squish",
    difficulty: "easy",
    style: "bold",
    pages: 12,
    includeBelongs: true,
  },
  {
    id: "christmas",
    label: "Christmas book",
    title: "Christmas Friends Coloring Book",
    subtitle: "Trees, gifts, and snowy shapes",
    audience: "children",
    theme: "christmas",
    difficulty: "easy",
    style: "bold",
    pages: 12,
    includeBelongs: true,
  },
  {
    id: "world-friends",
    label: "World friends book",
    title: "World Friends Coloring Book",
    subtitle: "Lamps, music, pattern, and friends",
    audience: "children",
    theme: "world",
    difficulty: "easy",
    style: "bold",
    pages: 12,
    includeBelongs: true,
  },
  {
    id: "jewish-holidays",
    label: "Jewish holidays book",
    title: "Jewish Holiday Coloring Book",
    subtitle: "Menorahs, dreidels, and festive food",
    audience: "children",
    theme: "jewish",
    difficulty: "easy",
    style: "bold",
    pages: 12,
    includeBelongs: true,
  },
  {
    id: "heritage-holidays",
    label: "Kwanzaa and Juneteenth book",
    title: "Kwanzaa and Juneteenth Coloring Book",
    subtitle: "Candles, corn, and a freedom star",
    audience: "children",
    theme: "heritage",
    difficulty: "easy",
    style: "bold",
    pages: 12,
    includeBelongs: true,
  },
  {
    id: "hanukkah-book",
    label: "Hanukkah book",
    title: "Hanukkah Coloring Book",
    subtitle: "Lights, dreidels, and fried treats",
    audience: "children",
    theme: "hanukkah",
    difficulty: "easy",
    style: "bold",
    pages: 12,
    includeBelongs: true,
  },
  {
    id: "kids-animals",
    label: "Children’s animal book",
    title: "Meadow Friends Coloring Book",
    subtitle: "Big shapes for little hands",
    audience: "children",
    theme: "animals",
    difficulty: "easy",
    style: "bold",
    pages: 12,
    includeBelongs: true,
  },
  {
    id: "kids-ocean",
    label: "Children’s ocean book",
    title: "Ocean Friends Coloring Book",
    subtitle: "Fish, waves, and wide open shapes",
    audience: "children",
    theme: "ocean",
    difficulty: "easy",
    style: "classic",
    pages: 12,
    includeBelongs: true,
  },
  {
    id: "adult-garden",
    label: "Adult garden book",
    title: "Quiet Garden Coloring Book",
    subtitle: "Detailed flowers and still scenes",
    audience: "adults",
    theme: "garden",
    difficulty: "detailed",
    style: "fine",
    pages: 20,
    includeBelongs: false,
  },
  {
    id: "adult-patterns",
    label: "Adult pattern book",
    title: "Circle Studies",
    subtitle: "Symmetric patterns for slow coloring",
    audience: "adults",
    theme: "patterns",
    difficulty: "intricate",
    style: "classic",
    pages: 16,
    includeBelongs: false,
  },
];

export function trimById(id) {
  return TRIMS.find((trim) => trim.id === id) || TRIMS[0];
}
