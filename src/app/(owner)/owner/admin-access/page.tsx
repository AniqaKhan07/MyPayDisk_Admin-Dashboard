import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Admin & Access" };

const sections: readonly PlaceholderSection[] = [
  { title: "Admins table", description: "Name, role, last active, status" },
  { title: "Roles", description: "Permissions per role" },
];

export default function AdminAccessPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Admin & Access" description="Owner team members and their roles." />
      <PlaceholderPanel frame={figmaFrames.adminAccess} sections={sections} />
    </div>
  );
}
