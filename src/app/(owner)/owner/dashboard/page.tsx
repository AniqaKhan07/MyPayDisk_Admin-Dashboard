import type { Metadata } from "next";
import { DashboardOverview } from "@/components/owner/dashboard/DashboardOverview";

export const metadata: Metadata = { title: "Dashboard" };

/** Figma: "Owner Dashboard" (67:2). */
export default function DashboardPage() {
  return <DashboardOverview />;
}
