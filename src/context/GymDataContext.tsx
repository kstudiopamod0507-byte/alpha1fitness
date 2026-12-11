import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import {
  applySiteThemeColors,
  formatHoursSchedule,
  normalizeHexColor,
  parseHoursSchedule,
} from '../utils/theme';
import {
  ASSET_HERO_GYM,
  DEFAULT_GALLERY_ITEMS,
  DEFAULT_PACKAGES,
  DEFAULT_SHOP_ITEMS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TRAINERS,
  FIELD_LIMITS,
  LEGACY_ASSET_HERO_GYM,
} from '../data/defaults';
import {
  CustomPageCtaAction,
  CustomPageItem,
  GalleryItem,
  PackageItem,
  PageRoute,
  ShopItem,
  SiteSettings,
  TrainerItem,
} from '../types';

export interface NavPageItem {
  route: PageRoute;
  label: string;
}

export function isCustomPagePopulated(page: CustomPageItem): boolean {
  if (!page.isPublic) return false;
  if (!page.title.trim()) return false;
  const hasBody = Boolean(
    page.summary.trim() ||
      page.content.trim() ||
      page.photoUrl.trim() ||
      page.highlights.some((h) => h.trim().length > 0),
  );
  return hasBody;
}

interface GymDataContextValue {
  settings: SiteSettings;
  packages: PackageItem[];
  trainers: TrainerItem[];
  shopItems: ShopItem[];
  galleryItems: GalleryItem[];
  customPages: CustomPageItem[];
  visibleCustomPages: CustomPageItem[];
  hasPackages: boolean;
  hasTrainers: boolean;
  hasShop: boolean;
  hasGallery: boolean;
  hasMap: boolean;
  visibleNavItems: NavPageItem[];
  loading: boolean;
  resetDefaultsToLocal: () => Promise<void>;
  saveSiteSettings: (data: Omit<SiteSettings, 'id' | 'isPublic'>) => Promise<void>;
  savePackage: (pkg: Omit<PackageItem, 'isPublic'>) => Promise<void>;
  deletePackage: (id: string) => Promise<void>;
  saveTrainer: (trainer: Omit<TrainerItem, 'isPublic'>) => Promise<void>;
  deleteTrainer: (id: string) => Promise<void>;
  saveShopItem: (item: Omit<ShopItem, 'isPublic'>) => Promise<void>;
  deleteShopItem: (id: string) => Promise<void>;
  saveGalleryItem: (item: Omit<GalleryItem, 'isPublic'>) => Promise<void>;
  deleteGalleryItem: (id: string) => Promise<void>;
  saveCustomPage: (page: Omit<CustomPageItem, 'isPublic'>) => Promise<void>;
  deleteCustomPage: (id: string) => Promise<void>;
}

const GymDataContext = createContext<GymDataContextValue | null>(null);

function sanitizeId(raw: string, prefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  if (cleaned.length > 0) return cleaned;
  return `${prefix}-${Date.now()}`;
}

function sanitizeSlug(raw: string, fallback: string): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, FIELD_LIMITS.pageSlug);
  const reserved = new Set(['home', 'trainers', 'packages', 'shop', 'gallery', 'map', 'admin']);
  if (!cleaned || reserved.has(cleaned)) {
    return `${cleaned || fallback}-page`;
  }
  return cleaned;
}

function clampStr(val: string, max: number): string {
  return val.trim().slice(0, max);
}

function normalizeCtaAction(val: unknown): CustomPageCtaAction {
  if (val === 'whatsapp' || val === 'join') return val;
  return 'none';
}

const HERO_REVISION = 'clean-barbell-v3';

