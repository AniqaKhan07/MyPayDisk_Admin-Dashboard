"use client";

import Link from "next/link";
import { Ban } from "lucide-react";
import type { CalendarEvent } from "@/components/owner/calendar/calendar-data";
import { blockStyle, formatTime, statusStyles } from "@/components/owner/calendar/calendar-utils";

interface EventCardProps {
  event: CalendarEvent;
  selected: boolean;
  onSelect: (id: string) => void;
  /** Wider layout for the Day view. */
  roomy?: boolean;
  style?: React.CSSProperties;
}

/**
 * Figma "Platform appointment" (57:770): 105×84 card with time · status, service, professional,
 * client and a booking details link. The whole card selects the event; the link opens the booking.
 */
export function EventCard({ event, selected, onSelect, roomy = false, style }: EventCardProps) {
  const isBlock = event.kind === "block";
  const tone = isBlock ? blockStyle : statusStyles[event.status].card;
  const compact = event.duration < 45;
  const label = isBlock
    ? `${event.id}, time blocked for ${event.professional}, ${formatTime(event.start)}`
    : `${event.id}, ${event.service} with ${event.professional} and ${event.client}, ${formatTime(event.start)}, ${event.status}`;

  return (
    <article
      style={style}
      className={`group absolute overflow-hidden rounded-lg border-l-[3px] px-2 py-1.5 text-left shadow-[0_1px_2px_rgb(76_29_149/0.06)] transition ${tone} ${
        selected ? "z-10 ring-2 ring-primary ring-offset-1" : "hover:z-10 hover:shadow-card"
      }`}
    >
      <button
        type="button"
        aria-label={label}
        aria-pressed={selected}
        onClick={() => onSelect(event.id)}
        className="absolute inset-0 rounded-lg focus-visible:outline-2 focus-visible:outline-primary"
      />
      <p className="pointer-events-none truncate text-[9px] leading-[1.35] font-semibold tracking-wide uppercase opacity-90">
        {formatTime(event.start)} · {isBlock ? "Blocked" : event.status}
      </p>
      {isBlock ? (
        <>
          <p className="pointer-events-none mt-0.5 flex items-center gap-1 truncate text-[11px] leading-[1.3] font-semibold text-foreground">
            <Ban className="size-3 shrink-0" aria-hidden />
            {event.note || "Unavailable"}
          </p>
          {!compact && <p className="pointer-events-none truncate text-[10px] leading-[1.35] text-[#4b5468]">{event.professional}</p>}
        </>
      ) : (
        <>
          <p
            className={`pointer-events-none mt-0.5 truncate text-[11px] leading-[1.3] font-semibold text-foreground ${
              event.status === "Cancelled" ? "line-through decoration-1 opacity-70" : ""
            }`}
          >
            {event.service}
          </p>
          {!compact && (
            <>
              <p className="pointer-events-none truncate text-[10px] leading-[1.35] text-[#4b5468]">{event.professional}</p>
              <p className="pointer-events-none truncate text-[10px] leading-[1.35] text-muted-foreground">
                {roomy ? `Client · ${event.client}` : event.client}
              </p>
            </>
          )}
          {!compact && event.duration >= 60 && (
            <Link
              href={`/owner/bookings/${event.id}`}
              className="relative mt-0.5 inline-block text-[9px] leading-[1.35] font-semibold text-primary hover:underline"
            >
              View booking
            </Link>
          )}
        </>
      )}
    </article>
  );
}
