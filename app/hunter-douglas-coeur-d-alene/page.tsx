import { HunterDouglasCityPage } from "@/components/HunterDouglasCityPage";
import { buildHunterDouglasCityMetadata } from "@/lib/hunter-douglas-city-data";

export const metadata = buildHunterDouglasCityMetadata("coeur-d-alene");

export default function HunterDouglasCoeurDAlenePage() {
  return <HunterDouglasCityPage slug="coeur-d-alene" />;
}
