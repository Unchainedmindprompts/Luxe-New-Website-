import { HunterDouglasCityPage } from "@/components/HunterDouglasCityPage";
import { buildHunterDouglasCityMetadata } from "@/lib/hunter-douglas-city-data";

export const metadata = buildHunterDouglasCityMetadata("sandpoint");

export default function HunterDouglasSandpointPage() {
  return <HunterDouglasCityPage slug="sandpoint" />;
}
