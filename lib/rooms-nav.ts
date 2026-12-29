// lib/rooms-nav.ts
//
// The list of rooms, in display order. Kept apart from rooms-content.ts so
// the navbar and footer, which load on every page, don't ship the page copy.

export type RoomGroup = "home" | "sacred" | "work";

export const ROOM_NAV = [
  { slug: "living-room", name: "Living Room", group: "home" },
  { slug: "bedroom", name: "Bedroom", group: "home" },
  { slug: "pooja-room", name: "Pooja Room", group: "sacred" },
  { slug: "dining-room", name: "Dining Room", group: "home" },
  { slug: "entryway", name: "Entrance & Foyer", group: "home" },
  { slug: "hallway", name: "Hallway & Staircase", group: "home" },
  { slug: "kids-room", name: "Kids' Room", group: "home" },
  { slug: "meditation-room", name: "Meditation Room", group: "sacred" },
  { slug: "home-office", name: "Home Office", group: "work" },
  { slug: "office", name: "Office & Cabin", group: "work" },
] as const satisfies ReadonlyArray<{ slug: string; name: string; group: RoomGroup }>;

export type RoomSlug = (typeof ROOM_NAV)[number]["slug"];

export const ROOM_LINKS = ROOM_NAV.map((room) => ({
  name: room.name as string,
  href: `/rooms/${room.slug}`,
}));

export const ROOM_GROUPS: Array<{ id: RoomGroup; label: string }> = [
  { id: "home", label: "Home" },
  { id: "sacred", label: "Pooja & calm" },
  { id: "work", label: "Work" },
];
