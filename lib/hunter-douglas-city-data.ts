import type { Metadata } from "next";
import { BUSINESS } from "./business";

export type HdCitySlug =
  | "post-falls"
  | "coeur-d-alene"
  | "hayden"
  | "rathdrum"
  | "sandpoint";

export interface HdCityCollectionHighlight {
  name: string;
  collection: string;
  anchor: "silhouette" | "vignette" | "duette";
  text: string;
}

export interface HdCityFaq {
  question: string;
  answer: string;
}

export interface HdCityPageConfig {
  slug: HdCitySlug;
  cityName: string;
  schemaCityName: "Post Falls" | "Coeur d'Alene" | "Hayden" | "Rathdrum" | "Sandpoint";
  pricingShortCity: string;
  heroVariant: "overlay" | "split";
  heroImage: string;
  heroImageWidth: number;
  heroImageHeight: number;
  heroImageAlt: string;
  heroImageCaption: string;
  metaTitle: string;
  description: string;
  heroIntro: string;
  installationsIntro: string;
  inHomeIntro: string;
  pricingSecondParagraph: string;
  collections: readonly HdCityCollectionHighlight[];
  faqs: readonly HdCityFaq[];
}

const HD_MEDIA_DIR = "/images/hunter-douglas/installations";
const OVERLAY_HERO = "/images/luxe-completed-installation.webp";
const SPLIT_HERO = `${HD_MEDIA_DIR}/light-filtering-window-wall.webp`;

export const HD_MOTORIZED_BEDROOM_IMAGE = `${HD_MEDIA_DIR}/motorized-bedroom-shades.webp`;

export const HD_INSTALLATION_GALLERY = [
  {
    src: "/images/hunter-douglas/installations/living-room-privacy.webp",
    alt: "Hunter Douglas shades balancing privacy and daylight in a bright living room",
    width: 1800,
    height: 1350,
  },
  {
    src: "/images/hunter-douglas/installations/sheer-shades-sitting-room.webp",
    alt: "Hunter Douglas sheer shades filtering daylight beside a sitting area and stone fireplace",
    width: 1800,
    height: 1350,
  },
  {
    src: "/images/hunter-douglas/installations/bathroom-roman-shades.webp",
    alt: "Hunter Douglas fabric shades above a freestanding bathtub",
    width: 1050,
    height: 1400,
  },
] as const;

