import { FileText, Plug, SlidersHorizontal } from "lucide-react";


const base = "/owner/settings";

export const settingsTabs = [
  { key: "overview", label: "Overview", href: base },
  { key: "general", label: "General", href: `${base}/general` },
  { key: "policies", label: "Policies", href: `${base}/policies` },
  { key: "integrations", label: "Integrations", href: `${base}/integrations` },
] as const;
export type SettingsTab = (typeof settingsTabs)[number]["key"];

export const overviewItems = [
  { title: "General", href: settingsTabs[1].href, Icon: SlidersHorizontal, description: "General platform configuration and existing supported settings.", note: "Settings information is not available." },
  { title: "Policies", href: settingsTabs[2].href, Icon: FileText, description: "Platform policy information.", note: "Policy information is not available. Editing is restricted." },
  { title: "Integrations", href: settingsTabs[3].href, Icon: Plug, description: "Integration information and statuses.", note: "Integration information and statuses are not available." },
];

export const overviewAside = {
  title: "Access summary",
  items: [["Current view", "Read-only"], ["Edit permissions", "Not confirmed"], ["Policy editing", "Restricted"]],
  note: "Policy editing remains restricted until permission is confirmed.",
};

export const sections = {
  general: {
    heading: "Existing supported settings",
    Icon: SlidersHorizontal,
    emptyTitle: "Settings information is not available",
    emptyText: "General platform configuration and existing supported settings cannot be shown because the settings information is not available.",
    cardNote: "This does not indicate that no settings exist. No setting names or values have been confirmed.",
    footnote: "No configuration values are inferred from unavailable settings information.",
    aside: {
      title: "Settings availability",
      items: [["Configuration information", "Not available"], ["Current view", "Read-only"], ["Edit permissions", "Not confirmed"]],
      note: "No editable settings are shown while supported settings and edit permissions remain unconfirmed.",
    },
  },
  policies: {
    heading: "Policy information",
    Icon: FileText,
    emptyTitle: "Policy information is not available",
    emptyText: "Platform policies cannot be shown because policy information is not available. No policy content has been confirmed.",
    cardNote: "Policy editing remains restricted until permission is confirmed. No editable controls are available.",
    footnote: "Unavailable policy information does not indicate that no platform policies exist.",
    aside: {
      title: "Policy access",
      items: [["Policy information", "Not available"], ["Current view", "Read-only"], ["Policy editing", "Restricted · Permission unconfirmed"]],
      note: "Editing is restricted pending permission confirmation. Read-only access does not establish editing permission.",
    },
  },
  integrations: {
    heading: "Integration information and statuses",
    Icon: Plug,
    emptyTitle: "Integration information is not available",
    emptyText: "Integration details and statuses are not available. No providers, connections or operational statuses have been confirmed.",
    cardNote: "Unavailable information does not mean an integration is disconnected, failed or healthy.",
    footnote: "No integration status is inferred from unavailable information.",
    aside: {
      title: "Information availability",
      items: [["Integration information", "Not available"], ["Integration statuses", "Not available"], ["Access / edit permissions", "Read-only / Not confirmed"]],
      note: "No connection or editing actions are shown. Integration capabilities and edit permissions are unconfirmed.",
    },
  },
};
