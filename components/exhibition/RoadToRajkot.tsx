"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CITIES, RAJKOT } from "@/lib/exhibition/content";

const SCALE = 118;
const MID_LAT = Math.cos((20.8 * Math.PI) / 180);
const project = ({ lat, lon }: { lat: number; lon: number }) => ({ x: (lon - 69.55) * SCALE * MID_LAT, y: (23.45 - lat) * SCALE });

// Where each label sits around its dot.
const LABEL: Record<string, { dx: number; dy: number; anchor: "start" | "middle" | "end" }> = {
  Morbi: { dx: 0, dy: -14, anchor: "middle" },
  Jamnagar: { dx: 0, dy: -14, anchor: "middle" },
  Junagadh: { dx: 0, dy: 30, anchor: "middle" },
  Bhavnagar: { dx: 12, dy: 24, anchor: "start" },
  Ahmedabad: { dx: 0, dy: -14, anchor: "middle" },
  Vadodara: { dx: 4, dy: 30, anchor: "middle" },
  Pune: { dx: -16, dy: 10, anchor: "end" },
};

/** The cities the artists came from, drawn to scale and meeting in Rajkot. */
export default function RoadToRajkot() {
  const still = useReducedMotion();
  const hub = project(RAJKOT);
  return (
    <svg viewBox="0 0 520 620" role="img" aria-label="Map of the cities the artists came from: Morbi, Jamnagar, Junagadh, Bhavnagar, Ahmedabad, Vadodara and, furthest away, Pune, all leading to Rajkot" className="h-auto w-full overflow-visible">
      {CITIES.map((city, index) => {
        const { x, y } = project(city);
        const ours = city.name === "Pune";
        const bend = ours ? -46 : 14;
        const cx = (x + hub.x) / 2 + bend;
        const cy = (y + hub.y) / 2 + (ours ? 34 : -12);
        const { dx, dy, anchor } = LABEL[city.name];
        const delay = still ? 0 : index * 0.16;
        return (
          <g key={city.name}>
            <motion.path
              d={`M${x} ${y} Q${cx} ${cy} ${hub.x} ${hub.y}`}
              fill="none"
              stroke="#fff"
              strokeWidth={ours ? 5 : 2}
              strokeLinecap="round"
              initial={still ? false : { pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: 1, opacity: ours ? 1 : 0.7 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: ours ? 1.8 : 0.9, delay, ease: "easeInOut", opacity: { duration: 0.1, delay } }}
            />
            <circle cx={x} cy={y} r={ours ? 10 : 6} fill="#fff" />
            <text x={x + dx} y={y + dy} textAnchor={anchor} fill="#fff" className={ours ? "font-display text-[38px]" : "text-[19px]"}>{city.name}</text>
          </g>
        );
      })}
      <circle cx={hub.x} cy={hub.y} r={15} fill="#17161a" stroke="#fff" strokeWidth={5} />
      <text x={hub.x + 26} y={hub.y + 11} fill="#fff" stroke="#c2182b" strokeWidth={12} strokeLinejoin="round" paintOrder="stroke" className="font-display text-[34px]">Rajkot</text>
    </svg>
  );
}
