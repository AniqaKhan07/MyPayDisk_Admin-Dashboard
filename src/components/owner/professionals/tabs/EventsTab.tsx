"use client";

import { Clock3, DollarSign, MapPin, Pause, Play, Plus, Users, Video } from "lucide-react";
import { plans } from "@/components/owner/professionals/professionals-data";
import { useProfessional } from "@/components/owner/professionals/ProfessionalDetail";
import { EmptyRows, FieldRows, actionClass, primaryClass } from "@/components/owner/professionals/ui";
import { Panel, cardClassName } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import { showToast } from "@/components/owner/shared/Toast";
import { formatUsd } from "@/lib/currency";
import { toSlug } from "@/lib/slug";

/** Figma "Professional Details — Events" (57:6346): one card per event type + shared settings. */
export function EventsTab() {
  const { record, stats, toggleService, openEdit } = useProfessional();
  const bookingsFor = (service: string) => stats.sessions.filter((event) => event.service === service && event.status !== "Cancelled").length;
  const limit = plans[record.plan].eventTypes;
  const activeCount = record.services.filter((service) => service.active).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[22px] leading-[1.45] font-semibold text-foreground">Event types</h2>
          <p className="text-xs leading-[1.45] text-muted-foreground">
            Bookable services on {record.name}&apos;s public page · {activeCount} of {limit} active event types used on the {record.plan} plan.
          </p>
        </div>
        <button type="button" onClick={openEdit} className={actionClass}>
          <Plus className="size-4" aria-hidden />
          Edit services &amp; rates
        </button>
      </div>

      {record.services.length === 0 ? (
        <section className={cardClassName}>
          <EmptyRows
            title="No event types yet"
            description="This professional hasn't published any services. Add one on their behalf or wait for onboarding to finish."
            action={
              <button type="button" onClick={openEdit} className={primaryClass}>
                <Plus className="size-4" aria-hidden />
                Add a service
              </button>
            }
          />
        </section>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {record.services.map((service) => {
            const ModeIcon = service.mode === "In person" ? MapPin : Video;
            const blocked = !service.active && activeCount >= limit;
            return (
              <article key={service.name} className={`flex flex-col gap-4 p-5 ${cardClassName} ${service.active ? "" : "opacity-80"}`}>
                <div className="flex items-center justify-between">
                  <span className="flex size-[38px] items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <ModeIcon className="size-[18px]" aria-hidden />
                  </span>
                  <StatusPill tone={service.active ? "lavender" : "neutral"}>{service.active ? "Active" : "Paused"}</StatusPill>
                </div>
                <div>
                  <h3 className="text-[17px] leading-[1.45] font-semibold text-foreground">{service.name}</h3>
                  <p className="text-[12px] leading-[1.45] text-muted-foreground">
                    {service.mode === "In person" ? `In-person session at ${record.location}` : "Online session with an auto-generated meeting link"} · {record.specialty}
                  </p>
                </div>
                <ul className="grid grid-cols-2 gap-x-3 gap-y-2.5 rounded-xl bg-surface/70 p-3 text-[12px] leading-[1.45] text-foreground">
                  <li className="flex items-center gap-1.5">
                    <Clock3 className="size-3.5 text-muted-foreground" aria-hidden />
                    {service.duration} min
                  </li>
                  <li className="flex items-center gap-1.5">
                    <DollarSign className="size-3.5 text-muted-foreground" aria-hidden />
                    {service.price === 0 ? "Free" : formatUsd(service.price)}
                  </li>
                  <li className="flex items-center gap-1.5">
                    <ModeIcon className="size-3.5 text-muted-foreground" aria-hidden />
                    {service.mode}
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Users className="size-3.5 text-muted-foreground" aria-hidden />
                    {bookingsFor(service.name)} on calendar
                  </li>
                </ul>
                <p className="truncate font-mono text-[11px] text-primary">
                  mypaydesk.com/book/{record.slug}/{toSlug(service.name)}
                </p>
                <button
                  type="button"
                  disabled={blocked}
                  title={blocked ? `The ${record.plan} plan allows ${limit} active event types` : undefined}
                  onClick={() => {
                    toggleService(record.id, service.name);
                    showToast(`${service.name} ${service.active ? "paused — hidden from the booking page" : "resumed — bookable again"}`, service.active ? "info" : "success");
                  }}
                  className={`mt-auto self-start ${actionClass}`}
                >
                  {service.active ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
                  {service.active ? "Pause event" : "Resume event"}
                </button>
              </article>
            );
          })}
        </div>
      )}

      <Panel title="Shared booking settings" aside={{ label: "Applies to every event type" }}>
        <div className="grid md:grid-cols-2">
          <FieldRows
            rows={[
              { label: "Minimum notice", value: "12 hours before start" },
              { label: "Buffer between sessions", value: "15 minutes" },
            ]}
          />
          <FieldRows
            rows={[
              { label: "Cancellation policy", value: "Free up to 24 hours before" },
              { label: "Payment collection", value: "Charged at booking · USD" },
            ]}
          />
        </div>
      </Panel>
    </div>
  );
}
