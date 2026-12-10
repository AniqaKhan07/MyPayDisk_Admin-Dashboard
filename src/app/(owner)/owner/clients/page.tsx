import type { Metadata } from "next";
import { ClientsDirectory } from "@/components/owner/clients/ClientsDirectory";

export const metadata: Metadata = { title: "Clients" };

/** Figma "Clients List" (57:3796). */
export default function ClientsPage() {
  return <ClientsDirectory />;
}
