import type { AccountRole, AccountStatus, Registration, StatItem, StatusBreakdownItem } from "@/types/analytics";
import { formatNumber, sum } from "./format";
import { userGrowthSeries } from "./overview-data";

const professionalsTotal = sum(userGrowthSeries.find((s) => s.key === "pros")?.values ?? []);
const clientsTotal = sum(userGrowthSeries.find((s) => s.key === "clients")?.values ?? []);
const registrationsTotal = professionalsTotal + clientsTotal;

export const userGrowthTotals = {
  professionals: professionalsTotal,
  clients: clientsTotal,
  registrations: registrationsTotal,
};

export const statusBreakdown: StatusBreakdownItem[] = [
  { status: "active", label: "Active accounts", value: 8940 },
  { status: "inactive", label: "Inactive accounts", value: 3200 },
  { status: "suspended", label: "Suspended accounts", value: 340 },
];

const totalUsers = sum(statusBreakdown.map((s) => s.value));

export const userGrowthStats: StatItem[] = [
  { id: "users", label: "Total users", value: formatNumber(totalUsers), hint: "Professionals + clients" },
  { id: "registrations", label: "New registrations", value: formatNumber(registrationsTotal), hint: "Sep 1–30 2026" },
  { id: "pros", label: "New professionals", value: formatNumber(professionalsTotal), hint: "Sep 1–30 2026" },
  { id: "clients", label: "New clients", value: formatNumber(clientsTotal), hint: "Sep 1–30 2026" },
  { id: "active", label: "Active accounts", value: formatNumber(statusBreakdown[0].value), hint: "Status at Sep 30" },
];

export const statusFootnote = `Account status at Sep 30 · ${statusBreakdown
  .map((s) => `${formatNumber(s.value)} ${s.status}`)
  .join(" + ")} = ${formatNumber(totalUsers)}. Active status does not measure engagement.`;


const featured: Omit<Registration, "id">[] = [
  { name: "Alex Morgan", email: "alex.morgan@mypaydesk.com", role: "professional", date: "Sep 30, 2026", status: "active" },
  { name: "Nina Patel", email: "nina.patel@mypaydesk.com", role: "client", date: "Sep 29, 2026", status: "active" },
  { name: "Marcus Reed", email: "marcus.reed@mypaydesk.com", role: "professional", date: "Sep 28, 2026", status: "inactive" },
  { name: "Sofia Chen", email: "sofia.chen@mypaydesk.com", role: "client", date: "Sep 27, 2026", status: "suspended" },
  { name: "Daniel Kim", email: "daniel.kim@mypaydesk.com", role: "professional", date: "Sep 26, 2026", status: "active" },
  { name: "Elena Ruiz", email: "elena.ruiz@mypaydesk.com", role: "client", date: "Sep 25, 2026", status: "active" },
];

const firstNames = ["Liam", "Ava", "Noah", "Maya", "Omar", "Zara", "Ethan", "Layla", "Lucas", "Hana", "Ivan", "Priya"];
const lastNames = ["Walker", "Hassan", "Brooks", "Nguyen", "Silva", "Khan", "Foster", "Ito", "Bauer", "Rossi", "Cole", "Ali"];

function buildRegistrations(total: number): Registration[] {
  return Array.from({ length: total }, (_, i) => {
    if (i < featured.length) return { id: String(i + 1), ...featured[i] };

    const first = firstNames[i % firstNames.length];
    const last = lastNames[(i * 5) % lastNames.length];
    const role: AccountRole = i % 7 === 0 ? "professional" : "client";
    const status: AccountStatus = i % 23 === 0 ? "suspended" : i % 9 === 0 ? "inactive" : "active";
    const day = Math.max(1, 25 - Math.floor(((i - featured.length) * 24) / (total - featured.length)));

    return {
      id: String(i + 1),
      name: `${first} ${last}`,
      email: `${first}.${last}@mypaydesk.com`.toLowerCase(),
      role,
      date: `Sep ${day}, 2026`,
      status,
    };
  });
}

export const registrations: Registration[] = buildRegistrations(registrationsTotal);