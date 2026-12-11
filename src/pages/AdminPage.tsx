import {
  Check,
  Clock,
  FilePlus2,
  KeyRound,
  Lock,
  LogOut,
  Moon,
  Palette,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { isCustomPagePopulated, useGymData } from '../context/GymDataContext';
import {
  ASSET_GALLERY_FLOOR,
  ASSET_HERO_GYM,
  ASSET_SHOP_GEAR,
  ASSET_SHOP_WHEY,
  ASSET_TRAINER_CONDITIONING,
  ASSET_TRAINER_LEAD,
  FIELD_LIMITS,
} from '../data/defaults';
import {
  CustomPageCtaAction,
  CustomPageItem,
  GalleryItem,
  PackageItem,
  ShopItem,
  SiteSettings,
  TrainerItem,
} from '../types';
import {
  applySiteThemeColors,
  DEFAULT_THEME_COLORS,
  formatHoursSchedule,
  GYM_TIME_OPTIONS,
  ParsedSchedule,
  parseHoursSchedule,
} from '../utils/theme';
import { compressImageFile, formatRs } from '../utils/whatsapp';

type AdminTab =
  | 'brand'
  | 'social'
  | 'packages'
  | 'trainers'
  | 'shop'
  | 'gallery'
  | 'pages'
  | 'account';

const PRESET_ASSETS = [
  { label: 'Gym Hero Floor', url: ASSET_HERO_GYM },
  { label: 'Turf Conditioning', url: ASSET_GALLERY_FLOOR },
  { label: 'Lead Coach', url: ASSET_TRAINER_LEAD },
  { label: 'Conditioning Coach', url: ASSET_TRAINER_CONDITIONING },
  { label: 'Whey Isolate', url: ASSET_SHOP_WHEY },
  { label: 'Lifting Belt & Wraps', url: ASSET_SHOP_GEAR },
];

export function AdminPage() {
  const {
    settings,
    packages,
    trainers,
    shopItems,
    galleryItems,
    customPages,
    hasMap,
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
  } = useGymData();

  // Pure React useState Admin Authentication (GitHub + Cloudflare Pages ready)
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [adminUsername, setAdminUsername] = useState('kalhara');
  const [adminPassword, setAdminPassword] = useState('123456');
  const [authError, setAuthError] = useState('');

  // Login Form States
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Change Username & Password Form States
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [newUsernameInput, setNewUsernameInput] = useState('kalhara');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmNewPasswordInput, setConfirmNewPasswordInput] = useState('');

  const [tab, setTab] = useState<AdminTab>('brand');
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Settings Form State
  const [brandForm, setBrandForm] = useState<Omit<SiteSettings, 'id' | 'isPublic'>>({
    gymName: settings.gymName,
    tagline: settings.tagline,
    logoUrl: settings.logoUrl,
    heroPhotoUrl: settings.heroPhotoUrl,
    phone: settings.phone,
    whatsappNumber: settings.whatsappNumber,
    fbUrl: settings.fbUrl,
    fbFollowers: settings.fbFollowers,
    tiktokUrl: settings.tiktokUrl,
    tiktokFollowers: settings.tiktokFollowers,
    mapLink: settings.mapLink,
    address: settings.address,
    hours: settings.hours,
    accentColor: settings.accentColor,
    whiteColor: settings.whiteColor,
    bgColor: settings.bgColor,
    themeMode: settings.themeMode,
  });

  const [schedule, setSchedule] = useState<ParsedSchedule>(() =>
    parseHoursSchedule(settings.hours),
  );

  useEffect(() => {
    setBrandForm({
      gymName: settings.gymName,
      tagline: settings.tagline,
      logoUrl: settings.logoUrl,
      heroPhotoUrl: settings.heroPhotoUrl,
      phone: settings.phone,
      whatsappNumber: settings.whatsappNumber,
      fbUrl: settings.fbUrl,
      fbFollowers: settings.fbFollowers,
      tiktokUrl: settings.tiktokUrl,
      tiktokFollowers: settings.tiktokFollowers,
      mapLink: settings.mapLink,
      address: settings.address,
      hours: settings.hours,
      accentColor: settings.accentColor,
      whiteColor: settings.whiteColor,
      bgColor: settings.bgColor,
      themeMode: settings.themeMode,
    });
    setSchedule(parseHoursSchedule(settings.hours));
  }, [settings]);

  const updateThemeColor = (
    key: 'accentColor' | 'whiteColor' | 'bgColor',
    value: string,
  ) => {
    setBrandForm((prev) => {
      const next = { ...prev, [key]: value };
      applySiteThemeColors(next);
      return next;
    });
  };

  const handleToggleThemeMode = async (mode: 'dark' | 'light') => {
    setBrandForm((prev) => {
      const next = { ...prev, themeMode: mode };
      applySiteThemeColors(next);
      return next;
    });
    try {
      await saveSiteSettings({
        gymName: settings.gymName,
        tagline: settings.tagline,
        logoUrl: settings.logoUrl,
        heroPhotoUrl: settings.heroPhotoUrl,
        phone: settings.phone,
        whatsappNumber: settings.whatsappNumber,
        fbUrl: settings.fbUrl,
        fbFollowers: settings.fbFollowers,
        tiktokUrl: settings.tiktokUrl,
        tiktokFollowers: settings.tiktokFollowers,
        mapLink: settings.mapLink,
        address: settings.address,
        hours: settings.hours,
        accentColor: brandForm.accentColor,
        whiteColor: brandForm.whiteColor,
        bgColor: brandForm.bgColor,
        themeMode: mode,
      });
      notify('ok', mode === 'light' ? 'Light Theme activated.' : 'Black Theme activated.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to switch theme.');
    }
  };

  const updateScheduleField = (
    field: keyof ParsedSchedule,
    value: string,
  ) => {
    setSchedule((prev) => {
      const next = { ...prev, [field]: value };
      setBrandForm((bf) => ({ ...bf, hours: formatHoursSchedule(next) }));
      return next;
    });
  };

  // Item Editor States
  const [pkgDraft, setPkgDraft] = useState<Omit<PackageItem, 'isPublic'>>({
    id: '',
    name: '',
    price: 7500,
    billingCycle: 'Monthly',
    description: '',
    features: ['Full gym floor access'],
    featured: false,
    sortOrder: packages.length + 1,
  });
  const [pkgFeaturesText, setPkgFeaturesText] = useState('Full gym floor access');

  const [trainerDraft, setTrainerDraft] = useState<Omit<TrainerItem, 'isPublic'>>({
    id: '',
    name: '',
    role: '',
    experience: '',
    bio: '',
    photoUrl: ASSET_TRAINER_LEAD,
    sortOrder: trainers.length + 1,
  });

  const [shopDraft, setShopDraft] = useState<Omit<ShopItem, 'isPublic'>>({
    id: '',
    name: '',
    category: 'Supplements',
    price: 5000,
    description: '',
    photoUrl: ASSET_SHOP_WHEY,
    inStock: true,
    sortOrder: shopItems.length + 1,
  });

  const [galleryDraft, setGalleryDraft] = useState<Omit<GalleryItem, 'isPublic'>>({
    id: '',
    title: '',
    category: 'Facility',
    photoUrl: ASSET_GALLERY_FLOOR,
    sortOrder: galleryItems.length + 1,
  });

  const [pageDraft, setPageDraft] = useState<Omit<CustomPageItem, 'isPublic'>>({
    id: '',
    slug: '',
    title: '',
    subtitle: '',
    summary: '',
    content: '',
    highlights: [],
    photoUrl: '',
    ctaText: 'Message on WhatsApp',
    ctaAction: 'whatsapp',
    sortOrder: customPages.length + 1,
  });
  const [pageHighlightsText, setPageHighlightsText] = useState('');

  const notify = (type: 'ok' | 'err', text: string) => {
    setStatusMsg({ type, text });
    if (type === 'ok') {
      setTimeout(() => {
        setStatusMsg((curr) => (curr?.text === text ? null : curr));
      }, 3500);
    }
  };

  const handlePasswordLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (loginUsername.trim() === adminUsername && loginPassword === adminPassword) {
      setIsLoggedIn(true);
      setNewUsernameInput(adminUsername);
      setLoginPassword('');
      return;
    }
    setAuthError('Username / Password waradi!');
  };

  const handleChangeCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentPasswordInput !== adminPassword) {
      notify('err', 'Current password is incorrect.');
      return;
    }
    if (newPasswordInput && newPasswordInput !== confirmNewPasswordInput) {
      notify('err', 'New passwords do not match.');
      return;
    }
    const cleanUsername = newUsernameInput.trim();
    if (cleanUsername.length < 3) {
      notify('err', 'Username must be at least 3 characters.');
      return;
    }
    setAdminUsername(cleanUsername);
    if (newPasswordInput) {
      setAdminPassword(newPasswordInput);
    }
    setCurrentPasswordInput('');
    setNewPasswordInput('');
    setConfirmNewPasswordInput('');
    notify('ok', 'Admin username & password updated.');
  };

  const handleAdminSignOut = () => {
    setIsLoggedIn(false);
    setLoginPassword('');
    setStatusMsg(null);
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onSuccess: (dataUrl: string) => void,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setBusy(true);
      const dataUrl = await compressImageFile(file);
      onSuccess(dataUrl);
      notify('ok', 'Image optimized and ready to save.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setBusy(true);
      await saveSiteSettings(brandForm);
      notify('ok', 'Site settings saved.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setBusy(false);
    }
  };

  const handleResetDefaults = async () => {
    try {
      setBusy(true);
      await resetDefaultsToLocal();
      notify('ok', 'Default gym data restored.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to restore defaults.');
    } finally {
      setBusy(false);
    }
  };

  // Username + Password Gate (Pure React State)
  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-8 space-y-6 shadow-xs">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#DC2626] dark:text-[#EF4444]">
              <Lock className="w-4 h-4" />
              <span>Protected Access</span>
            </div>
            <h1 className="font-display text-3xl font-bold text-zinc-950 dark:text-white">
              Sign In
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Enter your username and password to manage the website.
            </p>
          </div>

          <form onSubmit={handlePasswordLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Username
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>

            {authError ? (
              <p className="text-xs font-medium text-[#DC2626] dark:text-[#EF4444]">
                {authError}
              </p>
            ) : null}

            <button
              type="submit"
              className="w-full py-3 px-5 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold rounded-md transition-colors"
            >
              Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200 dark:border-white/10 pb-6">
        <div>
          <p className="text-xs font-medium text-[#DC2626] dark:text-[#EF4444]">
            Signed in as {adminUsername}
          </p>
          <h1 className="font-display text-4xl font-bold text-zinc-950 dark:text-white mt-1">
            ALPHA 1 Management
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Quick Light & Black Theme Switch */}
          <div
            className="inline-flex items-center p-1 rounded-md border border-zinc-200 dark:border-white/15 bg-zinc-100 dark:bg-[#121215]"
            role="group"
            aria-label="Website theme switch"
          >
            <button
              type="button"
              onClick={() => void handleToggleThemeMode('dark')}
              aria-pressed={brandForm.themeMode === 'dark'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                brandForm.themeMode === 'dark'
                  ? 'bg-[#DC2626] text-white'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Black</span>
            </button>
            <button
              type="button"
              onClick={() => void handleToggleThemeMode('light')}
              aria-pressed={brandForm.themeMode === 'light'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                brandForm.themeMode === 'light'
                  ? 'bg-[#DC2626] text-white'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Light</span>
            </button>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-2 px-4 py-2 border border-zinc-300 dark:border-white/15 hover:border-zinc-500 dark:hover:border-white/30 text-zinc-800 dark:text-zinc-200 text-xs font-medium rounded-md transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={handleAdminSignOut}
            className="inline-flex items-center gap-2 px-4 py-2 border border-zinc-300 dark:border-white/15 hover:border-zinc-500 dark:hover:border-white/30 text-zinc-800 dark:text-zinc-200 text-xs font-medium rounded-md transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out</span>
          </button>
        </div>
      </div>

      {statusMsg ? (
        <div
          className={`px-4 py-3 rounded-md border text-sm font-medium flex items-center gap-2 ${
            statusMsg.type === 'ok'
              ? 'border-zinc-200 dark:border-white/15 bg-white dark:bg-[#121215] text-zinc-900 dark:text-white shadow-xs'
              : 'border-[#DC2626] bg-red-50 dark:bg-[#1F0B0D] text-[#B91C1C] dark:text-[#FCA5A5]'
          }`}
        >
          {statusMsg.type === 'ok' ? (
            <Check className="w-4 h-4 text-[#DC2626] dark:text-[#EF4444] shrink-0" />
          ) : (
            <ShieldAlert className="w-4 h-4 text-[#DC2626] dark:text-[#EF4444] shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      ) : null}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-zinc-100 dark:bg-[#121215] border border-zinc-200 dark:border-white/10 rounded-lg">
        {(
          [
            ['brand', 'Logo, Photo & Contact'],
            ['social', 'Social, Followers & Map'],
            ['packages', 'Packages & Prices'],
            ['trainers', 'Trainers & Photos'],
            ['shop', 'Shop Items & Prices'],
            ['gallery', 'Gallery Photos'],
            ['pages', 'Custom Pages'],
            ['account', 'Username & Password'],
          ] as [AdminTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              tab === id
                ? 'bg-[#DC2626] text-white'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: Brand & Contact */}
      {tab === 'brand' ? (
        <form
          onSubmit={handleSaveSettings}
          className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-6 md:p-8 space-y-6 shadow-xs"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Gym Name
              </label>
              <input
                type="text"
                required
                maxLength={FIELD_LIMITS.gymName}
                value={brandForm.gymName}
                onChange={(e) => setBrandForm({ ...brandForm, gymName: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Phone Number (Display)
              </label>
              <input
                type="text"
                required
                maxLength={FIELD_LIMITS.phone}
                value={brandForm.phone}
                onChange={(e) => setBrandForm({ ...brandForm, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                WhatsApp Number (Used Everywhere for Orders, Join &amp; Chat)
              </label>
              <input
                type="text"
                required
                maxLength={FIELD_LIMITS.whatsappNumber}
                value={brandForm.whatsappNumber}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, whatsappNumber: e.target.value })
                }
                placeholder="0771234567 or 94771234567"
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Tagline
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.tagline}
                value={brandForm.tagline}
                onChange={(e) => setBrandForm({ ...brandForm, tagline: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-zinc-200 dark:border-white/10">
            <div className="space-y-3">
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Logo Photo URL or Upload (Optional)
              </label>
              <input
                type="text"
                value={brandForm.logoUrl}
                onChange={(e) => setBrandForm({ ...brandForm, logoUrl: e.target.value })}
                placeholder="https://... or upload below"
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 border border-zinc-300 dark:border-white/15 hover:border-zinc-500 dark:hover:border-white/30 rounded-md text-xs font-medium text-zinc-800 dark:text-zinc-200 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#DC2626] dark:text-[#EF4444]" />
                  <span>Upload Logo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      void handleFileUpload(e, (url) =>
                        setBrandForm((prev) => ({ ...prev, logoUrl: url })),
                      )
                    }
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setBrandForm((prev) => ({
                      ...prev,
                      logoUrl: '/assets/aistudio/6a4e52d8b88926cb52713bfc355b0e70_c00a2d87.png',
                    }))
                  }
                  className="px-3 py-2 border border-zinc-300 dark:border-white/15 hover:border-[#DC2626] rounded-md text-xs text-zinc-800 dark:text-zinc-200 transition-colors"
                >
                  Use A1 Sign Logo
                </button>
                {brandForm.logoUrl ? (
                  <button
                    type="button"
                    onClick={() => setBrandForm({ ...brandForm, logoUrl: '' })}
                    className="text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                  >
                    Clear Logo
                  </button>
                ) : null}
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Home Main Background Photo (Full-Screen Scroll Theme)
              </label>
              <input
                type="text"
                value={brandForm.heroPhotoUrl}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, heroPhotoUrl: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 border border-zinc-300 dark:border-white/15 hover:border-zinc-500 dark:hover:border-white/30 rounded-md text-xs font-medium text-zinc-800 dark:text-zinc-200 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#DC2626] dark:text-[#EF4444]" />
                  <span>Upload Hero Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      void handleFileUpload(e, (url) =>
                        setBrandForm((prev) => ({ ...prev, heroPhotoUrl: url })),
                      )
                    }
                  />
                </label>
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) {
                      setBrandForm({ ...brandForm, heroPhotoUrl: e.target.value });
                    }
                  }}
                  className="px-3 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 rounded-md text-xs text-zinc-800 dark:text-zinc-300"
                >
                  <option value="">Choose studio preset...</option>
                  {PRESET_ASSETS.map((a) => (
                    <option key={a.url} value={a.url}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>
              {brandForm.heroPhotoUrl ? (
                <div className="aspect-[16/9] max-w-xs rounded overflow-hidden border border-zinc-200 dark:border-white/10">
                  <SafeImage
                    src={brandForm.heroPhotoUrl}
                    alt="Hero preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : null}
            </div>
          </div>

          <div className="pt-5 border-t border-zinc-200 dark:border-white/10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-[#DC2626] dark:text-[#EF4444]" />
                <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
                  Site Theme (Light / Black Switch &amp; Custom Colors)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setBrandForm((prev) => {
                    const next = {
                      ...prev,
                      accentColor: DEFAULT_THEME_COLORS.accentColor,
                      whiteColor: DEFAULT_THEME_COLORS.whiteColor,
                      bgColor: DEFAULT_THEME_COLORS.bgColor,
                      themeMode: DEFAULT_THEME_COLORS.themeMode,
                    };
                    applySiteThemeColors(next);
                    return next;
                  });
                }}
                className="px-3 py-1.5 border border-zinc-300 dark:border-white/15 hover:border-zinc-500 dark:hover:border-white/35 rounded-md text-xs text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition-colors"
              >
                Reset Default Colors
              </button>
            </div>

            {/* Dedicated Light & Black Theme Switch */}
            <div className="border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                  Website Theme Mode
                </p>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                  Switch the entire website instantly between Black Theme and Light Theme.
                </p>
              </div>
              <div className="inline-flex items-center p-1 rounded-md border border-zinc-200 dark:border-white/15 bg-white dark:bg-[#121215] shrink-0">
                <button
                  type="button"
                  onClick={() => void handleToggleThemeMode('dark')}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded text-xs font-semibold transition-colors ${
                    brandForm.themeMode === 'dark'
                      ? 'bg-[#DC2626] text-white'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>Black Theme</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleToggleThemeMode('light')}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded text-xs font-semibold transition-colors ${
                    brandForm.themeMode === 'light'
                      ? 'bg-[#DC2626] text-white'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>Light Theme</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] rounded-lg p-4 space-y-2.5">
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Red / Primary Accent Color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={brandForm.accentColor}
                    onChange={(e) => updateThemeColor('accentColor', e.target.value)}
                    aria-label="Primary accent color"
                    className="w-11 h-10 rounded border border-zinc-300 dark:border-white/20 bg-transparent cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    maxLength={7}
                    value={brandForm.accentColor}
                    onChange={(e) => updateThemeColor('accentColor', e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-[#121215] border border-zinc-300 dark:border-white/15 rounded-md text-xs text-zinc-950 dark:text-white font-mono uppercase"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {['#DC2626', '#E11D48', '#EA580C', '#D97706', '#2563EB'].map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => updateThemeColor('accentColor', hex)}
                      aria-label={`Set accent color ${hex}`}
                      className="w-5 h-5 rounded-full border border-zinc-300 dark:border-white/30"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div className="border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] rounded-lg p-4 space-y-2.5">
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  White / Black-Mode Text Color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={brandForm.whiteColor}
                    onChange={(e) => updateThemeColor('whiteColor', e.target.value)}
                    aria-label="White and light text color"
                    className="w-11 h-10 rounded border border-zinc-300 dark:border-white/20 bg-transparent cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    maxLength={7}
                    value={brandForm.whiteColor}
                    onChange={(e) => updateThemeColor('whiteColor', e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-[#121215] border border-zinc-300 dark:border-white/15 rounded-md text-xs text-zinc-950 dark:text-white font-mono uppercase"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {['#FFFFFF', '#F4F4F5', '#FEF3C7', '#E2E8F0', '#E0F2FE'].map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => updateThemeColor('whiteColor', hex)}
                      aria-label={`Set white color ${hex}`}
                      className="w-5 h-5 rounded-full border border-zinc-300 dark:border-white/30"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div className="border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] rounded-lg p-4 space-y-2.5">
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Black-Mode Background Color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={brandForm.bgColor}
                    onChange={(e) => updateThemeColor('bgColor', e.target.value)}
                    aria-label="Site background color"
                    className="w-11 h-10 rounded border border-zinc-300 dark:border-white/20 bg-transparent cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    maxLength={7}
                    value={brandForm.bgColor}
                    onChange={(e) => updateThemeColor('bgColor', e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-[#121215] border border-zinc-300 dark:border-white/15 rounded-md text-xs text-zinc-950 dark:text-white font-mono uppercase"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {['#09090B', '#000000', '#111827', '#0F172A', '#18181B'].map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => updateThemeColor('bgColor', hex)}
                      aria-label={`Set background color ${hex}`}
                      className="w-5 h-5 rounded-full border border-zinc-300 dark:border-white/30"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-sm font-semibold rounded-md transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Save Brand &amp; Contact</span>
            </button>
          </div>
        </form>
      ) : null}

      {/* TAB 2: Social, Followers & Map */}
      {tab === 'social' ? (
        <form
          onSubmit={handleSaveSettings}
          className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-6 md:p-8 space-y-6 shadow-xs"
        >
          {!hasMap ? (
            <div className="px-4 py-3 rounded-md border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] text-xs text-zinc-600 dark:text-zinc-400">
              Map page is currently hidden from the website because Google Maps Link and Club Address are empty. Add either field and save to show the Map page again.
            </div>
          ) : null}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Facebook Page Link
              </label>
              <input
                type="url"
                maxLength={FIELD_LIMITS.socialUrl}
                value={brandForm.fbUrl}
                onChange={(e) => setBrandForm({ ...brandForm, fbUrl: e.target.value })}
                placeholder="https://facebook.com/alpha1fitness"
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Facebook Followers Count (e.g. 24.8K)
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.followers}
                value={brandForm.fbFollowers}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, fbFollowers: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                TikTok Profile Link
              </label>
              <input
                type="url"
                maxLength={FIELD_LIMITS.socialUrl}
                value={brandForm.tiktokUrl}
                onChange={(e) => setBrandForm({ ...brandForm, tiktokUrl: e.target.value })}
                placeholder="https://tiktok.com/@alpha1fitness"
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                TikTok Followers Count (e.g. 41.2K)
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.followers}
                value={brandForm.tiktokFollowers}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, tiktokFollowers: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Google Maps Link (Clear both Map Link &amp; Address to auto-hide Map page)
              </label>
              <input
                type="url"
                maxLength={FIELD_LIMITS.mapLink}
                value={brandForm.mapLink}
                onChange={(e) => setBrandForm({ ...brandForm, mapLink: e.target.value })}
                placeholder="https://maps.google.com/?q=..."
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Club Address
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.address}
                value={brandForm.address}
                onChange={(e) => setBrandForm({ ...brandForm, address: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>

            <div className="md:col-span-2 border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] rounded-lg p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#DC2626] dark:text-[#EF4444]" />
                <span className="text-sm font-semibold text-zinc-950 dark:text-white">
                  Gym Open &amp; Close Time (All 7 Days — Home Page &amp; Footer)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Daily Open Time (7 Days)
                  </label>
                  <select
                    value={schedule.openTime}
                    onChange={(e) => updateScheduleField('openTime', e.target.value)}
                    className="w-full px-3 py-2.5 bg-white dark:bg-[#121215] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
                  >
                    <option value="Closed">Closed</option>
                    {GYM_TIME_OPTIONS.map((t) => (
                      <option key={`daily-open-${t}`} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Daily Close Time (7 Days)
                  </label>
                  <select
                    disabled={schedule.openTime === 'Closed'}
                    value={schedule.closeTime}
                    onChange={(e) => updateScheduleField('closeTime', e.target.value)}
                    className="w-full px-3 py-2.5 bg-white dark:bg-[#121215] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white disabled:opacity-40"
                  >
                    {GYM_TIME_OPTIONS.map((t) => (
                      <option key={`daily-close-${t}`} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="px-3.5 py-2.5 rounded-md border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] flex items-center gap-2 text-xs text-zinc-800 dark:text-zinc-200">
                <Clock className="w-3.5 h-3.5 text-[#DC2626] dark:text-[#EF4444] shrink-0" />
                <span className="font-medium">{brandForm.hours}</span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-sm font-semibold rounded-md transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>Save Social &amp; Map Settings</span>
          </button>
        </form>
      ) : null}

      {/* TAB 3: Packages */}
      {tab === 'packages' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                setBusy(true);
                const features = pkgFeaturesText
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .slice(0, FIELD_LIMITS.maxFeatures);
                await savePackage({
                  ...pkgDraft,
                  id: pkgDraft.id || `pkg-${Date.now()}`,
                  features,
                });
                setPkgDraft({
                  id: '',
                  name: '',
                  price: 7500,
                  billingCycle: 'Monthly',
                  description: '',
                  features: ['Full gym floor access'],
                  featured: false,
                  sortOrder: packages.length + 1,
                });
                setPkgFeaturesText('Full gym floor access');
                notify('ok', 'Package saved.');
              } catch (err) {
                notify('err', err instanceof Error ? err.message : 'Failed to save package.');
              } finally {
                setBusy(false);
              }
            }}
            className="lg:col-span-5 border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-6 space-y-4 h-fit shadow-xs"
          >
            <h2 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
              {pkgDraft.id ? 'Edit Package' : 'Add New Package'}
            </h2>
            <div>
              <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                Package Name
              </label>
              <input
                type="text"
                required
                maxLength={FIELD_LIMITS.packageName}
                value={pkgDraft.name}
                onChange={(e) => setPkgDraft({ ...pkgDraft, name: e.target.value })}
                placeholder="e.g. Standard"
                className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                  Price (Rs.)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={pkgDraft.price}
                  onChange={(e) =>
                    setPkgDraft({ ...pkgDraft, price: Number(e.target.value) })
                  }
                  className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                  Billing Cycle
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.billingCycle}
                  value={pkgDraft.billingCycle}
                  onChange={(e) =>
                    setPkgDraft({ ...pkgDraft, billingCycle: e.target.value })
                  }
                  placeholder="Monthly"
                  className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                Description
              </label>
              <textarea
                rows={2}
                maxLength={FIELD_LIMITS.packageDesc}
                value={pkgDraft.description}
                onChange={(e) =>
                  setPkgDraft({ ...pkgDraft, description: e.target.value })
                }
                className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                Features (one per line, max 8)
              </label>
              <textarea
                rows={4}
                value={pkgFeaturesText}
                onChange={(e) => setPkgFeaturesText(e.target.value)}
                className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <label className="inline-flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pkgDraft.featured}
                  onChange={(e) =>
                    setPkgDraft({ ...pkgDraft, featured: e.target.checked })
                  }
                  className="accent-[#DC2626]"
                />
                <span>Highlight as Popular</span>
              </label>
              <input
                type="number"
                min={0}
                value={pkgDraft.sortOrder}
                onChange={(e) =>
                  setPkgDraft({ ...pkgDraft, sortOrder: Number(e.target.value) })
                }
                aria-label="Sort order"
                className="w-20 px-2.5 py-1.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 rounded text-xs text-zinc-950 dark:text-white font-mono"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={busy}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold rounded-md transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>{pkgDraft.id ? 'Update Package' : 'Save Package'}</span>
              </button>
              {pkgDraft.id ? (
                <button
                  type="button"
                  onClick={() => {
                    setPkgDraft({
                      id: '',
                      name: '',
                      price: 7500,
                      billingCycle: 'Monthly',
                      description: '',
                      features: [],
                      featured: false,
                      sortOrder: packages.length + 1,
                    });
                    setPkgFeaturesText('');
                  }}
                  className="px-4 py-2.5 border border-zinc-300 dark:border-white/15 text-xs text-zinc-700 dark:text-zinc-300 rounded-md"
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {packages.length === 0 ? (
              <div className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
                No packages added. Packages page is auto-hidden on the website until you add a package here.
              </div>
            ) : null}
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
                      {pkg.name}
                    </h3>
                    {pkg.featured ? (
                      <span className="text-xs font-medium text-[#DC2626] dark:text-[#EF4444]">
                        Popular
                      </span>
                    ) : null}
                  </div>
                  <p className="font-mono text-base text-zinc-700 dark:text-zinc-200 tabular-nums mt-0.5">
                    Rs. {formatRs(pkg.price)} · {pkg.billingCycle}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setPkgDraft(pkg);
                      setPkgFeaturesText(pkg.features.join('\n'));
                    }}
                    className="px-3.5 py-2 border border-zinc-300 dark:border-white/15 hover:border-zinc-500 dark:hover:border-white/35 text-xs font-medium text-zinc-900 dark:text-white rounded-md"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void deletePackage(pkg.id)
                        .then(() => notify('ok', 'Package deleted.'))
                        .catch((err) =>
                          notify(
                            'err',
                            err instanceof Error ? err.message : 'Delete failed.',
                          ),
                        );
                    }}
                    className="p-2 border border-zinc-300 dark:border-white/15 hover:border-[#DC2626] text-zinc-500 dark:text-zinc-400 hover:text-[#DC2626] dark:hover:text-[#EF4444] rounded-md"
                    aria-label={`Delete ${pkg.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* TAB 4: Trainers */}
      {tab === 'trainers' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                setBusy(true);
                await saveTrainer({
                  ...trainerDraft,
                  id: trainerDraft.id || `trainer-${Date.now()}`,
                });
                setTrainerDraft({
                  id: '',
                  name: '',
                  role: '',
                  experience: '',
                  bio: '',
                  photoUrl: ASSET_TRAINER_LEAD,
                  sortOrder: trainers.length + 1,
                });
                notify('ok', 'Trainer profile saved.');
              } catch (err) {
                notify('err', err instanceof Error ? err.message : 'Failed to save trainer.');
              } finally {
                setBusy(false);
              }
            }}
            className="lg:col-span-5 border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-6 space-y-4 h-fit shadow-xs"
          >
            <h2 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
              {trainerDraft.id ? 'Edit Trainer' : 'Add Trainer'}
            </h2>
            <div>
              <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                maxLength={FIELD_LIMITS.trainerName}
                value={trainerDraft.name}
                onChange={(e) =>
                  setTrainerDraft({ ...trainerDraft, name: e.target.value })
                }
                className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                Role / Specialty
              </label>
              <input
                type="text"
                required
                maxLength={FIELD_LIMITS.trainerRole}
                value={trainerDraft.role}
                onChange={(e) =>
                  setTrainerDraft({ ...trainerDraft, role: e.target.value })
                }
                className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                Experience
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.trainerExp}
                value={trainerDraft.experience}
                onChange={(e) =>
                  setTrainerDraft({ ...trainerDraft, experience: e.target.value })
                }
                className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                Bio
              </label>
              <textarea
                rows={3}
                maxLength={FIELD_LIMITS.trainerBio}
                value={trainerDraft.bio}
                onChange={(e) =>
                  setTrainerDraft({ ...trainerDraft, bio: e.target.value })
                }
                className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs text-zinc-700 dark:text-zinc-300">
                Photo URL or Upload
              </label>
              <input
                type="text"
                value={trainerDraft.photoUrl}
                onChange={(e) =>
                  setTrainerDraft({ ...trainerDraft, photoUrl: e.target.value })
                }
                className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
              <label className="inline-flex items-center gap-2 px-3 py-1.5 border border-zinc-300 dark:border-white/15 rounded text-xs text-zinc-800 dark:text-zinc-200 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#DC2626] dark:text-[#EF4444]" />
                <span>Upload Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    void handleFileUpload(e, (url) =>
                      setTrainerDraft((prev) => ({ ...prev, photoUrl: url })),
                    )
                  }
                />
              </label>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={busy}
                className="flex-1 py-2.5 px-4 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold rounded-md"
              >
                {trainerDraft.id ? 'Update Trainer' : 'Save Trainer'}
              </button>
              {trainerDraft.id ? (
                <button
                  type="button"
                  onClick={() =>
                    setTrainerDraft({
                      id: '',
                      name: '',
                      role: '',
                      experience: '',
                      bio: '',
                      photoUrl: ASSET_TRAINER_LEAD,
                      sortOrder: trainers.length + 1,
                    })
                  }
                  className="px-4 py-2.5 border border-zinc-300 dark:border-white/15 text-xs text-zinc-700 dark:text-zinc-300 rounded-md"
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {trainers.length === 0 ? (
              <div className="sm:col-span-2 border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-6 text-center text-sm text-zinc-600 dark:text-zinc-400 h-fit">
                No trainers added. Trainers page is auto-hidden on the website until you add a trainer here.
              </div>
            ) : null}
            {trainers.map((t) => (
              <div
                key={t.id}
                className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg overflow-hidden flex flex-col shadow-xs"
              >
                <div className="aspect-[3/4] bg-zinc-100 dark:bg-[#09090B]">
                  <SafeImage
                    src={t.photoUrl}
                    alt={t.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <p className="text-xs text-[#DC2626] dark:text-[#EF4444]">{t.role}</p>
                    <h3 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
                      {t.name}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTrainerDraft(t)}
                      className="flex-1 py-2 border border-zinc-300 dark:border-white/15 hover:border-zinc-500 dark:hover:border-white/35 text-xs font-medium text-zinc-900 dark:text-white rounded-md"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void deleteTrainer(t.id)
                          .then(() => notify('ok', 'Trainer deleted.'))
                          .catch((err) =>
                            notify(
                              'err',
                              err instanceof Error ? err.message : 'Delete failed.',
                            ),
                          );
                      }}
                      className="p-2 border border-zinc-300 dark:border-white/15 hover:border-[#DC2626] text-zinc-500 dark:text-zinc-400 hover:text-[#DC2626] dark:hover:text-[#EF4444] rounded-md"
                      aria-label={`Delete ${t.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* TAB 5: Shop Items */}
      {tab === 'shop' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                setBusy(true);
                await saveShopItem({
                  ...shopDraft,
                  id: shopDraft.id || `shop-${Date.now()}`,
                });
                setShopDraft({
                  id: '',
                  name: '',
                  category: 'Supplements',
                  price: 5000,
                  description: '',
                  photoUrl: ASSET_SHOP_WHEY,
                  inStock: true,
                  sortOrder: shopItems.length + 1,
                });
                notify('ok', 'Shop item saved.');
              } catch (err) {
                notify('err', err instanceof Error ? err.message : 'Failed to save shop item.');
              } finally {
                setBusy(false);
              }
            }}
            className="lg:col-span-5 border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-6 space-y-4 h-fit shadow-xs"
          >
            <h2 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
              {shopDraft.id ? 'Edit Shop Item' : 'Add Shop Item'}
            </h2>
            <div>
              <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                Product Name
              </label>
              <input
                type="text"
                required
                maxLength={FIELD_LIMITS.shopName}
                value={shopDraft.name}
                onChange={(e) => setShopDraft({ ...shopDraft, name: e.target.value })}
                className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                  Category
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.category}
                  value={shopDraft.category}
                  onChange={(e) =>
                    setShopDraft({ ...shopDraft, category: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                  Price (Rs.)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={shopDraft.price}
                  onChange={(e) =>
                    setShopDraft({ ...shopDraft, price: Number(e.target.value) })
                  }
                  className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                Description
              </label>
              <textarea
                rows={2}
                maxLength={FIELD_LIMITS.shopDesc}
                value={shopDraft.description}
                onChange={(e) =>
                  setShopDraft({ ...shopDraft, description: e.target.value })
                }
                className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs text-zinc-700 dark:text-zinc-300">
                Product Photo URL or Upload
              </label>
              <input
                type="text"
                value={shopDraft.photoUrl}
                onChange={(e) =>
                  setShopDraft({ ...shopDraft, photoUrl: e.target.value })
                }
                className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
              <label className="inline-flex items-center gap-2 px-3 py-1.5 border border-zinc-300 dark:border-white/15 rounded text-xs text-zinc-800 dark:text-zinc-200 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#DC2626] dark:text-[#EF4444]" />
                <span>Upload Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    void handleFileUpload(e, (url) =>
                      setShopDraft((prev) => ({ ...prev, photoUrl: url })),
                    )
                  }
                />
              </label>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={shopDraft.inStock}
                onChange={(e) =>
                  setShopDraft({ ...shopDraft, inStock: e.target.checked })
                }
                className="accent-[#DC2626]"
              />
              <span>In Stock</span>
            </label>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={busy}
                className="flex-1 py-2.5 px-4 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold rounded-md"
              >
                {shopDraft.id ? 'Update Item' : 'Save Item'}
              </button>
              {shopDraft.id ? (
                <button
                  type="button"
                  onClick={() =>
                    setShopDraft({
                      id: '',
                      name: '',
                      category: 'Supplements',
                      price: 5000,
                      description: '',
                      photoUrl: ASSET_SHOP_WHEY,
                      inStock: true,
                      sortOrder: shopItems.length + 1,
                    })
                  }
                  className="px-4 py-2.5 border border-zinc-300 dark:border-white/15 text-xs text-zinc-700 dark:text-zinc-300 rounded-md"
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {shopItems.length === 0 ? (
              <div className="sm:col-span-2 border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-6 text-center text-sm text-zinc-600 dark:text-zinc-400 h-fit">
                No shop items added. Shop page is auto-hidden on the website until you add a product here.
              </div>
            ) : null}
            {shopItems.map((item) => (
              <div
                key={item.id}
                className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg overflow-hidden flex flex-col shadow-xs"
              >
                <div className="aspect-[4/3] bg-zinc-100 dark:bg-[#09090B]">
                  <SafeImage
                    src={item.photoUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">{item.category}</p>
                    <h3 className="text-base font-semibold text-zinc-950 dark:text-white">
                      {item.name}
                    </h3>
                    <p className="font-mono text-sm font-semibold text-[#DC2626] dark:text-[#EF4444] tabular-nums mt-1">
                      Rs. {formatRs(item.price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShopDraft(item)}
                      className="flex-1 py-2 border border-zinc-300 dark:border-white/15 hover:border-zinc-500 dark:hover:border-white/35 text-xs font-medium text-zinc-900 dark:text-white rounded-md"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void deleteShopItem(item.id)
                          .then(() => notify('ok', 'Shop item deleted.'))
                          .catch((err) =>
                            notify(
                              'err',
                              err instanceof Error ? err.message : 'Delete failed.',
                            ),
                          );
                      }}
                      className="p-2 border border-zinc-300 dark:border-white/15 hover:border-[#DC2626] text-zinc-500 dark:text-zinc-400 hover:text-[#DC2626] dark:hover:text-[#EF4444] rounded-md"
                      aria-label={`Delete ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* TAB 6: Gallery */}
      {tab === 'gallery' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                setBusy(true);
                await saveGalleryItem({
                  ...galleryDraft,
                  id: galleryDraft.id || `gallery-${Date.now()}`,
                });
                setGalleryDraft({
                  id: '',
                  title: '',
                  category: 'Facility',
                  photoUrl: ASSET_GALLERY_FLOOR,
                  sortOrder: galleryItems.length + 1,
                });
                notify('ok', 'Gallery photo saved.');
              } catch (err) {
                notify('err', err instanceof Error ? err.message : 'Failed to save gallery photo.');
              } finally {
                setBusy(false);
              }
            }}
            className="lg:col-span-5 border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-6 space-y-4 h-fit shadow-xs"
          >
            <h2 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
              {galleryDraft.id ? 'Edit Gallery Photo' : 'Add Gallery Photo'}
            </h2>
            <div>
              <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                Photo Title
              </label>
              <input
                type="text"
                required
                maxLength={FIELD_LIMITS.galleryTitle}
                value={galleryDraft.title}
                onChange={(e) =>
                  setGalleryDraft({ ...galleryDraft, title: e.target.value })
                }
                className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                Category
              </label>
              <input
                type="text"
                required
                maxLength={FIELD_LIMITS.category}
                value={galleryDraft.category}
                onChange={(e) =>
                  setGalleryDraft({ ...galleryDraft, category: e.target.value })
                }
                className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs text-zinc-700 dark:text-zinc-300">
                Photo URL or Upload
              </label>
              <input
                type="text"
                required
                value={galleryDraft.photoUrl}
                onChange={(e) =>
                  setGalleryDraft({ ...galleryDraft, photoUrl: e.target.value })
                }
                className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
              <label className="inline-flex items-center gap-2 px-3 py-1.5 border border-zinc-300 dark:border-white/15 rounded text-xs text-zinc-800 dark:text-zinc-200 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#DC2626] dark:text-[#EF4444]" />
                <span>Upload Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    void handleFileUpload(e, (url) =>
                      setGalleryDraft((prev) => ({ ...prev, photoUrl: url })),
                    )
                  }
                />
              </label>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={busy}
                className="flex-1 py-2.5 px-4 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold rounded-md"
              >
                {galleryDraft.id ? 'Update Photo' : 'Save Photo'}
              </button>
              {galleryDraft.id ? (
                <button
                  type="button"
                  onClick={() =>
                    setGalleryDraft({
                      id: '',
                      title: '',
                      category: 'Facility',
                      photoUrl: ASSET_GALLERY_FLOOR,
                      sortOrder: galleryItems.length + 1,
                    })
                  }
                  className="px-4 py-2.5 border border-zinc-300 dark:border-white/15 text-xs text-zinc-700 dark:text-zinc-300 rounded-md"
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {galleryItems.length === 0 ? (
              <div className="sm:col-span-2 border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-6 text-center text-sm text-zinc-600 dark:text-zinc-400 h-fit">
                No gallery photos added. Gallery page is auto-hidden on the website until you add a photo here.
              </div>
            ) : null}
            {galleryItems.map((photo) => (
              <div
                key={photo.id}
                className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg overflow-hidden flex flex-col shadow-xs"
              >
                <div className="aspect-[16/10] bg-zinc-100 dark:bg-[#09090B]">
                  <SafeImage
                    src={photo.photoUrl}
                    alt={photo.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <p className="text-xs text-[#DC2626] dark:text-[#EF4444]">
                      {photo.category}
                    </p>
                    <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
                      {photo.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setGalleryDraft(photo)}
                      className="flex-1 py-2 border border-zinc-300 dark:border-white/15 hover:border-zinc-500 dark:hover:border-white/35 text-xs font-medium text-zinc-900 dark:text-white rounded-md"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void deleteGalleryItem(photo.id)
                          .then(() => notify('ok', 'Gallery photo deleted.'))
                          .catch((err) =>
                            notify(
                              'err',
                              err instanceof Error ? err.message : 'Delete failed.',
                            ),
                          );
                      }}
                      className="p-2 border border-zinc-300 dark:border-white/15 hover:border-[#DC2626] text-zinc-500 dark:text-zinc-400 hover:text-[#DC2626] dark:hover:text-[#EF4444] rounded-md"
                      aria-label={`Delete ${photo.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* TAB 7: Custom Pages */}
      {tab === 'pages' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                setBusy(true);
                const highlights = pageHighlightsText
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .slice(0, FIELD_LIMITS.maxPageHighlights);
                await saveCustomPage({
                  ...pageDraft,
                  id: pageDraft.id || `page-${Date.now()}`,
                  highlights,
                });
                setPageDraft({
                  id: '',
                  slug: '',
                  title: '',
                  subtitle: '',
                  summary: '',
                  content: '',
                  highlights: [],
                  photoUrl: '',
                  ctaText: 'Message on WhatsApp',
                  ctaAction: 'whatsapp',
                  sortOrder: customPages.length + 1,
                });
                setPageHighlightsText('');
                notify('ok', 'Custom page saved.');
              } catch (err) {
                notify('err', err instanceof Error ? err.message : 'Failed to save custom page.');
              } finally {
                setBusy(false);
              }
            }}
            className="lg:col-span-5 border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-6 space-y-4 h-fit shadow-xs"
          >
            <div className="flex items-center gap-2.5">
              <FilePlus2 className="w-5 h-5 text-[#DC2626] dark:text-[#EF4444]" />
              <h2 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
                {pageDraft.id ? 'Edit Custom Page' : 'Add New Page'}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                  Page Title (Nav &amp; Heading)
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.pageTitle}
                  value={pageDraft.title}
                  onChange={(e) => setPageDraft({ ...pageDraft, title: e.target.value })}
                  placeholder="e.g. Diet Plans"
                  className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                  Subtitle / Label (Optional)
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.pageSubtitle}
                  value={pageDraft.subtitle}
                  onChange={(e) =>
                    setPageDraft({ ...pageDraft, subtitle: e.target.value })
                  }
                  placeholder="e.g. Nutrition"
                  className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                URL Slug (Optional — auto-created from title)
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.pageSlug}
                value={pageDraft.slug}
                onChange={(e) => setPageDraft({ ...pageDraft, slug: e.target.value })}
                placeholder="e.g. diet-plans"
                className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                Short Summary
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.pageSummary}
                value={pageDraft.summary}
                onChange={(e) => setPageDraft({ ...pageDraft, summary: e.target.value })}
                placeholder="One-line overview shown on Home & Page top"
                className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                Page Content (Leave empty along with photo/highlights to auto-hide page)
              </label>
              <textarea
                rows={4}
                maxLength={FIELD_LIMITS.pageContent}
                value={pageDraft.content}
                onChange={(e) => setPageDraft({ ...pageDraft, content: e.target.value })}
                placeholder="Write full page details, schedule, or program info..."
                className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                Bullet Highlights (one per line, optional)
              </label>
              <textarea
                rows={3}
                value={pageHighlightsText}
                onChange={(e) => setPageHighlightsText(e.target.value)}
                placeholder={'Custom meal schedule\nWeekly body check-in'}
                className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs text-zinc-700 dark:text-zinc-300">
                Page Photo URL or Upload (Optional)
              </label>
              <input
                type="text"
                value={pageDraft.photoUrl}
                onChange={(e) =>
                  setPageDraft({ ...pageDraft, photoUrl: e.target.value })
                }
                placeholder="https://... or upload below"
                className="w-full px-3.5 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 px-3 py-1.5 border border-zinc-300 dark:border-white/15 rounded text-xs text-zinc-800 dark:text-zinc-200 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#DC2626] dark:text-[#EF4444]" />
                  <span>Upload Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      void handleFileUpload(e, (url) =>
                        setPageDraft((prev) => ({ ...prev, photoUrl: url })),
                      )
                    }
                  />
                </label>
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) {
                      setPageDraft((prev) => ({ ...prev, photoUrl: e.target.value }));
                    }
                  }}
                  className="px-2.5 py-1.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 rounded text-xs text-zinc-800 dark:text-zinc-300"
                >
                  <option value="">Choose studio preset...</option>
                  {PRESET_ASSETS.map((a) => (
                    <option key={a.url} value={a.url}>
                      {a.label}
                    </option>
                  ))}
                </select>
                {pageDraft.photoUrl ? (
                  <button
                    type="button"
                    onClick={() => setPageDraft((prev) => ({ ...prev, photoUrl: '' }))}
                    className="text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                  >
                    Clear Photo
                  </button>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                  Button Action
                </label>
                <select
                  value={pageDraft.ctaAction}
                  onChange={(e) =>
                    setPageDraft({
                      ...pageDraft,
                      ctaAction: e.target.value as CustomPageCtaAction,
                    })
                  }
                  className="w-full px-3 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 rounded-md text-xs text-zinc-950 dark:text-white"
                >
                  <option value="whatsapp">WhatsApp</option>
                  <option value="join">Join Form</option>
                  <option value="none">No Button</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                  Button Label
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.pageCtaText}
                  value={pageDraft.ctaText}
                  onChange={(e) =>
                    setPageDraft({ ...pageDraft, ctaText: e.target.value })
                  }
                  placeholder="Message on WhatsApp"
                  className="w-full px-3 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 rounded-md text-xs text-zinc-950 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-700 dark:text-zinc-300 mb-1">
                  Order
                </label>
                <input
                  type="number"
                  min={0}
                  value={pageDraft.sortOrder}
                  onChange={(e) =>
                    setPageDraft({ ...pageDraft, sortOrder: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 rounded-md text-xs text-zinc-950 dark:text-white font-mono"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={busy}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold rounded-md transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>{pageDraft.id ? 'Update Page' : 'Save Page'}</span>
              </button>
              {pageDraft.id ? (
                <button
                  type="button"
                  onClick={() => {
                    setPageDraft({
                      id: '',
                      slug: '',
                      title: '',
                      subtitle: '',
                      summary: '',
                      content: '',
                      highlights: [],
                      photoUrl: '',
                      ctaText: 'Message on WhatsApp',
                      ctaAction: 'whatsapp',
                      sortOrder: customPages.length + 1,
                    });
                    setPageHighlightsText('');
                  }}
                  className="px-4 py-2.5 border border-zinc-300 dark:border-white/15 text-xs text-zinc-700 dark:text-zinc-300 rounded-md"
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {customPages.length === 0 ? (
              <div className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
                No custom pages yet. Add any new page on the left to display it in the site menu and when scrolling down Home.
              </div>
            ) : null}

            {customPages.map((pg) => {
              const live = isCustomPagePopulated(pg);
              return (
                <div
                  key={pg.id}
                  className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
                        {pg.title}
                      </h3>
                      <span
                        className={`text-xs font-medium ${
                          live
                            ? 'text-[#16A34A] dark:text-[#22C55E]'
                            : 'text-zinc-600 dark:text-zinc-400'
                        }`}
                      >
                        {live ? 'Live on site' : 'Hidden (empty)'}
                      </span>
                    </div>
                    <p className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
                      /page/{pg.slug}
                    </p>
                    {pg.summary ? (
                      <p className="text-sm text-zinc-700 dark:text-zinc-300 truncate">
                        {pg.summary}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setPageDraft(pg);
                        setPageHighlightsText(pg.highlights.join('\n'));
                      }}
                      className="px-3.5 py-2 border border-zinc-300 dark:border-white/15 hover:border-zinc-500 dark:hover:border-white/35 text-xs font-medium text-zinc-900 dark:text-white rounded-md"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void deleteCustomPage(pg.id)
                          .then(() => notify('ok', 'Custom page deleted.'))
                          .catch((err) =>
                            notify(
                              'err',
                              err instanceof Error ? err.message : 'Delete failed.',
                            ),
                          );
                      }}
                      className="p-2 border border-zinc-300 dark:border-white/15 hover:border-[#DC2626] text-zinc-500 dark:text-zinc-400 hover:text-[#DC2626] dark:hover:text-[#EF4444] rounded-md"
                      aria-label={`Delete ${pg.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* TAB 8: Change Admin Username & Password */}
      {tab === 'account' ? (
        <div className="max-w-lg border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-6 md:p-8 space-y-5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-5 h-5 text-[#DC2626] dark:text-[#EF4444]" />
            <h2 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
              Change Username &amp; Password
            </h2>
          </div>

          <form onSubmit={handleChangeCredentials} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPasswordInput}
                onChange={(e) => setCurrentPasswordInput(e.target.value)}
                placeholder="Enter current password"
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                New Username
              </label>
              <input
                type="text"
                required
                minLength={3}
                maxLength={50}
                value={newUsernameInput}
                onChange={(e) => setNewUsernameInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                New Password (leave blank to keep current)
              </label>
              <input
                type="password"
                minLength={6}
                maxLength={128}
                value={newPasswordInput}
                onChange={(e) => setNewPasswordInput(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
              />
            </div>

            {newPasswordInput ? (
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  maxLength={128}
                  value={confirmNewPasswordInput}
                  onChange={(e) => setConfirmNewPasswordInput(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white"
                />
              </div>
            ) : null}

            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-sm font-semibold rounded-md transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Update Username &amp; Password</span>
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
