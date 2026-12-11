import {
  GalleryItem,
  PackageItem,
  ShopItem,
  SiteSettings,
  TrainerItem,
} from '../types';

export const LEGACY_ASSET_HERO_GYM = '/src/assets/images/hero_alpha_gym_1796488100964.jpg';
export const ASSET_HERO_GYM = '/src/assets/images/hero_barbell_lifter_1796902426541.jpg';
export const ASSET_TRAINER_LEAD = '/src/assets/images/trainer_lead_coach_1796488101663.jpg';
export const ASSET_TRAINER_CONDITIONING = '/src/assets/images/trainer_conditioning_coach_1796488103571.jpg';
export const ASSET_SHOP_WHEY = '/src/assets/images/shop_whey_protein_1796488101901.jpg';
export const ASSET_SHOP_GEAR = '/src/assets/images/shop_lifting_gear_1796488103639.jpg';
export const ASSET_GALLERY_FLOOR = '/src/assets/images/gallery_training_floor_1796488102799.jpg';

export const FIELD_LIMITS = {
  gymName: 80,
  tagline: 160,
  photoUrl: 200000,
  phone: 30,
  whatsappNumber: 30,
  socialUrl: 500,
  followers: 30,
  mapLink: 1000,
  address: 200,
  hours: 120,
  packageName: 80,
  billingCycle: 40,
  packageDesc: 240,
  featureText: 100,
  maxFeatures: 8,
  trainerName: 80,
  trainerRole: 80,
  trainerExp: 60,
  trainerBio: 300,
  shopName: 100,
  category: 60,
  shopDesc: 300,
  galleryTitle: 100,
  pageTitle: 60,
  pageSlug: 60,
  pageSubtitle: 60,
  pageSummary: 240,
  pageContent: 3000,
  pageCtaText: 50,
  maxPageHighlights: 12,
} as const;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 'main',
  gymName: 'ALPHA 1 FITNESS',
  tagline: 'MORATUWA | OPEN 5 AM - 10:30 PM',
  logoUrl: '',
  heroPhotoUrl: ASSET_HERO_GYM,
  phone: '+94 77 482 1900',
  whatsappNumber: '94774821900',
  fbUrl: 'https://facebook.com',
  fbFollowers: '24.8K',
  tiktokUrl: 'https://tiktok.com',
  tiktokFollowers: '41.2K',
  mapLink: 'https://maps.google.com/?q=Moratuwa+Sri+Lanka',
  address: 'Moratuwa, Sri Lanka',
  hours: 'Open 7 Days: 5:00 AM – 10:30 PM',
  accentColor: '#DC2626',
  whiteColor: '#FFFFFF',
  bgColor: '#09090B',
  themeMode: 'dark',
  isPublic: true,
};

export const DEFAULT_PACKAGES: PackageItem[] = [
  {
    id: 'pkg-standard',
    name: 'Standard',
    price: 7500,
    billingCycle: 'Monthly',
    description: 'Full gym & cardio access.',
    features: [
      'Full gym floor access',
      'Weights & cardio zone',
      'Body checkup on day 1',
      'Lockers & showers',
    ],
    featured: false,
    sortOrder: 1,
    isPublic: true,
  },
  {
    id: 'pkg-alpha-pro',
    name: 'Pro Coaching',
    price: 16500,
    billingCycle: 'Monthly',
    description: 'Gym access + personal workout & meal plan.',
    features: [
      'Full gym access',
      'Custom workout plan',
      'Meal & diet guide',
      'Weekly coach check-in',
    ],
    featured: true,
    sortOrder: 2,
    isPublic: true,
  },
  {
    id: 'pkg-annual-elite',
    name: 'Annual VIP',
    price: 78000,
    billingCycle: 'Yearly',
    description: '12 months full access + private coaching.',
    features: [
      '1 year unlimited access',
      '4 private coach sessions',
      '10% off Alpha Shop',
      '2 monthly guest passes',
    ],
    featured: false,
    sortOrder: 3,
    isPublic: true,
  },
];

export const DEFAULT_TRAINERS: TrainerItem[] = [
  {
    id: 'trainer-kasun',
    name: 'Kasun Jayawardena',
    role: 'Head Strength Coach',
    experience: '9 Years Experience',
    bio: 'Muscle gain, powerlifting, and strength training.',
    photoUrl: ASSET_TRAINER_LEAD,
    sortOrder: 1,
    isPublic: true,
  },
  {
    id: 'trainer-shenali',
    name: 'Shenali Perera',
    role: 'Fitness & Fat-Loss Coach',
    experience: '7 Years Experience',
    bio: 'Weight loss, HIIT conditioning, and toning.',
    photoUrl: ASSET_TRAINER_CONDITIONING,
    sortOrder: 2,
    isPublic: true,
  },
];

export const DEFAULT_SHOP_ITEMS: ShopItem[] = [
  {
    id: 'shop-whey-isolate',
    name: 'Alpha Whey Isolate (2.2 kg)',
    category: 'Supplements',
    price: 24500,
    description: '27g fast-absorbing protein per scoop.',
    photoUrl: ASSET_SHOP_WHEY,
    inStock: true,
    sortOrder: 1,
    isPublic: true,
  },
  {
    id: 'shop-lifting-belt',
    name: 'Pro Belt & Wrist Wraps',
    category: 'Gear',
    price: 12800,
    description: 'Heavy-duty leather belt + red wrist wraps.',
    photoUrl: ASSET_SHOP_GEAR,
    inStock: true,
    sortOrder: 2,
    isPublic: true,
  },
];

export const DEFAULT_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gallery-main-floor',
    title: 'Main Gym Floor',
    category: 'Gym',
    photoUrl: ASSET_HERO_GYM,
    sortOrder: 1,
    isPublic: true,
  },
  {
    id: 'gallery-turf-lane',
    title: 'Turf & Dumbbell Zone',
    category: 'Equipment',
    photoUrl: ASSET_GALLERY_FLOOR,
    sortOrder: 2,
    isPublic: true,
  },
];
