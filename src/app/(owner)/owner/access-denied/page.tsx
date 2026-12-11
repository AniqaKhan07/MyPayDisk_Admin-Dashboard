import type { Metadata } from "next";
import { AccessDenied } from "@/components/owner/admin-access/AccessDenied";
import { AccessHeader } from "@/components/owner/admin-access/AccessHeader";

export const metadata: Metadata = { title: "Access Denied" };

export default function AccessDeniedPage() {
  return (
    <div className="space-y-6">
      <AccessHeader title="Access Denied" description="This page or action is restricted." />
      <AccessDenied />
    </div>
  );
}
