import { useEffect, useState } from 'react';
import { AdminScreen } from './admin/AdminScreen';
import { Storefront } from './components/Storefront';
import { CATALOG_VERSION, isLegacyCatalogPhoto, normalizeCategory, seedProducts } from './data/products';
import type { Banner, CartLine, Offer, Order, Product } from './types';

const defaultBanners: Banner[] = [
  {
    id: 'welcome',
    title: 'Beauty that fits your budget',
    text: 'Get 10% off your first glow-up with code GLOW10.',
    button: 'Shop the edit',
    active: true,
  },
  {
    id: 'delivery',
    title: 'Free delivery over KSh 3,500',
    text: 'From our Utawala shelves to your Nairobi doorstep.',
    button: 'Explore best sellers',
    active: true,
  },
];

const defaultOffers: Offer[] = [
  { id: 'glow', title: 'Glow starter offer', detail: '10% off eligible orders', code: 'GLOW10', active: true },
  {
    id: 'utawala',
    title: 'Utawala local love',
    detail: '15% off eligible orders',
    code: 'UTAWALA15',
    active: true,
  },
];

function readStored<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function loadCatalog(): Product[] {
  const stored = readStored<Product[] | null>('bob-products', null);
  if (!Array.isArray(stored) || stored.length === 0) return seedProducts;

  const storedVersion = String(readStored<string | number>('bob-catalog-version', '1'));
  const normalized = stored
    .filter((product) => product && typeof product.id === 'string')
    .map((product) => ({ ...product, category: normalizeCategory(product.category) }));

  if (storedVersion !== CATALOG_VERSION) {
    const storedById = new Map(normalized.map((product) => [product.id, product]));
    const custom = normalized.filter((product) => product.id.startsWith('custom-'));
    // Refresh catalog defaults, but keep any photo staff uploaded or pasted for a catalog product.
    const refreshedCatalog = seedProducts.map((seed) => {
      const previous = storedById.get(seed.id);
      const staffPhoto =
        storedVersion === '2' && previous?.image && !isLegacyCatalogPhoto(previous.image)
          ? previous.image
          : undefined;
      return staffPhoto ? { ...seed, image: staffPhoto } : seed;
    });
    return [...custom, ...refreshedCatalog];
  }

  return normalized;
}

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [products, setProducts] = useState<Product[]>(loadCatalog);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [orders, setOrders] = useState<Order[]>(() => readStored<Order[]>('bob-orders', []));
  const [banners, setBanners] = useState<Banner[]>(() => readStored('bob-banners', defaultBanners));
  const [offers, setOffers] = useState<Offer[]>(() => readStored('bob-offers', defaultOffers));

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => localStorage.setItem('bob-products', JSON.stringify(products)), [products]);
  useEffect(() => localStorage.setItem('bob-catalog-version', CATALOG_VERSION), []);
  useEffect(() => localStorage.setItem('bob-orders', JSON.stringify(orders)), [orders]);
  useEffect(() => localStorage.setItem('bob-banners', JSON.stringify(banners)), [banners]);
  useEffect(() => localStorage.setItem('bob-offers', JSON.stringify(offers)), [offers]);

  const navigate = (nextPath: string) => {
    if (nextPath !== window.location.pathname) {
      window.history.pushState({}, '', nextPath);
    }
    setPath(nextPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (path.startsWith('/admin')) {
    return (
      <AdminScreen
        products={products}
        setProducts={setProducts}
        orders={orders}
        setOrders={setOrders}
        banners={banners}
        setBanners={setBanners}
        offers={offers}
        setOffers={setOffers}
        navigate={navigate}
      />
    );
  }

  return (
    <Storefront
      products={products}
      cart={cart}
      setCart={setCart}
      setOrders={setOrders}
      isShop={path.startsWith('/shop')}
      navigate={navigate}
    />
  );
}

export default App;
