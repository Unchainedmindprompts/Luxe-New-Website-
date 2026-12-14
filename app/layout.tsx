import type { Metadata } from "next";
import { Suspense } from "react";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import { ConditionalLayout } from "./ConditionalLayout";
import { MetaPixel } from "@/components/MetaPixel";
import { LandingPathCapture } from "@/components/LandingPathCapture";
import { WebMcpBridge } from "@/components/WebMcpBridge";
import { Analytics } from "@vercel/analytics/next";
import { BUSINESS, DEFAULT_OG_IMAGE, DEFAULT_SHARE_IMAGE_URL } from "@/lib/constants";

const inter = localFont({
  src: [
    { path: "../node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../node_modules/@fontsource/inter/files/inter-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../node_modules/@fontsource/inter/files/inter-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
});

const playfairDisplay = localFont({
  src: [
    { path: "../node_modules/@fontsource/playfair-display/files/playfair-display-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../node_modules/@fontsource/playfair-display/files/playfair-display-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BUSINESS.url),
  title: {
    default: "Luxe Window Works | Custom Blinds, Shades & Shutters in Post Falls & Coeur d'Alene, ID",
    template: "%s",
  },
  description:
    "Custom blinds, window shades, plantation shutters, and motorization based in Post Falls, ID — backed by 24 years in window treatments and serving Post Falls, Coeur d'Alene, Hayden, Rathdrum, and Sandpoint.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: BUSINESS.url,
    siteName: BUSINESS.name,
    title: "Luxe Window Works | Custom Blinds, Shades & Shutters in Post Falls & North Idaho",
    description:
      "Custom blinds, window shades, plantation shutters, and motorization based in Post Falls, ID. Free in-home consultation across Post Falls, Coeur d'Alene, Hayden, Rathdrum, and Sandpoint.",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Luxe Window Works | Custom Window Treatments",
    description:
      "Premium custom window treatments — 24 years consulting, designing, and installing. Free in-home consultation.",
    images: [DEFAULT_SHARE_IMAGE_URL],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfairDisplay.variable}`}>
      <head>
        {/* Microsoft Clarity — production only, non-blocking */}
        {process.env.NODE_ENV === "production" && (
          <Script id="ms-clarity" strategy="afterInteractive">
            {`(function(c,l,a,r,i,t,y){
c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "xf9si2ousa");`}
          </Script>
        )}
      </head>
      <body className="font-sans antialiased bg-warm-white text-charcoal">
        <MetaPixel />
        <Suspense fallback={null}>
          <LandingPathCapture />
        </Suspense>
        <ConditionalLayout>{children}</ConditionalLayout>
        <WebMcpBridge />
        <Analytics />
      </body>
    </html>
  );
}
