import { HunterDouglasCityPage } from "@/components/HunterDouglasCityPage";
import { buildHunterDouglasCityMetadata } from "@/lib/hunter-douglas-city-data";

export const metadata = buildHunterDouglasCityMetadata("rathdrum");

export default function HunterDouglasRathdrumPage() {
  return <HunterDouglasCityPage slug="rathdrum" />;
}
