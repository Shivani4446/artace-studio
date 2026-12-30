"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Aperture,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  ChevronDown,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  Sofa,
  Star,
  Truck,
  UserCheck,
  UserPlus,
  X,
} from "lucide-react";
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import { ShippingPartnersCompact } from "@/components/shipping/ShippingPartners";
import { useCart } from "@/components/cart/CartProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useCurrency } from "@/components/currency/CurrencyProvider";
import { decodeHtmlEntities, stripHtmlAndDecode } from "@/utils/text";
import type { ArtistProfile } from "@/lib/artists/directory";
import ArtistAvatar from "@/components/artists/ArtistAvatar";
import { isAtelierProduct } from "@/lib/atelier";
import { hasAtelierDetail, type AtelierMeta } from "@/lib/atelier/meta";
import AtelierEnquiryForm from "@/components/singleproduct/AtelierEnquiryForm";
import LuxeChip from "@/components/atelier/LuxeChip";
import { FRAME_OPTIONS, type FrameOption } from "@/lib/framing/data";
import WhyArtaceStudio from "@/components/shared/WhyArtaceStudio";
import { parseSizeDimensions, inferSizeUnit } from "@/utils/product-size";
import { useIsMobileDevice } from "@/hooks/useIsMobileDevice";
import ViewInYourRoomModal from "@/components/room-preview/ViewInYourRoomModal";
import MobileSwipeGallery from "@/components/singleproduct/MobileSwipeGallery";
import MobileBuyBar from "@/components/singleproduct/MobileBuyBar";

const FALLBACK_PRODUCT_IMAGE = "/images/product-ship.png";
// Artace Studio's real Trustpilot rating, shown on photography product
// pages. Update this if the real score on trustpilot.com/review/artacestudio.com
// changes — this is a manually-set number, not a live-fetched value.
const TRUSTPILOT_RATING = 4.5;
const TRUSTPILOT_PROFILE_URL = "https://www.trustpilot.com/review/artacestudio.com";

const generateProductImageAlt = (
  productName: string,
  categoryName?: string,
  attributes?: SingleProductAttribute[]
): string => {
  const baseName = productName || "Canvas Painting";
  const category = categoryName || "";
  const sizeOption = attributes?.find((attr) => /size|dimension/i.test(attr.name))?.options?.[0];
  const mediumOption = attributes?.find((attr) => /medium|material/i.test(attr.name))?.options?.[0];

  const parts = [baseName];
  if (category) parts.push(category);
  if (sizeOption) parts.push(sizeOption);
  if (mediumOption) parts.push(mediumOption);

  return parts.filter(Boolean).join(" - ");
};

const TAB_LABELS = [
  "About the Painting",
  "Specifications",
  "Care Instructions",
  "Delivery",
  "Packaging",
  "Returns",
  "Reviews",
];

const TAB_HELPER_TEXT: Record<string, string> = {
  "About the Painting": "Story, inspiration and artistic intent",
  Specifications: "Material and technical details",
  "Care Instructions": "Keep your artwork vibrant for years",
  Delivery: "Estimated timelines by region",
  Packaging: "How we protect artwork in transit",
  Returns: "Return and exchange eligibility",
  Reviews: "Share your experience with this artwork",
};

const PHOTOGRAPHY_TAB_LABELS = [
  "About the Photograph",
  "Details and Dimensions",
  "Shipping and Returns",
  "Reviews",
];

const PHOTOGRAPHY_TAB_HELPER_TEXT: Record<string, string> = {
  "About the Photograph": "Story, technique and artistic vision",
  "Details and Dimensions": "Print medium and size details",
  "Shipping and Returns": "How it ships and our return policy",
  Reviews: "Share your experience with this photograph",
};

type WooCommerceStorePrices = {
  currency_code: string;
  currency_symbol: string;
  currency_minor_unit: number;
  price: string;
  regular_price: string;
  sale_price: string;
};

type WooCommerceStoreImage = {
  id: number;
  src: string;
  thumbnail?: string;
  alt?: string;
  name?: string;
};

type WooCommerceStoreCategory = {
  id: number;
  name: string;
  slug: string;
};

type WooCommerceStoreAttributeTerm = {
  id: number;
  name: string;
  slug: string;
};

type WooCommerceStoreAttribute = {
  id: number;
  name: string;
  terms?: WooCommerceStoreAttributeTerm[];
  options?: string[];
};

export type WooCommerceStoreProduct = {
  id: number;
  slug: string;
  permalink: string;
  name: string;
  short_description: string;
  description: string;
  sku: string;
  on_sale: boolean;
  average_rating: string;
  review_count: number;
  stock_status: "instock" | "outofstock" | "onbackorder" | string;
  stock_quantity: number | null;
  images: WooCommerceStoreImage[];
  categories: WooCommerceStoreCategory[];
  attributes: WooCommerceStoreAttribute[];
  prices: WooCommerceStorePrices;
  variations?: Variation[];
  faqs?: FAQItem[];
};

type SingleProductImage = {
  id: number;
  src: string;
  thumbnail: string;
  alt: string;
  name: string;
};

type SingleProductCategory = {
  id: number;
  name: string;
  slug: string;
};

type SingleProductAttribute = {
  id: number;
  name: string;
  options: string[];
};

export type Variation = {
  id: number;
  attributes: { name: string; value: string }[];
  price: number | null;
  regularPrice: number | null;
  salePrice: number | null;
  onSale: boolean;
  inStock: boolean;
};

export type FAQItem = {
  question: string;
  answer: string;
};

export type SingleProductData = {
  id: number;
  slug: string;
  permalink: string;
  name: string;
  shortDescription: string;
  description: string;
  sku: string;
  price: number | null;
  regularPrice: number | null;
  salePrice: number | null;
  onSale: boolean;
  averageRating: number;
  reviewCount: number;
  stockStatus: string;
  stockQuantity: number | null;
  inStock: boolean;
  currencyCode: string;
  currencySymbol: string;
  images: SingleProductImage[];
  categories: SingleProductCategory[];
  attributes: SingleProductAttribute[];
  variations?: Variation[];
  faqs?: FAQItem[];
};

type RelatedProductCard = {
  id: number | string;
  title: string;
  sizes: string;
  image: string;
  href?: string;
};

type ReadMoreCard = {
  id: number | string;
  category: string;
  title: string;
  image: string;
  href?: string;
};

type AdvisorBlock = {
  name: string;
  role: string;
  image: string;
  headline: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
};

type PhotographyDetails = {
  storyBehindTheCapture?: string;
  photographyTechnique?: string;
  interiorStylingRecommendations?: string;
};

type SingleProductProps = {
  initialProduct?: WooCommerceStoreProduct | SingleProductData | null;
  relatedProducts?: RelatedProductCard[];
  readMorePosts?: ReadMoreCard[];
  advisor?: AdvisorBlock;
  /** Resolved server-side (taxonomy term or legacy meta) — see lib/artists/directory. */
  artist?: ArtistProfile;
  photographyDetails?: PhotographyDetails;
  isAvailableAsPrint?: boolean;
  atelierMeta?: AtelierMeta;
  className?: string;
};

const DEFAULT_RELATED_PRODUCTS: RelatedProductCard[] = [
  {
    id: 1,
    title: "Moments of Inner Peace",
    sizes: "4 Sizes",
    image: "/product-1.webp",
    href: "#",
  },
  {
    id: 2,
    title: "Land, Light & Life",
    sizes: "5 Sizes",
    image: "/product-2.webp",
    href: "#",
  },
  {
    id: 3,
    title: "Energies of Color & Space",
    sizes: "2 Sizes",
    image: "/product-3.webp",
    href: "#",
  },
  {
    id: 4,
    title: "Sacred Art of Ganesh",
    sizes: "3 Sizes",
    image: "/product-4.webp",
    href: "#",
  },
];

const DEFAULT_READ_MORE_POSTS: ReadMoreCard[] = [
  {
    id: 1,
    category: "General",
    title: "La Strada dell'Agricoltore con Pecora in Via del Casino Slots",
    image: "/journal-img.webp",
    href: "#",
  },
  {
    id: 2,
    category: "Artist Story",
    title: "La Strada dell'Agricoltore con Pecora in Via del Casino Slots",
    image: "/legacy-img.webp",
    href: "#",
  },
  {
    id: 3,
    category: "Behind The Canvas",
    title: "La Strada dell'Agricoltore con Pecora in Via del Casino Slots",
    image: "/who-are-we.webp",
    href: "#",
  },
];

const DEFAULT_ADVISOR: AdvisorBlock = {
  name: "Sahil Mahalley",
  role: "Art Advisor",
  image: "/Sahil-mahalley.webp",
  headline:
    "Our free art advisory service pairs you with a knowledgeable curator who will guide you through a seamless, stress-free process to find artwork that fits your style and needs.",
  description: "Complimentary Art Advisory",
  ctaLabel: "Book a Free Call Now",
  ctaHref: "https://cal.com/artace-studio",
};

const stripHtml = (value: string) => stripHtmlAndDecode(value);
const toTitleCase = (value: string) =>
  value
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());

const FOLLOWED_ARTISTS_STORAGE_KEY = "artace_followed_artists";

const readFollowedArtistSlugs = (): string[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(FOLLOWED_ARTISTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((slug): slug is string => typeof slug === "string")
      : [];
  } catch {
    return [];
  }
};

const writeFollowedArtistSlugs = (slugs: string[]) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(FOLLOWED_ARTISTS_STORAGE_KEY, JSON.stringify(slugs));
  } catch {
    // Ignore write failures (private browsing, storage disabled, quota, etc.)
  }
};

const parseMinorUnitPrice = (
  rawValue: string | undefined,
  minorUnit: number
): number | null => {
  if (!rawValue) return null;
  const numericValue = Number(rawValue);
  if (Number.isNaN(numericValue)) return null;
  return numericValue / 10 ** minorUnit;
};

const isStoreApiProduct = (
  product: WooCommerceStoreProduct | SingleProductData | null | undefined
): product is WooCommerceStoreProduct => {
  if (!product) return false;
  return "prices" in product && "short_description" in product;
};

const normalizeWooCommerceStoreProduct = (
  product: WooCommerceStoreProduct
): SingleProductData => {
  const minorUnit = product.prices?.currency_minor_unit ?? 2;
  const normalizedImages = (product.images ?? []).map((image) => ({
    id: image.id,
    src: image.src || FALLBACK_PRODUCT_IMAGE,
    thumbnail: image.thumbnail || image.src || FALLBACK_PRODUCT_IMAGE,
    alt: decodeHtmlEntities(image.alt || image.name || stripHtml(product.name)),
    name: decodeHtmlEntities(image.name || stripHtml(product.name)),
  }));

  return {
    id: product.id,
    slug: product.slug,
    permalink: product.permalink,
    name: decodeHtmlEntities(product.name),
    shortDescription: decodeHtmlEntities(product.short_description || ""),
    description: decodeHtmlEntities(product.description || ""),
    sku: decodeHtmlEntities(product.sku || ""),
    price: parseMinorUnitPrice(product.prices?.price, minorUnit),
    regularPrice: parseMinorUnitPrice(product.prices?.regular_price, minorUnit),
    salePrice: parseMinorUnitPrice(product.prices?.sale_price, minorUnit),
    onSale: Boolean(product.on_sale),
    averageRating: Number(product.average_rating || 0),
    reviewCount: Number(product.review_count || 0),
    stockStatus: product.stock_status || "instock",
    stockQuantity:
      typeof product.stock_quantity === "number" ? product.stock_quantity : null,
    inStock: product.stock_status !== "outofstock",
    currencyCode: product.prices?.currency_code || "INR",
    currencySymbol: product.prices?.currency_symbol || "Rs. ",
    images:
      normalizedImages.length > 0
        ? normalizedImages
        : [
            {
              id: -1,
              src: FALLBACK_PRODUCT_IMAGE,
              thumbnail: FALLBACK_PRODUCT_IMAGE,
              alt: stripHtml(product.name),
              name: stripHtml(product.name),
            },
          ],
    categories: (product.categories ?? []).map((category) => ({
      ...category,
      name: decodeHtmlEntities(category.name),
    })),
    attributes: (product.attributes ?? []).map((attribute) => ({
      id: attribute.id,
      name: decodeHtmlEntities(attribute.name),
      options:
        attribute.options && attribute.options.length > 0
          ? attribute.options.map((option) => decodeHtmlEntities(option))
          : (attribute.terms ?? []).map((term) => decodeHtmlEntities(term.name)),
    })),
    variations: (product.variations ?? []).map((variation) => ({
      id: variation.id,
      attributes: variation.attributes.map((attr) => ({
        name: decodeHtmlEntities(attr.name),
        value: decodeHtmlEntities(attr.value),
      })),
      price: variation.price,
      regularPrice: variation.regularPrice,
      salePrice: variation.salePrice,
      onSale: variation.onSale,
      inStock: variation.inStock,
    })),
    faqs: product.faqs ?? [],
  };
};

const normalizeSingleProductData = (
  product: WooCommerceStoreProduct | SingleProductData | null | undefined
): SingleProductData | null => {
  if (!product) return null;
  if (isStoreApiProduct(product)) {
    return normalizeWooCommerceStoreProduct(product);
  }
  return product;
};

