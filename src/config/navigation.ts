import {
  ArrowLeftRight,
  Bell,
  CalendarClock,
  CalendarDays,
  CircleHelp,
  Heart,
  House,
  Inbox,
  Info,
  LayoutGrid,
  MapPin,
  MessageCircle,
  Package,
  SearchCheck,
  Settings,
  Shuffle,
  UserRound,
  type LucideIcon,
} from "lucide-react";

export const routes = {
  home: "/",
  barter: "/barter",
  request: "/kerak",
  rental: "/ijara",
  nearby: "/nearby",
  categories: "/categories",
  myListings: "/my-listings",
  offers: "/offers",
  matches: "/matches",
  myRentals: "/my-rentals",
  favorites: "/favorites",
  messages: "/messages",
  notifications: "/notifications",
  profile: "/profile",
  settings: "/settings",
  help: "/help",
  about: "/about",
  login: "/login",
  createBarter: "/create/barter",
  createRequest: "/create/request",
  createRental: "/create/rental",
} as const;

export type NavKey =
  | "home"
  | "barter"
  | "request"
  | "rental"
  | "nearby"
  | "categories"
  | "myListings"
  | "offers"
  | "matches"
  | "myRentals"
  | "favorites"
  | "messages"
  | "notifications"
  | "profile"
  | "settings"
  | "help"
  | "about"
  | "login";

export type NavigationEntry = {
  key: NavKey;
  href: string;
  icon: LucideIcon;
};

export const primaryNavigation: NavigationEntry[] = [
  { key: "home", href: routes.home, icon: House },
  { key: "barter", href: routes.barter, icon: ArrowLeftRight },
  { key: "request", href: routes.request, icon: SearchCheck },
  { key: "rental", href: routes.rental, icon: CalendarDays },
  { key: "nearby", href: routes.nearby, icon: MapPin },
  { key: "categories", href: routes.categories, icon: LayoutGrid },
];

export const personalNavigation: NavigationEntry[] = [
  { key: "myListings", href: routes.myListings, icon: Package },
  { key: "offers", href: routes.offers, icon: Inbox },
  { key: "matches", href: routes.matches, icon: Shuffle },
  { key: "myRentals", href: routes.myRentals, icon: CalendarClock },
  { key: "favorites", href: routes.favorites, icon: Heart },
  { key: "messages", href: routes.messages, icon: MessageCircle },
  { key: "notifications", href: routes.notifications, icon: Bell },
];

export const secondaryNavigation: NavigationEntry[] = [
  { key: "help", href: routes.help, icon: CircleHelp },
  { key: "about", href: routes.about, icon: Info },
  { key: "settings", href: routes.settings, icon: Settings },
];

export const allNavigation = [
  ...primaryNavigation,
  ...personalNavigation,
  ...secondaryNavigation,
  { key: "profile", href: routes.profile, icon: UserRound },
  { key: "login", href: routes.login, icon: UserRound },
] satisfies NavigationEntry[];

export const pageBySlug: Record<string, NavKey> = Object.fromEntries(
  allNavigation.filter((item) => item.href !== routes.home).map((item) => [
    item.href.slice(1),
    item.key,
  ]),
);

export const legacyRedirects: Record<string, string> = {
  elonlar: routes.barter,
  kategoriyalar: routes.categories,
  "yaqin-atrofda": routes.nearby,
  "yordam-sorovlari": routes.request,
  saqlanganlar: routes.favorites,
  "mening-elonlarim": routes.myListings,
  "mening-sorovlarim": routes.myListings,
  xabarlar: routes.messages,
  bildirishnomalar: routes.notifications,
  "yordam-markazi": routes.help,
  "biz-haqimizda": routes.about,
  sozlamalar: routes.settings,
  profil: routes.profile,
  kirish: routes.login,
  "ehson-qilish": routes.home,
};
