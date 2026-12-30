"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Furniture, { FURNITURE_HEIGHT } from "@/components/rooms/Furniture";
import { whatsappHref } from "@/components/rooms/filters";
import { useCurrency } from "@/components/currency/CurrencyProvider";
import type { FurnitureType } from "@/lib/rooms-content";
import type { RoomProductCard } from "@/lib/rooms";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";

export type PreviewFurniture = { type: FurnitureType; label: string; widthIn: number };

type Props = {
  title: string;
  intro: string;
  products: RoomProductCard[];
  /** One entry hides the furniture picker. */
  furniture: PreviewFurniture[];
};

const WALLS = [
  { name: "Ivory", color: "#efe7d8" },
  { name: "Haldi", color: "#dcae58" },
  { name: "Terracotta", color: "#bd7354" },
  { name: "Tulsi", color: "#8d9f83" },
  { name: "Peacock", color: "#2f6168" },
  { name: "Stone", color: "#b9b6b0" },
];

// The scene is a 10 ft wide, 8 ft 4 in high section of wall, in inches.
const SCENE_WIDTH = 120;
const SCENE_HEIGHT = 100;
const FLOOR = 11;
const GAP_ABOVE_FURNITURE = 7;
const WIDTHS = [12, 16, 20, 24, 30, 36, 42, 48, 54, 60, 72];

const toPercent = (inches: number, total: number) => `${(inches / total) * 100}%`;
const formatFeet = (inches: number) => {
  const feet = Math.floor(inches / 12);
  const rest = inches % 12;
  return rest ? `${feet} ft ${rest} in` : `${feet} ft`;
};

const getVerdict = (ratio: number) => {
  if (ratio < 0.4) return { label: "A little small", tone: "text-[#9a4a22]", text: "It may look lost here. Go up a size, or hang two or three together." };
  if (ratio < 0.5) return { label: "Understated", tone: "text-[#1f1f1f]", text: "Works for a quiet look. One size up would feel fuller." };
  if (ratio <= 0.8) return { label: "Just right", tone: "text-[#1f7a4d]", text: "Between half and three-quarters of the width below it, which is what designers aim for." };
  return { label: "Bold", tone: "text-[#9a4a22]", text: "Wider than most designers suggest. Try a size down, unless you want drama." };
};

