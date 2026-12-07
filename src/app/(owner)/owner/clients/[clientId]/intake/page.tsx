import type { Metadata } from "next";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Intake Information" };

const sections: readonly PlaceholderSection[] = [
  { title: "Intake forms", description: "Submitted answers per professional" },
];

export default function ClientIntakePage() {
  return <PlaceholderPanel frame={figmaFrames.clientIntake} sections={sections} />;
}
