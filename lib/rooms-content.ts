// lib/rooms-content.ts
//
// Single source of truth for /rooms and /rooms/[slug]: copy, curated
// products, wall-preview defaults and FAQs. To add a room, add an entry to
// ROOM_NAV
// (lib/rooms-nav.ts) and its copy here; menus, footer, archive, sitemap and
// llms.txt follow.
//
// Shipping, returns and payment statements must match lib/llm-info/content.ts.
// Vastu notes describe tradition and never promise an outcome.

import { ROOM_NAV, type RoomGroup, type RoomSlug } from "@/lib/rooms-nav";
import type { VastuDirection } from "@/lib/vastu";

export type FurnitureType = "sofa" | "bed" | "dining" | "mandir" | "console" | "desk" | "bench";

export type RoomFaq = { question: string; answer: string };

type RoomContent = {
  h1: string;
  tagline: string;
  intro: string;
  metaTitle: string;
  metaDescription: string;
  image: { src: string; alt: string; width: number; height: number };
  /** The painting visible in the room photo, when it is one we sell. */
  photoProductSlug?: string;
  furniture: { type: FurnitureType; label: string; widthIn: number };
  guideTitle: string;
  tips: Array<{ title: string; description: string }>;
  vastu: { direction: VastuDirection; note: string };
  faqs: RoomFaq[];
  productSlugs: readonly string[];
  related: readonly RoomSlug[];
};

export type Room = RoomContent & { slug: RoomSlug; name: string; group: RoomGroup };

const AUTUMN_GARDEN =
  "autumn-garden-path-landscape-canvas-painting-india-vibrant-floral-garden-wall-art-in-orange-red-blue-nature-painting-for-indian-home-decor-aratce-studio";
const CLASSIC_GANESHA =
  "classic-ganesha-canvas-painting-india-modern-om-calligraphy-wall-art-in-grey-gold-devotional-contemporary-art-for-indian-home-decor-aratce-studio";
const VITTHAL =
  "handmade-lord-vitthal-canvas-painting-contemporary-vithoba-wall-art-art-ace-studio";
const LOTUS_MADHUBANI = "lotus-madhubani-painting-traditional-indian-folk-art-artace-studio";
const FISH_MADHUBANI = "fish-madhubani-painting-traditional-indian-folk-art-artace-studio";
const DEER_MADHUBANI = "deer-madhubani-painting-traditional-indian-folk-art-artace-studio";
const COLORFUL_FLORAL = "colorful-abstract-floral-canvas-painting-contemporary-flower-art";
const GEOMETRIC_SET =
  "gematric-abstract-2-geometric-abstract-canvas-painting-india-rectangle-geometric-abstract-canvas-painting-india-rectangle-geometric-abstract-canvas-painting-india";
const GEOMETRIC_ABSTRACT = "gematric-abstract-2-geometric-abstract-canvas-painting-india-aratce-studio";
const GEOMETRIC_DIPTYCH = "abstract-diptych-wall-art-geometric-dialogue-aratce-studio";
const BICYCLE = "abstract-window-painting-vintage-bicycle-canvas-wall-art";
const WARLI_POT = "warli-art-painting-with-tribal-pot-artace-studio";
const DEER_SUNSET = "deer-sunset-canvas-painting-wildlife-wall-art-aratce";
const INDIA_GATE = "india-gate-canvas-painting-aratce-studio";
const GATEWAY = "gateway-of-india-canvas-painting-aratce-studio";
const TRICOLOR_GANESHA = "abstract-ganesha-tricolor-canvas-painting-aratce-studio";
const CUBIST = "cubist-triptych-canvas-painting-modern-contemporary-wall-art";
const SHIVAJI = "chhatrapati-shivaji-maharaj-painting-canvas-painting-24-x-36-in";