export const HD_CITY_CONFIGS: Record<HdCitySlug, HdCityPageConfig> = {
  "post-falls": {
    slug: "post-falls",
    cityName: "Post Falls",
    schemaCityName: "Post Falls",
    pricingShortCity: "Post Falls",
    heroVariant: "overlay",
    heroImage: OVERLAY_HERO,
    heroImageWidth: 2048,
    heroImageHeight: 1152,
    heroImageAlt:
      "Hunter Douglas Vignette Roman Shades installed by Luxe Window Works in a living room with timber beams and a stone fireplace",
    heroImageCaption: "Hunter Douglas Vignette Roman Shades installed by Luxe Window Works",
    metaTitle: "Hunter Douglas Dealer in Post Falls, ID | PowerView Shades & Shutters",
    description:
      "Hunter Douglas in-home consultations in Post Falls with Luxe Window Works. Compare samples, PowerView options, professional measuring and installation.",
    heroIntro:
      "Compare Hunter Douglas blinds, shades, and shutters in your own Post Falls home, from new subdivisions to established neighborhoods. Luxe Window Works brings samples to you and handles the details from product selection through professional installation.",
    installationsIntro:
      "Explore the light, textures and finishing details of our Hunter Douglas installations, from whole walls of glass in new subdivisions to specialty shapes like the arched transoms over Post Falls entry doors.",
    inHomeIntro:
      "There is no showroom trip. We visit your Post Falls home with samples, look at the windows and furnishings, and talk through new-construction glass, specialty shapes, and temperature swings that arrive with no lake nearby to soften them. You can compare fabrics and operating options in the room where they will be installed.",
    pricingSecondParagraph:
      "Just moved into a new build? Most Post Falls buyers move in to bare windows and zero privacy, so we can prioritize the bedrooms and main living areas first, then finish the remaining rooms on your schedule.",
    collections: [
      {
        name: "Soft light & a view",
        collection: "Silhouette® sheer shades",
        anchor: "silhouette",
        text: "Compare sheer fabrics and adjustable light control for the open floor plans and large picture windows common in Post Falls new construction.",
      },
      {
        name: "Texture & tailored folds",
        collection: "Vignette® Roman shades",
        anchor: "vignette",
        text: "Explore the warmth of fabric, for established ranch-style homes and the newer subdivisions alike.",
      },
      {
        name: "Comfort & privacy",
        collection: "Duette® cellular shades",
        anchor: "duette",
        text: "Consider cellular construction for insulation: Post Falls feels the full force of Northern Idaho temperature extremes, with no lake to moderate them.",
      },
    ],
    faqs: [
      {
        question: "Do you have a Hunter Douglas showroom in Post Falls?",
        answer:
          "Luxe Window Works serves Post Falls through in-home consultations. We do not have a Post Falls showroom. We bring samples to your home so you can compare them in your own light, then handle professional measurements and installation.",
      },
      {
        question: "Do you offer Hunter Douglas consultations in Post Falls?",
        answer:
          "Yes. Luxe Window Works is an authorized Hunter Douglas dealer serving Post Falls with free in-home consultations. We bring samples to you, measure your windows and help you compare products, fabrics and controls.",
      },
      {
        question:
          "When is the best time to order window treatments for a new construction home in Post Falls?",
        answer:
          "Before you move in, if possible. Post Falls new builds often come with large windows, open floor plans and specialty shapes, and measuring and installing before the furniture lands is cleaner work. Ideally, book your consultation shortly after you close or get your move-in date: custom orders typically take 3–4 weeks, and plantation shutters run 6–8 weeks. If you are already moved in, no problem. We coordinate around your rooms on install day.",
      },
      {
        question: "How much do Hunter Douglas blinds and shades cost?",
        answer:
          "Pricing depends on the collection, fabric, window sizes and operating system. Your consultation includes professional measurements and a quote for your selected products and installation. We can compare options room by room to help you prioritize your budget.",
      },
      {
        question: "Can you help me choose PowerView motorized shades?",
        answer:
          "Yes. We discuss how you want to control your shades, which windows you want to automate and the power options for your selected products. We confirm product compatibility and any accessories as part of your quote.",
      },
      {
        question: "Who handles measurement and installation?",
        answer:
          "Luxe Window Works handles professional measurements and installation, backed by 24 years of window-treatment expertise and our lifetime installation guarantee.",
      },
    ],
  },
  "coeur-d-alene": {
    slug: "coeur-d-alene",
    cityName: "Coeur d’Alene",
    schemaCityName: "Coeur d'Alene",
    pricingShortCity: "CDA",
    heroVariant: "split",
    heroImage: SPLIT_HERO,
    heroImageWidth: 1800,
    heroImageHeight: 1013,
    heroImageAlt:
      "Hunter Douglas fabric shades along a window wall beside a stone fireplace",
    heroImageCaption: "Hunter Douglas Installations",
    metaTitle: "Hunter Douglas Dealer in Coeur d'Alene, ID | PowerView Shades & Shutters",
    description:
      "Hunter Douglas in-home consultations in Coeur d’Alene with Luxe Window Works. Compare samples, PowerView options, measuring and installation.",
    heroIntro:
      "Compare Hunter Douglas blinds, shades, and shutters in your own Coeur d’Alene home. Luxe Window Works brings samples to you and handles the details from product selection through professional installation.",
    installationsIntro:
      "Explore the light, textures and finishing details of our Hunter Douglas installations.",
    inHomeIntro:
      "There is no showroom trip. We visit your Coeur d’Alene home with samples, look at the windows and furnishings, and talk through privacy, glare, and daily use. You can compare fabrics and operating options in the room where they will be installed.",
    pricingSecondParagraph:
      "Focusing on one room first? Comparing manual and motorized options? We can help you decide where to start and where added features will make the most difference to your day.",
    collections: [
      {
        name: "Soft light & a view",
        collection: "Silhouette® sheer shades",
        anchor: "silhouette",
        text: "Compare sheer fabrics and adjustable light control for the rooms where you spend your day.",
      },
      {
        name: "Texture & tailored folds",
        collection: "Vignette® Roman shades",
        anchor: "vignette",
        text: "Explore the warmth of fabric, from quiet neutrals to a more expressive finish.",
      },
      {
        name: "Comfort & privacy",
        collection: "Duette® cellular shades",
        anchor: "duette",
        text: "Consider cellular construction alongside your room’s insulation, privacy and light-control priorities.",
      },
    ],
    faqs: [
      {
        question: "Do you have a Hunter Douglas showroom in Coeur d’Alene?",
        answer:
          "Luxe Window Works serves Coeur d’Alene through in-home consultations. We do not have a Coeur d’Alene showroom. We bring samples to your home so you can compare them in your own light, then handle professional measurements and installation.",
      },
      {
        question: "Do you offer Hunter Douglas consultations in Coeur d’Alene?",
        answer:
          "Yes. Luxe Window Works is an authorized Hunter Douglas dealer serving Coeur d’Alene with free in-home consultations. We bring samples to you, measure your windows and help you compare products, fabrics and controls.",
      },
      {
        question: "Can I compare Hunter Douglas samples in my home?",
        answer:
          "Yes. We help you compare fabrics, colors and textures in your own light, alongside your flooring and furnishings. Tell us which rooms you are considering and any collections that interest you when you book.",
      },
      {
        question: "How much do Hunter Douglas blinds and shades cost?",
        answer:
          "Pricing depends on the collection, fabric, window sizes and operating system. Your consultation includes professional measurements and a quote for your selected products and installation. We can compare options room by room to help you prioritize your budget.",
      },
      {
        question: "Can you help me choose PowerView motorized shades?",
        answer:
          "Yes. We discuss how you want to control your shades, which windows you want to automate and the power options for your selected products. We confirm product compatibility and any accessories as part of your quote.",
      },
      {
        question: "Who handles measurement and installation?",
        answer:
          "Luxe Window Works handles professional measurements and installation, backed by 24 years of window-treatment expertise and our lifetime installation guarantee.",
      },
    ],
  },
  hayden: {
    slug: "hayden",
    cityName: "Hayden",
    schemaCityName: "Hayden",
    pricingShortCity: "Hayden",
    heroVariant: "overlay",
    heroImage: OVERLAY_HERO,
    heroImageWidth: 2048,
    heroImageHeight: 1152,
    heroImageAlt:
      "Hunter Douglas Vignette Roman Shades installed by Luxe Window Works in a living room with timber beams and a stone fireplace",
    heroImageCaption: "Hunter Douglas Vignette Roman Shades installed by Luxe Window Works",
    metaTitle: "Hunter Douglas Dealer in Hayden, ID | PowerView Shades & Shutters",
    description:
      "Hunter Douglas in-home consultations in Hayden with Luxe Window Works. Compare samples, PowerView options, professional measuring and installation.",
    heroIntro:
      "Compare Hunter Douglas blinds, shades, and shutters in your own Hayden home, from Hayden Lake waterfront to the family neighborhoods along Government Way. Luxe Window Works brings samples to you and handles the details from product selection through professional installation.",
    installationsIntro:
      "Explore the light, textures and finishing details of our Hunter Douglas installations, from Hayden Lake view glass to family rooms along Government Way and Atlas Road.",
    inHomeIntro:
      "There is no showroom trip. We visit your Hayden home with samples, look at the windows and furnishings, and talk through glare off the lake, views worth keeping, and privacy for the rooms your family lives in. You can compare fabrics and operating options in the room where they will be installed.",
    pricingSecondParagraph:
      "Split between lake rooms and interior rooms? We can start with the view glass, where glare control matters most, and phase the bedrooms and family rooms after.",
    collections: [
      {
        name: "Soft light & a view",
        collection: "Silhouette® sheer shades",
        anchor: "silhouette",
        text: "Compare sheer fabrics that soften the glare coming off Hayden Lake while keeping the water in view.",
      },
      {
        name: "Texture & tailored folds",
        collection: "Vignette® Roman shades",
        anchor: "vignette",
        text: "Explore the warmth of fabric, from lakefront great rooms to the family neighborhoods along Government Way.",
      },
      {
        name: "Comfort & privacy",
        collection: "Duette® cellular shades",
        anchor: "duette",
        text: "Consider cellular construction for insulation through colder inland winters, away from the lake's moderating effect.",
      },
    ],
    faqs: [
      {
        question: "Do you have a Hunter Douglas showroom in Hayden?",
        answer:
          "Luxe Window Works serves Hayden through in-home consultations. We do not have a Hayden showroom. We bring samples to your home so you can compare them in your own light, then handle professional measurements and installation.",
      },
      {
        question: "Do you offer Hunter Douglas consultations in Hayden?",
        answer:
          "Yes. Luxe Window Works is an authorized Hunter Douglas dealer serving Hayden with free in-home consultations. We bring samples to you, measure your windows and help you compare products, fabrics and controls.",
      },
      {
        question:
          "What window treatments work best for Hayden Lake waterfront properties with large view windows?",
        answer:
          "Solar shades are the go-to for lake-view windows: they cut glare and UV while keeping the view intact, which is exactly what you want on Hayden Lake. Most lakefront clients land on a 3% or 5% openness fabric depending on how much direct sun the window gets. On larger window walls or hard-to-reach installations, motorized solar shades are worth it, since you can adjust them as the sun moves. For rooms that also need full privacy at night, a layered approach works well: a solar shade for daytime glare control, with a blackout roller behind it for evenings.",
      },
      {
        question: "How much do Hunter Douglas blinds and shades cost?",
        answer:
          "Pricing depends on the collection, fabric, window sizes and operating system. Your consultation includes professional measurements and a quote for your selected products and installation. We can compare options room by room to help you prioritize your budget.",
      },
      {
        question: "Can you help me choose PowerView motorized shades?",
        answer:
          "Yes. We discuss how you want to control your shades, which windows you want to automate and the power options for your selected products. We confirm product compatibility and any accessories as part of your quote.",
      },
      {
        question: "Who handles measurement and installation?",
        answer:
          "Luxe Window Works handles professional measurements and installation, backed by 24 years of window-treatment expertise and our lifetime installation guarantee.",
      },
    ],
  },
  rathdrum: {
    slug: "rathdrum",
    cityName: "Rathdrum",
    schemaCityName: "Rathdrum",
    pricingShortCity: "Rathdrum",
    heroVariant: "overlay",
    heroImage: OVERLAY_HERO,
    heroImageWidth: 2048,
    heroImageHeight: 1152,
    heroImageAlt:
      "Hunter Douglas Vignette Roman Shades installed by Luxe Window Works in a living room with timber beams and a stone fireplace",
    heroImageCaption: "Hunter Douglas Vignette Roman Shades installed by Luxe Window Works",
    metaTitle: "Hunter Douglas Dealer in Rathdrum, ID | PowerView Shades & Shutters",
    description:
      "Hunter Douglas in-home consultations in Rathdrum with Luxe Window Works. Compare samples, PowerView options, professional measuring and installation.",
    heroIntro:
      "Compare Hunter Douglas blinds, shades, and shutters in your own Rathdrum home, from new subdivisions to established neighborhoods and rural properties on the prairie. Luxe Window Works brings samples to you and handles the details from product selection through professional installation.",
    installationsIntro:
      "Explore the light, textures and finishing details of our Hunter Douglas installations, from new-subdivision great rooms to prairie homes that need insulation right at the glass.",
    inHomeIntro:
      "There is no showroom trip. We visit your Rathdrum home with samples, look at the windows and furnishings, and talk through prairie cold, wind exposure, and whole-house projects in new subdivisions. You can compare fabrics and operating options in the room where they will be installed.",
    pricingSecondParagraph:
      "Working through a whole new house at once? Rathdrum's new subdivisions often mean a full set of bare windows, so we can compare options room by room and keep the project inside the budget you set.",
    collections: [
      {
        name: "Soft light & a view",
        collection: "Silhouette® sheer shades",
        anchor: "silhouette",
        text: "Compare sheer fabrics and adjustable light control for the open floor plans and large windows in Rathdrum's new subdivisions.",
      },
      {
        name: "Texture & tailored folds",
        collection: "Vignette® Roman shades",
        anchor: "vignette",
        text: "Explore the warmth of fabric, for established small-town homes near the downtown core and newer builds alike.",
      },
      {
        name: "Comfort & privacy",
        collection: "Duette® cellular shades",
        anchor: "duette",
        text: "Consider cellular construction for insulation on the Rathdrum Prairie, where winters run colder and the wind has little to slow it down.",
      },
    ],
    faqs: [
      {
        question: "Do you have a Hunter Douglas showroom in Rathdrum?",
        answer:
          "Luxe Window Works serves Rathdrum through in-home consultations. We do not have a Rathdrum showroom. We bring samples to your home so you can compare them in your own light, then handle professional measurements and installation.",
      },
      {
        question: "Do you offer Hunter Douglas consultations in Rathdrum?",
        answer:
          "Yes. Luxe Window Works is an authorized Hunter Douglas dealer serving Rathdrum with free in-home consultations. We bring samples to you, measure your windows and help you compare products, fabrics and controls.",
      },
      {
        question:
          "Does the Rathdrum Prairie's open setting affect what window treatments make sense?",
        answer:
          "Mostly through the temperature extremes. The prairie has no lake nearby to moderate the climate the way Coeur d'Alene does, so winters run colder and summers can run hotter, and wind can be a factor. That makes the insulating value of cellular shades especially relevant here: the honeycomb cell structure traps air at the glass, which is where heat and cold transfer most readily in any home. Precise fit matters too. A custom-measured shade that fills the window opening properly gives you better light control and a cleaner look than a standard off-the-shelf size.",
      },
      {
        question: "How much do Hunter Douglas blinds and shades cost?",
        answer:
          "Pricing depends on the collection, fabric, window sizes and operating system. Your consultation includes professional measurements and a quote for your selected products and installation. We can compare options room by room to help you prioritize your budget.",
      },
      {
        question: "Can you help me choose PowerView motorized shades?",
        answer:
          "Yes. We discuss how you want to control your shades, which windows you want to automate and the power options for your selected products. We confirm product compatibility and any accessories as part of your quote.",
      },
      {
        question: "Who handles measurement and installation?",
        answer:
          "Luxe Window Works handles professional measurements and installation, backed by 24 years of window-treatment expertise and our lifetime installation guarantee.",
      },
    ],
  },
  sandpoint: {
    slug: "sandpoint",
    cityName: "Sandpoint",
    schemaCityName: "Sandpoint",
    pricingShortCity: "Sandpoint",
    heroVariant: "overlay",
    heroImage: OVERLAY_HERO,
    heroImageWidth: 2048,
    heroImageHeight: 1152,
    heroImageAlt:
      "Hunter Douglas Vignette Roman Shades installed by Luxe Window Works in a living room with timber beams and a stone fireplace",
    heroImageCaption: "Hunter Douglas Vignette Roman Shades installed by Luxe Window Works",
    metaTitle: "Hunter Douglas Dealer in Sandpoint, ID | PowerView Shades & Shutters",
    description:
      "Hunter Douglas in-home consultations in Sandpoint with Luxe Window Works. Compare samples, PowerView options, professional measuring and installation.",
    heroIntro:
      "Compare Hunter Douglas blinds, shades, and shutters in your own Sandpoint home, from Lake Pend Oreille waterfront to mountain homes near Schweitzer. Luxe Window Works brings samples to you and handles the details from product selection through professional installation.",
    installationsIntro:
      "Explore the light, textures and finishing details of our Hunter Douglas installations, from Lake Pend Oreille view walls to tall lodge windows near Schweitzer with ceilings too high to reach by hand.",
    inHomeIntro:
      "There is no showroom trip. We visit your Sandpoint home with samples, look at the windows and furnishings, and talk through lake views, summer sun reflecting off the water, and windows too tall to operate by hand. You can compare fabrics and operating options in the room where they will be installed.",
    pricingSecondParagraph:
      "Starting with the view wall? We can protect the glass that takes the long summer sun first, then keep your selections on file so later rooms match.",
    collections: [
      {
        name: "Soft light & a view",
        collection: "Silhouette® sheer shades",
        anchor: "silhouette",
        text: "Compare sheer fabrics that manage the glare coming off Lake Pend Oreille while keeping the view you bought the home for.",
      },
      {
        name: "Texture & tailored folds",
        collection: "Vignette® Roman shades",
        anchor: "vignette",
        text: "Explore the warmth of fabric, for historic downtown homes and lodge-style houses in the surrounding hills.",
      },
      {
        name: "Comfort & privacy",
        collection: "Duette® cellular shades",
        anchor: "duette",
        text: "Consider cellular construction for insulation through Sandpoint's longer, colder winters and heavier snow.",
      },
    ],
    faqs: [
      {
        question: "Do you have a Hunter Douglas showroom in Sandpoint?",
        answer:
          "Luxe Window Works serves Sandpoint through in-home consultations. We do not have a Sandpoint showroom. We bring samples to your home so you can compare them in your own light, then handle professional measurements and installation.",
      },
      {
        question: "Do you offer Hunter Douglas consultations in Sandpoint?",
        answer:
          "Yes. Luxe Window Works is an authorized Hunter Douglas dealer serving Sandpoint with free in-home consultations. We bring samples to you, measure your windows and help you compare products, fabrics and controls.",
      },
      {
        question:
          "What window treatments let me keep my view of Lake Pend Oreille while controlling glare?",
        answer:
          "Solar shades are the right product for lake-view windows in Sandpoint. The key is choosing the correct openness factor, the percentage of light that passes through the fabric. A 3% fabric cuts the overwhelming majority of glare while keeping the view fully visible; a 5% fabric lets in a bit more light with a slight tradeoff. For windows that also need full privacy at night, a dual shade system, a solar shade in front with a blackout or privacy roller behind it, gives you control at any time of day without sacrificing the daytime view. Lake Pend Oreille is too good a view to compromise.",
      },
      {
        question: "How much do Hunter Douglas blinds and shades cost?",
        answer:
          "Pricing depends on the collection, fabric, window sizes and operating system. Your consultation includes professional measurements and a quote for your selected products and installation. We can compare options room by room to help you prioritize your budget.",
      },
      {
        question: "Can you help me choose PowerView motorized shades?",
        answer:
          "Yes. We discuss how you want to control your shades, which windows you want to automate and the power options for your selected products. We confirm product compatibility and any accessories as part of your quote.",
      },
      {
        question: "Who handles measurement and installation?",
        answer:
          "Luxe Window Works handles professional measurements and installation, backed by 24 years of window-treatment expertise and our lifetime installation guarantee.",
      },
    ],
  },
};

