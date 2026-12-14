import { HunterDouglasCityPage } from "@/components/HunterDouglasCityPage";
import { buildHunterDouglasCityMetadata } from "@/lib/hunter-douglas-city-data";

export const metadata = buildHunterDouglasCityMetadata("hayden");

export default function HunterDouglasHaydenPage() {
  return <HunterDouglasCityPage slug="hayden" />;
}
