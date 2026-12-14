import type { Metadata } from "next";
import { ORIGIN } from "@/lib/business";

const PAGE_URL = `${ORIGIN}/free-consultation`;
const HERO_IMAGE_URL = `${ORIGIN}/images/free-consultation-hero.webp`;

export const metadata: Metadata = {
  title: "Free In-Home Consultation | Luxe Window Works",
  description:
    "We help you choose the right blinds, shades, shutters, draperies, or motorized options for your space — then professionally measure and install everything. Based in Post Falls and serving Coeur d'Alene, Hayden, Rathdrum, and Sandpoint, ID.",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: "Free In-Home Consultation | Luxe Window Works",
    description:
      "Custom window treatments, brought to your home. No showroom trip. No guesswork.",
    url: PAGE_URL,
    type: "website",
    images: [
      {
        url: HERO_IMAGE_URL,
        width: 1429,
        height: 855,
        alt: "Living room with layered honeycomb shades",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free In-Home Consultation | Luxe Window Works",
    description:
      "Custom window treatments, brought to your home. No showroom trip. No guesswork.",
    images: [HERO_IMAGE_URL],
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function FreeConsultationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
