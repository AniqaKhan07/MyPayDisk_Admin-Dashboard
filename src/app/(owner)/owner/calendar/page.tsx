import type { Metadata } from "next";
import { PlatformCalendar } from "@/components/owner/calendar/PlatformCalendar";

export const metadata: Metadata = { title: "Calendar" };

/** Figma "Platform Calendar" (57:543) and "Platform Calendar — Empty Week" (57:231). */
export default function CalendarPage() {
  return <PlatformCalendar />;
}
