import type { EntityId } from "./domain";

export type SearchTarget =
  | "PRODUCT"
  | "CATEGORY"
  | "BARTER_LISTING"
  | "RENTAL_LISTING"
  | "PRODUCT_REQUEST";

export type SearchQuery = {
  term: string;
  targets: SearchTarget[];
  locationId?: EntityId;
};
