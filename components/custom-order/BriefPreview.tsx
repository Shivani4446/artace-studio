"use client";

import { useState } from "react";
import Image from "next/image";
import Furniture, { FURNITURE_HEIGHT } from "@/components/rooms/Furniture";
import { BRIEF_ROOMS, PALETTES, STYLES, sizeVerdict } from "@/lib/custom-order/content";
import { useBrief } from "./BriefProvider";

const WALLS = [
  { name: "Ivory", color: "#efe7d8" },
  { name: "Haldi", color: "#dcae58" },
  { name: "Terracotta", color: "#bd7354" },
  { name: "Tulsi", color: "#8d9f83" },
  { name: "Peacock", color: "#2f6168" },
];
const FLOOR = 11;
const GAP = 7;
const SCENE_RATIO = 1.2;
const percent = (value: number, total: number) => `${(value / total) * 100}%`;

/** The visitor's wall, to scale: furniture for the room, canvas at the chosen size. */
export default function BriefPreview() {
  const { style, room: roomId, shownSize, size, palette, references, finish } = useBrief();
  const [wall, setWall] = useState(WALLS[0]);
  const room = BRIEF_ROOMS.find((item) => item.id === roomId) ?? BRIEF_ROOMS[0];
  const sample = STYLES.find((item) => item.id === style) ?? STYLES[1];
  const colors = PALETTES.find((item) => item.name === palette)?.colors;
  const reference = references[0];

  const { width, height } = shownSize;
  const furnitureHeight = FURNITURE_HEIGHT[room.furniture];
  // Zooms out when a tall or wide canvas needs more wall.
  const sceneHeight = Math.max(100, FLOOR + furnitureHeight + GAP + height + 6, (width + 14) / SCENE_RATIO);
  const sceneWidth = sceneHeight * SCENE_RATIO;

  return (
    <div className="overflow-hidden rounded-[22px] bg-white">
      <div
        data-testid="brief-scene"
        role="img"
        aria-label={`A ${width} by ${height} inch painting, to scale, above a ${room.furnitureLabel}`}
        className="relative overflow-hidden transition-colors duration-500"
        style={{ aspectRatio: SCENE_RATIO, backgroundColor: wall.color }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.4),transparent_62%)]" />
        <div
          className="rooms-scene-move absolute inset-x-0 bottom-0 border-t-[5px] border-[#f7f2e8] bg-[#b98d63]"
          style={{ height: percent(FLOOR, sceneHeight) }}
        />
        <div
          className={`rooms-scene-move absolute left-1/2 -translate-x-1/2 overflow-hidden shadow-[0_10px_22px_rgba(0,0,0,0.35)] ${
            finish === "Framed" ? "outline outline-[5px] outline-[#3d2519]" : ""
          }`}
          style={{
            width: percent(width, sceneWidth),
            height: percent(height, sceneHeight),
            bottom: percent(FLOOR - 3 + furnitureHeight + GAP, sceneHeight),
          }}
        >
          {reference ? (
            // eslint-disable-next-line @next/next/no-img-element -- local blob preview
            <img src={reference.preview} alt="" className="h-full w-full object-cover" />
          ) : (
            <Image key={sample.id} src={sample.image} alt="" fill sizes="(max-width: 1023px) 60vw, 340px" className="app-fade-enter object-cover" />
          )}
        </div>
        <div
          className="rooms-scene-move absolute left-1/2 -translate-x-1/2"
          style={{
            width: percent(room.widthIn, sceneWidth),
            height: percent(furnitureHeight, sceneHeight),
            bottom: percent(FLOOR - 3, sceneHeight),
          }}
        >
          <Furniture type={room.furniture} />
        </div>
        {colors && (
          <div className="absolute left-4 top-4 flex overflow-hidden rounded-[8px] shadow-md" aria-hidden="true">
            {colors.map((color) => (
              <span key={color} className="h-9 w-7" style={{ backgroundColor: color }} />
            ))}
          </div>
        )}
      </div>
      <div className="p-4 md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span aria-live="polite" className="text-[17px] font-semibold text-[#1f1f1f]">
            {width}&Prime; x {height}&Prime;
            {!size && <span className="font-normal text-[#5b5b5b]"> suggested</span>}
          </span>
          <div role="group" aria-label="Wall colour" className="flex">
            {WALLS.map((item) => (
              <button
                key={item.name}
                type="button"
                aria-label={`${item.name} wall`}
                aria-pressed={item.name === wall.name}
                onClick={() => setWall(item)}
                className="flex h-11 w-10 items-center justify-center"
              >
                <span
                  className={`h-7 w-7 rounded-full border border-black/15 ring-offset-2 ${item.name === wall.name ? "ring-2 ring-[#1f1f1f]" : ""}`}
                  style={{ backgroundColor: item.color }}
                />
              </button>
            ))}
          </div>
        </div>
        <div className="mt-1 text-[14px] leading-[1.55] text-[#5b5b5b]">
          {sizeVerdict(width, height, room.widthIn, room.furnitureLabel)}{" "}
          {reference
            ? "Your reference is shown to give a sense of scale."
            : "The painting shown is an example from our shop. Yours will be new."}
        </div>
      </div>
    </div>
  );
}
