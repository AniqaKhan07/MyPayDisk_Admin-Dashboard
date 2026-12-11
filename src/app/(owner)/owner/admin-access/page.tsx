import type { Metadata } from "next";
import { Suspense } from "react";
import { AccessHeader } from "@/components/owner/admin-access/AccessHeader";
import { OwnerAccountCard } from "@/components/owner/admin-access/OwnerAccountCard";
import { PermissionTable } from "@/components/owner/admin-access/PermissionTable";
import { getOwnerAccount, getPermissions } from "@/lib/admin-access";

export const metadata: Metadata = { title: "Admin Access" };

async function AdminAccessContent() {
  const [account, permissions] = await Promise.all([getOwnerAccount(), getPermissions()]);
  return (
    <>
      <OwnerAccountCard account={account} />
      <PermissionTable permissions={permissions} />
    </>
  );
}

export default function AdminAccessPage() {
  return (
    <div className="space-y-6">
      <AccessHeader title="Admin Access" description="Your Owner account and platform access, in one place." />
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading access details…</p>}>
        <AdminAccessContent />
      </Suspense>
    </div>
  );
}