const ROOM_CONTENT: Record<RoomSlug, RoomContent> = {
  "living-room": {
    h1: "Living Room Paintings",
    tagline: "The wall every guest sees first",
    intro:
      "Your sofa wall sets the mood for the whole home. Pick a handmade canvas with enough colour and scale to hold it, from Radha Krishna and Ganesha to Madhubani and bold abstracts.",
    metaTitle: "Living Room Paintings Online India | Statement Canvas Wall Art | Artace Studio",
    metaDescription:
      "Shop handmade paintings for living room walls online in India. Radha Krishna, Ganesha, Madhubani and abstract canvas art, custom sizes and free shipping across India.",
    image: {
      src: "/images/living-room.jpeg",
      alt: "Sunlit Indian living room with a large golden tree painting above a cream sofa",
      width: 1402,
      height: 1122,
    },
    furniture: { type: "sofa", label: "3-seater sofa", widthIn: 78 },
    guideTitle: "Get the sofa wall right",
    tips: [
      {
        title: "Measure the sofa, not the wall",
        description:
          "Aim for art about two-thirds of the sofa's width. For a 6.5 ft three-seater, that is roughly 50 inches across, as one canvas or a set.",
      },
      {
        title: "Leave a hand's gap",
        description: "Hang the canvas 6 to 8 inches above the backrest so it reads as part of the seating, not adrift near the ceiling.",
      },
      {
        title: "Repeat one colour",
        description: "Pick a colour from the painting and use it again in two cushions or a throw. The room looks planned at very little cost.",
      },
      {
        title: "Go larger when unsure",
        description: "Living room art is seen from 8 to 10 feet away, so small pieces disappear. If you are torn between two sizes, take the bigger one.",
      },
    ],
    vastu: {
      direction: "east",
      note: "East is linked with sunrise and social life, so many families keep nature scenes or uplifting art on this wall.",
    },
    faqs: [
      {
        question: "What size painting is best above a sofa?",
        answer:
          "About two-thirds of the sofa's width. For a standard three-seater of around 6.5 feet, look for 48 to 54 inches of total width, as a single canvas or a set of two or three.",
      },
      {
        question: "Which paintings suit an Indian living room?",
        answer:
          "Radha Krishna, Ganesha, Madhubani, landscapes and large abstracts are all popular. Choose devotional or folk art for warmth and tradition, or an abstract if your furniture is modern and neutral.",
      },
      {
        question: "Can I hang a Ganesha painting in the living room?",
        answer:
          "Yes, it is common in Indian homes. Many families place it at eye level or higher, on a clean wall and facing the entrance or the seating area.",
      },
    ],
    productSlugs: [
      "radha-krishna-canvas-painting-bansuri",
      COLORFUL_FLORAL,
      "ganesha-canvas-painting-playing-mrudanga",
      LOTUS_MADHUBANI,
      "nandishiva-canvas-painting-artace-studio",
      "warli-art-painting-tribal-pot",
      "dagdusheth-ganapati-canvas-painting",
      DEER_MADHUBANI,
      CUBIST,
      "rajasthani-camel-canvas-painting",
      "shyam-radha-krishna-painting",
      "bengal-tiger-canvas-painting-india",
      FISH_MADHUBANI,
      "axis-of-gold-balance-canvas-art",
      "lord-krishna-canvas-painting",
      "baasuri-ganesha-canvas-painting",
    ],
    related: ["entryway", "dining-room", "hallway"],
  },
  bedroom: {
    h1: "Bedroom Paintings",
    tagline: "Calm colours for the last thing you see at night",
    intro:
      "Soft, unhurried paintings for above the headboard: water lilies, quiet Buddhas, Radha Krishna for couples and gentle landscapes, all made by hand.",
    metaTitle: "Bedroom Paintings Online India | Calming Canvas Wall Art | Artace Studio",
    metaDescription:
      "Shop handmade wall paintings for bedroom online in India. Calming Buddha, Radha Krishna, floral and landscape canvas art sized for your headboard. Free shipping across India.",
    image: {
      src: "/images/bedroom.jpeg",
      alt: "Blue bedroom with a pale tree painting above an upholstered headboard",
      width: 1402,
      height: 1122,
    },
    furniture: { type: "bed", label: "King-size bed", widthIn: 72 },
    guideTitle: "Choose for rest, not for show",
    tips: [
      {
        title: "Stay within the headboard",
        description: "Art above a bed looks settled at half to two-thirds of the headboard width. A 6 ft king bed suits 36 to 48 inches.",
      },
      {
        title: "Lower the contrast",
        description: "Blues, greens, soft gold and warm neutrals feel restful. Save strong reds and sharp contrast for busier rooms.",
      },
      {
        title: "Consider the facing wall",
        description: "The wall opposite the bed is the one you wake up to. It is a good second spot for a quiet landscape.",
      },
      {
        title: "Keep it light to hang",
        description: "Canvas weighs far less than glass-framed art, which makes it a sensible choice above a bed.",
      },
    ],
    vastu: {
      direction: "southwest",
      note: "South-west is associated with stability and relationships. Paintings of couples, such as Radha Krishna, are a traditional choice here.",
    },
    faqs: [
      {
        question: "Which painting is good for a bedroom?",
        answer:
          "Calm subjects work best: flowers, water, soft landscapes, a resting Buddha or Radha Krishna. Look for gentle colour and avoid busy or very high-contrast scenes.",
      },
      {
        question: "Is a Radha Krishna painting suitable for a couple's bedroom?",
        answer:
          "Many Indian couples choose one, as Radha Krishna represents love and harmony. In Vastu tradition it is often placed on the south-west wall. Customs differ between families, so follow yours.",
      },
      {
        question: "How high should I hang a painting above the bed?",
        answer: "Leave 6 to 8 inches between the top of the headboard and the bottom of the canvas.",
      },
    ],
    productSlugs: [
      "water-lily-canvas-painting",
      "radha-krishna-2-canvas-painting",
      "gold-forest-canvas-painting-india",
      "golden-buddha-canvas-painting",
      "radha-krishna-divine-love-canvas-painting",
      "buddha-with-lotus-canvas-painting",
      "beauty-of-bamboo-canvas-painting",
      "abstract-face-canvas-painting-set-of-3",
      "white-buddha-canvas-painting",
      "radhe-mohan-canvas-painting",
      "sunset-beauty-canavs-painting",
      "orange-abstract-flower-canvas-painting-artace-studio",
      "silence-peace",
      "four-seasons-tree-canvas-painting",
      "peace-handmade-canvas-painting-vastu",
    ],
    related: ["meditation-room", "kids-room", "living-room"],
  },
  "pooja-room": {
    h1: "Pooja Room Paintings",
    tagline: "Devotional art for your daily darshan",
    intro:
      "Ganesha, Krishna, Vitthal, Mahadev and the saints your family prays to, painted by hand and sized to sit comfortably behind a mandir.",
    metaTitle: "Pooja Room Paintings Online India | Deity Selection & Placement Guide | Artace Studio",
    metaDescription:
      "Shop handmade pooja room paintings: Ganesha, Krishna, Vitthal, Mahadev and more. Simple guidance on choosing a deity, mandir sizing and traditional placement.",
    image: {
      src: "/images/pooja-room.jpeg",
      alt: "Pooja room with a lit brass diya, marigold garlands and a carved arch",
      width: 1408,
      height: 768,
    },
    furniture: { type: "mandir", label: "Mandir unit", widthIn: 36 },
    guideTitle: "Set up a pooja wall you'll love daily",
    tips: [
      {
        title: "Begin with your Ishta Devata",
        description: "Choose the deity your family already prays to. You will see this painting every single day, so personal meaning comes first.",
      },
      {
        title: "Size it to the mandir",
        description: "A canvas slightly narrower than the mandir keeps the focus on the altar. For a 3 ft unit, 24 to 30 inches works well.",
      },
      {
        title: "Keep it clear of the diya",
        description: "Heat, soot and oil can mark a canvas. Leave a generous gap above lamps and incense, and never hang art directly over a flame.",
      },
      {
        title: "Follow your family's custom",
        description: "Traditions differ from home to home. If your family priest or elders prefer a certain wall, go with that.",
      },
    ],
    vastu: {
      direction: "northeast",
      note: "The north-east, or Ishan kon, is traditionally considered the most auspicious place for prayer and devotional art.",
    },
    faqs: [
      {
        question: "Which direction should a god painting face in the pooja room?",
        answer:
          "In Vastu tradition the pooja room sits in the north-east, and paintings are placed on the east or west wall so you face east or west while praying. Many homes adapt this to the space they have.",
      },
      {
        question: "Can you paint our Kuldevata or family deity?",
        answer:
          "Yes. Share a reference photo through our custom order page or on WhatsApp, and an artist will paint it in the size you need. We share progress with you at each stage.",
      },
      {
        question: "What size painting should I choose for a small mandir?",
        answer: "For a mandir 2 to 3 feet wide, a 12 to 24 inch painting usually looks balanced.",
      },
    ],
    productSlugs: [
      "shri-krishna-canvas-painting-india",
      "shiv-ganesh-canvas-painting-abhisheka",
      "dagdusheth-ganapati-canvas-painting",
      VITTHAL,
      "divine-harmony-traditional-tanjore-painting",
      "mahadev-nandi",
      CLASSIC_GANESHA,
      "swami-samarth-canvas-painting",
      "maa-durga-the-eternal-grace",
      "gajanan-maharaj-canvas-painting",
      "shree-ganesh-divine-mandala",
      "panduranga-canvas-painting",
      "radha-krishna-with-canvas-painting",
      "shankar-maharaj-canvas-painting",
      "kedarnath-where-faith-meets-art",
      "baasuri-ganesha-canvas-painting",
    ],
    related: ["meditation-room", "entryway", "living-room"],
  },
  "dining-room": {
    h1: "Dining Room Paintings",
    tagline: "A backdrop for long family dinners",
    intro:
      "Warm landscapes, florals and storytelling scenes that give guests something to talk about while the second helping arrives.",
    metaTitle: "Dining Room Paintings Online India | Canvas Wall Art for Dining Spaces | Artace Studio",
    metaDescription:
      "Shop handmade dining room paintings online in India. Warm landscapes, florals and Indian scenes on canvas, custom sizes available, free shipping across India.",
    image: {
      src: "/images/dining-room.jpeg",
      alt: "Wooden six-seater dining table with a golden tree painting on the wall behind",
      width: 1402,
      height: 1122,
    },
    furniture: { type: "dining", label: "6-seater table", widthIn: 66 },
    guideTitle: "Make the table the centre of the room",
    tips: [
      {
        title: "Hang it for seated eyes",
        description: "People look at dining room art while sitting, so place it a little lower than you would in a hallway.",
      },
      {
        title: "Follow the table's shape",
        description: "A long table suits a wide canvas. A round table looks better with a square piece or a tight pair.",
      },
      {
        title: "Lean into warm colour",
        description: "Orange, ochre, rust and leafy green feel welcoming at mealtimes, especially under yellow light.",
      },
      {
        title: "Mind the kitchen side",
        description: "Keep canvas away from steam, tadka splatter and direct tap water. The wall farthest from the kitchen is safest.",
      },
    ],
    vastu: {
      direction: "southeast",
      note: "South-east is the Agni, or fire, corner linked with food and energy. Warm colours are the traditional match.",
    },
    faqs: [
      {
        question: "What kind of painting suits a dining room?",
        answer:
          "Landscapes, florals, village and market scenes, and warm abstracts all work well. Pick something with detail, since people sit in front of it for a while.",
      },
      {
        question: "What size painting should go behind a dining table?",
        answer: "For a six-seater table of about 5.5 feet, a canvas or set 36 to 48 inches wide looks balanced.",
      },
      {
        question: "Will cooking fumes damage a canvas painting?",
        answer:
          "Regular steam and oil can dull any painting. Hang it on a wall away from the stove and dust it gently with a soft, dry cloth. Our art care guide has more detail.",
      },
    ],
    productSlugs: [
      AUTUMN_GARDEN,
      "ghats-of-varanasi-canvas-handmade-paint",
      "vibrant-abstract-sunflower",
      INDIA_GATE,
      "waves-of-fortune-abstract-fish-canvas-painting",
      "horse-cart-2-canavs-painting",
      "amazing-bird-canvas-painting",
      COLORFUL_FLORAL,
      BICYCLE,
      "beauty-of-landscape",
      "orange-abstract-flower-canvas-painting-artace-studio",
      "a-memory-from-diary",
      "abstract-deer-canvas-wall-art",
      FISH_MADHUBANI,
    ],
    related: ["living-room", "hallway", "entryway"],
  },
  entryway: {
    h1: "Entrance & Foyer Paintings",
    tagline: "A warm namaste at the front door",
    intro:
      "The first few steps into your home deserve more than a shoe rack. Welcome guests with Ganesha, a Tanjore peacock or a striking landscape above the console.",
    metaTitle: "Entrance & Foyer Paintings Online India | Ganesha & Welcome Wall Art | Artace Studio",
    metaDescription:
      "Shop handmade paintings for your home entrance and foyer. Ganesha, Krishna, Tanjore peacocks and more, with simple Vastu placement tips. Free shipping across India.",
    image: {
      src: "/rooms/entryway.webp",
      alt: "Foyer with a tricolour Ganesha painting above a wooden console table",
      width: 1122,
      height: 1402,
    },
    photoProductSlug: TRICOLOR_GANESHA,
    furniture: { type: "console", label: "Console table", widthIn: 42 },
    guideTitle: "Make a small space feel welcoming",
    tips: [
      {
        title: "Go vertical",
        description: "Most flat entrances are narrow. A portrait-shaped canvas draws the eye up and makes the space feel taller.",
      },
      {
        title: "One clear subject",
        description: "Guests spend a few seconds here. A single figure or motif lands faster than a detailed scene.",
      },
      {
        title: "Add a warm light",
        description: "Foyers rarely get sunlight. A small picture light or a warm bulb above the canvas brings out the brushwork.",
      },
      {
        title: "Protect it from the door",
        description: "Leave room for the door swing, bags and umbrellas, and avoid walls that get wet in the monsoon.",
      },
    ],
    vastu: {
      direction: "north",
      note: "Entrances facing north or east are widely considered favourable. A Ganesha near the main door is a long-standing symbol of auspicious beginnings.",
    },
    faqs: [
      {
        question: "Which painting is best for the home entrance?",
        answer:
          "Ganesha is the classic choice, as he is worshipped at the start of anything new. Peacocks, elephants and bright landscapes also make a warm welcome.",
      },
      {
        question: "Can a Ganesha painting be placed at the main door?",
        answer:
          "Yes, many Indian homes do this. It is usually kept inside the entrance, at eye level or above, on a clean wall away from the shoe rack.",
      },
      {
        question: "What size works in a small apartment foyer?",
        answer: "A 16 to 24 inch wide canvas suits most flats. Above a 3.5 ft console, go up to about 28 inches.",
      },
    ],
    productSlugs: [
      TRICOLOR_GANESHA,
      "azure-peacock-traditional-tanjore-art",
      "ganesha-canvas-painting-india-rust-gold-wall-art",
      "shri-krishna-canvas-painting-india",
      WARLI_POT,
      "vakratund-ganesha-painting-for-living-room",
      "emerald-peacock-traditional-tanjore-art",
      "musical-ganesha-canvas-painting",
      GATEWAY,
      "ganesha-canvas-painting-india",
      "the-elephant-canvas-painting",
      DEER_SUNSET,
      "royal-violet-peacock-traditional-tanjore-art",
      "nandideva",
    ],
    related: ["hallway", "living-room", "pooja-room"],
  },
  hallway: {
    h1: "Hallway & Staircase Paintings",
    tagline: "Turn the walk-through into a gallery",
    intro:
      "Passages and stair walls are often the longest blank walls in the house. Fill them with sets, tall canvases and pieces that reward a second look.",
    metaTitle: "Hallway & Staircase Wall Paintings Online India | Artace Studio",
    metaDescription:
      "Shop handmade paintings for hallways, passages and staircase walls. Sets of 2 and 3, tall canvases and Warli-inspired art, with spacing tips and free shipping across India.",
    image: {
      src: "/rooms/hallway.webp",
      alt: "Passage with a Warli pot painting lit by a picture light above a dark wood console",
      width: 1200,
      height: 1600,
    },
    photoProductSlug: WARLI_POT,
    furniture: { type: "console", label: "Slim console", widthIn: 48 },
    guideTitle: "Space it like a gallery",
    tips: [
      {
        title: "Climb with the stairs",
        description: "Keep the centre of each painting about 57 inches above the step below it, so the row rises at the same angle as the railing.",
      },
      {
        title: "Use sets to cover length",
        description: "Two or three related canvases fill a long wall more gracefully than one oversized piece.",
      },
      {
        title: "Keep gaps equal",
        description: "Leave 2 to 4 inches between canvases. Even spacing makes a mixed set look deliberate.",
      },
      {
        title: "Stay slim in narrow passages",
        description: "Skip deep frames where people brush past. A stretched canvas sits closer to the wall.",
      },
    ],
    vastu: {
      direction: "northwest",
      note: "North-west is tied to air and movement. Birds, journeys and open skies are a natural theme for passages.",
    },
    faqs: [
      {
        question: "How do I arrange paintings on a staircase wall?",
        answer:
          "Follow the slope of the stairs. Mark a point about 57 inches above every second or third step, and centre one painting on each point.",
      },
      {
        question: "What size paintings suit a narrow passage?",
        answer:
          "Choose portrait canvases 12 to 20 inches wide. You view them from close up, so detail matters more than size.",
      },
      {
        question: "Can I order a matching set for my staircase?",
        answer:
          "Yes. Send us a photo of the wall and rough measurements on WhatsApp, or start a custom order, and we will suggest sizes and a theme that work together.",
      },
    ],
    productSlugs: [
      WARLI_POT,
      GEOMETRIC_SET,
      "monochrome-conceptual-canvas-painting-india",
      "abstract-face-canvas-painting-set-of-3",
      "the-religious-streets-of-india-canvas-painting",
      "warli-art-painting",
      GEOMETRIC_DIPTYCH,
      "sacred-temple-reflections-indian-temple-painting-on-canvas",
      "beauty-of-landscape",
      "horse-cart-1",
      "a-memory-from-diary",
      "standing-buddha-canvas-painting",
      BICYCLE,
    ],
    related: ["entryway", "living-room", "home-office"],
  },
  "kids-room": {
    h1: "Kids' Room Paintings",
    tagline: "Colour, animals and stories to grow up with",
    intro:
      "Elephants, camels, birds and bright Indian folk art that children enjoy now and won't outgrow by the next birthday.",
    metaTitle: "Kids Room Paintings Online India | Animal & Folk Art Canvas | Artace Studio",
    metaDescription:
      "Shop handmade kids room paintings online in India. Colourful animals, birds, Madhubani folk art and cheerful scenes on canvas, with custom name and theme options.",
    image: {
      src: "/rooms/kids-room.webp",
      alt: "Cosy kids' room with a painting of a girl running with the Indian flag",
      width: 1122,
      height: 1402,
    },
    photoProductSlug: "girl-with-indian-flag-painting-aratce-studio",
    furniture: { type: "bed", label: "Single bed", widthIn: 42 },
    guideTitle: "Pick art that grows with them",
    tips: [
      {
        title: "Let them choose between two",
        description: "Shortlist two paintings and give your child the final vote. They will be proud of the wall.",
      },
      {
        title: "Skip the cartoon phase",
        description: "Animals and folk art still look right at twelve. A favourite character may not last the year.",
      },
      {
        title: "Fix it firmly",
        description: "Use proper wall hooks, and hang art out of reach of climbers and flying cricket balls.",
      },
      {
        title: "Make it theirs",
        description: "A custom painting can include their name, pet or favourite place, and doubles as a birthday gift.",
      },
    ],
    vastu: {
      direction: "west",
      note: "West is commonly linked with children and creativity in Vastu. Cheerful, encouraging images are the usual advice.",
    },
    faqs: [
      {
        question: "Which paintings are good for a child's room?",
        answer:
          "Friendly animals, birds, nature and colourful folk art such as Madhubani. They hold a child's interest and still look good as they get older.",
      },
      {
        question: "Can I order a painting with my child's name?",
        answer:
          "Yes. Tell us the name, theme and colours through our custom order page. Custom pieces take about 4 to 5 days to paint, plus delivery.",
      },
      {
        question: "What size is right above a single bed or study table?",
        answer: "Around 20 to 28 inches wide suits a single bed or a 3 to 4 foot study table.",
      },
    ],
    productSlugs: [
      "girl-with-indian-flag-painting-aratce-studio",
      "rajasthani-camel-canvas-painting",
      DEER_MADHUBANI,
      "amazing-bird-canvas-painting",
      "the-elephant-canvas-painting",
      "vibrant-abstract-sunflower",
      FISH_MADHUBANI,
      "abstract-deer-canvas-wall-art",
      "natures-peacock-traditional-tanjore-painting",
      "elephant-2-canvas-painitng",
      "you-can-inspirational-tanjore-art",
      BICYCLE,
      "four-seasons-tree-canvas-painting",
      "a-beautiful-day-inspirational-tanjore-art",
    ],
    related: ["bedroom", "home-office", "living-room"],
  },
  "meditation-room": {
    h1: "Meditation Room Paintings",
    tagline: "One quiet corner in a busy home",
    intro:
      "Buddha, lotus and bamboo paintings for the corner where you do yoga, sit with your chai or simply switch off for ten minutes.",
    metaTitle: "Meditation & Yoga Room Paintings Online India | Buddha Canvas Art | Artace Studio",
    metaDescription:
      "Shop handmade meditation room paintings online in India. Buddha, lotus and bamboo canvas art for yoga corners and quiet spaces. Custom sizes, free shipping across India.",
    image: {
      src: "/rooms/meditation-room.webp",
      alt: "Quiet blue-grey room with a golden Buddha painting above a low wooden bench",
      width: 1600,
      height: 1600,
    },
    photoProductSlug: "golden-buddha-canvas-painting",
    furniture: { type: "bench", label: "Low bench", widthIn: 54 },
    guideTitle: "Build a corner that slows you down",
    tips: [
      {
        title: "Hang it at mat level",
        description: "If you sit on the floor, bring the painting down. Its centre should meet your eyes when you are seated.",
      },
      {
        title: "Leave empty wall around it",
        description: "One painting with space on every side feels calmer than a full gallery wall.",
      },
      {
        title: "Choose closed eyes, soft tones",
        description: "A meditating Buddha in muted blue, grey or gold is easier to rest your gaze on than a vivid scene.",
      },
      {
        title: "Use soft side light",
        description: "A floor lamp or a shaded window shows the texture without glare.",
      },
    ],
    vastu: {
      direction: "northeast",
      note: "North-east is traditionally the zone of prayer and clarity, and a natural place for a Buddha or lotus painting.",
    },
    faqs: [
      {
        question: "Which Buddha painting is best for a meditation room?",
        answer:
          "A seated or meditating Buddha with closed eyes and a calm palette. Place it at your seated eye level, facing your mat or cushion.",
      },
      {
        question: "Where should a Buddha painting be placed at home?",
        answer:
          "Tradition suggests a clean, respectful spot at or above eye level, often facing east. Most people avoid bathrooms, the floor and walls next to shoes.",
      },
      {
        question: "I don't have a separate room. Can this work in a corner?",
        answer: "Yes. A 20 to 24 inch canvas, a mat and a small lamp are enough to mark out a corner of a bedroom or balcony-side wall.",
      },
    ],
    productSlugs: [
      "golden-buddha-canvas-painting",
      "great-buddha-canvas-painting",
      "silence-peace",
      "complete-focus-canvas-paintings",
      "buddha-meditation-painting",
      "buddha-with-lotus-canvas-painting",
      "lord-buddha",
      "peace-handmade-canvas-painting-vastu",
      "blue-buddha-canvas-painting",
      "buddha-with-kalpataru-painting",
      "beauty-of-bamboo-canvas-painting",
      "the-enlightened-buddha-canvas-painting",
      "white-buddha-canvas-painting",
      "lucky-bamboo-tree-canvas-painting",
      "multi-color-buddha-canvas-painting",
    ],
    related: ["pooja-room", "bedroom", "home-office"],
  },
  "home-office": {
    h1: "Home Office & Study Paintings",
    tagline: "A better background than a blank wall",
    intro:
      "Clean geometrics, gold-toned forests and focused abstracts that look sharp on video calls and keep a study from feeling like a spare room.",
    metaTitle: "Home Office & Study Room Paintings Online India | Artace Studio",
    metaDescription:
      "Shop handmade home office and study room paintings online in India. Geometric, abstract and nature canvas art that looks good on video calls. Free shipping across India.",
    image: {
      src: "/rooms/home-office.webp",
      alt: "Home office with a blue and gold forest painting behind a wooden desk",
      width: 1600,
      height: 900,
    },
    photoProductSlug: "gold-forest-canvas-painting-india",
    furniture: { type: "desk", label: "Work desk", widthIn: 54 },
    guideTitle: "Set up a wall that works",
    tips: [
      {
        title: "Test it on camera",
        description: "Sit down, open your laptop camera and see which part of the wall shows. Hang the painting just beside your head, not behind it.",
      },
      {
        title: "Choose structure over noise",
        description: "Geometric and minimal pieces keep a small room orderly. Very busy scenes compete with your screen.",
      },
      {
        title: "Give your eyes a rest",
        description: "Place a landscape or forest scene where you look up from the screen. A bit of depth is a welcome break.",
      },
      {
        title: "Avoid glare",
        description: "Unglazed canvas doesn't reflect like glass, so it behaves well opposite a window or ring light.",
      },
    ],
    vastu: {
      direction: "north",
      note: "North is associated with career and Kuber, the keeper of wealth. Blues, greens and flowing scenes are a common choice.",
    },
    faqs: [
      {
        question: "Which painting is good for a study room or home office?",
        answer:
          "Geometric abstracts, forests and calm landscapes work well because they add interest without distracting you. Keep the palette to two or three main colours.",
      },
      {
        question: "What looks good behind me on video calls?",
        answer:
          "A single medium canvas, 24 to 36 inches wide, placed slightly to one side. Matte canvas won't reflect your lights the way glass does.",
      },
      {
        question: "Can I claim a GST invoice for office art?",
        answer:
          "We provide GST-compliant invoices on corporate and bulk orders. Contact us before ordering if you need one for your business, and check input credit rules with your accountant.",
      },
    ],
    productSlugs: [
      "gold-forest-canvas-painting-india",
      "botanical-geometric-wall-art-growth-within",
      "geometric-textured-wall-art-i-foundation-of-growth",
      "abstract-geometric-relief-wall-art-balance-in-form",
      GEOMETRIC_DIPTYCH,
      "blue-orange-abstract-flower-canvas-painting-artace-studio",
      "monochrome-conceptual-canvas-painting-india",
      "lucky-bamboo-tree-canvas-painting",
      GEOMETRIC_ABSTRACT,
      "abstract-green-flower-painting-modern-botanical-wall-art",
      "axis-of-gold-balance-canvas-art",
      "horse-cart-1",
      "be-yourself-inspirational-tanjore-art",
      "you-can-inspirational-tanjore-art",
    ],
    related: ["office", "hallway", "meditation-room"],
  },
  office: {
    h1: "Office & Cabin Paintings",
    tagline: "Art that says you mean business",
    intro:
      "Confident pieces for receptions, cabins, clinics and boardrooms. Buy one for your own desk wall, or let us plan the whole floor with a GST invoice.",
    metaTitle: "Office Paintings Online India | Cabin, Reception & Boardroom Art | Artace Studio",
    metaDescription:
      "Shop handmade office paintings online in India for cabins, receptions, clinics and boardrooms. Bulk orders with GST invoicing, custom sizes and free shipping across India.",
    image: {
      src: "/rooms/office.webp",
      alt: "Reception area with a deer at sunset painting between two wall lights",
      width: 1600,
      height: 1143,
    },
    photoProductSlug: DEER_SUNSET,
    furniture: { type: "desk", label: "Executive desk", widthIn: 66 },
    guideTitle: "Dress the walls clients notice",
    tips: [
      {
        title: "Spend on the reception",
        description: "It is the one wall every visitor sees. Put your largest, most confident piece there.",
      },
      {
        title: "Match the message",
        description: "Tigers and horses suggest drive, landmarks show roots, and geometrics feel modern. Pick what fits your business.",
      },
      {
        title: "Repeat a palette by floor",
        description: "Different paintings in the same three colours make cabins and corridors feel like one company.",
      },
      {
        title: "Plan bulk orders early",
        description: "Handmade art takes time. Share a floor plan and your opening date so we can schedule the work around it.",
      },
    ],
    vastu: {
      direction: "south",
      note: "South is linked with recognition and success. Horses, sunrise tones and strong figures are popular in cabins.",
    },
    faqs: [
      {
        question: "Which painting is best for an office cabin?",
        answer:
          "One strong, uncluttered piece works best: a tiger, a horse, a city landmark or a geometric abstract. For a 5.5 ft desk, choose a canvas 36 to 44 inches wide.",
      },
      {
        question: "Do you take bulk orders with a GST invoice?",
        answer:
          "Yes. We handle anything from a single boardroom piece to more than 100 paintings, with GST-compliant invoicing and a dedicated contact.",
      },
      {
        question: "Can we rent paintings for our office?",
        answer:
          "Yes. Rentals run from one week to six months or more, with installation included. Visit our art rentals page for current plans.",
      },
    ],
    productSlugs: [
      DEER_SUNSET,
      "bengal-tiger-canvas-painting-india",
      "geometric-textured-wall-art-i-foundation-of-growth",
      GATEWAY,
      "horse-cart-2-canavs-painting",
      SHIVAJI,
      "botanical-geometric-wall-art-growth-within",
      "ghats-of-varanasi-canvas-handmade-paint",
      "abstract-geometric-relief-wall-art-balance-in-form",
      CUBIST,
      INDIA_GATE,
      "nandi",
      "waves-of-fortune-abstract-fish-canvas-painting",
      GEOMETRIC_SET,
    ],
    related: ["home-office", "entryway", "hallway"],
  },
};

