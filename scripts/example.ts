import type { PoeItem } from "@/types";
import { formatItem } from "@/lib";

const item: PoeItem = {
  id: "abc123",
  name: "Headhunter",
  baseType: "Leather Belt",
  frameType: "unique",
  ilvl: 84,
  identified: true,
};

console.log(formatItem(item));