const getOrdinalSuffix = (day: number) => {
  const mod10 = day % 10;
  const mod100 = day % 100;
  if (mod10 === 1 && mod100 !== 11) return "st";
  if (mod10 === 2 && mod100 !== 12) return "nd";
  if (mod10 === 3 && mod100 !== 13) return "rd";
  return "th";
};

const formatDeliveryDate = (date: Date) => {
  const day = date.getDate();
  const month = date.toLocaleString("en-IN", { month: "short" });
  return `${day}${getOrdinalSuffix(day)} ${month}`;
};

const getDeliveryRangeLabel = (baseDate: Date, fromDays: number, toDays: number) => {
  const fromDate = new Date(baseDate);
  fromDate.setDate(baseDate.getDate() + fromDays);

  const toDate = new Date(baseDate);
  toDate.setDate(baseDate.getDate() + toDays);

  return `${formatDeliveryDate(fromDate)} - ${formatDeliveryDate(toDate)}`;
};


const formatDimensionValue = (value: number) => {
  if (!Number.isFinite(value) || value <= 0) return "";
  const rounded = Number(value.toFixed(3));
  return Number.isInteger(rounded) ? `${rounded}` : `${rounded}`;
};

const normalizeDimensionInput = (value: string) => {
  const cleaned = value.replace(/[^0-9.]/g, "");
  const firstDotIndex = cleaned.indexOf(".");
  if (firstDotIndex === -1) return cleaned;

  return (
    cleaned.slice(0, firstDotIndex + 1) +
    cleaned.slice(firstDotIndex + 1).replace(/\./g, "")
  );
};