const ALL_HD_CITY_LINKS: readonly { slug: HdCitySlug; label: string; href: string }[] = [
  { slug: "coeur-d-alene", label: "Coeur d'Alene", href: "/hunter-douglas-coeur-d-alene" },
  { slug: "post-falls", label: "Post Falls", href: "/hunter-douglas-post-falls" },
  { slug: "hayden", label: "Hayden", href: "/hunter-douglas-hayden" },
  { slug: "rathdrum", label: "Rathdrum", href: "/hunter-douglas-rathdrum" },
  { slug: "sandpoint", label: "Sandpoint", href: "/hunter-douglas-sandpoint" },
];

export function getHdCitySiblings(slug: HdCitySlug) {
  return ALL_HD_CITY_LINKS.filter((item) => item.slug !== slug);
}

export function buildHunterDouglasCityMetadata(slug: HdCitySlug): Metadata {
  const city = HD_CITY_CONFIGS[slug];
  const pageUrl = `${BUSINESS.url}/hunter-douglas-${city.slug}`;
  const imageUrl = `${BUSINESS.url}${city.heroImage}`;

  return {
    title: city.metaTitle,
    description: city.description,
    alternates: { canonical: pageUrl },
    openGraph: {
      title: city.metaTitle,
      description: city.description,
      url: pageUrl,
      images: [
        {
          url: imageUrl,
          width: city.heroImageWidth,
          height: city.heroImageHeight,
          alt: city.heroImageCaption,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: city.metaTitle,
      description: city.description,
      images: [imageUrl],
    },
  };
}
