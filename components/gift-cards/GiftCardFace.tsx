import Image from "next/image";
import { formatInr, getDesign, type GiftDesignId } from "@/lib/gift-cards/designs";

type Props = {
  design: GiftDesignId;
  amount: number;
  to?: string;
  from?: string;
  message?: string;
  code?: string;
  priority?: boolean;
  className?: string;
};

/** The gift card itself. Text sizes follow the card's own width (cqw), so it scales as one object. */
export default function GiftCardFace({ design: id, amount, to, from, message, code, priority, className = "" }: Props) {
  const design = getDesign(id);
  // Long names and messages get smaller text so the code always fits.
  const long = `${to ?? ""}${message ?? ""}${from ?? ""}`.length > 80;
  return (
    <div className={`[container-type:inline-size] ${className}`}>
      <div
        className="relative flex aspect-[8/5] w-full overflow-hidden rounded-[4.5cqw] text-[#fbf6ec] shadow-[0_24px_50px_-16px_rgba(0,0,0,0.55)] transition-colors duration-500"
        style={{ backgroundColor: design.panel }}
      >
        <div className="flex w-1/2 flex-col p-[5cqw]">
          <span className="text-[3cqw] font-medium">Artace Gift Card</span>
          <span className="mt-[0.5cqw] font-display text-[10cqw] leading-[1.1] tabular-nums">{formatInr(amount)}</span>
          <span className={`mt-auto block break-words ${long ? "text-[2.6cqw] leading-[1.35]" : "text-[3.1cqw] leading-[1.4]"}`}>
            {to && <span className="block font-semibold">For {to}</span>}
            {message && <span className="block">{message}</span>}
            {from && <span className="mt-[1cqw] block">From {from}</span>}
            {!to && !message && !from && <span className="block">Choose something you love.</span>}
          </span>
          {code && <span className="mt-[2cqw] whitespace-nowrap font-mono text-[3cqw] font-semibold">{code}</span>}
        </div>
        <div className="relative w-1/2">
          <Image
            key={design.id}
            src={design.image}
            alt={design.alt}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, 300px"
            className="app-fade-enter object-cover"
          />
        </div>
      </div>
    </div>
  );
}
