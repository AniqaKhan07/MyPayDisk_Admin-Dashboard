import type { Metadata } from "next";
import { ProfessionalsDirectory } from "@/components/owner/professionals/ProfessionalsDirectory";

export const metadata: Metadata = { title: "Professionals" };

/** Figma "Professionals List" (57:6808). */
export default function ProfessionalsPage() {
  return <ProfessionalsDirectory />;
}
