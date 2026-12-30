import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Globe2,
  MessagesSquare,
  Palette,
  Quote,
  Star,
} from "lucide-react";
import ShippingPartners from "@/components/shipping/ShippingPartners";
import AddToCartButton from "@/components/cart/AddToCartButton";
import WishlistHeart from "@/components/wishlist/WishlistHeart";
import CollectionEditorialLoop from "@/components/collections/CollectionEditorialLoop";
import FAQSection, { type FAQItem } from "@/components/seo/FAQSection";
import {
  getCollectionHeadline,
  getCollectionHref,
  getCollectionTheme,
} from "@/utils/collections";
import { getExchangeRates } from "@/lib/currency/rates";
import { formatConvertedPrice } from "@/lib/currency/convert";
import { CURRENCY_COOKIE_NAME, parseCurrencyCode } from "@/lib/currency/cookie";
import type { CurrencyCode, ExchangeRates } from "@/lib/currency/types";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";

type CollectionProductCard = {
  id: number;
  slug: string;
  name: string;
  image: string;
  imageAlt: string;
  price: number | null;
  regularPrice: number | null;
  currencyCode: string;
  currencySymbol: string;
  sizeLabel: string;
  mediumLabel: string;
};

type CollectionSuggestionCard = {
  slug: string;
  name: string;
  image: string;
  imageAlt: string;
  productCount: number;
};

type CollectionTestimonial = {
  quote: string;
  name: string;
  location: string;
};

type CollectionLandingPageProps = {
  categoryName: string;
  categorySlug: string;
  description: string;
  heroImage: string;
  heroImageAlt: string;
  topProducts: CollectionProductCard[];
  products: CollectionProductCard[];
  suggestions: CollectionSuggestionCard[];
  stats: Array<{ label: string; value: string }>;
  faqItems: FAQItem[];
};

type CollectionCopy = {
  heroEyebrow: string;
  heroTitle: string;
  heroBody: string;
  heroCta: string;
  heroSecondaryCta?: string;
  overviewTitle: string;
  overviewBody: string;
  featuredHeading: string;
  featuredBody: string;
  galleryTitle: string;
  galleryBody: string;
  editorialTitle: string;
  editorialIntro?: string;
  editorialItems: Array<{ title: string; body: string }>;
  testimonialTitle: string;
  testimonialItems: CollectionTestimonial[];
  urgencyTitle: string;
  urgencyBody: string;
  urgencyCta: string;
  advisoryTitle: string;
  advisoryBody: string;
  advisoryCta: string;
  advisoryHref?: string;
  heroVectorSrc?: string;
  heroBannerImage?: string;
  heroVectorOnly?: boolean;
  staticEditorialImage?: { src: string; alt: string };
};

const CAL_LINK = "https://cal.com/artace-studio";
const FALLBACK_PRODUCT_IMAGE = "/images/product-ship.png";

