import CountryLandingPage, { buildCountryMetadata } from "@/components/country-landing/CountryLandingPage";

export const runtime = "edge";
// A literal: Next.js reads segment config statically at build time.
export const revalidate = 300;

export const metadata = buildCountryMetadata("us");

export default function Page() {
  return <CountryLandingPage code="us" />;
}