export default function WallPreview({ title, intro, products, furniture }: Props) {
  const { formatPrice } = useCurrency();
  const [productId, setProductId] = useState(products[0]?.id);
  const [furnitureIndex, setFurnitureIndex] = useState(0);
  const [furnitureWidth, setFurnitureWidth] = useState(furniture[0].widthIn);
  const [wall, setWall] = useState(WALLS[0]);
  // null follows the recommended size until the shopper picks one.
  const [pickedWidth, setPickedWidth] = useState<number | null>(null);
  const [ratio, setRatio] = useState(1);
  const imageRef = useRef<HTMLImageElement>(null);

  const product = products.find((item) => item.id === productId) ?? products[0];
  const item = furniture[furnitureIndex];
  const furnitureHeight = FURNITURE_HEIGHT[item.type];
  const maxHeight = SCENE_HEIGHT - FLOOR - furnitureHeight - GAP_ABOVE_FURNITURE - 3;

  // A cached image can finish loading before React attaches onLoad.
  useEffect(() => {
    const image = imageRef.current;
    if (image?.complete && image.naturalWidth) setRatio(image.naturalWidth / image.naturalHeight);
  }, [product?.id]);

  // Only widths that fit under this ceiling at the painting's own shape.
  const widths = useMemo(() => {
    const fitting = WIDTHS.filter((width) => width / ratio <= maxHeight);
    return fitting.length > 0 ? fitting : [WIDTHS[0]];
  }, [ratio, maxHeight]);

  if (!product) return null;

  const ideal = furnitureWidth * 0.66;
  const recommended = widths.reduce((best, width) =>
    Math.abs(width - ideal) < Math.abs(best - ideal) ? width : best
  );
  const width = pickedWidth !== null && widths.includes(pickedWidth) ? pickedWidth : recommended;
  const height = Math.round(width / ratio);
  const verdict = getVerdict(width / furnitureWidth);
  // Listings write sizes in either order, so compare the side that is the
  // width at this painting's orientation. Allow an inch for rounding.
  const isListed = product.sizes.some(
    ([a, b]) => Math.abs((ratio >= 1 ? Math.max(a, b) : Math.min(a, b)) - width) <= 1
  );

  const chooseFurniture = (index: number) => {
    setFurnitureIndex(index);
    setFurnitureWidth(furniture[index].widthIn);
  };

  const message =
    `Hi Artace Studio, I'd like "${product.name}" at about ${width} x ${height} inches, ` +
    `above a ${formatFeet(furnitureWidth)} wide ${item.label.toLowerCase()}. Is this size possible, and what would it cost?`;

  return (
    <section id="wall-preview" className="scroll-mt-32 bg-[#f4f0e8] py-16 md:py-24">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <div className="max-w-[760px]">
          <h2 className="font-display text-[32px] leading-[1.1] text-[#1f1f1f] md:text-[48px]">{title}</h2>
          <p className="mt-4 text-[16px] leading-[1.7] text-[#5b5b5b] md:text-[18px]">{intro}</p>
        </div>

        <div className="mt-8 grid gap-8 md:mt-12 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-12">
          <div className="min-w-0">
            <div
              data-testid="wall-scene"
              role="img"
              aria-label={`${product.name}, ${width} by ${height} inches, above a ${formatFeet(furnitureWidth)} ${item.label.toLowerCase()} on a ${wall.name} wall`}
              className="relative w-full overflow-hidden rounded-[20px] transition-colors duration-500"
              style={{ aspectRatio: `${SCENE_WIDTH} / ${SCENE_HEIGHT}`, backgroundColor: wall.color }}
            >
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.38),transparent_62%)]" />
              <div
                className="absolute inset-x-0 bottom-0 border-t-[5px] border-[#f7f2e8] bg-[#b98d63]"
                style={{ height: toPercent(FLOOR, SCENE_HEIGHT) }}
              />
              <div
                className="rooms-scene-move absolute left-1/2 -translate-x-1/2 bg-white shadow-[0_10px_22px_rgba(0,0,0,0.32)]"
                style={{
                  width: toPercent(width, SCENE_WIDTH),
                  aspectRatio: String(ratio),
                  bottom: toPercent(FLOOR - 3 + furnitureHeight + GAP_ABOVE_FURNITURE, SCENE_HEIGHT),
                }}
              >
                <Image
                  ref={imageRef}
                  key={product.id}
                  src={product.image}
                  alt=""
                  fill
                  sizes="(max-width: 1023px) 60vw, 480px"
                  onLoad={(event) => {
                    const image = event.currentTarget;
                    setRatio(image.naturalWidth / image.naturalHeight);
                  }}
                  className="object-cover"
                />
              </div>
              <div
                className="rooms-scene-move absolute left-1/2 -translate-x-1/2"
                style={{
                  width: toPercent(furnitureWidth, SCENE_WIDTH),
                  height: toPercent(furnitureHeight, SCENE_HEIGHT),
                  bottom: toPercent(FLOOR - 3, SCENE_HEIGHT),
                }}
              >
                <Furniture type={item.type} />
              </div>
            </div>

            <div role="group" aria-label="Painting" className="rooms-scroller -mx-6 mt-4 flex gap-3 overflow-x-auto px-6 py-1 md:mx-0 md:px-1">
              {products.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={option.id === product.id}
                  aria-label={option.name}
                  onClick={() => setProductId(option.id)}
                  className={`app-press relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-[12px] ring-offset-2 ring-offset-[#f4f0e8] transition-shadow ${
                    option.id === product.id ? "ring-2 ring-[#1f1f1f]" : "hover:ring-1 hover:ring-[#1f1f1f]/40"
                  }`}
                >
                  <Image src={option.image} alt="" fill sizes="72px" className="object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div className="min-w-0 space-y-6">
            <fieldset>
              <legend className="text-[15px] font-semibold text-[#1f1f1f]">Wall colour: {wall.name}</legend>
              <div className="mt-2.5 flex flex-wrap gap-3">
                {WALLS.map((option) => (
                  <button
                    key={option.name}
                    type="button"
                    aria-label={option.name}
                    aria-pressed={option.name === wall.name}
                    onClick={() => setWall(option)}
                    style={{ backgroundColor: option.color }}
                    className={`app-press h-11 w-11 rounded-full border border-black/15 ring-offset-2 ring-offset-[#f4f0e8] ${
                      option.name === wall.name ? "ring-2 ring-[#1f1f1f]" : ""
                    }`}
                  />
                ))}
              </div>
            </fieldset>

            {furniture.length > 1 && (
              <label className="block text-[15px] font-semibold text-[#1f1f1f]">
                Hanging above
                <select
                  value={furnitureIndex}
                  onChange={(event) => chooseFurniture(Number(event.target.value))}
                  className="mt-2.5 block min-h-12 w-full rounded-[12px] border border-[#1f1f1f]/20 bg-white px-4 text-[16px] font-normal"
                >
                  {furniture.map((option, index) => (
                    <option key={option.label} value={index}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="block text-[15px] font-semibold text-[#1f1f1f]">
              <span className="flex justify-between gap-4">
                {item.label} width
                <span className="font-normal text-[#5b5b5b]">{formatFeet(furnitureWidth)}</span>
              </span>
              <input
                type="range"
                min={24}
                max={96}
                step={6}
                value={furnitureWidth}
                aria-valuetext={formatFeet(furnitureWidth)}
                onChange={(event) => setFurnitureWidth(Number(event.target.value))}
                className="mt-2 h-11 w-full cursor-pointer accent-[#1f1f1f]"
              />
            </label>

            <fieldset className="min-w-0">
              <legend className="text-[15px] font-semibold text-[#1f1f1f]">Painting width</legend>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {widths.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={option === width}
                    onClick={() => setPickedWidth(option)}
                    className={`app-press min-h-11 min-w-[52px] rounded-[10px] border px-3 text-[14px] font-medium transition-colors ${
                      option === width
                        ? "border-[#1f1f1f] bg-[#1f1f1f] text-white"
                        : "border-[#1f1f1f]/20 bg-white text-[#1f1f1f] hover:border-[#1f1f1f]"
                    }`}
                  >
                    {option}&Prime;
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="rounded-[18px] bg-white p-5 md:p-6">
              <p aria-live="polite" className="text-[15px] leading-relaxed text-[#5b5b5b]">
                <span className={`block font-display text-[24px] leading-tight ${verdict.tone}`}>{verdict.label}</span>
                <span className="mt-1.5 block">
                  {width} x {height} inches. {verdict.text}
                </span>
              </p>
              <div className="mt-4 border-t border-black/10 pt-4">
                <h3 className="font-display text-[19px] leading-snug text-[#1f1f1f]">{product.name}</h3>
                <p className="mt-1 text-[15px] text-[#5b5b5b]">
                  {isListed && product.price !== null
                    ? `${product.sizes.length > 1 ? "From " : ""}${formatPrice(product.price)}`
                    : "Ask us for the price and availability in this size"}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
                  {isListed ? (
                    <Link
                      href={`/shop/${product.slug}`}
                      className="app-press inline-flex min-h-12 items-center gap-2 rounded-[12px] bg-[#1f1f1f] px-6 text-[16px] font-medium text-white"
                    >
                      View painting
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  ) : (
                    <>
                      <a
                        href={whatsappHref(message)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="app-press inline-flex min-h-12 items-center gap-2.5 rounded-[12px] bg-[#1f1f1f] px-6 text-[16px] font-medium text-white"
                      >
                        <WhatsAppIcon className="h-5 w-5" />
                        Get a price on WhatsApp
                      </a>
                      <Link
                        href={`/shop/${product.slug}`}
                        className="inline-flex min-h-11 items-center text-[15px] font-medium text-[#1f1f1f] underline underline-offset-4"
                      >
                        See listed size
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
