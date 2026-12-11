import { useCallback, useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { JoinModal } from './components/JoinModal';
import { Navbar } from './components/Navbar';
import { ShopOrderModal } from './components/ShopOrderModal';
import { GymDataProvider, useGymData } from './context/GymDataContext';
import { AdminPage } from './pages/AdminPage';
import { CustomPageView } from './pages/CustomPageView';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { MapPage } from './pages/MapPage';
import { PackagesPage } from './pages/PackagesPage';
import { ShopPage } from './pages/ShopPage';
import { TrainersPage } from './pages/TrainersPage';
import { PageRoute, ShopItem } from './types';

function parseRouteFromPath(pathname: string): PageRoute {
  const clean = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  switch (clean) {
    case '/':
      return 'home';
    case '/trainers':
      return 'trainers';
    case '/packages':
      return 'packages';
    case '/shop':
      return 'shop';
    case '/gallery':
      return 'gallery';
    case '/map':
      return 'map';
    case '/admin':
      return 'admin';
    default: {
      if (clean.startsWith('/page/')) {
        const slug = clean.slice('/page/'.length).trim();
        if (slug) return `page:${slug}`;
      }
      return 'home';
    }
  }
}

function routeToPath(route: PageRoute): string {
  if (route === 'home') return '/';
  if (route.startsWith('page:')) return `/page/${route.slice('page:'.length)}`;
  return `/${route}`;
}

function AppShell() {
  const {
    hasTrainers,
    hasPackages,
    hasShop,
    hasGallery,
    hasMap,
    visibleCustomPages,
    loading,
  } = useGymData();

  const [route, setRoute] = useState<PageRoute>(() =>
    parseRouteFromPath(window.location.pathname),
  );
  const [joinOpen, setJoinOpen] = useState(false);
  const [joinPackageId, setJoinPackageId] = useState<string | null>(null);
  const [activeShopItem, setActiveShopItem] = useState<ShopItem | null>(null);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRouteFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute: PageRoute) => {
    const nextPath = routeToPath(nextRoute);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openJoin = useCallback((packageId?: string) => {
    setJoinPackageId(packageId ?? null);
    setJoinOpen(true);
  }, []);

  const openContact = useCallback(() => {
    const el = document.getElementById('contact-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const activeCustomPage = route.startsWith('page:')
    ? visibleCustomPages.find((p) => p.slug === route.slice('page:'.length)) ?? null
    : null;

  const isRouteVisible =
    route === 'home' ||
    route === 'admin' ||
    (route === 'trainers' && hasTrainers) ||
    (route === 'packages' && hasPackages) ||
    (route === 'shop' && hasShop) ||
    (route === 'gallery' && hasGallery) ||
    (route === 'map' && hasMap) ||
    Boolean(activeCustomPage);

  const effectiveRoute: PageRoute = loading || isRouteVisible ? route : 'home';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#09090B] text-zinc-950 dark:text-[#FAFAFA] overflow-x-clip transition-colors duration-200">
      <Navbar
        currentRoute={effectiveRoute}
        onNavigate={navigate}
        onOpenJoin={() => openJoin()}
        onOpenContact={openContact}
      />

      <main className="flex-1">
        {effectiveRoute === 'home' ? (
          <HomePage
            onNavigate={navigate}
            onOpenJoin={openJoin}
            onOrderItem={setActiveShopItem}
          />
        ) : null}
        {effectiveRoute === 'trainers' ? (
          <TrainersPage onOpenJoin={() => openJoin()} />
        ) : null}
        {effectiveRoute === 'packages' ? <PackagesPage /> : null}
        {effectiveRoute === 'shop' ? (
          <ShopPage onOrderItem={setActiveShopItem} />
        ) : null}
        {effectiveRoute === 'gallery' ? <GalleryPage /> : null}
        {effectiveRoute === 'map' ? <MapPage /> : null}
        {effectiveRoute === 'admin' ? <AdminPage /> : null}
        {effectiveRoute.startsWith('page:') && activeCustomPage ? (
          <CustomPageView page={activeCustomPage} onOpenJoin={() => openJoin()} />
        ) : null}
      </main>

      <Footer onNavigate={navigate} />

      <JoinModal
        open={joinOpen}
        initialPackageId={joinPackageId}
        onClose={() => setJoinOpen(false)}
      />

      <ShopOrderModal
        item={activeShopItem}
        onClose={() => setActiveShopItem(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <GymDataProvider>
        <AppShell />
      </GymDataProvider>
    </ErrorBoundary>
  );
}
