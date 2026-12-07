import type { Metadata } from "next";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Overview" };

const sections: readonly PlaceholderSection[] = [
  { title: "Profile summary", description: "Contact, business, verification" },
  { title: "Key metrics", description: "Bookings, revenue, clients, rating" },
  { title: "Account status", description: "Status and account actions" },
];

export default function ProfessionalOverviewPage() {
  return <PlaceholderPanel frame={figmaFrames.professionalOverview} sections={sections} />;
}
