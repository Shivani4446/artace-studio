// Advice for /art-care. The guidance is the studio's published advice; keep the
// calendar, the room and the FAQs saying the same thing.

import type { FAQItem } from "@/components/seo/FAQSection";

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const MONSOON = [5, 6, 7, 8];
export const DAMP_CLOTH = [4, 10];
export const PEST_CHECK = [1, 9];

export const tasksFor = (month: number): { title: string; text: string }[] => [
  { title: "Dust it", text: "Wipe gently with a soft, dry cloth." },
  ...(DAMP_CLOTH.includes(month)
    ? [{ title: "Damp cloth, once", text: "Go over it with a lightly damp soft cloth to lift finer dust. No soap or cleaner. Then leave it alone for six months." }]
    : []),
  ...(MONSOON.includes(month)
    ? [
        { title: "Keep it off damp walls", text: "Outside walls and walls with leaks hold moisture. Move the painting to an inside wall until the rains end." },
        { title: "Look behind the frame", text: "Check the backing for trapped moisture. Silica packs or a dehumidifier help in humid rooms." },
      ]
    : []),
  ...(PEST_CHECK.includes(month)
    ? [{ title: "Check for insects", text: "Look over the frame and backing, and keep the painting away from furniture that attracts wood-boring insects." }]
    : []),
];

export const SPOTS = [
  { id: "sun", label: "Beside the sunny window", good: false, verdict: "Too much sun", text: "Months of direct sunlight fade the pigments, and faded colour can't be brought back." },
  { id: "inside", label: "On an inside wall", good: true, verdict: "A good home for it", text: "It's dry and out of direct sun, so the colours and the canvas both last." },
  { id: "damp", label: "On a damp outside wall", good: false, verdict: "Too damp", text: "Moisture from the wall reaches the back of the canvas first, where you won't see it. The monsoon makes it worse." },
] as const;

export const ARRIVAL = [
  { title: "Carry it by the edges", text: "Hold the frame or the stretcher bars, never the painted surface. Ask someone to help with a large one." },
  { title: "Take it out of the tube soon", text: "A rolled painting is fine for the journey. Left rolled for long, the surface can crack or crease." },
  { title: "Stretch or frame it", text: "A large canvas needs extra stretcher-bar support so it doesn't warp." },
];

export const MATERIALS = [
  { name: "Canvas painting", glass: "No glass", text: "Canvas needs to breathe. Glass traps moisture against the paint and damages it over time." },
  { name: "Framed print or photograph", glass: "UV-protective, non-glare glass", text: "Ask the framer for acid-free mats and backing. They prevent yellowing." },
  { name: "Custom portrait", glass: "Depends on the surface", text: "On canvas, follow the canvas advice. On paper, follow the print advice." },
];

export const FAQS: FAQItem[] = [
  { question: "How often should I clean my painting or framed artwork?", answer: "Dust it gently with a soft, dry cloth about once a month. A lightly damp cloth every 6 months is enough to remove finer dust for most pieces." },
  { question: "Can I clean my artwork with water or cleaning products?", answer: "Don't use soap, detergent, disinfectant or solvents. They can damage the pigments and varnish. Use only a dry or lightly damp soft cloth." },
  { question: "Where is the best place to hang a painting?", answer: "On a dry inside wall, away from direct sunlight and away from walls that get damp or leak. Long exposure to UV light fades pigments." },
  { question: "How do I protect a painting during the monsoon?", answer: "Keep it away from outside or damp walls, use a dehumidifier or silica packs in humid rooms, and check the frame's backing for trapped moisture from time to time." },
  { question: "How do I stop insects damaging my painting?", answer: "Keep it away from furniture that attracts wood-boring insects, check the frame and backing from time to time, and don't store it in a damp basement or attic." },
  { question: "Can I frame a canvas painting under glass?", answer: "No. Canvas needs to breathe, and glass traps moisture that damages the surface over time." },
  { question: "What glass should I use for a print or photograph?", answer: "Non-glare, UV-protective glass, with acid-free mats and backing to prevent yellowing and moisture damage." },
  { question: "How long can a painting stay rolled in its tube?", answer: "Not for long. Unroll it and stretch or frame it as soon as you can, so the surface doesn't crack or crease." },
];
