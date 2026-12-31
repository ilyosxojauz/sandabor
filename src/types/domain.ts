/** Future domain contracts. Persistence and validation are added with each feature. */
export type EntityId = string;
export type ISODateTime = string;

export type ListingCapability = "BARTER" | "RENTAL";
export type RentalPeriod = "HOURLY" | "DAILY" | "WEEKLY" | "MONTHLY";
export type ListingStatus = "DRAFT" | "ACTIVE" | "PAUSED" | "CLOSED";
export type OfferStatus = "PENDING" | "ACCEPTED" | "DECLINED" | "WITHDRAWN";

export type Money = {
  amount: number;
  currency: "UZS";
};

export type User = {
  id: EntityId;
  displayName: string;
  avatarUrl?: string;
  locationId?: EntityId;
  createdAt: ISODateTime;
};

export type ProductCategory = {
  id: EntityId;
  nameUz: string;
  nameRu?: string;
  parentId?: EntityId;
};

export type Location = {
  id: EntityId;
  region: string;
  city?: string;
  district?: string;
  mahalla?: string;
  latitude?: number;
  longitude?: number;
};

export type Product = {
  id: EntityId;
  ownerId: EntityId;
  categoryId: EntityId;
  locationId: EntityId;
  kind: "PHYSICAL";
  title: string;
  description: string;
  imageUrls: string[];
  createdAt: ISODateTime;
};

export type RentalTerms = {
  period: RentalPeriod;
  fee: Money;
  refundableDeposit?: Money;
};

export type Listing = {
  id: EntityId;
  productId: EntityId;
  ownerId: EntityId;
  capabilities: ListingCapability[];
  status: ListingStatus;
  rentalTerms?: RentalTerms[];
  barterPreferences?: string;
  createdAt: ISODateTime;
};

export type ProductRequest = {
  id: EntityId;
  requesterId: EntityId;
  subject: "PHYSICAL_PRODUCT";
  categoryId?: EntityId;
  locationId: EntityId;
  title: string;
  description: string;
  acceptableFulfillment: ListingCapability[];
  createdAt: ISODateTime;
};

export type BarterOffer = {
  id: EntityId;
  target: { listingId: EntityId; requestId?: never } | { requestId: EntityId; listingId?: never };
  offererId: EntityId;
  offeredProductIds: EntityId[];
  status: OfferStatus;
  createdAt: ISODateTime;
};

export type RentalOffer = {
  id: EntityId;
  target: { requestId: EntityId; listingId?: never } | { listingId: EntityId; requestId?: never };
  productId: EntityId;
  offererId: EntityId;
  terms: RentalTerms;
  status: OfferStatus;
  createdAt: ISODateTime;
};

export type RentalBooking = {
  id: EntityId;
  listingId: EntityId;
  renterId: EntityId;
  startsAt: ISODateTime;
  endsAt: ISODateTime;
  agreedFee: Money;
  refundableDeposit?: Money;
  status: "REQUESTED" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
};

export type RentalAvailability = {
  id: EntityId;
  listingId: EntityId;
  startsAt: ISODateTime;
  endsAt: ISODateTime;
};

export type Favorite = {
  userId: EntityId;
  listingId: EntityId;
  createdAt: ISODateTime;
};

export type Conversation = {
  id: EntityId;
  participantIds: EntityId[];
  listingId?: EntityId;
  requestId?: EntityId;
  updatedAt: ISODateTime;
};

export type Notification = {
  id: EntityId;
  recipientId: EntityId;
  kind: "OFFER" | "MATCH" | "MESSAGE" | "RENTAL";
  readAt?: ISODateTime;
  createdAt: ISODateTime;
};

export type Match = {
  id: EntityId;
  listingId: EntityId;
  requestId: EntityId;
  score: number;
  createdAt: ISODateTime;
};
