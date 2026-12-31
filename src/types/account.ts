import type { User } from "./domain";

export type AccountPreview = Pick<User, "displayName" | "avatarUrl">;