export const ROOMS: readonly Room[] = ROOM_NAV.map((room) => ({ ...room, ...ROOM_CONTENT[room.slug] }));

export const getRoom = (slug: string): Room | undefined => ROOMS.find((room) => room.slug === slug);

// Main photos that can't stand in for a bare canvas in the wall preview:
// framed studio shots, and sets photographed on a white or black background.
const NOT_PREVIEWABLE = new Set<string>([
  "shree-ganesh-divine-mandala",
  "kedarnath-where-faith-meets-art",
  "maa-durga-the-eternal-grace",
  "shyam-radha-krishna-painting",
  "radhe-mohan-canvas-painting",
  "abstract-face-canvas-painting-set-of-3",
  "four-seasons-tree-canvas-painting",
  "lucky-bamboo-tree-canvas-painting",
  CUBIST,
  GEOMETRIC_SET,
  GEOMETRIC_ABSTRACT,
  GEOMETRIC_DIPTYCH,
]);

export const isPreviewable = (productSlug: string) =>
  !NOT_PREVIEWABLE.has(productSlug) && !productSlug.includes("tanjore");

/** Shared questions, answered from the confirmed facts in lib/llm-info. */
export const COMMON_ROOM_FAQS: RoomFaq[] = [
  {
    question: "Is shipping free, and how long does delivery take?",
    answer:
      "Shipping is free across India. The expected delivery window for your location and framing choice is shown on each product page.",
  },
  {
    question: "Can I return a painting if it doesn't suit my room?",
    answer:
      "Yes, default-size paintings without a frame can be returned within 15 days of delivery in India, if they are unused and in the original packaging. Custom sizes and framed paintings are not returnable, so ask us for a preview or advice first.",
  },
  {
    question: "Can I get a painting in a custom size?",
    answer:
      "Yes. Most paintings can be made in a custom size. Custom work takes about 4 to 5 days to paint, and we share progress with you along the way.",
  },
];