const toBaseCollectionName = (value: string) => {
  return value
    .replace(/\bcollection\b/gi, "")
    .replace(/\bpaintings?\b/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
};

const capitalizePhrase = (value: string) =>
  value.replace(/\b\w/g, (character) => character.toUpperCase());

const buildProductSubtitle = (product: CollectionProductCard, categorySlug: string) => {
  const isPhotography = categorySlug === "photography";
  const isPrint = categorySlug === "prints";
  const parts = [
    isPhotography ? "Original Digital Print" : isPrint ? "Fine Art Print" : "Handmade Painting",
  ];
  if (product.sizeLabel) parts.push(product.sizeLabel);
  if (!isPhotography && !isPrint && product.mediumLabel) parts.push(product.mediumLabel);
  return parts.join(" | ");
};

const buildReviewHook = (quote: string) => {
  const sentence = quote.split(/[.!?]/)[0].trim();
  return sentence.length > 68 ? `${sentence.slice(0, 65).trim()}…` : sentence;
};

const buildCollectionCopy = (
  categorySlug: string,
  baseCollectionName: string,
  description: string
): CollectionCopy => {
  const readableName = capitalizePhrase(baseCollectionName || "Collection");
  const lowerName = readableName.toLowerCase();
  const artworkLabel = /painting/i.test(readableName)
    ? readableName
    : `${readableName} painting`;

  const fallback: CollectionCopy = {
    heroEyebrow: `Bring ${readableName} Home`,
    heroTitle: `Handmade ${readableName} Canvas Paintings`,
    heroBody:
      description ||
      `Discover museum-quality ${lowerName} works handcrafted to bring more presence, character, and emotion into your space.`,
    heroCta: `Custom Order your ${artworkLabel}`,
    overviewTitle: `Art That Gives ${readableName} a Stronger Presence.`,
    overviewBody: `Finding the right focal piece should feel intentional. This collection brings together handcrafted ${lowerName} works designed to offer depth, texture, and a more personal connection than mass-produced wall decor. Every piece is created to feel premium, collectible, and deeply considered in the context of your room.`,
    featuredHeading: `Shop Best ${readableName} Paintings`,
    featuredBody: "Fully customizable sizes to fit your space",
    galleryTitle: `The ${readableName} Gallery: Discover the Collection`,
    galleryBody: `Browse handcrafted ${lowerName} canvases curated to give you a clearer sense of mood, finish, scale, and placement before you choose.`,
    editorialTitle: "Beyond the Canvas: The Making of a Handmade Artwork",
    editorialItems: [
      {
        title: "The Vision Behind",
        body: `Every ${lowerName} piece begins with a sharper curatorial brief: mood, palette, scale, and the emotional role the artwork should play in the room.`,
      },
      {
        title: "The Craftsmanship",
        body: `Our artists build each work by hand, layering texture, color, and detail so the final canvas feels substantial, original, and impossible to mistake for a print.`,
      },
      {
        title: "The Artace Guarantee",
        body: "You get collaborative guidance, premium canvas quality, and secure delivery support from first shortlist to final placement.",
      },
    ],
    testimonialTitle: "Sanctuaries We've Helped Create",
    testimonialItems: [
      {
        quote:
          "I wanted something peaceful for our new living room but was terrified of buying fake art online. Artace guided me through the colors, and the final textured painting completely anchors the house.",
        name: "Aisha M",
        location: "Mumbai",
      },
      {
        quote:
          "The level of detail in the brushwork is extraordinary. You can feel the human touch in every layer of paint. It is not just a painting; it is a true family heirloom.",
        name: "Rohan D",
        location: "Bangalore",
      },
    ],
    urgencyTitle: "See an artwork that speaks to you?",
    urgencyBody: `Secure an original handmade canvas today, or let it inspire a bespoke ${lowerName} commission tailored to your wall.`,
    urgencyCta: `Order your ${artworkLabel} Today`,
    advisoryTitle: `Find Your Perfect ${readableName}`,
    advisoryBody: `Unsure which size fits your wall, or want to discuss a palette that better suits your interior? Our complimentary art advisory service helps you refine the shortlist before you commit.`,
    advisoryCta: "Book Your Free Design Consultation",
  };

  if (categorySlug === "ganapati-paintings") {
    return {
      ...fallback,
      heroEyebrow: "Bring Bappa Home",
      heroTitle: "Welcome Good Luck: Hand-Painted Ganesha Canvas Art",
      heroBody:
        "Bring home the Remover of Obstacles. Decorate your home or office with a beautiful, 100% original Ganesha painting made by expert artists. No cheap prints, only real art.",
      heroCta: "Order Your Ganesha Painting",
      heroSecondaryCta: "View the Collection",
      overviewTitle: "Real Art for a Blessed Home.",
      overviewBody:
        "Lord Ganesha represents new beginnings, success, and wisdom. When you invite Bappa into your living room, pooja room, or new office, it shouldn't be through a normal, factory-printed poster. At Artace Studio, our artists lovingly hand-paint every Ganesha artwork using rich oil and acrylic colors on high-quality canvas. You can actually see and feel the brushstrokes. Give your walls the beautiful, positive energy they deserve.",
      featuredHeading: "Shop Best Ganesha Paintings",
      galleryTitle: "Our Ganpati Collection: Find Your Favorite",
      galleryBody:
        "Browse our hand-painted canvases below. Whether you want a modern abstract Ganesha, a traditional look, or a specific size for your wall, we can make it for you.",
      editorialTitle: "Why Choose Artace Studio?",
      editorialIntro: "Here is what makes our Ganesha paintings special:",
      editorialItems: [
        {
          title: "Good for Vastu",
          body: "Placing a Ganesha painting in the right direction (like the West, North, or Northeast wall) brings peace and prosperity. Many of our clients prefer the trunk turning to the left for home use, which represents calm and happiness. We can customize the painting exactly to your Vastu needs.",
        },
        {
          title: "100% Real Canvas & Colors",
          body: "We don't use printers. Our artists use real artist-grade oil and acrylic paints on thick, premium canvas. This means your painting will look bright, rich, and beautiful for years to come without fading.",
        },
        {
          title: "You See It Before We Ship It",
          body: "Worried about buying art online? Don't be. When you order a custom painting, we show you photos of the progress. We only pack and ship the painting after you look at the final photo and say, \"I love it!\"",
        },
        {
          title: "The Perfect Gift (Griha Pravesh & Weddings)",
          body: "A hand-painted Ganesha is the best gift you can give for a housewarming (Griha Pravesh), a new office opening, or a wedding. It is a thoughtful blessing that the family will keep forever.",
        },
      ],
      testimonialTitle: "Happy Homes, Happy Clients",
      testimonialItems: [
        {
          quote:
            "We just bought a new flat in Pune and wanted a big Ganesha painting for the entrance. Artace Studio did a fantastic job. The colors are so bright, and everyone who visits asks about it. Great quality!",
          name: "Suresh & Anita K.",
          location: "Pune",
        },
        {
          quote:
            "I ordered a modern Ganesha canvas for my husband's new office. The team asked me about the office colors and matched the painting perfectly. Highly recommend them if you want real art, not cheap prints.",
          name: "Pooja M.",
          location: "Delhi",
        },
      ],
      advisoryTitle: "Need Help Choosing the Right Size or Style?",
      advisoryBody:
        "Confused about what size will look best on your wall? Or want to change the background color of a painting you liked? Don't worry. Talk to our friendly team. We will help you pick or design the perfect Ganesha painting for your space, absolutely free of charge.",
      advisoryCta: "Chat With Us on WhatsApp",
      advisoryHref: "https://wa.me/919657609102",
      heroVectorSrc: "/ganesha-collection-vector.svg",
      heroBannerImage: "/ganesha-collection-bg.webp",
      heroVectorOnly: true,
    };
  }

  if (categorySlug === "radha-krishna-paintings") {
    return {
      ...fallback,
      heroEyebrow: "Invite Eternal Devotion Home",
      heroTitle: "Divine Love on Canvas: Handcrafted Radha Krishna Paintings",
      heroBody:
        "Invite eternal romance, peace, and positive Vastu energy into your home. Co-create a museum-quality, hand-painted masterpiece with India's master artists.",
      heroCta: "Commission Your Masterpiece",
      heroSecondaryCta: "Explore the Divine Collection",
      overviewTitle: "Bring Home the Essence of Eternal Devotion.",
      overviewBody:
        "A Radha Krishna painting is more than just decor; it is the ultimate symbol of unconditional love and spiritual harmony. In an era of flat, mass-produced digital prints, Artace Studio brings back the soul of true Indian artistry. Handcrafted in rich oils and vibrant acrylics, our master artists capture the divine expressions, the intricate jewelry, and the serene aura of Radha and Krishna. Perfect for living rooms, bedrooms, or as an unforgettable wedding gift, these are bespoke heirlooms designed to last generations.",
      galleryTitle: "The Divine Gallery: Discover Your Radha Krishna Masterpiece",
      galleryBody:
        "Browse our exclusive portfolio of hand-painted canvases. From traditional Raas Leela scenes to contemporary and modern abstract interpretations, find the piece that speaks to your soul. Select an original below, or let it inspire a custom-sized commission for your specific wall.",
      editorialTitle: "Beyond the Canvas: Crafting the Divine",
      editorialIntro:
        "Here is the dedication and expertise poured into every Artace Studio masterpiece:",
      editorialItems: [
        {
          title: "The Spiritual & Vastu Significance",
          body: "According to Vastu Shastra, placing a Radha Krishna painting in the bedroom or living room attracts harmonious relationships, deepens love, and eliminates discord. Our artists are mindful of these traditions, creating pieces that radiate positive, calming energy.",
        },
        {
          title: "Master Craftsmanship & Details",
          body: "We reject prints. Every piece is 100% hand-painted on premium, heavy-weight canvas using artist-grade oils and acrylics. From the divine glow of their faces to the intricate texturing of Krishna's flute and Radha's attire, you can feel the physical brushstrokes and the artist's devotion.",
        },
        {
          title: "The Artace Custom Guarantee",
          body: "Commissioning divine art should be stress-free. Through our collaborative process, you review the initial sketches and color palettes. We do not ship your masterpiece until you are absolutely in love with the final digital proof.",
        },
      ],
      testimonialTitle: "Blessings We've Brought to Homes",
      testimonialItems: [
        {
          quote:
            "We wanted a modern Radha Krishna painting for our new home in Bangalore that complied with Vastu but still looked contemporary. The team at Artace guided us perfectly. The oil textures are stunning, and the living room feels completely transformed.",
          name: "Priya & Rohit S.",
          location: "Bangalore",
        },
        {
          quote:
            "I commissioned a large canvas as a wedding gift for my daughter. The step-by-step updates from the studio were wonderful. When we saw the final painting, it brought tears to our eyes. True master craftsmanship.",
          name: "Meera N.",
          location: "Delhi",
        },
      ],
      advisoryTitle: "Need Guidance for Your Home or a Gift?",
      advisoryBody:
        "Unsure which style aligns with your interior decor, or need advice on Vastu placement and sizing? Our complimentary art advisory service pairs you with an expert curator to guide your vision effortlessly, from concept to a framed masterpiece.",
      advisoryCta: "Book Your Free Art Consultation",
      heroVectorSrc: "/radha-krishna-collection-vector.svg",
      heroBannerImage: "/radha-krishna-collection-bg.webp",
      heroVectorOnly: true,
    };
  }

  if (categorySlug === "buddha-paintings") {
    return {
      ...fallback,
      heroEyebrow: "Bring Serenity Home",
      heroTitle: "The Handcrafted Buddha Collection",
      heroBody:
        "Transform your space into a sanctuary of peace. Co-create a bespoke, museum-quality masterpiece that radiates mindfulness and timeless elegance.",
      heroCta: "Custom Order your Buddha Painting",
      overviewTitle: "Art That Breathes Peace Into Your Space.",
      overviewBody:
        "Finding the perfect focal point for your home shouldn't be a compromise. In a market flooded with lifeless digital prints, our master artists dedicate hours of deliberate brushwork to capture the profound tranquility of the awakened mind. Whether you seek the deep, rich textures of oil or the vibrant flow of acrylic, each Buddha painting is a bespoke collaboration hand-crafted to bring positive Vastu energy, calm, and unparalleled sophistication to your walls.",
      featuredHeading: "Shop Best Buddha Paintings",
      featuredBody: "Fully Customizable Sizes to Fit Your Space",
      galleryTitle: "The Buddha Gallery: Claim Your Piece of Peace",
      galleryBody:
        "Browse our exclusive portfolio of handcrafted Buddha canvases. Every brushstroke is an original expression of tranquility, designed to anchor your space.",
      editorialTitle: "Beyond the Canvas: The Making of a Handmade Artwork",
      editorialItems: [
        {
          title: "The Vision Behind",
          body: "More than just decor, a Buddha painting from Artace Studio is an anchor for your daily life. It is designed to evoke stillness, balance, and a profound sense of calm the moment you walk into the room.",
        },
        {
          title: "The Craftsmanship",
          body: "We never compromise on materials. From the heavy-weight premium canvas to the finest artist-grade oils and acrylics, every piece features rich textures and deliberate brushstrokes that a flat print can never replicate.",
        },
        {
          title: "The Artace Guarantee",
          body: "You aren't just buying a painting; you are co-creating a story. Through our multi-stage approval process, you review the initial sketches and color palettes. No surprises, just perfection.",
        },
      ],
      urgencyTitle: "See an artwork that speaks to you?",
      urgencyBody:
        "Secure an original handmade canvas painting today, or let it inspire a bespoke commission perfectly sized for your wall.",
      urgencyCta: "Order your Buddha Painting Today",
      advisoryTitle: "Find Your Perfect Peace",
      advisoryBody:
        "Unsure which size fits your wall, or want to discuss a custom color palette that matches your interior? Our complimentary art advisory service pairs you with an expert curator to guide your vision effortlessly, from concept to canvas.",
      heroVectorSrc: "/buddha.svg",
      heroBannerImage: "/buddha-hero-bg.webp",
      heroVectorOnly: true,
      staticEditorialImage: {
        src: "/buddha-lifestyle.webp",
        alt: "Buddha collection lifestyle artwork",
      },
    };
  }

  if (categorySlug === "abstract-paintings") {
    return {
      ...fallback,
      heroEyebrow: "Bring Bold Expression Home",
      heroTitle: "Handcrafted Abstract Paintings for Modern Interiors",
      heroBody:
        "Make a statement with original, texture-rich abstract canvases. Each piece is built layer by layer with palette knife and brush — no prints, no reproductions, only one-of-a-kind originals.",
      heroCta: "Commission Your Abstract Piece",
      heroSecondaryCta: "Explore the Abstract Collection",
      overviewTitle: "Original Abstraction, Handmade for Your Wall.",
      overviewBody:
        "In a world of flat digital prints, true abstract art stands apart. Our artists build each canvas through deliberate layering — blending oil and acrylic, working with palette knives and brushes to create depth, movement, and physical texture you can see and feel. Whether you want a calm tonal piece or a bold colour statement, every painting is an original collaboration. You choose the scale, palette, and direction; we bring it to life on premium canvas.",
      featuredHeading: "Shop Best Abstract Paintings",
      galleryTitle: "The Abstract Gallery: Texture, Colour, Composition",
      galleryBody:
        "Browse our handcrafted abstract canvases below. From soft neutrals to vibrant compositions, each piece is a unique original created by our studio artists.",
      editorialTitle: "Beyond the Canvas: The Making of Abstract Art",
      editorialItems: [
        {
          title: "The Creative Process",
          body: "Abstract painting at Artace begins with mood and material. Our artists work intuitively — building texture with palette knives, layering translucent washes over opaque grounds, and pulling colour across the canvas in deliberate gestures. No two pieces are alike.",
        },
        {
          title: "Texture & Materiality",
          body: "We use heavy-body acrylics and artist-grade oils on premium cotton canvas. The result is a surface you want to touch — raised impasto passages, smooth glazed areas, and the subtle interplay of matte and gloss that changes with the light in your room.",
        },
        {
          title: "The Artace Guarantee",
          body: "You are not buying a print. You are commissioning an original artwork, with our artists working to your preferred palette and scale. We share progress images, and only ship once you approve the final piece.",
        },
      ],
      testimonialTitle: "Homes Transformed by Abstract Art",
      testimonialItems: [
        {
          quote:
            "I wanted something bold for my living room but couldn't find anything original. Artace created a large abstract in blues and golds that completely changed the space. The texture is incredible — everyone thinks it's from a gallery.",
          name: "Ananya P.",
          location: "Mumbai",
        },
        {
          quote:
            "We needed a calm, tonal piece for our bedroom. The team suggested a warm neutral abstract with subtle texture. It arrived perfectly stretched and the quality is museum-grade. Couldn't be happier.",
          name: "Vikram & Neha S.",
          location: "Delhi",
        },
      ],
      urgencyTitle: "See an abstract piece you love?",
      urgencyBody:
        "Secure an original handmade abstract canvas today, or let one inspire a bespoke commission tailored to your palette, scale, and wall.",
      urgencyCta: "Order Your Abstract Painting Today",
      advisoryTitle: "Find Your Perfect Abstract",
      advisoryBody:
        "Not sure whether to go bold or neutral? Unsure which scale works for your wall? Our complimentary art advisory service helps you refine palette, size, and composition before you commit — completely free.",
      advisoryCta: "Book Your Free Design Consultation",
      heroVectorSrc: "/abstract-collection-vector.svg",
      heroBannerImage: "/abstract-collection-bg.webp",
      heroVectorOnly: true,
    };
  }

  if (categorySlug === "landscapes-cityscapes-paintings") {
    return {
      ...fallback,
      heroEyebrow: "Bring the World to Your Walls",
      heroTitle: "Handcrafted Landscapes & Cityscapes",
      heroBody:
        "Expand your space and your imagination. Co-create a breathtaking, original canvas painting of serene nature or vibrant urban skylines with our master artists.",
      heroCta: "Commission Your Scenery",
      heroSecondaryCta: "Explore the Horizons",
      overviewTitle: "Beautiful Windows to a Wider World.",
      overviewBody:
        "Your walls shouldn't feel like boundaries; they should feel like horizons. In busy cities, a beautifully hand-painted landscape brings the calming, expansive energy of nature right into your living room. Conversely, a bold, textured cityscape adds an ambitious, global sophistication to any modern office or contemporary home. Stop settling for flat, lifeless printed posters. Invest in an original oil or acrylic masterpiece where you can feel every leaf, every wave, and every glowing city light through rich, deliberate brushstrokes.",
      galleryTitle: "The Horizon Gallery: Nature & Urban Views",
      galleryBody:
        "Browse our portfolio of hand-painted sceneries. From peaceful mountains and flowing rivers to the electric energy of iconic city streets at night. Choose an original design, or let us paint your favorite travel memory.",
      editorialTitle: "Beyond the Canvas: Capturing Depth and Light",
      editorialIntro:
        "Painting a convincing world on a flat canvas is the ultimate test of an artist. Here is how Artace Studio brings these scenes to life:",
      editorialItems: [
        {
          title: "The Illusion of Space",
          body: "Interior designers love landscapes because they act as \"trompe l'oeil\" (an optical illusion). A large, bright nature painting on a blank wall instantly creates a sense of depth, making cramped urban apartments and small rooms feel significantly larger and more open.",
        },
        {
          title: "Masterful Textures & Palette Knives",
          body: "A printed photograph is flat. Our artists use thick, artist-grade oils, acrylics, and palette knives to create physical texture (impasto). You can literally see the raised paint on the bark of a tree, the crest of a wave, or the glowing streetlamps of a rainy city street.",
        },
        {
          title: "Personalize Your Nostalgia",
          body: "Have a photograph from a honeymoon in Switzerland, a favorite childhood village, or a cherished trip to New York? Don't just frame a small photo. Our artists can transform your personal memories into a massive, breathtaking, hand-painted canvas masterpiece.",
        },
        {
          title: "How to Style This Art",
          body: "Large landscapes are the perfect \"statement piece\" to hang directly above a living room sofa or a master bed. Cityscapes bring a sharp, dynamic energy that looks incredibly professional in home offices, corporate boardrooms, or modern dining areas.",
        },
      ],
      testimonialTitle: "Spaces Transformed by Artace",
      testimonialItems: [
        {
          quote:
            "Living in a Mumbai apartment, I wanted something that made the room feel open. We commissioned a large, vibrant forest landscape. The textures are so real, it feels like we have a window to the mountains right in our hall.",
          name: "Neha & Vikram D.",
          location: "Mumbai",
        },
        {
          quote:
            "I wanted a powerful, modern vibe for my new startup office in Gurgaon. The Artace team painted an incredible, moody cityscape of the London skyline. The oil textures pop under the office lights. It's exactly the statement I wanted to make.",
          name: "Aditya K.",
          location: "Gurgaon",
        },
      ],
      advisoryTitle: "Not Sure Which Scene Fits Your Room?",
      advisoryBody:
        "Choosing the right scenery and color palette to match your furniture and wall paint can be tricky. Do you need warm autumn colors or cool, calming blues? Talk to our complimentary art advisory team. We will look at your space and guide you to the perfect landscape or cityscape, ensuring it looks flawless in your home.",
      advisoryCta: "Book a Free Design Call (or WhatsApp Us)",
      heroVectorSrc: "/landscape-collection-vector.svg",
      heroBannerImage: "/landscape-collection-bg.webp",
      heroVectorOnly: true,
    };
  }

  if (categorySlug === "madhubani-art") {
    return {
      ...fallback,
      heroEyebrow: "Traditional Indian Folk Art",
      heroTitle: "Madhubani Paintings: Handcrafted Indian Folk Art for Your Home",
      heroBody:
        "Explore original Madhubani art inspired by one of India's most loved folk traditions. Bring home detailed linework, symbolic lotus, fish, deer, and nature motifs, and a vibrant handmade canvas that feels rooted, decorative, and deeply personal.",
      heroCta: "Commission Your Madhubani Painting",
      heroSecondaryCta: "Explore Madhubani Art",
      overviewTitle: "Folk Art With Pattern, Symbolism, and Soul.",
      overviewBody:
        "Madhubani painting is known for bold outlines, intricate pattern filling, nature-led storytelling, and meaningful motifs. This collection brings that visual language into premium wall art for modern homes: lotus forms for purity and growth, fish motifs for prosperity, deer and trees for life and harmony, and rich color palettes that instantly warm a room. Every Artace Studio piece is selected for buyers who want Indian folk art online without settling for flat, mass-produced decor.",
      featuredHeading: "Shop Best Madhubani Paintings",
      featuredBody: "Original folk-art canvases with custom sizing support",
      galleryTitle: "The Madhubani Gallery: Lotus, Fish, Deer & Indian Heritage",
      galleryBody:
        "Browse handmade Madhubani paintings created for living rooms, entryways, pooja corners, offices, studios, and gifting. Choose a ready artwork, or use it as the starting point for a custom folk-art commission.",
      editorialTitle: "Beyond the Canvas: The Making of Madhubani-Inspired Handmade Art",
      editorialIntro:
        "Here is what makes Artace Studio's Madhubani collection a strong choice for collectors, gift buyers, and Indian homes:",
      editorialItems: [
        {
          title: "A Heritage-Led Visual Language",
          body: "Madhubani art comes from a tradition of dense linework, ornamental borders, repeated motifs, and storytelling through nature, devotion, and daily life. The result is decorative art that feels alive from a distance and rewarding up close.",
        },
        {
          title: "Symbolic Motifs for Meaningful Spaces",
          body: "Lotus, fish, deer, trees, flowers, and foliage are not random decorations. They carry associations of growth, abundance, beauty, harmony, and connection with nature, making Madhubani paintings especially fitting for homes, offices, and thoughtful gifts.",
        },
        {
          title: "Handmade Detail Over Printed Decor",
          body: "The charm of Madhubani lies in human detail: the repeated marks, pattern rhythm, and slight variations that make the artwork feel personal. Artace Studio helps you choose or commission a piece that keeps that handmade character at the center.",
        },
        {
          title: "Custom Folk Art for Your Wall",
          body: "Need a different size, subject, or color direction? Share your wall dimensions and room palette. We can guide a Madhubani-inspired commission around the motif, scale, and mood that fits your space.",
        },
      ],
      testimonialTitle: "Why Madhubani Art Works Beautifully at Home",
      testimonialItems: [
        {
          quote:
            "Madhubani paintings are powerful in transition spaces because the patterned detail rewards a closer look while the bold outlines remain readable from across the room.",
          name: "Collection Note",
          location: "Artace Studio",
        },
        {
          quote:
            "For modern interiors, pair Madhubani art with quieter walls, natural wood, brass accents, or neutral upholstery so the folk-art color and linework can become the focal point.",
          name: "Styling Note",
          location: "Artace Studio",
        },
      ],
      urgencyTitle: "Found a Madhubani artwork that feels right?",
      urgencyBody:
        "Choose an original piece from the collection, or commission a Madhubani-inspired canvas with the motif, size, and palette designed around your room.",
      urgencyCta: "Order Your Madhubani Painting Today",
      advisoryTitle: "Need Help Choosing the Right Madhubani Piece?",
      advisoryBody:
        "Unsure whether lotus, fish, deer, or a custom motif will suit your wall? Our complimentary art advisory service helps you shortlist the right size, color palette, and placement before you buy.",
      advisoryCta: "Book Your Free Folk Art Consultation",
      heroVectorSrc: "/madhubani-collection-vector.svg",
      heroVectorOnly: true,
    };
  }

  // The four collections below use editorial "notes" rather than customer
  // testimonials until real reviews for them exist.
  if (categorySlug === "tanjore-paintings") {
    return {
      ...fallback,
      heroEyebrow: "Classical South Indian Art",
      heroTitle: "Tanjore Paintings: Handmade Thanjavur Art for Your Home",
      heroBody:
        "Bring home the richness of Thanjavur's devotional painting tradition. Deep jewel tones, ornate borders and gold detailing, made by hand for pooja rooms, living rooms and gifts that carry meaning.",
      heroCta: "Commission Your Tanjore Painting",
      heroSecondaryCta: "Explore Tanjore Art",
      overviewTitle: "Devotion, Gold and Colour in One Frame.",
      overviewBody:
        "Tanjore painting grew in the temple town of Thanjavur and is known for its flat, saturated colours, decorative borders and luminous gold work around deities such as Krishna, Ganesha, Lakshmi and Balaji. This collection brings that heritage into handmade wall art for today's homes: a centrepiece for the pooja room, a warm focal point for a festive living room, or a gift meant to be kept for generations.",
      featuredHeading: "Shop Best Tanjore Paintings",
      featuredBody: "Handmade devotional art with custom sizing support",
      galleryTitle: "The Tanjore Gallery: Deities, Gold and Heritage",
      galleryBody:
        "Browse handmade Tanjore art for pooja rooms, living rooms, entryways and gifting. Choose a ready piece, or use one as the starting point for a custom commission.",
      editorialTitle: "Beyond the Canvas: What Makes Tanjore Art Special",
      editorialIntro: "Here is what sets Tanjore painting apart, and why collectors keep coming back to it:",
      editorialItems: [
        {
          title: "A Royal, Temple-Born Tradition",
          body: "Tanjore painting flourished under the Maratha rulers of Thanjavur and drew on temple art. Its central deity, framed by arches, curtains and ornament, gives every piece a sense of ceremony.",
        },
        {
          title: "Colour and Gold That Glow",
          body: "Rich reds, greens and blues sit beside gold detailing that catches the light from lamps and diyas, so the painting changes through the day and comes alive during pujas and festivals.",
        },
        {
          title: "Handmade, Never Printed",
          body: "Every piece is made by hand. Each product page lists the exact materials, size and finish, so you know precisely what you are bringing home.",
        },
        {
          title: "How to Place It",
          body: "Hang a Tanjore painting at eye level in the pooja room or on a calm living-room wall, away from direct sunlight and damp, so the colours and gold detailing stay vivid for years.",
        },
      ],
      testimonialTitle: "Why Tanjore Art Works Beautifully at Home",
      testimonialItems: [
        {
          quote:
            "A single Tanjore painting can anchor an entire pooja room. Keep the surrounding wall simple so the gold detailing and colour carry the space.",
          name: "Collection Note",
          location: "Artace Studio",
        },
        {
          quote:
            "In modern living rooms, pair Tanjore art with warm wood, brass and neutral upholstery. The contrast makes the painting feel like a treasured heirloom rather than decor.",
          name: "Styling Note",
          location: "Artace Studio",
        },
      ],
      urgencyTitle: "Found a Tanjore painting that feels right?",
      urgencyBody:
        "Choose an original piece from the collection, or commission a Tanjore painting with the deity, size and palette designed around your home.",
      urgencyCta: "Order Your Tanjore Painting Today",
      advisoryTitle: "Need Help Choosing the Right Tanjore Piece?",
      advisoryBody:
        "Unsure which deity, size or placement suits your pooja room or living room? Our complimentary art advisory service helps you shortlist the right piece before you buy.",
      advisoryCta: "Book Your Free Consultation",
      heroVectorSrc: "/tanjore-collection-vector.svg",
      heroVectorOnly: true,
    };
  }

  if (categorySlug === "modern-contemporary-paintings") {
    return {
      ...fallback,
      heroEyebrow: "Art for How You Live Now",
      heroTitle: "Modern & Contemporary Paintings, Handmade on Canvas",
      heroBody:
        "Bold colour, layered texture and fresh takes on Indian themes. Original handmade canvases for living rooms, workspaces and statement walls that need a current, design-led feel.",
      heroCta: "Commission a Modern Painting",
      heroSecondaryCta: "Explore the Collection",
      overviewTitle: "Original Art With a Current Point of View.",
      overviewBody:
        "Modern and contemporary art is about energy and point of view: abstract forms, expressive colour, unexpected compositions and familiar subjects seen in a new way. This collection gathers handmade canvases that bring that energy into Indian homes and offices, with real brushwork and texture that a print cannot copy.",
      featuredHeading: "Shop Best Modern & Contemporary Paintings",
      galleryTitle: "The Modern Gallery: Colour, Texture and Form",
      galleryBody:
        "Browse handmade modern and contemporary canvases, from abstract florals to reimagined devotional subjects. Choose a ready piece, or commission one in your size and palette.",
      editorialTitle: "Beyond the Canvas: Choosing Modern Art That Lasts",
      editorialIntro: "A few things to look for when you choose a modern or contemporary piece:",
      editorialItems: [
        {
          title: "Start With the Feeling",
          body: "Decide what the room should feel like: energetic, calm, warm or dramatic. Colour and composition do most of that work, so shortlist by mood before subject.",
        },
        {
          title: "Texture You Can See",
          body: "Handmade modern paintings carry visible brushwork, palette-knife marks and layered paint. That surface catches light differently through the day and is what separates original art from a print.",
        },
        {
          title: "Scale Matters",
          body: "Modern work usually looks best a little bigger than you expect. As a guide, aim for a canvas about two-thirds the width of the sofa, bed or console below it.",
        },
        {
          title: "Made to Your Brief",
          body: "Like a piece but need it larger, smaller or in a different palette? Share your wall size and room colours and we can guide a custom version.",
        },
      ],
      testimonialTitle: "How to Style Modern Art at Home",
      testimonialItems: [
        {
          quote:
            "One bold modern canvas on a clean wall makes a stronger statement than several small pieces. Let it be the loudest thing in the room.",
          name: "Collection Note",
          location: "Artace Studio",
        },
        {
          quote:
            "Pull one colour from the painting into a cushion, rug or vase. It ties the art to the room without making the space feel matched.",
          name: "Styling Note",
          location: "Artace Studio",
        },
      ],
      urgencyTitle: "See a modern piece you love?",
      urgencyBody:
        "Secure an original handmade canvas today, or let it inspire a custom commission in your size and palette.",
      urgencyCta: "Order Your Modern Painting Today",
      advisoryTitle: "Find the Right Modern Piece for Your Space",
      advisoryBody:
        "Unsure whether to go bold or subtle, or which size suits your wall? Our complimentary art advisory service helps you refine palette, scale and placement before you commit.",
      advisoryCta: "Book Your Free Design Consultation",
      heroVectorSrc: "/modern-contemporary-collection-vector.svg",
      heroVectorOnly: true,
    };
  }

  if (categorySlug === "monochrome-paintings") {
    return {
      ...fallback,
      heroEyebrow: "Black, White and Everything Between",
      heroTitle: "Monochrome Paintings: Handmade Black & White Canvas Art",
      heroBody:
        "Strong contrast, confident line and rich texture in black, white and single-tone palettes. Original handmade canvases that suit almost any interior.",
      heroCta: "Commission a Monochrome Painting",
      heroSecondaryCta: "Explore Monochrome Art",
      overviewTitle: "When Colour Steps Back, Form Takes Over.",
      overviewBody:
        "Monochrome art strips a painting down to tone, line and surface. Without colour competing for attention, every brushstroke and texture becomes visible. These handmade canvases bring a calm, graphic focus to modern living rooms, bedrooms and offices, and they sit comfortably with almost any wall colour or furniture.",
      featuredHeading: "Shop Best Monochrome Paintings",
      galleryTitle: "The Monochrome Gallery: Contrast, Line and Texture",
      galleryBody:
        "Browse handmade black-and-white and single-tone canvases. Choose a ready piece, or commission one in your size and orientation.",
      editorialTitle: "Beyond the Canvas: The Power of a Limited Palette",
      editorialIntro: "Why monochrome art works in so many rooms:",
      editorialItems: [
        {
          title: "It Goes With Everything",
          body: "A black-and-white painting never clashes with your sofa, curtains or wall colour, which makes it one of the safest and most versatile choices for any room.",
        },
        {
          title: "Texture Becomes the Colour",
          body: "With a single tone, the eye notices raised paint, brush direction and layered surfaces. Handmade monochrome work rewards a closer look in a way prints cannot.",
        },
        {
          title: "Timeless, Not Trendy",
          body: "Monochrome art has stayed relevant through decades of changing interiors. It suits minimal, modern, industrial and classic rooms alike.",
        },
        {
          title: "How to Style It",
          body: "Hang a large monochrome canvas above a sofa or bed for a gallery feel, or pair two pieces side by side. A light wall makes it crisp; a dark wall makes it moody.",
        },
      ],
      testimonialTitle: "Styling Monochrome Art",
      testimonialItems: [
        {
          quote:
            "Monochrome pieces are the easiest art to move between rooms or homes. They adapt to whatever colours surround them.",
          name: "Collection Note",
          location: "Artace Studio",
        },
        {
          quote:
            "Add warmth around black-and-white art with wood, brass or plants, so the room feels inviting rather than stark.",
          name: "Styling Note",
          location: "Artace Studio",
        },
      ],
      urgencyTitle: "Found a monochrome piece that fits?",
      urgencyBody:
        "Secure an original handmade canvas today, or commission a monochrome painting in your size and orientation.",
      urgencyCta: "Order Your Monochrome Painting Today",
      advisoryTitle: "Need Help Choosing Monochrome Art?",
      advisoryBody:
        "Unsure which size, orientation or level of contrast suits your room? Our complimentary art advisory service helps you shortlist before you buy.",
      advisoryCta: "Book Your Free Design Consultation",
      heroVectorSrc: "/monochrome-collection-vector.svg",
      heroVectorOnly: true,
    };
  }

  if (categorySlug === "minimal-aesthetic-paintings") {
    return {
      ...fallback,
      heroEyebrow: "Less, Done Well",
      heroTitle: "Minimal Aesthetic Paintings for Calm, Modern Spaces",
      heroBody:
        "Soft palettes, clean lines and generous negative space. Handmade minimalist canvases that bring quiet focus to bedrooms, workspaces and modern homes.",
      heroCta: "Commission a Minimal Painting",
      heroSecondaryCta: "Explore Minimal Art",
      overviewTitle: "Quiet Art for Rooms That Breathe.",
      overviewBody:
        "Minimal aesthetic art pares a painting back to what matters: a few shapes, a restrained palette and space to rest the eye. These handmade canvases suit Japandi, Scandinavian and modern Indian interiors, and they bring calm without leaving the wall feeling empty. Real brushwork keeps even the simplest composition warm and alive.",
      featuredHeading: "Shop Best Minimal Aesthetic Paintings",
      galleryTitle: "The Minimal Gallery: Space, Line and Soft Colour",
      galleryBody:
        "Browse handmade minimalist canvases in neutral and muted palettes. Choose a ready piece, or commission one to match your walls and furniture.",
      editorialTitle: "Beyond the Canvas: Getting Minimal Art Right",
      editorialIntro: "A few principles for choosing and placing minimal art:",
      editorialItems: [
        {
          title: "Negative Space Is the Point",
          body: "The empty areas of a minimal painting are as deliberate as the marks. Give the canvas room on the wall too, so the calm carries into the space around it.",
        },
        {
          title: "Handmade Keeps It Warm",
          body: "Simple compositions can feel cold as prints. Painted by hand, subtle texture and brush marks keep minimal art soft and human.",
        },
        {
          title: "Match the Palette to the Room",
          body: "Choose tones that echo your walls, wood and textiles: beige, sand, sage, clay or soft grey. The painting should feel like part of the room, not a separate object.",
        },
        {
          title: "One Large or a Considered Set",
          body: "A single large canvas is the most minimal choice. For a set, keep the palette consistent across two or three pieces and space them evenly.",
        },
      ],
      testimonialTitle: "Styling Minimal Art",
      testimonialItems: [
        {
          quote:
            "Minimal art works best when the wall around it is uncluttered. Remove one or two objects nearby and let the painting set the tone.",
          name: "Collection Note",
          location: "Artace Studio",
        },
        {
          quote:
            "In bedrooms, hang a soft-toned minimal canvas above the headboard. It is the last thing you see at night and the first in the morning, so keep it calm.",
          name: "Styling Note",
          location: "Artace Studio",
        },
      ],
      urgencyTitle: "See a minimal piece you love?",
      urgencyBody:
        "Secure an original handmade canvas today, or commission a minimal painting in your size and palette.",
      urgencyCta: "Order Your Minimal Painting Today",
      advisoryTitle: "Need Help Choosing Minimal Art?",
      advisoryBody:
        "Unsure which palette or size suits your room? Our complimentary art advisory service helps you match tones and scale before you commit.",
      advisoryCta: "Book Your Free Design Consultation",
      heroVectorSrc: "/minimal-aesthetic-collection-vector.svg",
      heroVectorOnly: true,
    };
  }

  if (categorySlug === "vastu-paintings") {
    return {
      ...fallback,
      heroEyebrow: "Balance, Blessings, Beauty",
      heroTitle: "Vastu-Conscious Paintings for Home & Pooja Room",
      heroBody:
        "Bring harmony into every room with hand-painted canvas art chosen for auspicious direction, color, and subject. From the pooja room to the living room, every Artace Studio piece is 100% original — never a printed poster.",
      heroCta: "Order Your Vastu Painting",
      heroSecondaryCta: "View the Collection",
      overviewTitle: "Art That Honors Your Home's Energy.",
      overviewBody:
        "Vastu Shastra teaches that the right painting, in the right place, can shift the energy of an entire room. At Artace Studio, our artists hand-paint every Vastu-conscious canvas — devotional deities for the pooja room, flowing water or rising-sun motifs for the living room, calming palettes for the bedroom — using real oil and acrylic on premium canvas, never a factory print. Give your walls art that's both beautiful and intentional.",
      featuredHeading: "Shop Best Vastu & Pooja Room Paintings",
      galleryTitle: "The Vastu Collection: Find the Right Piece for Every Room",
      galleryBody:
        "Browse hand-painted canvases chosen for their Vastu significance — from pooja room devotional art to living room and bedroom pieces meant to invite calm, prosperity, and positive energy.",
      editorialTitle: "Why Choose Artace Studio for Vastu-Conscious Art?",
      editorialIntro: "Here's what makes our Vastu and pooja room paintings different:",
      editorialItems: [
        {
          title: "Guided by Vastu Principles",
          body: "We help you choose subject, direction, and placement — devotional pieces for the pooja room's East or Northeast wall, calming motifs for the bedroom, prosperity themes for the living room's North wall — so your art supports the energy you want in each space.",
        },
        {
          title: "100% Real Canvas & Colors",
          body: "No printed posters. Every piece is hand-painted in oil or acrylic on premium canvas, so the texture, depth, and brushwork stay visible and vivid for years.",
        },
        {
          title: "You Approve Before We Ship",
          body: "For custom Vastu pieces, we share progress photos at every stage. Your painting ships only after you've seen and approved the final artwork.",
        },
        {
          title: "The Thoughtful Housewarming Gift",
          body: "A Vastu-conscious painting is a meaningful Griha Pravesh or festival gift — a blessing the family keeps on their wall for years.",
        },
      ],
      testimonialTitle: "Homes We've Helped Bring Into Balance",
      testimonialItems: [
        {
          quote:
            "We wanted our pooja room to feel calm and sacred, not just decorated. Artace helped us pick the right size and palette for the space, and the finished piece feels like it belongs there.",
          name: "Meera & Vikram S.",
          location: "Pune",
        },
        {
          quote:
            "Our vastu consultant suggested a painting for the north wall of our living room. Artace matched the subject and colors perfectly — real brushwork, not a print.",
          name: "Ankita R.",
          location: "Bangalore",
        },
      ],
      advisoryTitle: "Not Sure Which Direction or Subject Fits Your Space?",
      advisoryBody:
        "Tell us about your room, its direction, and what you're hoping to invite in — peace, prosperity, devotion — and our team will help you shortlist the right piece or commission a custom one, free of charge.",
      advisoryCta: "Chat With Us on WhatsApp",
      advisoryHref: "https://wa.me/919657609102",
    };
  }

  return fallback;
};

const benefitItems = [
  {
    title: "Step-by-Step Collaborative Approval",
    icon: BadgeCheck,
  },
  {
    title: "Secure Global Shipping",
    icon: Globe2,
  },
  {
    title: "100% Handpainted on Premium Canvas",
    icon: Palette,
  },
  {
    title: "Complimentary Art Advice",
    icon: MessagesSquare,
  },
];

const HeroArtworkComposition = ({
  image,
  imageAlt,
  title,
  accent,
  accentSoft,
  vectorSrc,
  minimalVector = false,
  vectorOnly = false,
}: {
  image: string;
  imageAlt: string;
  title: string;
  accent: string;
  accentSoft: string;
  vectorSrc?: string;
  minimalVector?: boolean;
  vectorOnly?: boolean;
}) => {
  if (vectorOnly && vectorSrc) {
    return (
      <div className="mx-auto flex h-[220px] w-full max-w-[260px] items-center justify-center sm:h-[280px] sm:max-w-[320px] md:h-[320px] md:max-w-[360px]">
        <div className="relative h-[150px] w-[150px] sm:h-[190px] sm:w-[190px] md:h-[240px] md:w-[240px]">
          <Image src={vectorSrc} alt={`${title} vector`} fill sizes="240px" className="object-contain" />
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative mx-auto h-[280px] w-full max-w-[320px] overflow-hidden rounded-[24px] border border-black/8 sm:h-[320px] sm:max-w-[360px] sm:rounded-[28px]"
      style={{
        background: `linear-gradient(180deg, ${accentSoft} 0%, #fcfaf7 100%)`,
      }}
    >
      <div
        className="absolute left-1/2 top-6 h-[240px] w-[240px] -translate-x-1/2 rounded-full border"
        style={{ borderColor: `${accent}30` }}
      />

      {vectorSrc ? (
        <div
          className={
            minimalVector
              ? "absolute left-6 top-6 h-[86px] w-[86px]"
              : "absolute left-5 top-5 flex h-[72px] w-[72px] items-center justify-center rounded-[20px] border border-white/70 bg-white/92 p-3 shadow-[0_18px_36px_rgba(0,0,0,0.10)]"
          }
        >
          <div className="relative h-full w-full">
            <Image src={vectorSrc} alt={`${title} vector`} fill sizes="72px" className="object-contain" />
          </div>
        </div>
      ) : (
        <div
          className="absolute left-6 top-8 rounded-full px-4 py-2 text-[11px] uppercase tracking-[0.16em]"
          style={{
            backgroundColor: `${accent}16`,
            color: accent,
          }}
        >
          Handmade
        </div>
      )}

      <div className="absolute bottom-4 right-4 rounded-full bg-white/88 px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-[#313131] shadow-[0_14px_30px_rgba(0,0,0,0.08)] sm:bottom-5 sm:right-5">
        Curated Collection
      </div>

      <div className="absolute bottom-0 left-1/2 w-[68%] -translate-x-1/2 sm:w-[70%]">
        <div className="relative aspect-[4/5] overflow-hidden rounded-t-[128px] rounded-b-[20px] border border-black/8 bg-white shadow-[0_20px_40px_rgba(0,0,0,0.10)] sm:rounded-t-[160px] sm:rounded-b-[24px]">
          <Image
            src={image || FALLBACK_PRODUCT_IMAGE}
            alt={imageAlt || title}
            fill
            sizes="(max-width: 1023px) 70vw, 360px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-white/10" />
        </div>
      </div>
    </div>
  );
};

const FeaturedProductCard = ({
  product,
  categoryLabel,
  categorySlug,
  selectedCurrency,
  exchangeRates,
}: {
  product: CollectionProductCard;
  categoryLabel: string;
  categorySlug: string;
  selectedCurrency: CurrencyCode;
  exchangeRates: ExchangeRates | null;
}) => {
  const productSubtitle = buildProductSubtitle(product, categorySlug);

  return (
    <article className="group relative flex flex-col">
      <Link
        href={`/shop/${product.slug}`}
        aria-label={`Open ${product.name}`}
        className="absolute inset-0 z-10"
      />

      <div className="relative">
        <div className="relative mb-4 aspect-square w-full overflow-hidden rounded-[12px] bg-[#d6d2ca]">
          <WishlistHeart
            className="absolute right-2.5 top-2.5 z-20"
            product={{
              woocommerceProductId: product.id,
              title: product.name,
              image: product.image || FALLBACK_PRODUCT_IMAGE,
              subtitle: productSubtitle,
              price: product.price ?? undefined,
              href: `/shop/${product.slug}`,
            }}
          />
          <Image
            src={product.image || FALLBACK_PRODUCT_IMAGE}
            alt={product.imageAlt || product.name}
            fill
            sizes="(max-width: 767px) 100vw, (max-width: 1200px) 48vw, 24vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-[12px] text-[#666666] sm:text-[14px]">{categoryLabel}</p>
          <h3 className="font-display text-[17px] leading-snug text-[#2c2c2c] sm:text-[22px]">
            {product.name}
          </h3>
          <p className="line-clamp-2 text-[12px] text-[#666666] sm:text-[14px]">
            {productSubtitle}
          </p>
          <p className="mt-1 text-[14px] text-[#2c2c2c] sm:text-[16px]">
            {product.price !== null
              ? formatConvertedPrice(product.price, selectedCurrency, exchangeRates)
              : null}
          </p>
        </div>
      </div>

      <div className="pointer-events-auto relative z-20 mt-4 translate-y-0 opacity-100 transition-all duration-300 md:pointer-events-none md:translate-y-1 md:opacity-0 md:group-hover:pointer-events-auto md:group-hover:translate-y-0 md:group-hover:opacity-100">
        <AddToCartButton
          id={product.id}
          woocommerceProductId={product.id}
          title={product.name}
          image={product.image || FALLBACK_PRODUCT_IMAGE}
          subtitle={productSubtitle}
          price={product.price ?? undefined}
        />
      </div>
    </article>
  );
};

const GalleryCard = ({ product }: { product: CollectionProductCard }) => {
  return (
    <article className="relative aspect-[4/5] overflow-hidden rounded-[12px] bg-[#ded8ce]">
      <Image
        src={product.image || FALLBACK_PRODUCT_IMAGE}
        alt={product.imageAlt || product.name}
        fill
        sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 25vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 px-3 pb-3 pt-10 sm:px-4 sm:pb-4 md:px-5 md:pb-5 md:pt-12">
        <h3 className="font-display text-[16px] leading-[1.15] text-white sm:text-[18px] md:text-[20px]">
          {product.name}
        </h3>
        <p className="mt-1 text-[12px] leading-[1.5] text-white/70 sm:text-[14px] md:text-[15px]">
          {product.sizeLabel}
        </p>
      </div>
    </article>
  );
};

const TestimonialCard = ({
  quote,
  name,
  location,
  accent,
}: {
  quote: string;
  name: string;
  location: string;
  accent: string;
}) => {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const hook = buildReviewHook(quote);

  return (
    <article className="flex h-full flex-col rounded-[12px] border border-[#1f1f1f]/10 bg-white p-6 shadow-[0_10px_24px_rgba(0,0,0,0.04)]">
      <Quote className="h-6 w-6 text-[#1f1f1f]/25" />

      <h3 className="mt-4 text-[17px] font-semibold leading-snug text-[#1f1f1f]">
        {hook}
      </h3>

      <p className="mt-3 text-[15px] leading-relaxed text-[#3f3a32]">{quote}</p>

      <div className="mt-5 flex items-center justify-between gap-3">
        <div className="flex shrink-0 items-center gap-1">
          {Array.from({ length: 5 }, (_, index) => (
            <Star
              key={`${name}-star-${index}`}
              className="h-4 w-4 fill-[#FFDB4D] text-[#FFDB4D]"
            />
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold uppercase text-white"
            style={{ backgroundColor: accent }}
          >
            {initials}
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight text-[#1f1f1f]">{name}</p>
            <p className="text-xs text-[#7a7368]">{location}</p>
          </div>
        </div>
      </div>

      <div className="mt-auto pt-5">
        <div className="border-t border-[#1f1f1f]/10 pt-4">
          <div className="flex items-center gap-1.5">
            <BadgeCheck className="h-4 w-4 shrink-0 text-green-600" />
            <p className="text-sm text-[#7a7368]">Verified · Google Review</p>
          </div>
        </div>
      </div>
    </article>
  );
};

const CollectionLandingPage = async ({
  categoryName,
  categorySlug,
  description,
  heroImage,
  heroImageAlt,
  topProducts,
  products,
  suggestions,
  faqItems,
}: CollectionLandingPageProps) => {
  const cookieStore = await cookies();
  const selectedCurrency = parseCurrencyCode(
    cookieStore.get(CURRENCY_COOKIE_NAME)?.value
  );
  const exchangeRates = await getExchangeRates();

  const theme = getCollectionTheme(categorySlug);
  const isBuddhaCollection = categorySlug === "buddha-paintings";
  const isRadhaKrishnaCollection = categorySlug === "radha-krishna-paintings";
  const isGaneshaCollection = categorySlug === "ganapati-paintings";
  const isVectorOnlyHero = isBuddhaCollection || isRadhaKrishnaCollection;
  const hideHeroArtworkOnMobile = [
    "ganapati-paintings",
    "radha-krishna-paintings",
    "buddha-paintings",
    "abstract-paintings",
    "landscapes-cityscapes-paintings",
    "madhubani-art",
    "tanjore-paintings",
    "modern-contemporary-paintings",
    "monochrome-paintings",
    "minimal-aesthetic-paintings",
  ].includes(categorySlug);
  const baseCollectionName = toBaseCollectionName(categoryName) || categoryName;
  const collectionHeadline = getCollectionHeadline(categoryName);
  const collectionCopy = buildCollectionCopy(
    categorySlug,
    baseCollectionName,
    description
  );

  const featuredProducts = (topProducts.length > 0 ? topProducts : products).slice(0, 4);
  const galleryProducts = (products.length > 0 ? products : featuredProducts).slice(0, 8);
  const editorialVisuals = (featuredProducts.length > 0 ? featuredProducts : galleryProducts).slice(
    0,
    3
  );
  const relatedCollections = suggestions.slice(0, 3);

  const lowestPriceProduct = [...featuredProducts, ...products].find(
    (product) => product.price !== null
  );
  const startingAtLabel = lowestPriceProduct
    ? `Starting from ${formatConvertedPrice(
        lowestPriceProduct.price ?? 0,
        selectedCurrency,
        exchangeRates
      )}`
    : "Starting from Price on Request";

  const heroBannerImage =
    collectionCopy.heroBannerImage || (isBuddhaCollection ? "/buddha-hero-bg.webp" : heroImage);
  const heroVectorSrc = collectionCopy.heroVectorSrc || "/museum-vector.svg";
  const editorialImages = collectionCopy.editorialItems.map((item, index) => ({
    src:
      editorialVisuals[index]?.image ||
      (index === 0 ? heroBannerImage : featuredProducts[index]?.image) ||
      FALLBACK_PRODUCT_IMAGE,
    alt: `${collectionHeadline} ${item.title}`,
  }));
  const staticEditorialImage = collectionCopy.staticEditorialImage;
  const editorialHeadingParts = collectionCopy.editorialTitle.split(/(Handmade)/i);
  const hasTightGallerySpacing =
    isBuddhaCollection || isRadhaKrishnaCollection || isGaneshaCollection;
  const featuredSectionClass = hasTightGallerySpacing
    ? "pb-10 pt-10 md:pb-[40px] md:pt-[100px]"
    : "py-10 md:py-[100px]";
  const gallerySectionClass = hasTightGallerySpacing
    ? "pb-10 pt-10 md:pb-[100px] md:pt-[60px]"
    : "py-10 md:py-[100px]";

  return (
    <main className="bg-[#fcfaf7] text-[#313131]">
      <section className="pb-8 pt-8 md:pb-14 lg:pt-[100px]">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <div className="grid items-center gap-8 md:gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-[60px]">
            <div>
              <p className="font-display text-[18px] leading-[1.2] text-[#313131] md:text-[20px]">
                {collectionCopy.heroEyebrow}
              </p>
              <h1 className="mt-4 max-w-[900px] font-display text-[34px] leading-[1.08] text-[#313131] sm:text-[44px] md:mt-5 md:text-[52px]">
                {collectionCopy.heroTitle}
              </h1>
              <p className="mt-4 max-w-[860px] text-[16px] leading-[1.65] text-[#5b5b5b] sm:text-[17px] md:mt-5 md:text-[20px] md:leading-[1.5]">
                {collectionCopy.heroBody}
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href={CAL_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-[14px] rounded-[6px] bg-[#292929] px-6 py-4 text-[16px] leading-none text-white transition-transform hover:-translate-y-0.5 sm:w-auto md:text-[18px]"
                >
                  {collectionCopy.heroCta}
                  <ArrowRight className="h-5 w-5" />
                </Link>

                {collectionCopy.heroSecondaryCta ? (
                  <Link
                    href="#collection-gallery"
                    className="inline-flex w-full items-center justify-center gap-[14px] rounded-[6px] border border-[#292929]/15 bg-white px-6 py-4 text-[16px] leading-none text-[#292929] transition-transform hover:-translate-y-0.5 sm:w-auto md:text-[18px]"
                  >
                    {collectionCopy.heroSecondaryCta}
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                ) : null}
              </div>
            </div>

            {hideHeroArtworkOnMobile ? (
              <div className="hidden md:contents">
                <HeroArtworkComposition
                  image={heroImage}
                  imageAlt={heroImageAlt}
                  title={collectionHeadline}
                  accent={theme.accent}
                  accentSoft={theme.accentSoft}
                  vectorSrc={heroVectorSrc}
                  minimalVector={isVectorOnlyHero}
                  vectorOnly={isVectorOnlyHero || collectionCopy.heroVectorOnly}
                />
              </div>
            ) : (
              <HeroArtworkComposition
                image={heroImage}
                imageAlt={heroImageAlt}
                title={collectionHeadline}
                accent={theme.accent}
                accentSoft={theme.accentSoft}
                vectorSrc={heroVectorSrc}
                minimalVector={isVectorOnlyHero}
                vectorOnly={isVectorOnlyHero || collectionCopy.heroVectorOnly}
              />
            )}
          </div>
        </div>
      </section>

      <section className="pb-10 md:pb-12">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[12px] bg-[#ded8ce] sm:aspect-[16/10] md:aspect-[16/9]">
            <Image
              src={heroBannerImage || FALLBACK_PRODUCT_IMAGE}
              alt={heroImageAlt || collectionHeadline}
              fill
              priority
              sizes="(min-width: 1440px) 1440px, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] border-t border-black/8 px-6 py-10 md:px-12 md:py-[100px]">
          <div className="grid gap-5 md:gap-8 lg:grid-cols-[120px_minmax(0,1fr)_minmax(0,1fr)] lg:gap-[60px]">
            <p className="text-[16px] leading-[1.5] text-[#767676] md:text-[18px]">Overview</p>
            <h2 className="font-display text-[28px] leading-[1.18] text-[#313131] md:text-[32px]">
              {collectionCopy.overviewTitle}
            </h2>
            <p className="text-[16px] leading-[1.7] text-[#5b5b5b] sm:text-[17px] md:text-[20px] md:leading-[1.55]">
              {collectionCopy.overviewBody}
            </p>
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] border-t border-black/8 px-6 py-10 md:px-12 md:py-[100px]">
          <div className="mx-auto grid max-w-[480px] grid-cols-2 gap-x-4 gap-y-8 sm:max-w-none md:max-w-[960px] md:grid-cols-4">
            {benefitItems.map((item) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.title}
                  className="flex items-center justify-center text-center"
                >
                  <div className="flex flex-col items-center gap-3">
                    <div className="rounded-[12px] bg-white p-[12px]">
                      <Icon className="h-5 w-5 text-[#313131]" />
                    </div>
                    <h3 className="max-w-[180px] text-[13px] font-medium leading-snug text-[#313131] md:text-[15px]">
                      {item.title}
                    </h3>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className={featuredSectionClass}>
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <div className="mb-8 flex flex-col gap-4 md:mb-14 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-display text-[30px] leading-[1.12] text-[#313131] sm:text-[34px] md:text-[52px]">
                {collectionCopy.featuredHeading}
              </h2>
              <p className="mt-3 text-[16px] leading-[1.6] text-[#5b5b5b] sm:text-[17px] md:mt-4 md:text-[20px]">
                {startingAtLabel} | {collectionCopy.featuredBody}
              </p>
            </div>

            <Link
              href={`/shop?category=${encodeURIComponent(categorySlug)}`}
              className="inline-flex items-center gap-3 self-start border-b border-[#313131] pb-1 text-[16px] uppercase tracking-[0.06em] text-[#313131] md:text-[18px]"
            >
              Shop All
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 sm:gap-y-9 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12">
            {featuredProducts.map((product) => (
              <FeaturedProductCard
                key={product.id}
                product={product}
                categoryLabel={baseCollectionName}
                categorySlug={categorySlug}
                selectedCurrency={selectedCurrency}
                exchangeRates={exchangeRates}
              />
            ))}
          </div>
        </div>
      </section>

      <section id="collection-gallery" className={gallerySectionClass}>
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <div className="max-w-[980px]">
            <p className="text-[16px] leading-[1.5] text-[#767676] md:text-[18px]">Collection</p>
            <h2 className="mt-4 font-display text-[28px] leading-[1.2] text-[#313131] md:mt-5 md:text-[32px]">
              {collectionCopy.galleryTitle}
            </h2>
            <p className="mt-4 text-[16px] leading-[1.65] text-[#5b5b5b] sm:text-[17px] md:mt-5 md:text-[20px]">
              {collectionCopy.galleryBody}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-4">
            {galleryProducts.map((product) => (
              <GalleryCard key={`gallery-${product.id}`} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#f4f2ee] py-10 md:py-[70px]">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <h2 className="font-display text-[30px] leading-[1.08] text-[#1f1f1f] sm:text-[34px] md:text-[52px]">
            {collectionCopy.testimonialTitle}
          </h2>

          <div className="mt-7 grid gap-4 md:mt-9 md:gap-5 lg:grid-cols-2">
            {collectionCopy.testimonialItems.map((item) => (
              <TestimonialCard
                key={`${item.name}-${item.location}`}
                quote={item.quote}
                name={item.name}
                location={item.location}
                accent={theme.accent}
              />
            ))}
          </div>
        </div>
      </section>

      <ShippingPartners />

      <FAQSection
        id="collection-faqs"
        eyebrow="Collection FAQ"
        title={`Questions Buyers Ask About ${collectionHeadline}`}
        intro={`These answers help buyers compare fit, customization, delivery, and styling before they commit to a ${collectionHeadline.toLowerCase()} piece.`}
        items={faqItems}
        className="bg-[#fcfaf7] py-10 md:py-[90px]"
      />

      <section className="py-10 md:py-[100px]">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <div className="max-w-[980px]">
            <p className="text-[16px] leading-[1.5] text-[#767676] md:text-[18px]">Explore More</p>
            <h2 className="mt-4 font-display text-[34px] leading-[1.08] text-[#313131] sm:text-[40px] md:mt-5 md:text-[52px]">
              {editorialHeadingParts.map((part, index) =>
                /handmade/i.test(part) ? (
                  <span key={`${part}-${index}`} className="text-[#F0CF4C]">
                    {part}
                  </span>
                ) : (
                  <span key={`${part}-${index}`}>{part}</span>
                )
              )}
            </h2>
            {collectionCopy.editorialIntro ? (
              <p className="mt-4 max-w-[780px] text-[16px] leading-[1.65] text-[#5b5b5b] sm:text-[17px] md:mt-5 md:text-[20px]">
                {collectionCopy.editorialIntro}
              </p>
            ) : null}
          </div>

          <CollectionEditorialLoop
            items={collectionCopy.editorialItems}
            images={editorialImages}
            staticImage={staticEditorialImage}
          />
        </div>
      </section>
      <section className="bg-[#292929] py-10 text-white md:py-[100px]">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <div className="max-w-[860px]">
            <h2 className="font-display text-[30px] leading-[1.08] text-white sm:text-[34px] md:text-[52px]">
              {collectionCopy.urgencyTitle}
            </h2>
            <p className="mt-3 text-[16px] leading-[1.65] text-white/72 sm:text-[17px] md:mt-4 md:text-[20px]">
              {collectionCopy.urgencyBody}
            </p>
            <p className="mt-6 max-w-[760px] text-[15px] leading-[1.7] text-white/78 md:mt-8 md:text-[18px]">
              Original, ready-to-ship pieces are highly sought after and sell quickly.
              For custom sizes, our artist commission calendar is strictly limited.
            </p>
            <Link
              href={CAL_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex w-full items-center justify-center gap-[14px] rounded-[6px] bg-white px-6 py-4 text-[16px] leading-none text-[#292929] transition-transform hover:-translate-y-0.5 sm:w-auto md:mt-8 md:text-[18px]"
            >
              {collectionCopy.urgencyCta}
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      <section className="py-10 md:py-[50px]">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <h2 className="font-display text-[30px] leading-[1.12] text-[#313131] sm:text-[34px] md:text-[52px]">
              Discover our other Collections
            </h2>

            <Link
              href="/shop"
              className="inline-flex items-center gap-3 self-start border-b border-[#313131] pb-1 text-[16px] tracking-[0.06em] text-[#313131] md:text-[18px]"
            >
              See All
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 sm:mt-10 sm:gap-5 lg:max-w-[1080px] lg:grid-cols-3">
            {relatedCollections.map((item) => (
              <Link key={item.slug} href={getCollectionHref(item.slug)} className="group block">
                <div className="relative aspect-square overflow-hidden rounded-[12px] bg-[#ded8ce]">
                  <Image
                    src={item.image || FALLBACK_PRODUCT_IMAGE}
                    alt={item.imageAlt || item.name}
                    fill
                    sizes="(max-width: 767px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                </div>
                <h3 className="mt-3 font-display text-[18px] leading-[1.2] text-[#313131] md:mt-4 md:text-[22px]">
                  {toBaseCollectionName(item.name) || item.name}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#0e0e0e] py-10 text-white md:py-[100px]">
        <div className="mx-auto grid max-w-[1440px] items-center gap-8 px-6 md:gap-10 md:px-12 lg:grid-cols-[minmax(0,850px)_minmax(280px,1fr)] lg:gap-[80px]">
          <div>
            <p className="text-[16px] leading-[1.5] text-white/65 md:text-[18px]">
              Complimentary Art Advisory
            </p>
            <h2 className="mt-4 font-display text-[28px] leading-[1.2] sm:text-[32px] md:mt-6 md:text-[36px]">
              {collectionCopy.advisoryTitle}
            </h2>
            <p className="mt-4 max-w-[820px] text-[16px] leading-[1.7] text-white/80 sm:text-[17px] md:mt-6 md:text-[20px]">
              {collectionCopy.advisoryBody}
            </p>
            <Link
              href={collectionCopy.advisoryHref || CAL_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex w-full items-center justify-center gap-[14px] rounded-[6px] bg-white px-6 py-4 text-[16px] leading-none text-[#292929] transition-transform hover:-translate-y-0.5 sm:w-auto md:mt-10 md:text-[18px]"
            >
              {collectionCopy.advisoryHref?.includes("wa.me") && <WhatsAppIcon className="h-5 w-5" />}
              {collectionCopy.advisoryCta}
              <ArrowUpRight className="h-5 w-5" />
            </Link>
          </div>

          <div className="justify-self-center text-center lg:justify-self-end">
            <div className="flex min-w-0 items-center gap-4 text-left sm:flex-col sm:items-center sm:gap-0 sm:text-center">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full sm:h-[220px] sm:w-[220px] md:h-[350px] md:w-[350px]">
                <Image
                  src="/Sahil-mahalley.webp"
                  alt="Sahil Mahalley"
                  fill
                  sizes="(max-width: 639px) 64px, (max-width: 768px) 220px, 350px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 sm:mt-6">
                <p className="text-[15px] font-semibold leading-tight text-white sm:text-[18px] sm:font-normal sm:leading-[1.5] sm:text-white/65">
                  Sahil Mahalley
                </p>
                <p className="mt-0.5 text-[13px] leading-tight text-white/65 sm:mt-0 sm:text-[18px] sm:leading-[1.5]">
                  Art Advisor
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export type { CollectionProductCard, CollectionSuggestionCard };
export default CollectionLandingPage;
