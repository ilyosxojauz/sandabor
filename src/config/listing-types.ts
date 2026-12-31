import { ArrowLeftRight, CalendarDays, SearchCheck, type LucideIcon } from "lucide-react";
import { routes } from "./navigation";

export type ListingType = "barter" | "request" | "rental";

export type ListingTypeOption = {
  type: ListingType;
  href: string;
  icon: LucideIcon;
};

export const listingTypeOptions: ListingTypeOption[] = [
  { type: "barter", href: routes.createBarter, icon: ArrowLeftRight },
  { type: "request", href: routes.createRequest, icon: SearchCheck },
  { type: "rental", href: routes.createRental, icon: CalendarDays },
];

export const createPageKeys: Record<ListingType, "createBarter" | "createRequest" | "createRental"> = {
  barter: "createBarter",
  request: "createRequest",
  rental: "createRental",
};
