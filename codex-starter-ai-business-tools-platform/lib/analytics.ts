"use client";

import type { EventLog } from "@/lib/types";

const STORAGE_KEY = "waste-diagnosis-lab-events";

export function readEvents(): EventLog[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as EventLog[]) : [];
  } catch {
    return [];
  }
}

export function writeEvent(event: Omit<EventLog, "id" | "createdAt">) {
  if (typeof window === "undefined") return;
  const nextEvent: EventLog = {
    ...event,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString()
  };
  const events = [nextEvent, ...readEvents()].slice(0, 300);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
}

export function exportEventsCsv(events: EventLog[]) {
  const header = ["id", "type", "toolSlug", "createdAt", "payload"];
  const rows = events.map((event) => [
    event.id,
    event.type,
    event.toolSlug ?? "",
    event.createdAt,
    JSON.stringify(event.payload).replaceAll('"', '""')
  ]);
  return [header, ...rows]
    .map((row) => row.map((cell) => `"${cell}"`).join(","))
    .join("\n");
}
