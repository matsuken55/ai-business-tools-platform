import initialTools from "@/config/initial-tools.json";
import type { ToolDefinition } from "@/lib/types";

export const tools = (initialTools as ToolDefinition[]).sort(
  (a, b) => (a.priority ?? 999) - (b.priority ?? 999)
);

export function getToolBySlug(slug: string) {
  return tools.find((tool) => tool.slug === slug);
}

export function getCategories() {
  return Array.from(new Set(tools.map((tool) => tool.category)));
}

export function getFeaturedTools() {
  return tools.filter((tool) => tool.featured).slice(0, 6);
}