export function GymDataProvider({ children }: { children: React.ReactNode }) {
  const [remoteSettings, setRemoteSettings] = useState<SiteSettings | null>(null);
  const [remotePackages, setRemotePackages] = useState<PackageItem[] | null>(null);
  const [remoteTrainers, setRemoteTrainers] = useState<TrainerItem[] | null>(null);
  const [remoteShopItems, setRemoteShopItems] = useState<ShopItem[] | null>(null);
  const [remoteGalleryItems, setRemoteGalleryItems] = useState<GalleryItem[] | null>(null);
  const [remoteCustomPages, setRemoteCustomPages] = useState<CustomPageItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const settingsQuery = query(collection(db, 'settings'), limit(5));
    const packagesQuery = query(collection(db, 'packages'), limit(50));
    const trainersQuery = query(collection(db, 'trainers'), limit(50));
    const shopQuery = query(collection(db, 'shopItems'), limit(50));
    const galleryQuery = query(collection(db, 'galleryItems'), limit(50));
    const customPagesQuery = query(collection(db, 'customPages'), limit(30));

    const unsubSettings = onSnapshot(
      settingsQuery,
      (snap) => {
        if (!snap.empty) {
          const mainDoc = snap.docs.find((d) => d.id === 'main') ?? snap.docs[0];
          const data = mainDoc.data();
          const isCurrentHeroRevision = data.heroRevision === HERO_REVISION;
          const rawTagline = typeof data.tagline === 'string' ? data.tagline : '';
          const hasLegacyNameOrDefault =
            !rawTagline ||
            rawTagline.toLowerCase().includes('shehan') ||
            rawTagline.toLowerCase().includes('suraweera') ||
            rawTagline === 'Train hard. Build real strength. Join today.' ||
            rawTagline === 'Heavy Iron. Heavy Results. Join ALPHA 1 Fitness today.';
          const resolvedTagline =
            !isCurrentHeroRevision || hasLegacyNameOrDefault
              ? DEFAULT_SITE_SETTINGS.tagline
              : rawTagline;
          const rawHeroPhoto = typeof data.heroPhotoUrl === 'string' ? data.heroPhotoUrl : '';
          const resolvedHeroPhoto =
            !isCurrentHeroRevision || !rawHeroPhoto || rawHeroPhoto === LEGACY_ASSET_HERO_GYM
              ? ASSET_HERO_GYM
              : rawHeroPhoto;
          const resolvedThemeMode = !isCurrentHeroRevision
            ? 'dark'
            : data.themeMode === 'light'
              ? 'light'
              : 'dark';
          const rawHours = typeof data.hours === 'string' ? data.hours.trim() : '';
          const resolvedHours =
            !rawHours || /sun:|mon–sat:|mon-sat:/i.test(rawHours)
              ? formatHoursSchedule(parseHoursSchedule(rawHours || DEFAULT_SITE_SETTINGS.hours))
              : rawHours;
          setRemoteSettings({
            id: mainDoc.id,
            gymName: String(data.gymName ?? DEFAULT_SITE_SETTINGS.gymName),
            tagline: resolvedTagline,
            logoUrl: String(data.logoUrl ?? ''),
            heroPhotoUrl: resolvedHeroPhoto,
            phone: String(data.phone ?? DEFAULT_SITE_SETTINGS.phone),
            whatsappNumber: String(data.whatsappNumber ?? DEFAULT_SITE_SETTINGS.whatsappNumber),
            fbUrl: String(data.fbUrl ?? DEFAULT_SITE_SETTINGS.fbUrl),
            fbFollowers: String(data.fbFollowers ?? DEFAULT_SITE_SETTINGS.fbFollowers),
            tiktokUrl: String(data.tiktokUrl ?? DEFAULT_SITE_SETTINGS.tiktokUrl),
            tiktokFollowers: String(data.tiktokFollowers ?? DEFAULT_SITE_SETTINGS.tiktokFollowers),
            mapLink: String(data.mapLink ?? ''),
            address: String(data.address ?? ''),
            hours: resolvedHours,
            accentColor: normalizeHexColor(
              typeof data.accentColor === 'string' ? data.accentColor : undefined,
              DEFAULT_SITE_SETTINGS.accentColor,
            ),
            whiteColor: normalizeHexColor(
              typeof data.whiteColor === 'string' ? data.whiteColor : undefined,
              DEFAULT_SITE_SETTINGS.whiteColor,
            ),
            bgColor: normalizeHexColor(
              typeof data.bgColor === 'string' ? data.bgColor : undefined,
              DEFAULT_SITE_SETTINGS.bgColor,
            ),
            themeMode: resolvedThemeMode,
            isPublic: Boolean(data.isPublic ?? true),
          });
        } else {
          setRemoteSettings(null);
        }
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'settings');
      },
    );

    const unsubPackages = onSnapshot(
      packagesQuery,
      (snap) => {
        const list: PackageItem[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: String(data.name ?? ''),
              price: Number(data.price ?? 0),
              billingCycle: String(data.billingCycle ?? 'Monthly'),
              description: String(data.description ?? ''),
              features: Array.isArray(data.features)
                ? data.features.map((f) => String(f)).slice(0, FIELD_LIMITS.maxFeatures)
                : [],
              featured: Boolean(data.featured),
              sortOrder: Number(data.sortOrder ?? 0),
              isPublic: Boolean(data.isPublic ?? true),
            };
          })
          .sort((a, b) => a.sortOrder - b.sortOrder);
        setRemotePackages(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'packages');
      },
    );

    const unsubTrainers = onSnapshot(
      trainersQuery,
      (snap) => {
        const list: TrainerItem[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: String(data.name ?? ''),
              role: String(data.role ?? ''),
              experience: String(data.experience ?? ''),
              bio: String(data.bio ?? ''),
              photoUrl: String(data.photoUrl ?? ''),
              sortOrder: Number(data.sortOrder ?? 0),
              isPublic: Boolean(data.isPublic ?? true),
            };
          })
          .sort((a, b) => a.sortOrder - b.sortOrder);
        setRemoteTrainers(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'trainers');
      },
    );

    const unsubShop = onSnapshot(
      shopQuery,
      (snap) => {
        const list: ShopItem[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: String(data.name ?? ''),
              category: String(data.category ?? 'General'),
              price: Number(data.price ?? 0),
              description: String(data.description ?? ''),
              photoUrl: String(data.photoUrl ?? ''),
              inStock: Boolean(data.inStock ?? true),
              sortOrder: Number(data.sortOrder ?? 0),
              isPublic: Boolean(data.isPublic ?? true),
            };
          })
          .sort((a, b) => a.sortOrder - b.sortOrder);
        setRemoteShopItems(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'shopItems');
      },
    );

    const unsubGallery = onSnapshot(
      galleryQuery,
      (snap) => {
        const list: GalleryItem[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data.title ?? ''),
              category: String(data.category ?? 'Facility'),
              photoUrl: String(data.photoUrl ?? ''),
              sortOrder: Number(data.sortOrder ?? 0),
              isPublic: Boolean(data.isPublic ?? true),
            };
          })
          .sort((a, b) => a.sortOrder - b.sortOrder);
        setRemoteGalleryItems(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'galleryItems');
      },
    );

    const unsubCustomPages = onSnapshot(
      customPagesQuery,
      (snap) => {
        const list: CustomPageItem[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              slug: String(data.slug ?? d.id),
              title: String(data.title ?? ''),
              subtitle: String(data.subtitle ?? ''),
              summary: String(data.summary ?? ''),
              content: String(data.content ?? ''),
              highlights: Array.isArray(data.highlights)
                ? data.highlights
                    .map((h) => String(h))
                    .filter((h) => h.trim().length > 0)
                    .slice(0, FIELD_LIMITS.maxPageHighlights)
                : [],
              photoUrl: String(data.photoUrl ?? ''),
              ctaText: String(data.ctaText ?? ''),
              ctaAction: normalizeCtaAction(data.ctaAction),
              sortOrder: Number(data.sortOrder ?? 0),
              isPublic: Boolean(data.isPublic ?? true),
            };
          })
          .sort((a, b) => a.sortOrder - b.sortOrder);
        setRemoteCustomPages(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'customPages');
      },
    );

    return () => {
      unsubSettings();
      unsubPackages();
      unsubTrainers();
      unsubShop();
      unsubGallery();
      unsubCustomPages();
    };
  }, []);

  const hasRemoteSettings = remoteSettings !== null;

  const settings = useMemo(
    () => remoteSettings ?? DEFAULT_SITE_SETTINGS,
    [remoteSettings],
  );

  useEffect(() => {
    applySiteThemeColors(settings);
  }, [settings]);

  const packages = useMemo(() => {
    if (remotePackages && remotePackages.length > 0) return remotePackages;
    if (hasRemoteSettings && remotePackages !== null) return remotePackages;
    return DEFAULT_PACKAGES;
  }, [hasRemoteSettings, remotePackages]);

  const trainers = useMemo(() => {
    if (remoteTrainers && remoteTrainers.length > 0) return remoteTrainers;
    if (hasRemoteSettings && remoteTrainers !== null) return remoteTrainers;
    return DEFAULT_TRAINERS;
  }, [hasRemoteSettings, remoteTrainers]);

  const shopItems = useMemo(() => {
    if (remoteShopItems && remoteShopItems.length > 0) return remoteShopItems;
    if (hasRemoteSettings && remoteShopItems !== null) return remoteShopItems;
    return DEFAULT_SHOP_ITEMS;
  }, [hasRemoteSettings, remoteShopItems]);

  const galleryItems = useMemo(() => {
    if (remoteGalleryItems && remoteGalleryItems.length > 0) return remoteGalleryItems;
    if (hasRemoteSettings && remoteGalleryItems !== null) return remoteGalleryItems;
    return DEFAULT_GALLERY_ITEMS;
  }, [hasRemoteSettings, remoteGalleryItems]);

  const customPages = remoteCustomPages;

  const visibleCustomPages = useMemo(
    () => customPages.filter(isCustomPagePopulated),
    [customPages],
  );

  const hasPackages = packages.length > 0;
  const hasTrainers = trainers.length > 0;
  const hasShop = shopItems.length > 0;
  const hasGallery = galleryItems.length > 0;
  const hasMap = Boolean(settings.mapLink.trim() || settings.address.trim());

  const visibleNavItems = useMemo<NavPageItem[]>(() => {
    const items: NavPageItem[] = [{ route: 'home', label: 'Home' }];
    if (hasTrainers) items.push({ route: 'trainers', label: 'Trainers' });
    if (hasPackages) items.push({ route: 'packages', label: 'Packages' });
    if (hasShop) items.push({ route: 'shop', label: 'Shop' });
    if (hasGallery) items.push({ route: 'gallery', label: 'Gallery' });
    if (hasMap) items.push({ route: 'map', label: 'Map' });
    visibleCustomPages.forEach((p) => {
      items.push({ route: `page:${p.slug}`, label: p.title });
    });
    return items;
  }, [hasGallery, hasMap, hasPackages, hasShop, hasTrainers, visibleCustomPages]);

  const seedDefaultsToFirebase = useCallback(async (excludeId?: string) => {
    try {
      const batch = writeBatch(db);
      const ts = serverTimestamp();

      batch.set(doc(db, 'settings', 'main'), {
        gymName: clampStr(DEFAULT_SITE_SETTINGS.gymName, FIELD_LIMITS.gymName),
        tagline: clampStr(DEFAULT_SITE_SETTINGS.tagline, FIELD_LIMITS.tagline),
        logoUrl: clampStr(DEFAULT_SITE_SETTINGS.logoUrl, FIELD_LIMITS.photoUrl),
        heroPhotoUrl: clampStr(DEFAULT_SITE_SETTINGS.heroPhotoUrl, FIELD_LIMITS.photoUrl),
        phone: clampStr(DEFAULT_SITE_SETTINGS.phone, FIELD_LIMITS.phone),
        whatsappNumber: clampStr(
          DEFAULT_SITE_SETTINGS.whatsappNumber,
          FIELD_LIMITS.whatsappNumber,
        ),
        fbUrl: clampStr(DEFAULT_SITE_SETTINGS.fbUrl, FIELD_LIMITS.socialUrl),
        fbFollowers: clampStr(DEFAULT_SITE_SETTINGS.fbFollowers, FIELD_LIMITS.followers),
        tiktokUrl: clampStr(DEFAULT_SITE_SETTINGS.tiktokUrl, FIELD_LIMITS.socialUrl),
        tiktokFollowers: clampStr(
          DEFAULT_SITE_SETTINGS.tiktokFollowers,
          FIELD_LIMITS.followers,
        ),
        mapLink: clampStr(DEFAULT_SITE_SETTINGS.mapLink, FIELD_LIMITS.mapLink),
        address: clampStr(DEFAULT_SITE_SETTINGS.address, FIELD_LIMITS.address),
        hours: clampStr(DEFAULT_SITE_SETTINGS.hours, FIELD_LIMITS.hours),
        accentColor: DEFAULT_SITE_SETTINGS.accentColor,
        whiteColor: DEFAULT_SITE_SETTINGS.whiteColor,
        bgColor: DEFAULT_SITE_SETTINGS.bgColor,
        themeMode: DEFAULT_SITE_SETTINGS.themeMode,
        heroRevision: HERO_REVISION,
        isPublic: true,
        createdAt: ts,
        updatedAt: ts,
      });

      DEFAULT_PACKAGES.filter((p) => p.id !== excludeId).forEach((pkg) => {
        batch.set(doc(db, 'packages', pkg.id), {
          name: pkg.name,
          price: pkg.price,
          billingCycle: pkg.billingCycle,
          description: pkg.description,
          features: pkg.features,
          featured: pkg.featured,
          sortOrder: pkg.sortOrder,
          isPublic: true,
          createdAt: ts,
          updatedAt: ts,
        });
      });

      DEFAULT_TRAINERS.filter((t) => t.id !== excludeId).forEach((trainer) => {
        batch.set(doc(db, 'trainers', trainer.id), {
          name: trainer.name,
          role: trainer.role,
          experience: trainer.experience,
          bio: trainer.bio,
          photoUrl: trainer.photoUrl,
          sortOrder: trainer.sortOrder,
          isPublic: true,
          createdAt: ts,
          updatedAt: ts,
        });
      });

      DEFAULT_SHOP_ITEMS.filter((s) => s.id !== excludeId).forEach((item) => {
        batch.set(doc(db, 'shopItems', item.id), {
          name: item.name,
          category: item.category,
          price: item.price,
          description: item.description,
          photoUrl: item.photoUrl,
          inStock: item.inStock,
          sortOrder: item.sortOrder,
          isPublic: true,
          createdAt: ts,
          updatedAt: ts,
        });
      });

      DEFAULT_GALLERY_ITEMS.filter((g) => g.id !== excludeId).forEach((photo) => {
        batch.set(doc(db, 'galleryItems', photo.id), {
          title: photo.title,
          category: photo.category,
          photoUrl: photo.photoUrl,
          sortOrder: photo.sortOrder,
          isPublic: true,
          createdAt: ts,
          updatedAt: ts,
        });
      });

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/main');
    }
  }, []);

  const resetDefaultsToLocal = useCallback(async () => {
    await seedDefaultsToFirebase();
  }, [seedDefaultsToFirebase]);

  const saveSiteSettings = useCallback(async (data: Omit<SiteSettings, 'id' | 'isPublic'>) => {
    const payload = {
      gymName: clampStr(data.gymName || 'ALPHA 1 FITNESS', FIELD_LIMITS.gymName),
      tagline: clampStr(data.tagline, FIELD_LIMITS.tagline),
      logoUrl: clampStr(data.logoUrl, FIELD_LIMITS.photoUrl),
      heroPhotoUrl: clampStr(data.heroPhotoUrl, FIELD_LIMITS.photoUrl),
      phone: clampStr(data.phone || '+94 77 482 1900', FIELD_LIMITS.phone),
      whatsappNumber: clampStr(
        data.whatsappNumber || '94774821900',
        FIELD_LIMITS.whatsappNumber,
      ),
      fbUrl: clampStr(data.fbUrl, FIELD_LIMITS.socialUrl),
      fbFollowers: clampStr(data.fbFollowers, FIELD_LIMITS.followers),
      tiktokUrl: clampStr(data.tiktokUrl, FIELD_LIMITS.socialUrl),
      tiktokFollowers: clampStr(data.tiktokFollowers, FIELD_LIMITS.followers),
      mapLink: clampStr(data.mapLink, FIELD_LIMITS.mapLink),
      address: clampStr(data.address, FIELD_LIMITS.address),
      hours: clampStr(data.hours, FIELD_LIMITS.hours),
      accentColor: normalizeHexColor(
        data.accentColor,
        DEFAULT_SITE_SETTINGS.accentColor,
      ),
      whiteColor: normalizeHexColor(
        data.whiteColor,
        DEFAULT_SITE_SETTINGS.whiteColor,
      ),
      bgColor: normalizeHexColor(data.bgColor, DEFAULT_SITE_SETTINGS.bgColor),
      themeMode: data.themeMode === 'light' ? 'light' : 'dark',
      heroRevision: HERO_REVISION,
      isPublic: true,
      updatedAt: serverTimestamp(),
    };

    const ref = doc(db, 'settings', 'main');
    try {
      await setDoc(ref, payload, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/main');
    }
  }, []);

  const savePackage = useCallback(
    async (pkg: Omit<PackageItem, 'isPublic'>) => {
      const id = sanitizeId(pkg.id, 'pkg');
      const cleanFeatures = pkg.features
        .map((f) => clampStr(f, FIELD_LIMITS.featureText))
        .filter(Boolean)
        .slice(0, FIELD_LIMITS.maxFeatures);

      const basePayload = {
        name: clampStr(pkg.name, FIELD_LIMITS.packageName),
        price: Math.max(0, Math.min(10000000, Number(pkg.price) || 0)),
        billingCycle: clampStr(pkg.billingCycle || 'Monthly', FIELD_LIMITS.billingCycle),
        description: clampStr(pkg.description, FIELD_LIMITS.packageDesc),
        features: cleanFeatures,
        featured: Boolean(pkg.featured),
        sortOrder: Math.max(0, Math.min(10000, Number(pkg.sortOrder) || 0)),
        isPublic: true,
        updatedAt: serverTimestamp(),
      };

      const existsRemotely = Boolean(remotePackages?.some((p) => p.id === id));
      const ref = doc(db, 'packages', id);
      try {
        if (existsRemotely) {
          await updateDoc(ref, basePayload);
        } else {
          await setDoc(ref, { ...basePayload, createdAt: serverTimestamp() });
        }
      } catch (error) {
        handleFirestoreError(
          error,
          existsRemotely ? OperationType.UPDATE : OperationType.CREATE,
          `packages/${id}`,
        );
      }
    },
    [remotePackages],
  );

  const deletePackage = useCallback(
    async (id: string) => {
      try {
        if (!hasRemoteSettings) {
          await seedDefaultsToFirebase(id);
          return;
        }
        await deleteDoc(doc(db, 'packages', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `packages/${id}`);
      }
    },
    [hasRemoteSettings, seedDefaultsToFirebase],
  );

  const saveTrainer = useCallback(
    async (trainer: Omit<TrainerItem, 'isPublic'>) => {
      const id = sanitizeId(trainer.id, 'trainer');
      const basePayload = {
        name: clampStr(trainer.name, FIELD_LIMITS.trainerName),
        role: clampStr(trainer.role, FIELD_LIMITS.trainerRole),
        experience: clampStr(trainer.experience, FIELD_LIMITS.trainerExp),
        bio: clampStr(trainer.bio, FIELD_LIMITS.trainerBio),
        photoUrl: clampStr(trainer.photoUrl, FIELD_LIMITS.photoUrl),
        sortOrder: Math.max(0, Math.min(10000, Number(trainer.sortOrder) || 0)),
        isPublic: true,
        updatedAt: serverTimestamp(),
      };

      const existsRemotely = Boolean(remoteTrainers?.some((t) => t.id === id));
      const ref = doc(db, 'trainers', id);
      try {
        if (existsRemotely) {
          await updateDoc(ref, basePayload);
        } else {
          await setDoc(ref, { ...basePayload, createdAt: serverTimestamp() });
        }
      } catch (error) {
        handleFirestoreError(
          error,
          existsRemotely ? OperationType.UPDATE : OperationType.CREATE,
          `trainers/${id}`,
        );
      }
    },
    [remoteTrainers],
  );

  const deleteTrainer = useCallback(
    async (id: string) => {
      try {
        if (!hasRemoteSettings) {
          await seedDefaultsToFirebase(id);
          return;
        }
        await deleteDoc(doc(db, 'trainers', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `trainers/${id}`);
      }
    },
    [hasRemoteSettings, seedDefaultsToFirebase],
  );

  const saveShopItem = useCallback(
    async (item: Omit<ShopItem, 'isPublic'>) => {
      const id = sanitizeId(item.id, 'shop');
      const basePayload = {
        name: clampStr(item.name, FIELD_LIMITS.shopName),
        category: clampStr(item.category || 'Supplements', FIELD_LIMITS.category),
        price: Math.max(0, Math.min(10000000, Number(item.price) || 0)),
        description: clampStr(item.description, FIELD_LIMITS.shopDesc),
        photoUrl: clampStr(item.photoUrl, FIELD_LIMITS.photoUrl),
        inStock: Boolean(item.inStock),
        sortOrder: Math.max(0, Math.min(10000, Number(item.sortOrder) || 0)),
        isPublic: true,
        updatedAt: serverTimestamp(),
      };

      const existsRemotely = Boolean(remoteShopItems?.some((s) => s.id === id));
      const ref = doc(db, 'shopItems', id);
      try {
        if (existsRemotely) {
          await updateDoc(ref, basePayload);
        } else {
          await setDoc(ref, { ...basePayload, createdAt: serverTimestamp() });
        }
      } catch (error) {
        handleFirestoreError(
          error,
          existsRemotely ? OperationType.UPDATE : OperationType.CREATE,
          `shopItems/${id}`,
        );
      }
    },
    [remoteShopItems],
  );

  const deleteShopItem = useCallback(
    async (id: string) => {
      try {
        if (!hasRemoteSettings) {
          await seedDefaultsToFirebase(id);
          return;
        }
        await deleteDoc(doc(db, 'shopItems', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `shopItems/${id}`);
      }
    },
    [hasRemoteSettings, seedDefaultsToFirebase],
  );

  const saveGalleryItem = useCallback(
    async (item: Omit<GalleryItem, 'isPublic'>) => {
      const id = sanitizeId(item.id, 'gallery');
      const basePayload = {
        title: clampStr(item.title, FIELD_LIMITS.galleryTitle),
        category: clampStr(item.category || 'Facility', FIELD_LIMITS.category),
        photoUrl: clampStr(item.photoUrl, FIELD_LIMITS.photoUrl),
        sortOrder: Math.max(0, Math.min(10000, Number(item.sortOrder) || 0)),
        isPublic: true,
        updatedAt: serverTimestamp(),
      };

      const existsRemotely = Boolean(remoteGalleryItems?.some((g) => g.id === id));
      const ref = doc(db, 'galleryItems', id);
      try {
        if (existsRemotely) {
          await updateDoc(ref, basePayload);
        } else {
          await setDoc(ref, { ...basePayload, createdAt: serverTimestamp() });
        }
      } catch (error) {
        handleFirestoreError(
          error,
          existsRemotely ? OperationType.UPDATE : OperationType.CREATE,
          `galleryItems/${id}`,
        );
      }
    },
    [remoteGalleryItems],
  );

  const deleteGalleryItem = useCallback(
    async (id: string) => {
      try {
        if (!hasRemoteSettings) {
          await seedDefaultsToFirebase(id);
          return;
        }
        await deleteDoc(doc(db, 'galleryItems', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `galleryItems/${id}`);
      }
    },
    [hasRemoteSettings, seedDefaultsToFirebase],
  );

  const saveCustomPage = useCallback(
    async (page: Omit<CustomPageItem, 'isPublic'>) => {
      const id = sanitizeId(page.id, 'page');
      const slug = sanitizeSlug(page.slug || page.title, id);
      const cleanHighlights = page.highlights
        .map((h) => clampStr(h, FIELD_LIMITS.featureText))
        .filter(Boolean)
        .slice(0, FIELD_LIMITS.maxPageHighlights);

      const basePayload = {
        slug,
        title: clampStr(page.title, FIELD_LIMITS.pageTitle),
        subtitle: clampStr(page.subtitle, FIELD_LIMITS.pageSubtitle),
        summary: clampStr(page.summary, FIELD_LIMITS.pageSummary),
        content: page.content.trim().slice(0, FIELD_LIMITS.pageContent),
        highlights: cleanHighlights,
        photoUrl: clampStr(page.photoUrl, FIELD_LIMITS.photoUrl),
        ctaText: clampStr(page.ctaText, FIELD_LIMITS.pageCtaText),
        ctaAction: normalizeCtaAction(page.ctaAction),
        sortOrder: Math.max(0, Math.min(10000, Number(page.sortOrder) || 0)),
        isPublic: true,
        updatedAt: serverTimestamp(),
      };

      const existsRemotely = remoteCustomPages.some((p) => p.id === id);
      const ref = doc(db, 'customPages', id);
      try {
        if (existsRemotely) {
          await updateDoc(ref, basePayload);
        } else {
          await setDoc(ref, { ...basePayload, createdAt: serverTimestamp() });
        }
      } catch (error) {
        handleFirestoreError(
          error,
          existsRemotely ? OperationType.UPDATE : OperationType.CREATE,
          `customPages/${id}`,
        );
      }
    },
    [remoteCustomPages],
  );

  const deleteCustomPage = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'customPages', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `customPages/${id}`);
    }
  }, []);

  const value = useMemo<GymDataContextValue>(
    () => ({
      settings,
      packages,
      trainers,
      shopItems,
      galleryItems,
      customPages,
      visibleCustomPages,
      hasPackages,
      hasTrainers,
      hasShop,
      hasGallery,
      hasMap,
      visibleNavItems,
      loading,
      resetDefaultsToLocal,
      saveSiteSettings,
      savePackage,
      deletePackage,
      saveTrainer,
      deleteTrainer,
      saveShopItem,
      deleteShopItem,
      saveGalleryItem,
      deleteGalleryItem,
      saveCustomPage,
      deleteCustomPage,
    }),
    [
      settings,
      packages,
      trainers,
      shopItems,
      galleryItems,
      customPages,
      visibleCustomPages,
      hasPackages,
      hasTrainers,
      hasShop,
      hasGallery,
      hasMap,
      visibleNavItems,
      loading,
      resetDefaultsToLocal,
      saveSiteSettings,
      savePackage,
      deletePackage,
      saveTrainer,
      deleteTrainer,
      saveShopItem,
      deleteShopItem,
      saveGalleryItem,
      deleteGalleryItem,
      saveCustomPage,
      deleteCustomPage,
    ],
  );

  return <GymDataContext.Provider value={value}>{children}</GymDataContext.Provider>;
}

export function useGymData(): GymDataContextValue {
  const ctx = useContext(GymDataContext);
  if (!ctx) {
    throw new Error('useGymData must be used inside GymDataProvider');
  }
  return ctx;
}
