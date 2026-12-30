import Image from "next/image";
import { motion, type MotionValue } from "framer-motion";
import { getPerson, type PersonId } from "@/lib/team/content";

// One zigzag brush stroke across the picture, in fractions of its size.
const STROKE = "M-0.1 0.06 L1.1 -0.02 L-0.1 0.24 L1.1 0.2 L-0.1 0.46 L1.1 0.42 L-0.1 0.68 L1.1 0.64 L-0.1 0.9 L1.1 0.86 L-0.1 1.1 L1.1 1.08";

type Props = {
  person: PersonId;
  /** Unique on the page: names the SVG mask. */
  maskId: string;
  /** Paints in over time when it turns true… */
  painted?: boolean;
  /** …or follows a scroll value from 1 (sketch) to 0 (painted). */
  offset?: MotionValue<number>;
  priority?: boolean;
  sizes: string;
  decorative?: boolean;
};

/** A pencil portrait that gets painted in by a brush. Fills its positioned parent. */
export default function PaintedPortrait({ person, maskId, painted = false, offset, priority, sizes, decorative }: Props) {
  const { name } = getPerson(person);
  const stroke = { d: STROKE, pathLength: 1, strokeDasharray: "1 1", fill: "none", stroke: "#fff", strokeWidth: 0.3, strokeLinejoin: "round" as const };
  return (
    <>
      <Image src={`/team/${person}-sketch.webp`} alt={decorative ? "" : `Portrait of ${name}`} fill priority={priority} sizes={sizes} className="object-cover" />
      <svg aria-hidden="true" className="absolute inset-0 h-full w-full" data-painted={painted}>
        <defs>
          <mask id={maskId} maskUnits="objectBoundingBox" maskContentUnits="objectBoundingBox" x="0" y="0" width="1" height="1">
            {offset ? (
              <motion.path {...stroke} style={{ strokeDashoffset: offset }} />
            ) : (
              <path {...stroke} style={{ strokeDashoffset: painted ? 0 : 1 }} className="transition-[stroke-dashoffset] duration-[1700ms] ease-in-out motion-reduce:transition-none" />
            )}
          </mask>
        </defs>
        <image href={`/team/${person}.webp`} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" mask={`url(#${maskId})`} />
      </svg>
    </>
  );
}
