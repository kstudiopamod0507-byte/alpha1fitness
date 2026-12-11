export type BuiltInRoute =
  | 'home'
  | 'trainers'
  | 'packages'
  | 'shop'
  | 'gallery'
  | 'map'
  | 'admin';

export type PageRoute = BuiltInRoute | `page:${string}`;

export type CustomPageCtaAction = 'none' | 'whatsapp' | 'join';

export interface CustomPageItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  content: string;
  highlights: string[];
  photoUrl: string;
  ctaText: string;
  ctaAction: CustomPageCtaAction;
  sortOrder: number;
  isPublic: boolean;
}

export interface SiteSettings {
  id: string;
  gymName: string;
  tagline: string;
  logoUrl: string;
  heroPhotoUrl: string;
  phone: string;
  whatsappNumber: string;
  fbUrl: string;
  fbFollowers: string;
  tiktokUrl: string;
  tiktokFollowers: string;
  mapLink: string;
  address: string;
  hours: string;
  accentColor: string;
  whiteColor: string;
  bgColor: string;
  themeMode: 'dark' | 'light';
  isPublic: boolean;
}

export interface PackageItem {
  id: string;
  name: string;
  price: number;
  billingCycle: string;
  description: string;
  features: string[];
  featured: boolean;
  sortOrder: number;
  isPublic: boolean;
}

export interface TrainerItem {
  id: string;
  name: string;
  role: string;
  experience: string;
  bio: string;
  photoUrl: string;
  sortOrder: number;
  isPublic: boolean;
}

export interface ShopItem {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  photoUrl: string;
  inStock: boolean;
  sortOrder: number;
  isPublic: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  photoUrl: string;
  sortOrder: number;
  isPublic: boolean;
}
