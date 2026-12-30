// Content for /exhibition. Venue, dates, organisers and cities are from the two
// newspaper reports shown on the page (Samay Mirror; Bhavena News, 29 March 2026).
// The four canvases on the wall are signed by Vekkas M.

/** The gallery photo is measured in these units; box = [left, top, width, height]. */
export const PHOTO = { src: "/exhibitions/rajkot-wall.webp", width: 1280, height: 520 };

export type WallPainting = {
  id: string;
  slug: string;
  name: string;
  image: string;
  box: [number, number, number, number];
  tilt: number;
  note: string;
};

export const WALL_PAINTINGS: WallPainting[] = [
  { id: "radha-krishna", slug: "radha-krishna-canvas-painting-bansuri", name: "Krishna Playing Bansuri with Radha", image: "/exhibitions/radha-krishna.webp", box: [949, 106, 125, 124], tilt: 1, note: "Radha leans in to listen while Krishna plays." },
  { id: "shiv-ganesh", slug: "shiv-ganesh-canvas-painting-abhisheka", name: "Shiv Ganesh Abhisheka", image: "/exhibitions/shiv-ganesh.webp", box: [1088, 97, 125, 125], tilt: -0.6, note: "Ganesha pours milk over a Shivling. Bhavena News printed this one." },
  { id: "ganesha", slug: "ganesha-canvas-painting-playing-mrudanga", name: "Ganesha Playing Mrudanga", image: "/exhibitions/ganesha-mrudanga.webp", box: [944, 247, 121, 121], tilt: 0.6, note: "Ganesha at the drum, with the colour flying off him." },
  { id: "shri-krishna", slug: "shri-krishna-canvas-painting-india", name: "Shri Krishna", image: "/exhibitions/shri-krishna.webp", box: [1080, 235, 128, 119], tilt: 0.4, note: "Krishna with his flute. Samay Mirror printed this one." },
];

/** Cities the artists came from, as reported by Bhavena News. */
export const RAJKOT = { name: "Rajkot", lat: 22.3, lon: 70.8 };
export const CITIES = [
  { name: "Morbi", lat: 22.82, lon: 70.84 },
  { name: "Jamnagar", lat: 22.47, lon: 70.06 },
  { name: "Junagadh", lat: 21.52, lon: 70.46 },
  { name: "Bhavnagar", lat: 21.76, lon: 72.15 },
  { name: "Ahmedabad", lat: 23.02, lon: 72.57 },
  { name: "Vadodara", lat: 22.31, lon: 73.18 },
  { name: "Pune", lat: 18.52, lon: 73.86 },
];

export type Clipping = {
  paper: string;
  image: string;
  width: number;
  height: number;
  alt: string;
  /** Our painting in the clipping, as fractions of the picture. */
  mark: { x: number; y: number; w: number; h: number };
  painting: { name: string; href: string };
  headline: string;
  summary: string;
};

export const CLIPPINGS: Clipping[] = [
  {
    paper: "Samay Mirror, Rajkot", image: "/exhibitions/samay-mirror.webp", width: 1280, height: 1038, alt: "Samay Mirror report in Gujarati, with the Shri Krishna painting printed beside it",
    mark: { x: 0.51, y: 0.571, w: 0.226, h: 0.398 }, painting: { name: "Shri Krishna", href: "/shop/shri-krishna-canvas-painting-india" },
    headline: "A Mahakumbh of art in Rajkot",
    summary: "Trishakti Art brings painters and photographers from across India to the Shyamaprasad Art Gallery from 3 to 5 April. More than 45 artists will show their best work.",
  },
  {
    paper: "Bhavena News, 29 March 2026", image: "/exhibitions/bhavena-news.webp", width: 1131, height: 1600, alt: "Bhavena News page in Gujarati, with the Shiv Ganesh painting among six artworks",
    mark: { x: 0.564, y: 0.072, w: 0.405, h: 0.288 }, painting: { name: "Shiv Ganesh Abhisheka", href: "/shop/shiv-ganesh-canvas-painting-abhisheka" },
    headline: "The exhibition opens in Rajkot on 3, 4 and 5 April",
    summary: "About 50 painters and photographers take part, from Rajkot, Jamnagar, Junagadh, Morbi, Ahmedabad, Bhavnagar, Vadodara and Pune. Trishakti's Priyaba Jadeja and Namrataba Gohil are organising it.",
  },
];

export const VENUES = [
  { id: "gallery", label: "Gallery or art fair", message: "a gallery or art fair" },
  { id: "business", label: "Hotel, café or office", message: "a hotel, café or office" },
  { id: "event", label: "Private event", message: "a private event" },
] as const;

/** Paintings used to fill the planner wall, with width / height. */
export const PLANNER_PAINTINGS = [
  { image: "/exhibitions/shri-krishna.webp", ratio: 1 },
  { image: "/team/fish.webp", ratio: 0.75 },
  { image: "/exhibitions/shiv-ganesh.webp", ratio: 0.99 },
  { image: "/team/flower.webp", ratio: 0.79 },
  { image: "/team/camel.webp", ratio: 1 },
  { image: "/reviews/shankar-maharaj.webp", ratio: 0.66 },
  { image: "/exhibitions/radha-krishna.webp", ratio: 1 },
  { image: "/reviews/temple-reflections.webp", ratio: 1 },
];
