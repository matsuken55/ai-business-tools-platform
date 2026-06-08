"use client";

import { FREE_DAILY_DIAGNOSIS_LIMIT } from "@/lib/limits";

const USAGE_KEY = "waste-diagnosis-lab-free-usage";

type FreeUsage = {
  date: string;
  count: number;
};

export function getTodayKey() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });
}

export function readFreeUsage(): FreeUsage {
  if (typeof window === "undefined") return { date: getTodayKey(), count: 0 };
  try {
    const usage = JSON.parse(window.localStorage.getItem(USAGE_KEY) ?? "null") as FreeUsage | null;
    if (!usage || usage.date !== getTodayKey()) {
      return { date: getTodayKey(), count: 0 };
    }
    return usage;
  } catch {
    return { date: getTodayKey(), count: 0 };
  }
}

export function recordFreeDiagnosis() {
  if (typeof window === "undefined") return;
  const usage = readFreeUsage();
  window.localStorage.setItem(
    USAGE_KEY,
    JSON.stringify({ date: usage.date, count: usage.count + 1 })
  );
}

export function hasFreeDiagnosisRemaining() {
  return readFreeUsage().count < FREE_DAILY_DIAGNOSIS_LIMIT;
}
