import type { PoeItem } from "@/types";

export function formatItem(item: PoeItem): string {
  return `[${item.frameType}] ${item.name} (${item.baseType}) ilvl ${item.ilvl}`;
}
