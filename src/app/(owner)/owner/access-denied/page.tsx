import type { Metadata } from "next";
import { AccessDenied } from "@/components/owner/admin-access/AccessDenied";

export const metadata: Metadata = { title: "Access denied" };

/** Figma: "53. Access Denied" (57:12756). */
export default function AccessDeniedPage() {
  return <AccessDenied />;
}
