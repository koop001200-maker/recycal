import type { Idea } from "@/lib/types";
import { ITEMS } from "./items";
import { IDEAS_5L } from "./ideas-5l";
import { IDEAS_300 } from "./ideas-300ml";
import { IDEAS_PIZZA } from "./ideas-pizza";
import { IDEAS_BAG } from "./ideas-bag";
import { IDEAS_CAN } from "./ideas-can";

export { ITEMS };
export const IDEAS: Idea[] = [...IDEAS_5L, ...IDEAS_PIZZA, ...IDEAS_300, ...IDEAS_BAG, ...IDEAS_CAN];
