export type AccessStatus = "granted" | "pending" | "denied";

export type OwnerAccount = {
  role: string;
  email: string | null;
  status: string | null;
  access: AccessStatus;
};

export type Permission = { id: string; category: string; scope: string; status: AccessStatus };

export const accessLabels: Record<AccessStatus, string> = {
  granted: "Granted",
  pending: "Pending confirmation",
  denied: "Denied",
};

const permission = (id: string, category: string, scope: string, status: AccessStatus = "pending"): Permission => ({ id, category, scope, status });

export async function getOwnerAccount(): Promise<OwnerAccount> {
  return { role: "Owner", email: null, status: null, access: "pending" };
}

export async function getPermissions(): Promise<Permission[]> {
  return [
    permission("users", "View users", "Professionals and clients"),
    permission("bookings", "View bookings", "Booking information"),
    permission("payments", "View payments", "Payments and transactions"),
    permission("plans", "Manage plans", "Plan configuration"),
    permission("policies", "Manage policies", "Platform policies"),
    permission("account", "Perform account actions", "Account-level operations"),
  ];
}