const normalizeSizeOptionValue = (value: string) =>
  value
    .toLowerCase()
    .replace(/\u00d7/g, "x")
    .replace(/\s*[xX]\s*/g, "x")
    .replace(/["']/g, "")
    .replace(/\s+/g, " ")
    .trim();

const sizeOptionsMatch = (firstValue: string, secondValue: string) => {
  const normalizedFirst = normalizeSizeOptionValue(firstValue);
  const normalizedSecond = normalizeSizeOptionValue(secondValue);

  if (normalizedFirst === normalizedSecond) return true;

  const firstDimensions = parseSizeDimensions(firstValue);
  const secondDimensions = parseSizeDimensions(secondValue);

  if (!firstDimensions || !secondDimensions) return false;

  return (
    firstDimensions.width === secondDimensions.width &&
    firstDimensions.height === secondDimensions.height
  );
};

const uniqueSizeOptions = (values: string[]) =>
  Array.from(
    new Map(
      values
        .map((value) => decodeHtmlEntities(value).trim())
        .filter(Boolean)
        .map((value) => [normalizeSizeOptionValue(value), value] as const)
    ).values()
  );

const ProductFAQs = ({ faqs }: { faqs: FAQItem[] }) => {
  if (faqs.length === 0) return null;

  return (
    <section className="rounded-[16px] border border-[#ded8ce] bg-gradient-to-b from-[#fcfbf8] to-white p-5 shadow-[0_18px_40px_rgba(31,31,31,0.04)] md:p-8">
      <div className="max-w-[780px]">
        <p className="font-inter text-[12px] uppercase tracking-[0.12em] text-[#6a655d] md:text-[13px]">
          Common Questions
        </p>
        <h2 className="mt-3 font-display text-[28px] leading-[1.08] text-[#1f1f1f] md:text-[40px]">
          Frequently Asked Questions
        </h2>
        <p className="mt-3 text-[15px] leading-7 text-[#5d5850] md:text-[18px] md:leading-8">
          Everything collectors usually want to know before browsing more pieces
          from this collection.
        </p>
      </div>

      <div className="mt-6 space-y-3 md:mt-8">
        {faqs.map((faq, index) => (
          <details
            key={`${faq.question}-${index}`}
            className="group overflow-hidden rounded-[12px] border border-[#e4ded4] bg-white"
          >
            <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 text-[15px] font-medium leading-6 text-[#313131] [&::-webkit-details-marker]:hidden md:min-h-[56px] md:px-5 md:text-[18px] md:leading-7">
              <span>{faq.question}</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-[#595959] transition-transform group-open:rotate-180 md:h-5 md:w-5" />
            </summary>
            <div className="border-t border-[#ece7de] px-4 py-4 text-[14px] leading-6 text-[#595959] md:px-5 md:text-[16px] md:leading-7">
              <div dangerouslySetInnerHTML={{ __html: faq.answer }} />
            </div>
          </details>
        ))}
      </div>
    </section>
  );
};

const ProductReviewsForm = ({ productId }: { productId: number }) => {
  const [reviewer, setReviewer] = useState("");
  const [reviewerEmail, setReviewerEmail] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [review, setReview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!reviewer.trim()) { setError("Please enter your name."); return; }
    if (!reviewerEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reviewerEmail)) { setError("Please enter a valid email."); return; }
    if (rating < 1) { setError("Please select a rating."); return; }
    if (review.trim().length < 10) { setError("Review must be at least 10 characters."); return; }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: productId,
          review: review.trim(),
          reviewer: reviewer.trim(),
          reviewer_email: reviewerEmail.trim(),
          rating,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submission failed.");
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="rounded-[12px] border border-[#d0e6c8] bg-[#f3f9ee] p-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#14AE5C]">
          <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h4 className="font-display text-[22px] text-[#1f3a1a]">Thank You!</h4>
        <p className="mt-2 text-[15px] leading-7 text-[#3a5c33]">
          Your review has been submitted and will appear after moderation.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-[#e4ded4] bg-[#faf8f4] p-4 md:p-6">
        <p className="font-inter text-[13px] uppercase tracking-[0.08em] text-[#6a655d]">
          Write a Review
        </p>
        <p className="mt-1 text-[15px] text-[#595959] md:text-[17px]">
          Share your thoughts to help other collectors.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="reviewer-name" className="block text-[14px] font-medium text-[#4f4b45]">
            Name <span className="text-[#c0392b]">*</span>
          </label>
          <input
            id="reviewer-name"
            type="text"
            value={reviewer}
            onChange={(e) => setReviewer(e.target.value)}
            placeholder="Your name"
            className="mt-1 w-full rounded-[8px] border border-[#d7d2c9] bg-white px-3 py-2 text-[15px] text-[#313131] outline-none transition-colors focus:border-[#1f1f1f]"
          />
        </div>
        <div>
          <label htmlFor="reviewer-email" className="block text-[14px] font-medium text-[#4f4b45]">
            Email <span className="text-[#c0392b]">*</span>
          </label>
          <input
            id="reviewer-email"
            type="email"
            value={reviewerEmail}
            onChange={(e) => setReviewerEmail(e.target.value)}
            placeholder="your@email.com"
            className="mt-1 w-full rounded-[8px] border border-[#d7d2c9] bg-white px-3 py-2 text-[15px] text-[#313131] outline-none transition-colors focus:border-[#1f1f1f]"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-[14px] font-medium text-[#4f4b45]">
            Rating <span className="text-[#c0392b]">*</span>
          </label>
          <div className="mt-1 flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-0.5 transition-transform hover:scale-110"
              >
                <Star
                  className={`h-6 w-6 ${
                    star <= (hoverRating || rating)
                      ? "fill-[#be8f2b] text-[#be8f2b]"
                      : "fill-none text-[#d7d2c9]"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="review-text" className="block text-[14px] font-medium text-[#4f4b45]">
            Your Review <span className="text-[#c0392b]">*</span>
          </label>
          <textarea
            id="review-text"
            rows={4}
            value={review}
            onChange={(e) => setReview(e.target.value)}
            placeholder="Tell others about your experience with this artwork..."
            className="mt-1 w-full rounded-[8px] border border-[#d7d2c9] bg-white px-3 py-2 text-[15px] text-[#313131] outline-none transition-colors focus:border-[#1f1f1f] resize-y"
          />
        </div>

        {error && (
          <p className="md:col-span-2 text-[14px] text-[#c0392b]">{error}</p>
        )}

        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-[8px] bg-[#1f1f1f] px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#333] disabled:opacity-50"
          >
            {submitting ? (
              <>
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Submitting...
              </>
            ) : (
              "Submit Review"
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

const SingleProduct = ({
  initialProduct = null,
  relatedProducts = DEFAULT_RELATED_PRODUCTS,
  readMorePosts = DEFAULT_READ_MORE_POSTS,
  advisor = DEFAULT_ADVISOR,
  artist,
  photographyDetails,
  isAvailableAsPrint = true,
  atelierMeta,
  className = "",
}: SingleProductProps) => {
  const { addItem } = useCart();
  const { addItem: addWishlistItem, isInWishlist } = useWishlist();
  const currency = useCurrency();
  const product = useMemo(
    () => normalizeSingleProductData(initialProduct),
    [initialProduct]
  );
  const isPhotography = useMemo(
    () =>
      product?.categories.some((category) => category.slug === "photography") ?? false,
    [product]
  );
  // Atelier originals are one-of-one: a single piece exists, so the quantity
  // is pinned to 1 here and re-checked server-side in
  // lib/checkout/verify-line-items.ts against WooCommerce's sold_individually.
  const isQuantityCapped = useMemo(() => isAtelierProduct(product), [product]);
  // Atelier is a distinct presentation mode, not a photography variant:
  // originals get the zoom lightbox, and the reproducible-product affordances
  // (custom sizing, fine-art prints, "Customizable") are wrong for a piece that
  // exists exactly once. Membership is category-driven so these gates hold even
  // if a piece has no Atelier meta filed yet.
  const isAtelier = isQuantityCapped;
  const hidesPrints = isAtelier || atelierMeta?.printsDisabled === true;
  const hidesCustomSize = isAtelier || atelierMeta?.customSizeDisabled === true;
  const atelierDetail = useMemo(() => hasAtelierDetail(atelierMeta), [atelierMeta]);
  const tabLabels = isPhotography ? PHOTOGRAPHY_TAB_LABELS : TAB_LABELS;
  const tabHelperText = isPhotography ? PHOTOGRAPHY_TAB_HELPER_TEXT : TAB_HELPER_TEXT;
  const [isFollowingArtist, setIsFollowingArtist] = useState(false);

  useEffect(() => {
    if (!artist) return;
    setIsFollowingArtist(readFollowedArtistSlugs().includes(artist.slug));
  }, [artist]);

  const toggleFollowArtist = () => {
    if (!artist) return;
    const current = readFollowedArtistSlugs();
    const isCurrentlyFollowed = current.includes(artist.slug);
    const next = isCurrentlyFollowed
      ? current.filter((slug) => slug !== artist.slug)
      : [...current, artist.slug];
    writeFollowedArtistSlugs(next);
    setIsFollowingArtist(!isCurrentlyFollowed);
  };
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [showRoomPreview, setShowRoomPreview] = useState(false);
  const isMobileDevice = useIsMobileDevice();
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedFrame, setSelectedFrame] = useState<FrameOption>(FRAME_OPTIONS[0]);
  const [toastState, setToastState] = useState<{
    message: string;
    linkHref?: string;
    linkLabel?: string;
  } | null>(null);
  const [activeInfoTab, setActiveInfoTab] = useState(tabLabels[0]);
  const [isCustomSizeModalOpen, setIsCustomSizeModalOpen] = useState(false);
  const [isImageLightboxOpen, setIsImageLightboxOpen] = useState(false);
  const NO_FRAME_OPTION =
    FRAME_OPTIONS.find((frame) => frame.id === "no-frame") ?? FRAME_OPTIONS[FRAME_OPTIONS.length - 1];
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [isAtelierEnquiryOpen, setIsAtelierEnquiryOpen] = useState(false);
  const [printSelectedSize, setPrintSelectedSize] = useState("");
  const [printSelectedFrame, setPrintSelectedFrame] = useState<FrameOption>(NO_FRAME_OPTION);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [isDescriptionTruncatable, setIsDescriptionTruncatable] = useState(false);
  const descriptionRef = React.useRef<HTMLParagraphElement>(null);
  const ctaRowRef = React.useRef<HTMLDivElement>(null);
  const router = useRouter();
  const tabsRef = React.useRef<HTMLDivElement>(null);
  const scrollToReviewsTab = () => {
    setActiveInfoTab("Reviews");
    tabsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const [customWidth, setCustomWidth] = useState("");
  const [customHeight, setCustomHeight] = useState("");

  useEffect(() => {
    const element = descriptionRef.current;
    if (!element) return;
    setIsDescriptionTruncatable(element.scrollHeight > element.clientHeight + 1);
  }, [product?.shortDescription]);

  const sizeOptions = useMemo(() => {
    if (!product) return [];
    const sizeOptionsFromAttributes = uniqueSizeOptions(
      product.attributes
        .filter((attribute) => /size|dimension/i.test(attribute.name))
        .flatMap((attribute) => attribute.options)
    );
    if (sizeOptionsFromAttributes.length > 0) {
      return sizeOptionsFromAttributes;
    }

    const sizeOptionsFromVariations = uniqueSizeOptions(
      (product.variations ?? []).flatMap((variation) =>
        variation.attributes
          .filter((attribute) => /size|dimension/i.test(attribute.name))
          .map((attribute) => attribute.value)
      )
    );

    // Only sizes actually configured on this product in WordPress are shown here —
    // never a hardcoded placeholder set.
    return sizeOptionsFromVariations;
  }, [product]);

  const productInformationItems = useMemo(() => {
    if (!product) return [];
    const productInformationAttribute = product.attributes.find((attribute) =>
      /product information/i.test(attribute.name)
    );
    if (!productInformationAttribute || productInformationAttribute.options.length === 0) {
      return [];
    }

    return productInformationAttribute.options.flatMap((option) =>
      option
        .split(/\r?\n|\|/g)
        .map((item) => item.trim())
        .filter(Boolean)
    );
  }, [product]);

  const specificationRows = useMemo(
    () =>
      productInformationItems.map((item, index) => {
        const separatorIndex = item.indexOf(":");
        if (separatorIndex > 0) {
          const label = item.slice(0, separatorIndex).trim();
          const value = item.slice(separatorIndex + 1).trim();
          if (label && value) {
            return { label, value };
          }
        }

        return { label: `Detail ${index + 1}`, value: item };
      }),
    [productInformationItems]
  );

  const aboutPaintingHtml = useMemo(() => {
    if (!product?.description) return "";

    return product.description
      .replace(
        /<div[^>]*class="[^"]*tinv-wraper[^"]*"[^>]*>[\s\S]*?<\/div>/gi,
        ""
      )
      .replace(
        /<a[^>]*class="[^"]*tinvwl_add_to_wishlist_button[^"]*"[^>]*>[\s\S]*?<\/a>/gi,
        ""
      )
      .replace(
        /<div[^>]*class="[^"]*tinv-wishlist-clear[^"]*"[^>]*>[\s\S]*?<\/div>/gi,
        ""
      )
      .replace(
        /<div[^>]*class="[^"]*tinvwl-tooltip[^"]*"[^>]*>[\s\S]*?<\/div>/gi,
        ""
      )
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .trim();
  }, [product]);

  const aboutPaintingHighlights = useMemo(() => {
    if (!product) return [];

    const highlights: string[] = [];

    if (artist) {
      highlights.push(`Artist: ${artist.name}`);
    }

    if (product.categories[0]?.name) {
      highlights.push(`Category: ${product.categories[0].name}`);
    }

    const mediumAttribute = product.attributes.find((attribute) =>
      /medium|material|color base|colors?/i.test(attribute.name)
    );
    if (mediumAttribute?.options?.[0]) {
      highlights.push(`${mediumAttribute.name}: ${mediumAttribute.options[0]}`);
    }

    if (sizeOptions[0]) {
      highlights.push(`Size: ${sizeOptions[0]}`);
    }

    return highlights.slice(0, 4);
  }, [artist, product, sizeOptions]);

  const selectedSizeValue =
    selectedSize && sizeOptions.includes(selectedSize)
      ? selectedSize
      : (sizeOptions[0] ?? "");

  // "View in Your Room" — real dimensions for the room-preview overlay,
  // converted to inches if the selected size is in cm. selectedSizeValue
  // already falls back to the first available size when nothing is picked
  // yet, so there's no separate "no size selected" case to handle here.
  const CM_TO_INCHES = 1 / 2.54;
  const parsedDimensionsForPreview = parseSizeDimensions(selectedSizeValue);
  const sizeUnitForPreview = inferSizeUnit(selectedSizeValue);
  const previewWidthInches = parsedDimensionsForPreview
    ? sizeUnitForPreview === "cm"
      ? parsedDimensionsForPreview.width * CM_TO_INCHES
      : parsedDimensionsForPreview.width
    : 0;
  const previewHeightInches = parsedDimensionsForPreview
    ? sizeUnitForPreview === "cm"
      ? parsedDimensionsForPreview.height * CM_TO_INCHES
      : parsedDimensionsForPreview.height
    : 0;

  const currentVariation = useMemo(() => {
    if (!product?.variations || product.variations.length === 0) return null;
    const sizeValue = selectedSizeValue;
    if (!sizeValue) return null;

    // First try to find a variation where the size attribute name matches and value matches
    const variationBySizeAttribute = product.variations.find((variation) =>
      variation.attributes.some(
        (attr) =>
          /size|dimension/i.test(attr.name) && sizeOptionsMatch(attr.value, sizeValue)
      )
    );

    if (variationBySizeAttribute) return variationBySizeAttribute;

    // If not found, try to find a variation where ANY attribute value matches the selected size
    // This handles cases where the attribute name might be different (e.g., "pa_size", "Size", etc.)
    const variationByValue = product.variations.find((variation) =>
      variation.attributes.some((attr) => sizeOptionsMatch(attr.value, sizeValue))
    );

    return variationByValue ?? null;
  }, [product, selectedSizeValue]);

  const currentPrice = currentVariation?.price ?? product?.price ?? null;
  const currentRegularPrice = currentVariation?.regularPrice ?? product?.regularPrice ?? null;

  const getPriceForSize = (sizeValue: string): number | null => {
    if (!product) return null;
    if (!sizeValue || !product.variations || product.variations.length === 0) {
      return product.price ?? null;
    }

    const matchByAttributeName = product.variations.find((variation) =>
      variation.attributes.some(
        (attr) => /size|dimension/i.test(attr.name) && sizeOptionsMatch(attr.value, sizeValue)
      )
    );
    if (matchByAttributeName) return matchByAttributeName.price ?? product.price ?? null;

    const matchByAnyValue = product.variations.find((variation) =>
      variation.attributes.some((attr) => sizeOptionsMatch(attr.value, sizeValue))
    );
    return matchByAnyValue?.price ?? product.price ?? null;
  };

  const printEffectiveSize = printSelectedSize || selectedSizeValue;
  const printBasePrice = getPriceForSize(printEffectiveSize);
  const printFramingCharge = printSelectedFrame.id === "no-frame" ? 0 : 350;
  const printPrice = printBasePrice !== null ? printBasePrice * 0.25 + printFramingCharge : null;

  const wishlistItemId = product
    ? `${product.id}-${selectedSizeValue || "default"}`
    : "";
  const isCurrentSelectionWishlisted = wishlistItemId
    ? isInWishlist(wishlistItemId)
    : false;

  const baseSizeDimensions = useMemo(() => {
    const parsedFromSelected = parseSizeDimensions(selectedSizeValue);
    if (parsedFromSelected) return parsedFromSelected;

    const parsedFromFirstOption = parseSizeDimensions(sizeOptions[0] ?? "");
    if (parsedFromFirstOption) return parsedFromFirstOption;

    return { width: 24, height: 36 };
  }, [selectedSizeValue, sizeOptions]);

  const customSizeUnit = useMemo(
    () => inferSizeUnit(selectedSizeValue || sizeOptions[0] || ""),
    [selectedSizeValue, sizeOptions]
  );

  const baseSizeRatio = useMemo(() => {
    if (!baseSizeDimensions) return 1;
    return baseSizeDimensions.width / baseSizeDimensions.height;
  }, [baseSizeDimensions]);

  const baseSizeArea = useMemo(() => {
    return baseSizeDimensions.width * baseSizeDimensions.height;
  }, [baseSizeDimensions]);

  const customWidthNumber = useMemo(() => Number(customWidth), [customWidth]);
  const customHeightNumber = useMemo(() => Number(customHeight), [customHeight]);
  const minimumCustomDimension = useMemo(
    () => (customSizeUnit === "cm" ? 30.48 : 12),
    [customSizeUnit]
  );
  const customSizeInputIsValid = useMemo(() => {
    if (!Number.isFinite(customWidthNumber) || !Number.isFinite(customHeightNumber)) {
      return false;
    }

    return (
      customWidthNumber >= minimumCustomDimension &&
      customHeightNumber >= minimumCustomDimension
    );
  }, [customHeightNumber, customWidthNumber, minimumCustomDimension]);
  const customWidthDisplay =
    customWidth || formatDimensionValue(baseSizeDimensions.width);
  const customHeightDisplay =
    customHeight || formatDimensionValue(baseSizeDimensions.height);

  // Every real size variation configured on this product (15x15 -> 12500,
  // 20x20 -> 18000, ...) — the ground truth for what this business actually
  // charges at each size. Used below to fit an accurate pricing model
  // instead of naively scaling off whichever size pill happens to be
  // selected on the page (the old approach: a single reference point,
  // unstable, and mathematically wrong for real-world pricing — see the
  // regression comment below).
  const sizeVariationPricePoints = useMemo(() => {
    if (!product?.variations) return [];

    const points: { width: number; height: number; area: number; price: number }[] = [];
    const seenAreas = new Set<number>();

    for (const variation of product.variations) {
      if (variation.price === null || variation.price === undefined || variation.price <= 0) {
        continue;
      }

      const sizeAttribute = variation.attributes.find((attr) =>
        /size|dimension/i.test(attr.name)
      );
      const dimensions = parseSizeDimensions(sizeAttribute?.value ?? "");
      if (!dimensions) continue;

      const area = dimensions.width * dimensions.height;
      if (area <= 0 || seenAreas.has(area)) continue;
      seenAreas.add(area);
      points.push({ width: dimensions.width, height: dimensions.height, area, price: variation.price });
    }

    return points.sort((a, b) => a.area - b.area);
  }, [product]);

  // Fits price = a * area^b via least-squares linear regression in
  // log-log space, across every real size variation's (area, price) pair.
  // Verified against real product data: per-square-inch cost consistently
  // *decreases* at larger configured sizes (economies of scale in
  // material/labor) — a power curve with b < 1 captures that shape far
  // more accurately than a straight line (b=1 forces cost-per-area to be
  // constant, which real pricing here contradicts by 2x at the extremes).
  // This gives a stable, deterministic estimate for any custom size,
  // instead of projecting off a single arbitrarily-selected reference
  // size the way the previous implementation did.
  const customSizePricingModel = useMemo(() => {
    const points = sizeVariationPricePoints;
    const n = points.length;
    if (n === 0) return null;

    if (n === 1) {
      // Only one real price point — not enough data to fit a curve shape,
      // so fall back to pure proportional (through-origin, b=1) scaling
      // from that single known size.
      const [{ area, price }] = points;
      return area > 0 ? { a: price / area, b: 1 } : null;
    }

    const logPoints = points.map((point) => ({
      x: Math.log(point.area),
      y: Math.log(point.price),
    }));
    const meanX = logPoints.reduce((sum, p) => sum + p.x, 0) / n;
    const meanY = logPoints.reduce((sum, p) => sum + p.y, 0) / n;

    let numerator = 0;
    let denominator = 0;
    for (const { x, y } of logPoints) {
      numerator += (x - meanX) * (y - meanY);
      denominator += (x - meanX) ** 2;
    }

    if (denominator === 0) {
      // Every real variation has the same area (shouldn't normally
      // happen) — nothing to regress against. b=0 makes area^b always 1,
      // so this reduces to a flat price equal to the average.
      const meanPrice = points.reduce((sum, p) => sum + p.price, 0) / n;
      return { a: meanPrice, b: 0 };
    }

    const b = numerator / denominator;
    const a = Math.exp(meanY - b * meanX);
    return { a, b };
  }, [sizeVariationPricePoints]);

  const customCalculatedPrice = useMemo(() => {
    if (!product) return null;
    if (!Number.isFinite(customWidthNumber) || !Number.isFinite(customHeightNumber)) {
      return null;
    }
    if (customWidthNumber <= 0 || customHeightNumber <= 0) return null;

    // Exact match against a real configured size (e.g. the customer types
    // the same 15 x 15 that already exists as a variation): show that
    // variation's real price directly, not an estimate.
    const exactMatch = sizeVariationPricePoints.find(
      (point) => point.width === customWidthNumber && point.height === customHeightNumber
    );
    if (exactMatch) return exactMatch.price;

    const customArea = customWidthNumber * customHeightNumber;

    if (customSizePricingModel) {
      const modeled =
        customSizePricingModel.a * Math.pow(customArea, customSizePricingModel.b);
      // Extrapolating for a custom size well outside the configured range
      // should never produce a negative or nonsensical price.
      return Math.max(modeled, 0);
    }

    // No usable real size-pricing data at all (product has no parseable
    // size variations) — fall back to the previous single-reference
    // scaling so custom sizing still produces something rather than
    // nothing.
    if (currentPrice === null || !baseSizeArea || baseSizeArea <= 0) return null;
    return currentPrice * (customArea / baseSizeArea);
  }, [
    product,
    customWidthNumber,
    customHeightNumber,
    sizeVariationPricePoints,
    customSizePricingModel,
    currentPrice,
    baseSizeArea,
  ]);

  const formattedCustomCalculatedPrice = useMemo(() => {
    if (!product) return null;
    return customCalculatedPrice !== null
      ? currency.formatPrice(customCalculatedPrice)
      : null;
  }, [customCalculatedPrice, product, currency]);

  const selectedImage = useMemo(() => {
    if (!product) return null;
    return (
      product.images[activeImageIndex] ?? {
        id: -1,
        src: FALLBACK_PRODUCT_IMAGE,
        thumbnail: FALLBACK_PRODUCT_IMAGE,
        alt: stripHtml(product.name),
        name: stripHtml(product.name),
      }
    );
  }, [activeImageIndex, product]);

  const formattedPrice = useMemo(() => {
    if (!product || currentPrice === null) return null;
    return currency.formatPrice(currentPrice);
  }, [product, currentPrice, currency]);

  const formattedRegularPrice = useMemo(() => {
    if (!product || currentRegularPrice === null) return null;
    return currency.formatPrice(currentRegularPrice);
  }, [product, currentRegularPrice, currency]);

  const discountPercentage = useMemo(() => {
    if (!product || currentRegularPrice === null || currentPrice === null) {
      return null;
    }
    if (currentRegularPrice <= currentPrice || currentRegularPrice <= 0) {
      return null;
    }
    return Math.round(
      ((currentRegularPrice - currentPrice) / currentRegularPrice) * 100
    );
  }, [product, currentPrice, currentRegularPrice]);

  const displayRating = product?.averageRating && product.averageRating > 0 ? product.averageRating : 0;
  const displayReviewCount = product?.reviewCount && product.reviewCount > 0 ? product.reviewCount : 0;

  // Use a fixed reference date to avoid hydration mismatch from new Date()
  // The actual delivery estimate is relative days anyway, so the base date doesn't matter for display
  const deliveryDateRef = useMemo(() => new Date("2024-01-01"), []);

  // Only update to current date on client after hydration to get accurate day-of-week
  const [deliveryDate, setDeliveryDate] = useState<Date>(deliveryDateRef);

  useEffect(() => {
    setDeliveryDate(new Date());
  }, []);
  const framedDeliveryRows = useMemo(
    () => [
      {
        title: "Indian Metros",
        copy: `Delivered within 9 to 15 days (${getDeliveryRangeLabel(deliveryDate, 9, 15)})`,
      },
      {
        title: "Indian Cities and Towns",
        copy: `Delivered within 10 to 15 days (${getDeliveryRangeLabel(deliveryDate, 10, 15)})`,
      },
      {
        title: "International (outside India)",
        copy: "Framed paintings are not deliverable outside India. Please buy art without frame.",
      },
    ],
    [deliveryDate]
  );
  const rolledDeliveryRows = useMemo(
    () => [
      {
        title: "Indian Metros",
        copy: `Delivered within 7 to 10 days (${getDeliveryRangeLabel(deliveryDate, 7, 10)})`,
      },
      {
        title: "Indian Cities and Towns",
        copy: `Delivered within 8 to 12 days (${getDeliveryRangeLabel(deliveryDate, 8, 12)})`,
      },
      {
        title: "USA/UAE/UK/Europe/Asia",
        copy: `Delivered within 9 to 12 days (${getDeliveryRangeLabel(deliveryDate, 9, 12)})`,
      },
      {
        title: "Rest of the world",
        copy: `Delivered within 12 to 15 days (${getDeliveryRangeLabel(deliveryDate, 12, 15)})`,
      },
    ],
    [deliveryDate]
  );

  useEffect(() => {
    if (!toastState) return;
    const timer = window.setTimeout(() => setToastState(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toastState]);

  useEffect(() => {
    if (!isCustomSizeModalOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isCustomSizeModalOpen]);

  const handleAddToCart = () => {
    if (!product || !selectedImage || !product.inStock) return;

    const subtitleParts: string[] = [];
    if (selectedSizeValue) subtitleParts.push(selectedSizeValue);
    if (product.categories.length > 0) {
      subtitleParts.push(product.categories[0].name);
    }
    if (!isPhotography) {
      subtitleParts.push(selectedFrame.label);
    }
    const frameIdSuffix = isPhotography ? "" : `-${selectedFrame.id}`;

    addItem(
      {
        id: `${product.id}-${selectedSizeValue || "default"}${frameIdSuffix}`,
        woocommerceProductId: product.id,
        title: stripHtml(product.name),
        image: selectedImage.src,
        subtitle: subtitleParts.join(" | ") || undefined,
        price: currentPrice ?? undefined,
        ...(!isPhotography ? { frameLabel: selectedFrame.label } : {}),
        ...(isQuantityCapped ? { maxQuantity: 1 } : {}),
      },
      quantity
    );
  };

  const handleBuyNow = () => {
    handleAddToCart();
    router.push("/checkout");
  };

  const handleAddToWishlist = () => {
    if (!product || !selectedImage) return;

    const itemId = `${product.id}-${selectedSizeValue || "default"}`;
    const alreadyInWishlist = isInWishlist(itemId);

    if (!alreadyInWishlist) {
      const subtitleParts: string[] = [];
      if (selectedSizeValue) subtitleParts.push(selectedSizeValue);
      if (product.categories.length > 0) {
        subtitleParts.push(product.categories[0].name);
      }

      addWishlistItem({
        id: itemId,
        woocommerceProductId: product.id,
        title: stripHtml(product.name),
        image: selectedImage.src,
        subtitle: subtitleParts.join(" | ") || undefined,
        price: currentPrice ?? undefined,
        href: `/shop/${product.slug}`,
      });
    }

    setToastState({
      message: alreadyInWishlist ? "Already in wishlist" : "Added to wishlist",
      linkHref: "/wishlist",
      linkLabel: "Check now",
    });
  };

  const openCustomSizeModal = () => {
    const scaleFactor = Math.max(
      1,
      minimumCustomDimension / baseSizeDimensions.width,
      minimumCustomDimension / baseSizeDimensions.height
    );
    const initialWidth = baseSizeDimensions.width * scaleFactor;
    const initialHeight = baseSizeDimensions.height * scaleFactor;

    setCustomWidth(formatDimensionValue(initialWidth));
    setCustomHeight(formatDimensionValue(initialHeight));
    setIsCustomSizeModalOpen(true);
  };

  const handleCustomWidthChange = (rawValue: string) => {
    const sanitizedValue = normalizeDimensionInput(rawValue);
    setCustomWidth(sanitizedValue);

    const numericWidth = Number(sanitizedValue);
    if (!sanitizedValue || !Number.isFinite(numericWidth) || numericWidth <= 0) return;

    const computedHeight = numericWidth / baseSizeRatio;
    setCustomHeight(formatDimensionValue(computedHeight));
  };

  const handleCustomHeightChange = (rawValue: string) => {
    const sanitizedValue = normalizeDimensionInput(rawValue);
    setCustomHeight(sanitizedValue);

    const numericHeight = Number(sanitizedValue);
    if (!sanitizedValue || !Number.isFinite(numericHeight) || numericHeight <= 0) return;

    const computedWidth = numericHeight * baseSizeRatio;
    setCustomWidth(formatDimensionValue(computedWidth));
  };

  const enforceMinimumCustomDimension = (source: "width" | "height") => {
    const widthValue = Number(customWidth);
    const heightValue = Number(customHeight);
    if (!Number.isFinite(widthValue) || !Number.isFinite(heightValue)) return;

    let nextWidth = widthValue;
    let nextHeight = heightValue;

    if (source === "width") {
      nextWidth = Math.max(widthValue, minimumCustomDimension);
      nextHeight = nextWidth / baseSizeRatio;
      if (nextHeight < minimumCustomDimension) {
        nextHeight = minimumCustomDimension;
        nextWidth = nextHeight * baseSizeRatio;
      }
    } else {
      nextHeight = Math.max(heightValue, minimumCustomDimension);
      nextWidth = nextHeight * baseSizeRatio;
      if (nextWidth < minimumCustomDimension) {
        nextWidth = minimumCustomDimension;
        nextHeight = nextWidth / baseSizeRatio;
      }
    }

    setCustomWidth(formatDimensionValue(nextWidth));
    setCustomHeight(formatDimensionValue(nextHeight));
  };

  const handleAddCustomSizeToCart = () => {
    if (!product || !selectedImage || !product.inStock) return;

    const widthValue = Number(customWidth);
    const heightValue = Number(customHeight);
    if (!Number.isFinite(widthValue) || !Number.isFinite(heightValue)) return;
    if (widthValue <= 0 || heightValue <= 0) return;
    if (
      widthValue < minimumCustomDimension ||
      heightValue < minimumCustomDimension
    ) {
      return;
    }

    const subtitleParts: string[] = [];
    subtitleParts.push(
      `Custom: ${formatDimensionValue(widthValue)} x ${formatDimensionValue(heightValue)} ${customSizeUnit}`
    );
    if (product.categories.length > 0) {
      subtitleParts.push(product.categories[0].name);
    }
    if (!isPhotography) {
      subtitleParts.push(selectedFrame.label);
    }
    const frameIdSuffix = isPhotography ? "" : `-${selectedFrame.id}`;

    addItem(
      {
        id: `${product.id}-custom-${formatDimensionValue(widthValue)}x${formatDimensionValue(heightValue)}-${customSizeUnit}${frameIdSuffix}`,
        woocommerceProductId: product.id,
        title: `${stripHtml(product.name)} (Custom Size)`,
        image: selectedImage.src,
        subtitle: subtitleParts.join(" | ") || undefined,
        price: customCalculatedPrice ?? currentPrice ?? undefined,
        ...(!isPhotography ? { frameLabel: selectedFrame.label } : {}),
      },
      1
    );

    setIsCustomSizeModalOpen(false);
  };

  const handleAddPrintToCart = () => {
    if (!product || !selectedImage || !product.inStock || printPrice === null) return;

    const subtitleParts = [printEffectiveSize, printSelectedFrame.label].filter(Boolean);

    addItem(
      {
        id: `${product.id}-print-${printEffectiveSize || "default"}-${printSelectedFrame.id}`,
        woocommerceProductId: product.id,
        title: `${stripHtml(product.name)} — Fine Art Print`,
        image: selectedImage.src,
        subtitle: subtitleParts.join(" | ") || undefined,
        price: printPrice,
        orderTypeLabel: "Fine Art Print",
        ...(printSelectedFrame.id !== "no-frame" ? { frameLabel: printSelectedFrame.label } : {}),
      },
      1
    );

    setIsPrintModalOpen(false);
  };

  const renderActiveTabContent = () => {
    if (!product) return null;

    if (activeInfoTab === "About the Painting") {
      if (!aboutPaintingHtml) {
        return (
          <p className="text-[15px] leading-7 text-[#595959] md:text-[18px] md:leading-8">
            About the painting is currently unavailable.
          </p>
        );
      }

      return (
        <div className="space-y-6">
          <div className="rounded-[12px] border border-[#e4ded4] bg-[#faf8f4] p-4 md:p-6">
            <p className="font-inter text-[13px] uppercase tracking-[0.08em] text-[#6a655d]">
              About The Painting
            </p>
            <h3 className="mt-2 font-display text-[24px] leading-[1.2] text-[#313131] md:text-[32px]">
              {stripHtml(product.name)}
            </h3>
            <p className="mt-2 text-[15px] leading-7 text-[#595959] md:text-[17px]">
              Discover the inspiration, process, and visual story behind this
              artwork.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
            <article className="rounded-[12px] border border-[#e4ded4] bg-white p-4 md:p-6">
              <div
                className="product-description-content"
                dangerouslySetInnerHTML={{ __html: aboutPaintingHtml }}
              />
            </article>

            <aside className="rounded-[12px] border border-[#e4ded4] bg-[#fcfbf8] p-4 md:p-5">
              <p className="font-inter text-[13px] uppercase tracking-[0.08em] text-[#6a655d]">
                Quick Highlights
              </p>
              <ul className="mt-4 space-y-3">
                {aboutPaintingHighlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#313131]" />
                    <span className="text-[14px] leading-6 text-[#595959] md:text-[16px] md:leading-7">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[14px] leading-6 text-[#6a655d] md:text-[15px] md:leading-7">
                Every piece is handcrafted and carefully quality-checked before
                dispatch.
              </p>
            </aside>
          </div>
        </div>
      );
    }

    if (activeInfoTab === "Specifications") {
      return (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-inter text-[20px] font-medium text-[#313131] md:text-[24px]">
              Product Information
            </h3>
            <span className="rounded-full bg-[#f4f2ee] px-3 py-1 text-[12px] text-[#595959] md:text-[14px]">
              Made for mindful buying
            </span>
          </div>
          {specificationRows.length > 0 ? (
            <div className="mt-4 overflow-hidden rounded-[10px] border border-[#e4ded4]">
              <div className="grid grid-cols-[minmax(110px,0.42fr)_minmax(0,1fr)] bg-[#f8f6f2] px-3 py-3 text-[13px] font-medium text-[#313131] md:grid-cols-[minmax(140px,0.38fr)_minmax(0,1fr)] md:px-4 md:text-[15px]">
                <p>Attribute</p>
                <p>Details</p>
              </div>
              <div className="divide-y divide-[#ece7de]">
                {specificationRows.map((row, index) => (
                  <div
                    key={`${row.label}-${index}`}
                    className="grid grid-cols-[minmax(110px,0.42fr)_minmax(0,1fr)] gap-3 px-3 py-3 md:grid-cols-[minmax(140px,0.38fr)_minmax(0,1fr)] md:gap-4 md:px-4"
                  >
                    <p className="text-[14px] font-medium leading-6 text-[#313131] md:text-[17px] md:leading-7">
                      {row.label}
                    </p>
                    <p className="text-[14px] leading-6 text-[#595959] md:text-[17px] md:leading-7">
                      {row.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-3 text-[15px] text-[#595959] md:text-[18px]">
              Product information is currently unavailable.
            </p>
          )}
        </>
      );
    }

    if (activeInfoTab === "Care Instructions") {
      return (
        <div className="space-y-4 text-[15px] leading-7 text-[#595959] md:space-y-5 md:text-[18px] md:leading-8">
          <p>
            Your artwork is made to be enjoyed and requires very little maintenance. Since paintings are displayed vertically, dust rarely settles on the surface. Simply dust the artwork gently with a dry, soft cloth once a month to keep it looking fresh.
          </p>
          <p>
            If needed, you may lightly dab the surface with a slightly damp cloth every 6 months to remove any fine dust particles.
          </p>
          <p>
            Please avoid using soap, detergents, disinfectants, or any chemicals, as they may damage the colors. Paper and fabric artworks are typically framed with protective glass, so you only need to clean the glass surface.
          </p>
          <p>
            To preserve the beauty of your artwork for years to come, keep it away from direct sunlight and avoid placing it on walls with moisture or water leakage. With just a little care, your artwork will remain vibrant and beautiful for a long time. ✨
          </p>
          <p>
            <Link href="/art-care" className="font-medium text-[#1f1f1f] underline underline-offset-2">
              Read our full Art Care Guide
            </Link>{" "}
            for more tips, including how to care for artwork in India&apos;s climate. →
          </p>
        </div>
      );
    }

    if (activeInfoTab === "Delivery") {
      return (
        <>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-[10px] border border-[#dfdbd4] bg-[#faf9f6] p-4 md:p-5">
              <h3 className="font-inter text-[20px] font-medium text-[#313131] md:text-[24px]">
                Rolled Paintings
              </h3>
              <div className="mt-4 space-y-4">
                {rolledDeliveryRows.map((row) => (
                  <div key={row.title}>
                    <p className="text-[15px] font-medium leading-6 text-[#313131] md:text-[18px] md:leading-7">
                      {row.title}
                    </p>
                    <p className="text-[15px] leading-6 text-[#595959] md:text-[18px] md:leading-7">
                      {row.copy}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[10px] border border-[#dfdbd4] bg-[#faf9f6] p-4 md:p-5">
              <h3 className="font-inter text-[20px] font-medium text-[#313131] md:text-[24px]">
                Framed Paintings
              </h3>
              <div className="mt-4 space-y-4">
                {framedDeliveryRows.map((row) => (
                  <div key={row.title}>
                    <p className="text-[15px] font-medium leading-6 text-[#313131] md:text-[18px] md:leading-7">
                      {row.title}
                    </p>
                    <p className="text-[15px] leading-6 text-[#595959] md:text-[18px] md:leading-7">
                      {row.copy}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <ShippingPartnersCompact className="mt-6 max-w-[520px]" />

          <div className="mt-6 rounded-[10px] border border-[#e6e1d8] bg-white p-4 text-[15px] leading-7 text-[#595959] md:p-5 md:text-[18px] md:leading-8">
            <p>
              Note: Delivery times are estimated based on our past shipments and may vary depending on the courier partner, customs procedures (for international orders), or other factors beyond our control.
            </p>
            <p className="mt-4">
              For orders shipped outside India, any applicable import duties or taxes must be paid directly to the courier partner upon delivery. These charges are not included in our prices.
            </p>
          </div>
        </>
      );
    }

    if (activeInfoTab === "Packaging") {
      return (
        <div className="space-y-4 text-[15px] leading-7 text-[#595959] md:space-y-5 md:text-[18px] md:leading-8">
          <p>
            Unframed artworks are shipped in rolled format in a protective tube. Framed artworks are shipped in thermocol boxes, secured with multiple layers of bubble wraps. We ensure paintings are packed with utmost care to avoid any damage during transit and delivered to you in perfect condition.
          </p>
          <p>
            International shipping: Paintings shipped internationally are rolled and shipped in a tube. The painting is not stretched and is not ready to hang. It is meant to be framed by the customer at their local frame shop.
          </p>
          <p>
            If paintings are damaged during transit, please contact our customer care within 24 hours of receiving the package. We will provide you with a solution as soon as possible.
          </p>
        </div>
      );
    }

    if (activeInfoTab === "Returns") {
      return (
        <div className="space-y-4 text-[15px] leading-7 text-[#595959] md:space-y-5 md:text-[18px] md:leading-8">
          <p>
            We want you to feel confident in your purchase. If needed, you may return your painting within 15 days of delivery.
          </p>
          <p>
            Please note that returns are only accepted for default-size paintings without a frame that are delivered within India. The artwork must be returned in its original packaging and in the same condition as it was received.
          </p>
          <p>
            If your painting arrives damaged, kindly contact our customer support within 24 hours of delivery, and we will assist you with a quick resolution.
          </p>
          <p>
            Returns are not applicable for custom-size artworks, framed paintings, or international orders. If you have any questions, our customer support team will be happy to help.
          </p>
        </div>
      );
    }

    if (activeInfoTab === "Reviews") {
      return <ProductReviewsForm productId={product.id} />;
    }

    if (activeInfoTab === "About the Photograph") {
      if (!aboutPaintingHtml) {
        return (
          <p className="text-[15px] leading-7 text-[#595959] md:text-[18px] md:leading-8">
            About the photograph is currently unavailable.
          </p>
        );
      }

      return (
        <div className="space-y-6">
          <div className="rounded-[12px] border border-[#e4ded4] bg-[#faf8f4] p-4 md:p-6">
            <p className="font-inter text-[13px] uppercase tracking-[0.08em] text-[#6a655d]">
              About The Photograph
            </p>
            <h3 className="mt-2 font-display text-[24px] leading-[1.2] text-[#313131] md:text-[32px]">
              {stripHtml(product.name)}
            </h3>
            <p className="mt-2 text-[15px] leading-7 text-[#595959] md:text-[17px]">
              Discover the story, technique, and vision behind this photograph.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
            <article className="rounded-[12px] border border-[#e4ded4] bg-white p-4 md:p-6">
              <div
                className="product-description-content"
                dangerouslySetInnerHTML={{ __html: aboutPaintingHtml }}
              />
            </article>

            <aside className="rounded-[12px] border border-[#e4ded4] bg-[#fcfbf8] p-4 md:p-5">
              <p className="font-inter text-[13px] uppercase tracking-[0.08em] text-[#6a655d]">
                Quick Highlights
              </p>
              <ul className="mt-4 space-y-3">
                {aboutPaintingHighlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#313131]" />
                    <span className="text-[14px] leading-6 text-[#595959] md:text-[16px] md:leading-7">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[14px] leading-6 text-[#6a655d] md:text-[15px] md:leading-7">
                Every print is produced to museum-grade archival standards and
                quality-checked before dispatch.
              </p>
            </aside>
          </div>
        </div>
      );
    }

    if (activeInfoTab === "Details and Dimensions") {
      return (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-inter text-[20px] font-medium text-[#313131] md:text-[24px]">
              Photograph Details
            </h3>
            <span className="rounded-full bg-[#f4f2ee] px-3 py-1 text-[12px] text-[#595959] md:text-[14px]">
              Archival Fine Art Print
            </span>
          </div>
          {specificationRows.length > 0 ? (
            <div className="mt-4 overflow-hidden rounded-[10px] border border-[#e4ded4]">
              <div className="grid grid-cols-[minmax(110px,0.42fr)_minmax(0,1fr)] bg-[#f8f6f2] px-3 py-3 text-[13px] font-medium text-[#313131] md:grid-cols-[minmax(140px,0.38fr)_minmax(0,1fr)] md:px-4 md:text-[15px]">
                <p>Attribute</p>
                <p>Details</p>
              </div>
              <div className="divide-y divide-[#ece7de]">
                {specificationRows.map((row, index) => (
                  <div
                    key={`${row.label}-${index}`}
                    className="grid grid-cols-[minmax(110px,0.42fr)_minmax(0,1fr)] gap-3 px-3 py-3 md:grid-cols-[minmax(140px,0.38fr)_minmax(0,1fr)] md:gap-4 md:px-4"
                  >
                    <p className="text-[14px] font-medium leading-6 text-[#313131] md:text-[17px] md:leading-7">
                      {row.label}
                    </p>
                    <p className="text-[14px] leading-6 text-[#595959] md:text-[17px] md:leading-7">
                      {row.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-3 text-[15px] text-[#595959] md:text-[18px]">
              Photograph details are currently unavailable.
            </p>
          )}
        </>
      );
    }

    if (activeInfoTab === "Shipping and Returns") {
      return (
        <div className="space-y-4 text-[15px] leading-7 text-[#595959] md:space-y-5 md:text-[18px] md:leading-8">
          <p>
            Your photograph ships rolled in a protective tube to prevent damage
            in transit. It arrives unframed — visit a local frame shop for
            framing options suited to your space. A booklet with framing tips
            is included.
          </p>
          <p>
            If your order arrives damaged, contact our support team within 24
            hours of delivery and we&apos;ll resolve it quickly.
          </p>
          <p>
            You may return your photograph within 15 days of delivery. It
            must be unframed, in its original packaging, and in the same
            condition it was received in. Limited-edition prints purchased
            through Make an Offer follow the same return window.
          </p>
          <p>
            Delivery times are estimated and may vary by courier and, for
            international orders, customs processing. Any import duties or
            taxes for orders shipped outside India are paid directly to the
            courier on delivery and are not included in our prices.
          </p>
        </div>
      );
    }

    return null;
  };

  if (!product) {
    return (
      <section className={`bg-[#f4f2ee] px-4 py-12 sm:px-6 md:px-12 lg:px-24 ${className}`}>
        <div className="mx-auto max-w-[960px] border border-[#1f1f1f]/10 bg-white px-5 py-8 text-center sm:px-8 sm:py-12">
          <h2 className="font-display text-[30px] text-[#222] sm:text-4xl">Product Unavailable</h2>
          <p className="mt-4 text-[#666]">We could not find this product right now.</p>
          <Link
            href="/"
            className="mt-8 inline-flex w-full justify-center border border-[#222] px-6 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-[#222] transition-colors hover:bg-[#222] hover:text-white sm:w-auto"
          >
            Continue Shopping
          </Link>
        </div>
      </section>
    );
  }

  return (
    <main className={`bg-[#f4f2ee] text-[#1f1f1f] ${className}`}>
      <section className="px-4 pb-6 pt-0 sm:px-6 sm:pt-6 md:px-12 md:py-10 lg:px-24">
        <div className="mx-auto max-w-[1440px]">
          <p className="hidden text-[13px] leading-6 text-[#6d6962] sm:block sm:text-[16px] sm:leading-normal">
            Shop / Canvas Collection / {product.categories[0]?.name ?? "Bestseller"} / {stripHtml(product.name)}
          </p>

          <div className="grid gap-y-6 sm:mt-8 md:mt-[50px] md:gap-y-10 lg:grid-cols-[500px_minmax(0,1fr)] lg:gap-x-[60px]">
            <div>
              <div className="mx-auto max-w-[500px] lg:mx-0">
                <div className="md:hidden">
                  <MobileSwipeGallery
                    images={
                      product.images.length > 0
                        ? product.images
                        : [{ id: -1, src: FALLBACK_PRODUCT_IMAGE, alt: stripHtml(product.name) }]
                    }
                    alt={generateProductImageAlt(
                      product.name,
                      product.categories[0]?.name,
                      product.attributes
                    )}
                    activeIndex={activeImageIndex}
                    onIndexChange={setActiveImageIndex}
                    onImageTap={isPhotography || isAtelier ? () => setIsImageLightboxOpen(true) : undefined}
                  />
                </div>
                <div className="relative hidden overflow-hidden rounded-[12px] bg-[#e8e5df] md:block">
                  {isPhotography || isAtelier ? (
                    <button
                      type="button"
                      onClick={() => setIsImageLightboxOpen(true)}
                      className="relative z-10 block w-full cursor-zoom-in"
                      aria-label={
                        isAtelier
                          ? "View full-size image of this original"
                          : "View full-size photograph"
                      }
                    >
                      <Image
                        src={selectedImage?.src || FALLBACK_PRODUCT_IMAGE}
                        alt={generateProductImageAlt(
                          product.name,
                          product.categories[0]?.name,
                          product.attributes
                        )}
                        width={500}
                        height={500}
                        sizes="(max-width: 768px) 100vw, 500px"
                        className="h-auto w-full object-cover"
                      />
                    </button>
                  ) : (
                    <Image
                      src={selectedImage?.src || FALLBACK_PRODUCT_IMAGE}
                      alt={generateProductImageAlt(
                        product.name,
                        product.categories[0]?.name,
                        product.attributes
                      )}
                      width={500}
                      height={500}
                      sizes="(max-width: 768px) 100vw, 500px"
                      className="h-auto w-full object-cover"
                    />
                  )}
                </div>

                <div className="mt-4 hidden gap-3 overflow-x-auto pb-2 md:flex [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                  {product.images.map((image, index) => (
                    <button
                      key={image.id}
                      type="button"
                      onClick={() => setActiveImageIndex(index)}
                      className={`relative h-[62px] w-[62px] shrink-0 overflow-hidden rounded-[8px] ${
                        index === activeImageIndex
                          ? "ring-2 ring-[#3A4980]/40"
                          : ""
                      }`}
                      aria-label={`Select image ${index + 1}`}
                    >
                      <Image
                        src={image.thumbnail || image.src}
                        alt={image.alt || `${stripHtml(product.name)} - Image ${index + 1}`}
                        fill
                        sizes="62px"
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>

                {!isPhotography && (
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 divide-x divide-[#e4ded4] overflow-hidden rounded-[12px] border border-[#e4ded4] bg-white">
                    <div className="flex flex-col items-center gap-2 p-3 text-center">
                      <BadgeCheck className="h-6 w-6 text-[#3a6b96]" />
                      <p className="text-[12px] font-medium leading-tight text-[#5c574f]">
                        Premium Cotton Canvas
                      </p>
                    </div>
                    <div className="flex flex-col items-center gap-2 p-3 text-center">
                      <ShieldCheck className="h-6 w-6 text-[#4c8e58]" />
                      <p className="text-[12px] font-medium leading-tight text-[#5c574f]">
                        100% Handmade
                      </p>
                    </div>
                    <div className="flex flex-col items-center gap-2 p-3 text-center">
                      <Star className="h-6 w-6 text-[#d4a43d]" />
                      <p className="text-[12px] font-medium leading-tight text-[#5c574f]">
                        Museum Grade
                      </p>
                    </div>
                    <div className="flex flex-col items-center gap-2 p-3 text-center">
                      <ShieldCheck className="h-6 w-6 text-[#cf7f33]" />
                      <p className="text-[12px] font-medium leading-tight text-[#5c574f]">
                        Authenticity Certificate
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                {isAtelier && <LuxeChip />}
                {!isPhotography && !isAtelier && (
                  <span className="inline-block rounded-full bg-[#1f1f1f] px-3 py-1 text-[13px] font-medium text-white">
                    Customizable
                  </span>
                )}
                {isPhotography && (
                  <>
                    <span className="inline-block rounded-full bg-[#EFE7DA] px-3 py-1 text-[13px] font-medium text-[#5b4f3f]">
                      Ships in Tube
                    </span>
                    <span className="inline-block rounded-full bg-[#EFE7DA] px-3 py-1 text-[13px] font-medium text-[#5b4f3f]">
                      Original Digital Print
                    </span>
                  </>
                )}
              </div>
              <h1 className="mt-3 font-display text-[24px] leading-[1.22] text-[#24211d] md:text-[28px] md:leading-[1.2]">
                {product.name}
              </h1>
              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
                {artist ? (
                  <Link
                    href={`/artists/${artist.slug}`}
                    className="text-[16px] text-[#313131] underline underline-offset-2 hover:text-black md:text-[18px]"
                  >
                    By {artist.name}
                  </Link>
                ) : null}
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E3F7EC] px-2 py-1 text-[14px] font-medium text-[#14AE5C]">
                  <Star className="h-3 w-3 fill-[#14AE5C] text-[#14AE5C]" />
                  {displayRating.toFixed(1)}
                </span>
                <button
                  type="button"
                  onClick={scrollToReviewsTab}
                  className="rounded-full bg-[#e6edf8] px-2 py-1 text-[14px] font-medium text-[#365683] hover:bg-[#d6e0ef] transition-colors"
                >
                  {displayReviewCount} Reviews
                </button>
                {isPhotography && (
                  <a
                    href={TRUSTPILOT_PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F7EC] px-2 py-1 text-[14px] font-medium text-[#126849] transition-colors hover:bg-[#d5efe0]"
                  >
                    <Image
                      src="/trustpilot-logo.svg"
                      alt="Trustpilot"
                      width={70}
                      height={17}
                      className="h-[14px] w-auto"
                    />
                    {TRUSTPILOT_RATING.toFixed(1)}
                  </a>
                )}
              </div>

              <div className="mt-6 font-inter">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span className="text-[24px] font-semibold leading-none text-[#292929] md:text-[28px]">
                    {formattedPrice ?? "Price on request"}
                  </span>
                  {discountPercentage !== null && formattedRegularPrice && (
                    <span className="text-[14px] leading-none text-[#494949] line-through md:text-[16px]">
                      {formattedRegularPrice}
                    </span>
                  )}
                  {discountPercentage !== null && (
                    <span className="text-[14px] font-semibold leading-none text-[#14AE5C] md:text-[16px]">
                      {discountPercentage}% off
                    </span>
                  )}
                </div>
                <p className="mt-2 text-[14px] text-[#595959] md:text-[16px]">Inclusive of all taxes</p>
              </div>

              {sizeOptions.length > 0 && (
              <div className="mt-6 md:mt-[30px]">
                <p className="text-[14px] text-[#595959] md:text-[16px]">Choose a Size</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {sizeOptions.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`inline-flex items-center gap-2 rounded-[8px] border px-3 py-2 font-inter text-[14px] font-medium transition-colors ${
                        selectedSizeValue === size
                          ? "border-[#3A4980]/20 bg-[#EDF0F8] text-[#3A4980]"
                          : "border-[#d5d5d5] bg-white text-[#595959]"
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                          selectedSizeValue === size
                            ? "border-[#3A4980]"
                            : "border-[#a4a4a4]"
                        }`}
                      >
                        {selectedSizeValue === size ? (
                          <span className="h-2 w-2 rounded-full bg-[#3A4980]" />
                        ) : null}
                      </span>
                      {size}
                    </button>
                  ))}
                </div>
              </div>
              )}

              {isMobileDevice && parsedDimensionsForPreview && (
              <div className="mt-6 md:mt-[30px]">
                <button
                  type="button"
                  onClick={() => setShowRoomPreview(true)}
                  className="inline-flex items-center gap-2 rounded-[8px] border border-[#d5d5d5] bg-white px-4 py-2 font-inter text-[14px] font-medium text-[#595959] transition-colors hover:bg-[#f5f0e8]"
                >
                  View in Your Room
                </button>
              </div>
              )}

              {showRoomPreview && parsedDimensionsForPreview && (
                <ViewInYourRoomModal
                  imageUrl={product.images[activeImageIndex]?.src ?? product.images[0]?.src}
                  productName={product.name}
                  widthInches={previewWidthInches}
                  heightInches={previewHeightInches}
                  onClose={() => setShowRoomPreview(false)}
                />
              )}

              {isAtelier ? (
              <div className="mt-6 md:mt-[30px]">
                <p className="text-[14px] text-[#595959] md:text-[16px]">Framing</p>
                <p className="mt-1 text-[14px] leading-6 text-[#595959] md:text-[16px]">
                  {atelierMeta?.frameNote?.trim() ||
                    "Framing consultation is included. Our studio will reach out to arrange a frame and installation that suit the piece and your space."}
                </p>
              </div>
              ) : (
              !isPhotography && (
              <div className="mt-6 md:mt-[30px]">
                <p className="text-[14px] text-[#595959] md:text-[16px]">Choose a Frame</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {FRAME_OPTIONS.map((frame) => (
                    <button
                      key={frame.id}
                      type="button"
                      onClick={() => setSelectedFrame(frame)}
                      className={`flex flex-col items-center gap-2 rounded-[8px] border px-3 py-2 transition-colors ${
                        selectedFrame.id === frame.id
                          ? "border-[#3A4980]/40 bg-[#EDF0F8]"
                          : "border-[#d5d5d5] bg-white"
                      }`}
                    >
                      <span className="relative h-12 w-12 overflow-hidden rounded-[6px] bg-[#f1f0ed]">
                        <Image
                          src={frame.image}
                          alt={frame.label}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </span>
                      <span
                        className={`max-w-[80px] text-center text-[12px] font-medium leading-tight ${
                          selectedFrame.id === frame.id ? "text-[#3A4980]" : "text-[#595959]"
                        }`}
                      >
                        {frame.label}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-[12px] text-[#8a8a8a]">Framing included in the price</p>
              </div>
              )
              )}

              {product.shortDescription && (
                <div className="mt-6 max-w-2xl md:mt-[30px]">
                  <p
                    ref={descriptionRef}
                    className={`text-[15px] leading-7 text-[#313131] md:text-[18px] md:leading-8 ${
                      isDescriptionExpanded ? "" : "line-clamp-2"
                    }`}
                  >
                    {stripHtml(product.shortDescription)}
                  </p>
                  {(isDescriptionTruncatable || isDescriptionExpanded) && (
                    <button
                      type="button"
                      onClick={() => setIsDescriptionExpanded((prev) => !prev)}
                      className="mt-1 text-[14px] font-medium text-[#3A4980] underline underline-offset-2 hover:text-[#2c3866] md:text-[16px]"
                    >
                      {isDescriptionExpanded ? "Read less" : "Read more"}
                    </button>
                  )}
                </div>
              )}

              {isAtelier && atelierDetail && (
                <div className="mt-6 max-w-2xl rounded-[10px] border border-[#e4ded4] bg-[#faf8f4] p-5 md:mt-[30px] md:p-6">
                  <p className="font-inter text-[12px] uppercase tracking-[0.08em] text-[#6a655d]">
                    Provenance & Certificate
                  </p>
                  <dl className="mt-3 space-y-3">
                    {[
                      ["Provenance", atelierMeta?.provenance],
                      ["Art medium", atelierMeta?.artMedium],
                      ["Surface", atelierMeta?.surface],
                      ["Year created", atelierMeta?.creationYear],
                      ["Certificate ID", atelierMeta?.certificateId],
                    ]
                      .filter((row): row is [string, string] => Boolean(row[1]))
                      .map(([label, value]) => (
                        <div
                          key={label}
                          className="flex flex-col gap-0.5 border-b border-[#e4ded4] pb-3 last:border-0 last:pb-0 sm:flex-row sm:gap-4"
                        >
                          <dt className="shrink-0 text-[14px] text-[#6a655d] sm:w-[150px] md:text-[15px]">
                            {label}
                          </dt>
                          <dd className="text-[15px] leading-6 text-[#313131] md:text-[16px]">
                            {value}
                          </dd>
                        </div>
                      ))}
                  </dl>
                </div>
              )}

              {product.sku && (
                <p className="mt-6 text-[14px] text-[#595959] md:mt-[30px] md:text-[16px]">
                  SKU: {product.sku}
                </p>
              )}

              <div ref={ctaRowRef} className="mt-6 flex flex-wrap items-stretch gap-2.5 sm:gap-3 md:mt-[30px]">
                {/* One-of-one originals (Atelier) are capped at 1, so a -/+ stepper
                    would be misleading — show the single available piece instead.
                    The checkout route enforces the same cap server-side. */}
                {isQuantityCapped ? (
                  <div className="order-1 flex h-[46px] items-center rounded-[10px] border border-[#dcdad8] bg-white px-4 text-[14px] text-[#595959] md:order-none md:h-[50px] md:text-[15px]">
                    Only 1 available
                  </div>
                ) : (
                <div className="order-1 flex h-[46px] items-center overflow-hidden rounded-[10px] border border-[#dcdad8] bg-white md:order-none md:h-[50px]">
                  <button
                    type="button"
                    onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                    className="flex h-full w-[40px] items-center justify-center text-[#313131] transition-colors hover:bg-[#EDF0F8] hover:text-[#3A4980] active:bg-[#dfe6f7] md:w-[44px]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-[42px] text-center font-inter text-[15px] font-medium text-[#313131] md:w-[46px] md:text-[16px]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((current) => current + 1)}
                    className="flex h-full w-[40px] items-center justify-center text-[#313131] transition-colors hover:bg-[#EDF0F8] hover:text-[#3A4980] active:bg-[#dfe6f7] md:w-[44px]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                )}
                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={handleAddToCart}
                  className="order-3 inline-flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#1f1f1f] px-4 py-3 text-[16px] font-normal text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-[#8c8578] md:order-none md:w-auto md:px-6 md:text-[18px]"
                >
                  {isAtelier ? "Acquire This Piece" : "Add to Bag"}
                  <Image
                    src="/add-icon.svg"
                    alt=""
                    aria-hidden="true"
                    width={16}
                    height={16}
                    className="h-4 w-4"
                  />
                </button>

                {!isPhotography && !hidesCustomSize && (
                  <button
                    type="button"
                    onClick={openCustomSizeModal}
                    className="order-4 inline-flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#FFDB4B] px-4 py-3 text-[16px] font-normal text-[#2c250f] transition-colors hover:bg-[#f2ce3f] md:order-none md:w-auto md:px-6 md:text-[18px]"
                  >
                    Order a Custom Size
                    <Image
                      src="/custom-order-icon.svg"
                      alt=""
                      aria-hidden="true"
                      width={16}
                      height={16}
                      className="h-4 w-4"
                    />
                  </button>
                )}

                {isAtelier && (
                  <button
                    type="button"
                    onClick={() => setIsAtelierEnquiryOpen(true)}
                    className="order-5 inline-flex w-full items-center justify-center gap-2 rounded-[6px] border border-[#1f1f1f] px-4 py-3 text-[16px] font-normal text-[#1f1f1f] transition-colors hover:bg-[#1f1f1f] hover:text-white md:order-none md:w-auto md:px-6 md:text-[18px]"
                  >
                    {product.inStock ? "Enquire" : "Enquire About a Commission"}
                  </button>
                )}

                {isPhotography && (
                  <Link
                    href={`/make-an-offer?product=${product.slug}`}
                    className="order-5 inline-flex w-full items-center justify-center gap-2 rounded-[6px] border border-[#1f1f1f] px-4 py-3 text-[16px] font-normal text-[#1f1f1f] transition-colors hover:bg-[#1f1f1f] hover:text-white md:order-none md:w-auto md:px-6 md:text-[18px]"
                  >
                    Make an Offer
                  </Link>
                )}

                {!isPhotography && !hidesPrints && isAvailableAsPrint && (
                  <button
                    type="button"
                    onClick={() => setIsPrintModalOpen(true)}
                    className="order-6 inline-flex w-full items-center justify-center gap-2 rounded-[6px] border border-[#3A4980] px-4 py-3 text-[16px] font-normal text-[#3A4980] transition-colors hover:bg-[#3A4980] hover:text-white md:order-none md:w-auto md:px-6 md:text-[18px]"
                  >
                    Available in Print
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleAddToWishlist}
                  aria-label="Add to wishlist"
                  className={`order-2 inline-flex h-[46px] w-[46px] items-center justify-center rounded-[6px] transition-colors md:order-none md:h-[50px] md:w-[50px] ${
                    isCurrentSelectionWishlisted
                      ? "bg-[#EDF0F8] text-[#3A4980] hover:bg-[#e1e6f4]"
                      : "bg-[#F3F3F3] text-[#5b5b5b] hover:bg-[#e8e8e8]"
                  }`}
                >
                  <Heart
                    className={`h-5 w-5 ${
                      isCurrentSelectionWishlisted ? "fill-current" : ""
                    }`}
                  />
                </button>
              </div>

              {isAtelier && !product.inStock && (
                <div className="mt-5 max-w-2xl rounded-[10px] border border-[#e4ded4] bg-[#faf8f4] p-5 md:p-6">
                  <p className="text-[15px] font-medium text-[#24211d] md:text-[16px]">
                    This piece has been acquired.
                  </p>
                  <p className="mt-1 text-[15px] leading-6 text-[#595959] md:text-[16px]">
                    Enquire to commission a similar original, or to register your
                    interest should this piece return to the studio.
                  </p>
                </div>
              )}
            </div>
          </div>

          <div ref={tabsRef} className="mt-7 hidden rounded-[16px] border border-[#d8d4cd] bg-gradient-to-b from-[#fbfaf8] to-[#f5f2ec] p-3 md:mt-9 md:block md:p-6">
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 md:mx-0 md:grid md:gap-2 md:overflow-visible md:px-0 md:pb-0 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {tabLabels.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveInfoTab(tab)}
                  className={`min-w-[210px] rounded-[10px] border px-4 py-3 text-left transition-all md:min-w-0 ${
                    activeInfoTab === tab
                      ? "border-[#1f1f1f] bg-[#1f1f1f] text-white"
                      : "border-[#d7d2c9] bg-white text-[#4f4b45] hover:border-[#1f1f1f]/30 hover:bg-[#faf9f6]"
                  }`}
                >
                  <span className="block text-[16px] font-medium leading-tight md:text-[18px]">{tab}</span>
                  <span
                    className={`mt-2 block text-[12px] leading-5 md:text-[13px] ${
                      activeInfoTab === tab ? "text-white/80" : "text-[#6a655d]"
                    }`}
                  >
                    {tabHelperText[tab] ?? ""}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#dcd7cf] bg-white px-3 py-1 text-[13px] text-[#57534b]">
                <BadgeCheck className="h-3.5 w-3.5 text-[#3a6b96]" />
                {isPhotography ? "Authentic Fine Art Print" : "Authentic Handmade Art"}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#dcd7cf] bg-white px-3 py-1 text-[13px] text-[#57534b]">
                <Truck className="h-3.5 w-3.5 text-[#3a6b96]" />
                Safe Delivery Promise
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#dcd7cf] bg-white px-3 py-1 text-[13px] text-[#57534b]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#3a6b96]" />
                Assured Support
              </span>
            </div>
          </div>

          <div className="mt-5 space-y-2 md:hidden">
            {tabLabels.map((tab) => {
              const isActive = activeInfoTab === tab;

              return (
                <div
                  key={tab}
                  className="overflow-hidden rounded-[12px] border border-[#ddd8cf] bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setActiveInfoTab(tab)}
                    aria-expanded={isActive}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                  >
                    <span className="font-inter text-[16px] font-medium text-[#2f2b26]">
                      {tab}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#57534b] transition-transform ${
                        isActive ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
                      isActive ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="border-t border-[#eee9df] p-3">
                        {isActive ? renderActiveTabContent() : null}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 hidden rounded-[16px] border border-[#e1ddd5] bg-white p-4 md:block md:p-7">
            {renderActiveTabContent()}
          </div>
        </div>
      </section>

      {isPhotography && (
        <Lightbox
          open={isImageLightboxOpen}
          close={() => setIsImageLightboxOpen(false)}
          index={activeImageIndex}
          slides={product.images.map((image) => ({
            src: image.src,
            alt: image.alt || stripHtml(product.name),
          }))}
          plugins={[Zoom]}
          zoom={{
            maxZoomPixelRatio: 3,
            doubleTapDelay: 300,
            doubleClickDelay: 300,
          }}
          on={{
            view: ({ index }) => setActiveImageIndex(index),
          }}
        />
      )}

      {isPhotography &&
        (photographyDetails?.storyBehindTheCapture ||
          photographyDetails?.photographyTechnique ||
          photographyDetails?.interiorStylingRecommendations) && (
          <section className="px-4 py-12 sm:px-6 md:px-12 md:py-16 lg:px-24">
            <div className="mx-auto max-w-[1440px] space-y-10 border-t border-[#e1ddd5] pt-12 md:space-y-14 md:pt-16">
              {photographyDetails?.storyBehindTheCapture && (
                <div className="flex flex-col gap-4 md:flex-row md:gap-10">
                  <div className="flex shrink-0 items-start gap-3 md:w-[280px]">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EFE7DA] text-[#5b4f3f]">
                      <BookOpen className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-inter text-[12px] font-semibold uppercase tracking-[0.1em] text-[#8a8478]">
                        The Story
                      </p>
                      <h2 className="mt-1 font-display text-[22px] leading-[1.2] text-[#24211d] md:text-[26px]">
                        Story Behind the Capture
                      </h2>
                    </div>
                  </div>
                  <p className="whitespace-pre-line text-[16px] leading-8 text-[#4a453e] md:flex-1 md:text-[17px]">
                    {photographyDetails.storyBehindTheCapture}
                  </p>
                </div>
              )}

              {photographyDetails?.photographyTechnique && (
                <div className="flex flex-col gap-4 border-t border-[#eee9df] pt-10 md:flex-row md:gap-10 md:pt-14">
                  <div className="flex shrink-0 items-start gap-3 md:w-[280px]">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EFE7DA] text-[#5b4f3f]">
                      <Aperture className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-inter text-[12px] font-semibold uppercase tracking-[0.1em] text-[#8a8478]">
                        The Craft
                      </p>
                      <h2 className="mt-1 font-display text-[22px] leading-[1.2] text-[#24211d] md:text-[26px]">
                        Photography Technique
                      </h2>
                    </div>
                  </div>
                  <p className="whitespace-pre-line text-[16px] leading-8 text-[#4a453e] md:flex-1 md:text-[17px]">
                    {photographyDetails.photographyTechnique}
                  </p>
                </div>
              )}

              {photographyDetails?.interiorStylingRecommendations && (
                <div className="flex flex-col gap-4 border-t border-[#eee9df] pt-10 md:flex-row md:gap-10 md:pt-14">
                  <div className="flex shrink-0 items-start gap-3 md:w-[280px]">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EFE7DA] text-[#5b4f3f]">
                      <Sofa className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-inter text-[12px] font-semibold uppercase tracking-[0.1em] text-[#8a8478]">
                        Styling Guide
                      </p>
                      <h2 className="mt-1 font-display text-[22px] leading-[1.2] text-[#24211d] md:text-[26px]">
                        Interior Styling Recommendations
                      </h2>
                    </div>
                  </div>
                  <p className="whitespace-pre-line text-[16px] leading-8 text-[#4a453e] md:flex-1 md:text-[17px]">
                    {photographyDetails.interiorStylingRecommendations}
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

      {product.inStock && !isAtelier && !isPhotography ? (
        <MobileBuyBar
          targetRef={ctaRowRef}
          price={formattedPrice}
          regularPrice={formattedRegularPrice}
          sizeLabel={selectedSizeValue || null}
          note={currency.currency === "INR" ? "Free shipping in India" : "Ships worldwide"}
          onAddToBag={handleAddToCart}
          onBuyNow={handleBuyNow}
        />
      ) : null}

      {toastState ? (
        <div className="app-toast-enter fixed bottom-[calc(var(--app-bottom-offset)+12px)] left-3 right-3 z-[96] flex max-w-[calc(100vw-1.5rem)] items-start gap-2.5 rounded-[10px] border border-[#d9e7da] bg-white px-3 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.12)] sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-[420px] sm:items-center sm:gap-3 sm:px-4 sm:py-3">
          <BadgeCheck className="h-4 w-4 shrink-0 text-[#14AE5C] sm:h-5 sm:w-5" />
          <p className="font-inter text-[13px] text-[#313131] sm:text-[14px]">{toastState.message}</p>
          {toastState.linkHref && toastState.linkLabel ? (
            <Link
              href={toastState.linkHref}
              className="ml-auto whitespace-nowrap font-inter text-[13px] text-[#313131] underline underline-offset-2 sm:ml-0 sm:text-[14px]"
            >
              {toastState.linkLabel}
            </Link>
          ) : null}
        </div>
      ) : null}

      {isAtelier && product ? (
        <AtelierEnquiryForm
          isOpen={isAtelierEnquiryOpen}
          onClose={() => setIsAtelierEnquiryOpen(false)}
          productId={product.id}
          productName={product.name}
          productSlug={product.slug}
          productImage={selectedImage?.src}
          intent={product.inStock ? "acquire" : "commission"}
        />
      ) : null}

      {isCustomSizeModalOpen ? (
        <div className="fixed inset-0 z-[70] flex items-end justify-center p-0 sm:p-4 md:items-center md:p-6">
          <button
            type="button"
            aria-label="Close custom size modal"
            onClick={() => setIsCustomSizeModalOpen(false)}
            className="absolute inset-0 bg-black/55"
          />

          <div className="relative z-[71] w-full max-w-[1080px] overflow-hidden rounded-t-[16px] bg-white shadow-[0_22px_48px_rgba(0,0,0,0.28)] sm:rounded-[14px]">
            <div className="grid max-h-[92dvh] overflow-y-auto lg:grid-cols-[minmax(0,0.54fr)_minmax(0,0.46fr)]">
              <div className="p-4 sm:p-6 md:p-8">
                <button
                  type="button"
                  onClick={() => setIsCustomSizeModalOpen(false)}
                  className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#f3f3f3] text-[#313131] hover:bg-[#e7e7e7] sm:right-4 sm:top-4"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>

                <p className="font-inter text-[13px] uppercase tracking-[0.08em] text-[#6a655d]">
                  Custom Size Calculator
                </p>
                <h3 className="mt-2 font-display text-[28px] leading-[1.18] text-[#24211d] md:text-[34px]">
                  Order a Custom Size
                </h3>
                <p className="mt-3 text-[15px] leading-7 text-[#595959] md:text-[17px]">
                  Enter either width or height. The other dimension is
                  automatically calculated using the original artwork ratio.
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-[14px] font-medium text-[#313131]">
                      Width ({customSizeUnit})
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={customWidth}
                      onChange={(event) => handleCustomWidthChange(event.target.value)}
                      onBlur={() => enforceMinimumCustomDimension("width")}
                      className="w-full rounded-[10px] border border-[#d7d2c9] px-3 py-3 text-[16px] text-[#24211d] outline-none transition-colors focus:border-[#3A4980] md:text-[18px]"
                      placeholder="Enter width"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-[14px] font-medium text-[#313131]">
                      Height ({customSizeUnit})
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={customHeight}
                      onChange={(event) => handleCustomHeightChange(event.target.value)}
                      onBlur={() => enforceMinimumCustomDimension("height")}
                      className="w-full rounded-[10px] border border-[#d7d2c9] px-3 py-3 text-[16px] text-[#24211d] outline-none transition-colors focus:border-[#3A4980] md:text-[18px]"
                      placeholder="Enter height"
                    />
                  </label>
                </div>

                <p className="mt-3 text-[14px] text-[#6a655d]">
                  Base ratio: {baseSizeDimensions ? `${formatDimensionValue(baseSizeDimensions.width)}:${formatDimensionValue(baseSizeDimensions.height)}` : "Original ratio"}
                </p>
                <p className="mt-1 text-[14px] text-[#6a655d]">
                  Minimum allowed dimension is 1 foot ({formatDimensionValue(minimumCustomDimension)} {customSizeUnit}).
                </p>
                {!customSizeInputIsValid && customWidth && customHeight ? (
                  <p className="mt-2 text-[14px] text-[#b24534]">
                    Both width and height must be at least 1 foot.
                  </p>
                ) : null}

                <div className="mt-6 rounded-[12px] border border-[#e3ddd3] bg-[#faf8f4] p-4">
                  <p className="text-[14px] text-[#6a655d]">Estimated Price</p>
                  <p className="mt-1 font-display text-[28px] leading-none text-[#292929] md:text-[34px]">
                    {formattedCustomCalculatedPrice ?? "Price on request"}
                  </p>
                  <p className="mt-2 text-[14px] text-[#595959]">
                    Price updates instantly from your custom dimensions.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddCustomSizeToCart}
                  disabled={
                    !product.inStock ||
                    !customWidth ||
                    !customHeight ||
                    !customSizeInputIsValid
                  }
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-[8px] bg-[#1f1f1f] px-6 py-3 text-[16px] font-medium text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-[#8c8578] md:w-auto md:text-[18px]"
                >
                  Add to Bag
                  <Image
                    src="/add-icon.svg"
                    alt=""
                    aria-hidden="true"
                    width={16}
                    height={16}
                    className="h-4 w-4"
                  />
                </button>
              </div>

              <div className="relative hidden min-h-[360px] bg-[#f3f0ea] p-6 md:block md:p-8">
                <div className="relative flex h-full min-h-[320px] items-center justify-center rounded-[12px] border border-[#ddd7cc] bg-[#ece7de] p-8">
                  <div className="relative w-[68%] rounded-[4px] border-[8px] border-[#f8f4ec] bg-white shadow-[0_20px_40px_rgba(0,0,0,0.25)]">
                    <div className="relative aspect-[4/5] w-full overflow-hidden">
                      <Image
                        src={selectedImage?.src || FALLBACK_PRODUCT_IMAGE}
                        alt={selectedImage?.alt || stripHtml(product.name)}
                        fill
                        className="object-cover"
                        sizes="(max-width: 1024px) 70vw, 30vw"
                      />
                    </div>

                    <div className="pointer-events-none absolute -bottom-11 left-0 right-0 mx-auto w-[92%]">
                      <div className="relative border-t-2 border-[#2c2c2c]">
                        <span className="absolute -left-1 -top-[6px] h-3 w-[2px] bg-[#2c2c2c]" />
                        <span className="absolute -right-1 -top-[6px] h-3 w-[2px] bg-[#2c2c2c]" />
                        <span className="block pt-2 text-center font-inter text-[14px] font-medium text-[#2c2c2c]">
                          Width: {customWidthDisplay} {customSizeUnit}
                        </span>
                      </div>
                    </div>

                    <div className="pointer-events-none absolute -left-12 top-0 bottom-0 my-auto h-[92%]">
                      <div className="relative h-full border-l-2 border-[#2c2c2c]">
                        <span className="absolute -left-[6px] -top-1 w-3 h-[2px] bg-[#2c2c2c]" />
                        <span className="absolute -left-[6px] -bottom-1 w-3 h-[2px] bg-[#2c2c2c]" />
                        <span className="absolute left-[-34px] top-1/2 -translate-y-1/2 -rotate-90 whitespace-nowrap font-inter text-[14px] font-medium text-[#2c2c2c]">
                          Height: {customHeightDisplay} {customSizeUnit}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="mt-12 text-center text-[14px] text-[#4f4b45]">
                  Dimension markings update live with your custom inputs.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {isPrintModalOpen ? (
        <div className="fixed inset-0 z-[70] flex items-end justify-center p-0 sm:p-4 md:items-center md:p-6">
          <button
            type="button"
            aria-label="Close print options"
            onClick={() => setIsPrintModalOpen(false)}
            className="absolute inset-0 bg-black/55"
          />

          <div className="relative z-[71] w-full max-w-[900px] overflow-hidden rounded-t-[16px] bg-white shadow-[0_22px_48px_rgba(0,0,0,0.28)] sm:rounded-[14px]">
            <div className="grid max-h-[92dvh] overflow-y-auto lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)]">
              <div className="relative aspect-square bg-[#f3f0ea] lg:aspect-auto">
                <Image
                  src={selectedImage?.src || FALLBACK_PRODUCT_IMAGE}
                  alt={selectedImage?.alt || stripHtml(product.name)}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>

              <div className="relative p-4 sm:p-6 md:p-8">
                <button
                  type="button"
                  onClick={() => setIsPrintModalOpen(false)}
                  className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#f3f3f3] text-[#313131] hover:bg-[#e7e7e7] sm:right-4 sm:top-4"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>

                <p className="font-inter text-[13px] uppercase tracking-[0.08em] text-[#6a655d]">
                  Fine Art Print
                </p>
                <h3 className="mt-2 font-display text-[24px] leading-[1.2] text-[#24211d] md:text-[30px]">
                  {stripHtml(product.name)}
                </h3>
                <p className="mt-3 text-[14px] leading-6 text-[#595959] md:text-[15px]">
                  A high-quality reproduction of this handmade original, at 25%
                  of the original&apos;s price. Choose a size and, if you&apos;d
                  like it framed, a frame style — ready to hang for an extra
                  ₹350.
                </p>

                {sizeOptions.length > 0 && (
                  <div className="mt-6">
                    <p className="text-[14px] text-[#595959] md:text-[16px]">Choose a Size</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {sizeOptions.map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setPrintSelectedSize(size)}
                          className={`inline-flex items-center gap-2 rounded-[8px] border px-3 py-2 font-inter text-[14px] font-medium transition-colors ${
                            printEffectiveSize === size
                              ? "border-[#3A4980]/20 bg-[#EDF0F8] text-[#3A4980]"
                              : "border-[#d5d5d5] bg-white text-[#595959]"
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-6">
                  <p className="text-[14px] text-[#595959] md:text-[16px]">Choose a Frame</p>
                  <div className="mt-3 flex flex-wrap gap-3">
                    {FRAME_OPTIONS.map((frame) => (
                      <button
                        key={frame.id}
                        type="button"
                        onClick={() => setPrintSelectedFrame(frame)}
                        className={`flex flex-col items-center gap-2 rounded-[8px] border px-3 py-2 transition-colors ${
                          printSelectedFrame.id === frame.id
                            ? "border-[#3A4980]/40 bg-[#EDF0F8]"
                            : "border-[#d5d5d5] bg-white"
                        }`}
                      >
                        <span className="relative h-12 w-12 overflow-hidden rounded-[6px] bg-[#f1f0ed]">
                          <Image
                            src={frame.image}
                            alt={frame.label}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </span>
                        <span
                          className={`max-w-[80px] text-center text-[12px] font-medium leading-tight ${
                            printSelectedFrame.id === frame.id ? "text-[#3A4980]" : "text-[#595959]"
                          }`}
                        >
                          {frame.label}
                        </span>
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-[12px] text-[#8a8a8a]">
                    {printSelectedFrame.id === "no-frame"
                      ? "No framing charge"
                      : "+ ₹350 framing charge"}
                  </p>
                </div>

                <div className="mt-6 rounded-[12px] border border-[#e3ddd3] bg-[#faf8f4] p-4">
                  <p className="text-[14px] text-[#6a655d]">Print Price</p>
                  <p className="mt-1 font-display text-[28px] leading-none text-[#292929] md:text-[34px]">
                    {printPrice !== null ? currency.formatPrice(printPrice) : "Price on request"}
                  </p>
                  <p className="mt-2 text-[14px] text-[#595959]">
                    25% of the original&apos;s price for this size
                    {printSelectedFrame.id !== "no-frame" ? " + ₹350 framing" : ""}.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddPrintToCart}
                  disabled={!product.inStock || printPrice === null}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-[8px] bg-[#1f1f1f] px-6 py-3 text-[16px] font-medium text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-[#8c8578] md:w-auto md:text-[18px]"
                >
                  Add to Bag
                  <Image
                    src="/add-icon.svg"
                    alt=""
                    aria-hidden="true"
                    width={16}
                    height={16}
                    className="h-4 w-4"
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {product.faqs && product.faqs.length > 0 ? (
        <section className="px-4 pt-4 sm:px-6 md:px-12 md:pt-6 lg:px-24">
          <div className="mx-auto max-w-[1440px]">
            <ProductFAQs faqs={product.faqs} />
          </div>
        </section>
      ) : null}

      <section className="px-4 py-10 sm:px-6 md:px-12 md:py-12 lg:px-24">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-7 flex items-end justify-between gap-4 md:mb-8">
            <h2 className="font-display text-[26px] leading-[1.12] text-[#1f1f1f] md:text-[52px] md:leading-none">
              {isPhotography ? "Photographs You May Also Like" : "Shop More Like This"}
            </h2>
            <Link
              href={isPhotography ? "/shop?category=photography" : "/shop"}
              className="inline-flex items-center gap-2 border-b border-[#1f1f1f] pb-1 text-[11px] uppercase tracking-[0.08em] md:text-[12px]"
            >
              Shop All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {relatedProducts.length === 0 && isPhotography ? (
            <p className="rounded-[12px] border border-dashed border-[#d7d2c9] bg-[#faf8f4] px-6 py-10 text-center text-[15px] text-[#6a655d] md:text-[17px]">
              This one&apos;s flying solo in the gallery right now — the only
              photograph in the collection. More frames coming soon.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
              {relatedProducts.map((item) => (
                <Link key={item.id} href={item.href || "#"} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[12px] bg-[#e7e3dc]">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 46vw, 24vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-3 text-[12px] text-[#7a7368] md:text-[14px]">
                    {isPhotography ? "Original Digital Print" : "Handmade Painting"}
                  </p>
                  <h3 className="mt-1 font-display text-[15px] leading-[1.32] text-[#1f1f1f] md:text-[18px]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-[12px] text-[#6f685f] md:text-[14px]">
                    {isPhotography
                      ? `Original Digital Print | ${item.sizes}`
                      : `Handmade Painting | ${item.sizes} | Acrylic Colors on Canvas`}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <WhyArtaceStudio />

      {artist ? (
        <section className="bg-[#1f1f1f] px-4 py-12 text-white sm:px-6 md:px-12 md:py-16 lg:px-24">
          <div className="mx-auto grid max-w-[1440px] items-center gap-y-10 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] md:gap-x-[80px]">
            <div>
              <p className="font-inter text-[14px] font-normal text-white/65 md:text-[18px]">
                About the Artist
              </p>
              <h2 className="mt-4 max-w-3xl font-display text-[27px] leading-[1.12] text-white md:text-[36px]">
                {artist.tagline}
              </h2>
              <Link
                href={`/artists/${artist.slug}`}
                className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-[4px] bg-white px-5 py-3 text-[15px] font-medium text-[#141414] transition-colors hover:bg-[#f3f3f3] sm:w-auto md:text-[18px]"
              >
                View Artist Profile
                <ArrowUpRight className="h-5 w-5" />
              </Link>
            </div>

            <div className="justify-self-center text-center md:justify-self-end">
              <div className="relative mx-auto h-52 w-52 overflow-hidden rounded-full md:h-72 md:w-72">
                <ArtistAvatar
                  name={artist.name}
                  image={artist.image}
                  sizes="(max-width: 768px) 208px, 288px"
                />
              </div>
              <p className="mt-5 text-[15px] text-white/70">{artist.name}</p>
              {isPhotography && (
                <>
                  <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[12px] font-medium text-white/80">
                    <BadgeCheck className="h-3.5 w-3.5 text-[#8fd3a8]" />
                    {artist.recognition}
                  </p>
                  <div className="mt-4 flex items-center justify-center gap-2">
                    <Link
                      href={`/artists/${artist.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/30 px-3 py-2 text-[13px] font-medium text-white transition-colors hover:bg-white/10"
                    >
                      View Profile
                    </Link>
                    <button
                      type="button"
                      onClick={toggleFollowArtist}
                      className={`inline-flex items-center gap-1.5 rounded-[4px] px-3 py-2 text-[13px] font-medium transition-colors ${
                        isFollowingArtist
                          ? "bg-white text-[#141414] hover:bg-[#f3f3f3]"
                          : "border border-white/30 text-white hover:bg-white/10"
                      }`}
                    >
                      {isFollowingArtist ? (
                        <>
                          <UserCheck className="h-3.5 w-3.5" />
                          Following
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-3.5 w-3.5" />
                          Follow
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>
      ) : null}

      {!isPhotography && (
        <section className="bg-[#080909] px-4 py-12 text-white sm:px-6 md:px-12 md:py-16 lg:px-24">
          <div className="mx-auto grid max-w-[1440px] items-center gap-y-10 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] md:gap-x-[80px]">
            <div>
              <p className="font-inter text-[14px] font-normal text-white/65 md:text-[18px]">
                {toTitleCase(advisor.description)}
              </p>
              <h2 className="mt-4 max-w-3xl font-display text-[27px] leading-[1.12] text-white md:text-[36px]">
                {advisor.headline}
              </h2>
              <Link
                href={advisor.ctaHref}
                className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-[4px] bg-white px-5 py-3 text-[15px] font-medium text-[#141414] transition-colors hover:bg-[#f3f3f3] sm:w-auto md:text-[18px]"
              >
                {advisor.ctaLabel}
                <ArrowUpRight className="h-5 w-5" />
              </Link>
            </div>

            <div className="justify-self-center text-center md:justify-self-end">
              <div className="relative mx-auto h-52 w-52 overflow-hidden rounded-full md:h-72 md:w-72">
                <Image
                  src={advisor.image}
                  alt={advisor.name}
                  fill
                  sizes="(max-width: 768px) 208px, 288px"
                  className="object-cover"
                />
              </div>
              <p className="mt-5 text-[15px] text-white/70">
                {advisor.name}, {advisor.role}
              </p>
            </div>
          </div>
        </section>
      )}

      <section className="px-4 py-12 sm:px-6 md:px-12 md:py-16 lg:px-24">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-7 flex items-end justify-between gap-4 md:mb-8">
            <h2 className="font-display text-[26px] leading-[1.12] text-[#1f1f1f] md:text-[58px] md:leading-none">
              Read More about Art
            </h2>
            <Link
              href="/blogs"
              className="inline-flex items-center gap-2 border-b border-[#1f1f1f] pb-1 text-[11px] uppercase tracking-[0.08em] md:text-[12px]"
            >
              See All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {readMorePosts.map((post) => (
              <Link key={post.id} href={post.href || "#"} className="group block">
                <div className="relative aspect-[16/10] overflow-hidden bg-[#e7e3dc]">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <p className="mt-3 text-[11px] uppercase tracking-[0.08em] text-[#7a7368]">
                  {post.category}
                </p>
                <h3 className="mt-2 font-display text-[22px] leading-[1.18] text-[#1f1f1f] md:text-[28px]">
                  {post.title}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

    </main>
  );
};

export default SingleProduct;
