import { HunterDouglasCityPage } from "@/components/HunterDouglasCityPage";
import { buildHunterDouglasCityMetadata } from "@/lib/hunter-douglas-city-data";

export const metadata = buildHunterDouglasCityMetadata("post-falls");

export default function HunterDouglasPostFallsPage() {
  return <HunterDouglasCityPage slug="post-falls" />;
}
