export interface PoeItem {
  id: string;
  name: string;
  baseType: string;
  frameType: FrameType;
  ilvl: number;
  identified: boolean;
}

export type FrameType =
  | "normal"
  | "magic"
  | "rare"
  | "unique"
  | "gem"
  | "currency"
  | "divination_card";
