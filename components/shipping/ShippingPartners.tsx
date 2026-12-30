import Image from "next/image";

type Partner = { name: string; image: string; width: number; height: number; dark?: boolean; tall?: boolean; symbol?: boolean };

// XpressBees' logo has white lettering, so it sits on a dark plate. Shiprocket's
// is only a symbol, so its name is written beside it. Shadowfax's includes a
// tagline, so it needs more room for the name to read at the same size.
const PARTNERS: Partner[] = [
  { name: "Delhivery", image: "/couriers/delhivery.webp", width: 300, height: 48 },
  { name: "Blue Dart", image: "/couriers/blue-dart.webp", width: 300, height: 45 },
  { name: "DTDC", image: "/couriers/dtdc.webp", width: 300, height: 68 },
  { name: "XpressBees", image: "/couriers/xpressbees.webp", width: 300, height: 48, dark: true },
  { name: "Shadowfax", image: "/couriers/shadowfax.webp", width: 295, height: 90, tall: true },
  { name: "Shiprocket", image: "/couriers/shiprocket.webp", width: 81, height: 90, symbol: true },
];

// `unoptimized`: the files are already small, so they skip the image resizer.
function PartnerLogos({ small = false }: { small?: boolean }) {
  return (
    <ul className={`grid gap-px overflow-hidden border border-[#17161a]/15 bg-[#17161a]/15 ${small ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"}`}>
      {PARTNERS.map(({ name, image, width, height, dark, tall, symbol }) => {
        // Equal area rather than equal width, so long and stacked logos look the same size.
        const size = symbol ? (small ? 22 : 38) : Math.round(Math.min(Math.sqrt((small ? 1000 : 3000) * (tall ? 1.6 : 1) * (width / height)), small ? 82 : 138));
        return (
          <li key={name} className={`flex items-center justify-center ${small ? "h-[52px] gap-1.5 px-1.5" : "h-[88px] gap-2 px-4 md:h-[104px]"} ${dark ? "bg-[#17161a]" : "bg-white"}`}>
            <Image src={image} alt={symbol ? "" : name} width={width} height={height} unoptimized style={{ width: size, height: "auto" }} className="max-w-full" />
            {symbol && <span className={`font-semibold text-[#17161a] ${small ? "text-[12px]" : "text-[18px]"}`}>{name}</span>}
          </li>
        );
      })}
    </ul>
  );
}

/** Full-width band for the homepage, shop and landing pages. */
export default function ShippingPartners() {
  return (
    <section aria-labelledby="shipping-partners" className="bg-white px-4 py-12 text-[#17161a] sm:px-6 md:px-12 md:py-16">
      <div className="mx-auto max-w-[1344px]">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between md:gap-10">
          <h2 id="shipping-partners" className="text-balance font-display text-[28px] leading-[1.15] md:text-[38px]">Packed in Pune, delivered by names you know</h2>
          <p className="text-[16px] leading-[1.6] md:shrink-0 md:text-[17px]">Free shipping on every order across India</p>
        </div>
        <div className="mt-7 md:mt-9"><PartnerLogos /></div>
      </div>
    </section>
  );
}

/** Small version for the cart, checkout and product delivery details. */
export function ShippingPartnersCompact({ className = "" }: { className?: string }) {
  return (
    <div data-testid="shipping-partners" className={className}>
      <div className="mb-2.5 text-[13px] font-semibold leading-5 text-[#1f1f1f]">Our delivery partners in India</div>
      <PartnerLogos small />
    </div>
  );
}
