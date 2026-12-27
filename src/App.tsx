import { useEffect, useState } from 'react';
import { AdminScreen } from './admin/AdminScreen';
import { Storefront } from './components/Storefront';
import { CATALOG_VERSION, normalizeCategory, seedProducts } from './data/products';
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

  const storedVersion = readStored<string>('bob-catalog-version', '1');
  if (storedVersion !== CATALOG_VERSION) {
    const custom = stored
      .filter((product) => product && typeof product.id === 'string' && product.id.startsWith('custom-'))
      .map((product) => ({ ...product, category: normalizeCategory(product.category) }));
    return [...custom, ...seedProducts];
  }

  return stored.map((product) => ({ ...product, category: normalizeCategory(product.category) }));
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
