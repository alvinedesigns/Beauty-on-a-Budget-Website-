import { useEffect, useMemo, useState, type Dispatch, type FormEvent, type SetStateAction } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  ArrowRight,
  ShoppingBag,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock3,
  ExternalLink,
  Heart,
  Instagram,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Package,
  Pencil,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Truck,
  Upload,
  X,
} from 'lucide-react';
import { brands, categories, seedProducts, type Product } from '@/data/products';
import { createWhatsAppLink, store } from '@/config/store';
import { supabase } from '@/lib/supabase';

type CartLine = { product: Product; quantity: number };
type DeliveryOption = { id: string; label: string; detail: string; price: number };
type Order = {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  delivery: string;
  total: number;
  status: 'Pending' | 'Paid' | 'Dispatched';
  items: CartLine[];
};
type Banner = { id: string; title: string; text: string; button: string; active: boolean };
type Offer = { id: string; title: string; detail: string; code: string; active: boolean };

const deliveryOptions: DeliveryOption[] = [
  { id: 'pickup', label: 'In-Store Pickup – Utawala Shop', detail: 'Free', price: 0 },
  { id: 'utawala', label: 'Utawala / Eastern Bypass Rider', detail: 'KSh 150', price: 150 },
  { id: 'nairobi', label: 'Nairobi CBD & Environs Rider', detail: 'KSh 300', price: 300 },
  { id: 'nationwide', label: 'Nationwide Parcel – G4S / Wells Fargo', detail: 'KSh 450', price: 450 },
];

const defaultBanners: Banner[] = [
  { id: 'welcome', title: 'Beauty that fits your budget', text: 'Get 10% off your first glow-up with code GLOW10.', button: 'Shop the edit', active: true },
  { id: 'delivery', title: 'Free delivery over KSh 3,500', text: 'From our Utawala shelves to your Nairobi doorstep.', button: 'Explore best sellers', active: true },
];

const defaultOffers: Offer[] = [
  { id: 'glow', title: 'Glow starter offer', detail: '10% off eligible orders', code: 'GLOW10', active: true },
  { id: 'utawala', title: 'Utawala local love', detail: '15% off eligible orders', code: 'UTAWALA15', active: true },
];

const formatKES = (amount: number) => `KSh ${amount.toLocaleString('en-KE')}`;

function readStored<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [products, setProducts] = useState<Product[]>(() => readStored('bob-products', seedProducts));
  const [cart, setCart] = useState<CartLine[]>([]);
  const [orders, setOrders] = useState<Order[]>(() => readStored('bob-orders', []));
  const [banners, setBanners] = useState<Banner[]>(() => readStored('bob-banners', defaultBanners));
  const [offers, setOffers] = useState<Offer[]>(() => readStored('bob-offers', defaultOffers));

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => localStorage.setItem('bob-products', JSON.stringify(products)), [products]);
  useEffect(() => localStorage.setItem('bob-orders', JSON.stringify(orders)), [orders]);
  useEffect(() => localStorage.setItem('bob-banners', JSON.stringify(banners)), [banners]);
  useEffect(() => localStorage.setItem('bob-offers', JSON.stringify(offers)), [offers]);

  const navigate = (nextPath: string) => {
    window.history.pushState({}, '', nextPath);
    setPath(nextPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (path.startsWith('/admin')) {
    return <AdminScreen products={products} setProducts={setProducts} orders={orders} setOrders={setOrders} banners={banners} setBanners={setBanners} offers={offers} setOffers={setOffers} navigate={navigate} />;
  }

  return <Storefront products={products} cart={cart} setCart={setCart} setOrders={setOrders} banners={banners} navigate={navigate} />;
}

function Storefront({ products, cart, setCart, setOrders, banners, navigate }: {
  products: Product[];
  cart: CartLine[];
  setCart: Dispatch<SetStateAction<CartLine[]>>;
  setOrders: Dispatch<SetStateAction<Order[]>>;
  banners: Banner[];
  navigate: (path: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [bagOpen, setBagOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickView, setQuickView] = useState<Product | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<Product['category'] | 'All'>('All');

  const bagCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const addToBag = (product: Product, quantity = 1) => {
    setCart((current) => {
      const existing = current.find((line) => line.product.id === product.id);
      if (existing) {
        return current.map((line) => line.product.id === product.id ? { ...line, quantity: line.quantity + quantity } : line);
      }
      return [...current, { product, quantity }];
    });
    setBagOpen(true);
  };

  const navTo = (target: string) => {
    setMobileOpen(false);
    navigate(target);
  };

  const scrollToSection = (id: string) => {
    setMobileOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="app-shell">
      <AnnouncementBar />
      <header className="site-header">
        <div className="container header-inner">
          <button className="brand-lockup" onClick={() => navTo('/')} aria-label="Beauty On A Budget home">
            <img src="/Beauty_on_a_budget_logo.png" alt="Beauty On A Budget" />
          </button>
          <nav className="desktop-nav" aria-label="Main navigation">
            <button onClick={() => navTo('/')}>Home</button>
            <button onClick={() => navTo('/shop')}>Shop</button>
            <button onClick={() => scrollToSection('offers')}>Deals & Bundles</button>
            <button onClick={() => scrollToSection('visit-store')}>Visit Utawala Store</button>
          </nav>
          <div className="header-actions">
            <div className="header-search">
              <Search size={16} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && navTo(`/shop?search=${encodeURIComponent(search)}`)} placeholder="Search your next beauty find" aria-label="Search products" />
            </div>
            <a className="whatsapp-button compact" href={createWhatsAppLink('Hi Beauty On A Budget, I would like help choosing a product.')} target="_blank" rel="noreferrer">
              <MessageCircle size={16} /> <span>WhatsApp</span>
            </a>
            <button className="bag-button" onClick={() => setBagOpen(true)} aria-label={`Open shopping bag with ${bagCount} items`}>
              <ShoppingBag size={17} /> <span>Bag</span><b>{bagCount}</b>
            </button>
            <button className="mobile-menu-button" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={22} /></button>
          </div>
        </div>
        {mobileOpen && <MobileMenu onClose={() => setMobileOpen(false)} navigate={navTo} scrollToSection={scrollToSection} />}
      </header>

      {pathIsShop() ? (
        <ShopPage products={products} search={search} setSearch={setSearch} activeCategory={activeCategory} setActiveCategory={setActiveCategory} addToBag={addToBag} setQuickView={setQuickView} />
      ) : (
        <HomePage products={products} banners={banners} addToBag={addToBag} setQuickView={setQuickView} onShop={() => navTo('/shop')} onCategory={(category) => { setActiveCategory(category); navTo('/shop'); }} />
      )}

      <Footer navigate={navTo} />
      <a className="floating-whatsapp" href={createWhatsAppLink('Hi Beauty On A Budget, I would like to place an order.')} target="_blank" rel="noreferrer"><MessageCircle size={18} /><span>Order on WhatsApp</span></a>
      {quickView && <QuickView product={quickView} onClose={() => setQuickView(null)} addToBag={addToBag} />}
      {bagOpen && <BagDrawer cart={cart} setCart={setCart} setOrders={setOrders} onClose={() => { setBagOpen(false); setCheckoutOpen(false); }} checkoutOpen={checkoutOpen} setCheckoutOpen={setCheckoutOpen} />}
    </div>
  );

  function pathIsShop() {
    return window.location.pathname.startsWith('/shop');
  }
}

function AnnouncementBar() {
  return <div className="announcement"><div className="container announcement-inner"><span><MapPin size={14} /> Walk-In Shop in Utawala, Nairobi</span><span>Same-Day Nairobi Delivery</span><span>Free Delivery Over KSh 3,500</span><a href={`tel:${store.primaryWhatsApp}`}><Phone size={13} /> {store.primaryPhoneLabel}</a></div></div>;
}

function MobileMenu({ onClose, navigate, scrollToSection }: { onClose: () => void; navigate: (path: string) => void; scrollToSection: (id: string) => void }) {
  return <div className="mobile-menu-backdrop" onClick={onClose}><aside className="mobile-menu glass-panel" onClick={(event) => event.stopPropagation()}><div className="mobile-menu-top"><span>Menu</span><button onClick={onClose}><X size={20} /></button></div><button onClick={() => navigate('/')}>Home</button><button onClick={() => navigate('/shop')}>Shop all products</button><button onClick={() => scrollToSection('offers')}>Deals & Bundles</button><button onClick={() => scrollToSection('visit-store')}>Visit Utawala Store</button><a className="whatsapp-button" href={createWhatsAppLink('Hi Beauty On A Budget, I need help with an order.')} target="_blank" rel="noreferrer"><MessageCircle size={17} /> Chat on WhatsApp</a></aside></div>;
}

function HomePage({ products, banners, addToBag, setQuickView, onShop, onCategory }: {
  products: Product[];
  banners: Banner[];
  addToBag: (product: Product, quantity?: number) => void;
  setQuickView: (product: Product) => void;
  onShop: () => void;
  onCategory: (category: Product['category']) => void;
}) {
  const bestSellers = products.filter((product) => product.bestSeller).slice(0, 6);
  const deals = products.filter((product) => product.price < 1500).slice(0, 6);
  const newArrivals = products.filter((product) => product.newArrival).slice(0, 6);
  const activeBanner = banners.find((banner) => banner.active) ?? banners[0];

  return <main>
    <section className="hero-section container">
      <div className="hero-copy">
        <span className="eyebrow"><Sparkles size={14} /> Nairobi's beauty edit</span>
        <h1>Authentic beauty & cosmetics <em>without breaking the bank.</em></h1>
        <p>Genuine skincare, makeup, haircare and fragrances, carefully curated for your glow-up and ready online or in-store in Utawala.</p>
        <div className="hero-actions"><button className="button button-primary" onClick={onShop}>Shop all products <ArrowRight size={17} /></button><a className="button button-quiet" href={createWhatsAppLink('Hi Beauty On A Budget, I would like to order via WhatsApp.')} target="_blank" rel="noreferrer"><MessageCircle size={17} /> Order on WhatsApp</a></div>
        <div className="hero-proof"><div><b>30+</b><span>beauty finds</span></div><div><b>100%</b><span>authentic promise</span></div><div><b>Nairobi</b><span>same-day delivery</span></div></div>
      </div>
      <div className="hero-art glass-panel">
        <div className="ambient-orb orb-one" /><div className="ambient-orb orb-two" />
        <div className="hero-art-label"><span>Curated in Utawala</span><b>the everyday glow edit</b></div>
        <div className="product-stage hero-stage"><Mockup product={products.find((product) => product.brand === 'The Ordinary') ?? products[0]} large /><Mockup product={products.find((product) => product.brand === 'Garnier') ?? products[3]} large secondary /></div>
        <div className="hero-floating-note"><Star size={15} fill="currentColor" /> Loved by Nairobi beauty shoppers</div>
      </div>
    </section>

    <section className="container category-section"><div className="section-heading"><div><span className="eyebrow">Find your ritual</span><h2>Shop by category</h2></div><button className="text-link" onClick={onShop}>View all <ArrowRight size={15} /></button></div><div className="category-grid">{categories.map((category, index) => <button className={`category-tile tile-${index + 1}`} key={category} onClick={() => onCategory(category)}><span className="category-number">0{index + 1}</span><div><b>{category}</b><small>{products.filter((product) => product.category === category).length} curated picks</small></div><ArrowRight size={18} /></button>)}</div></section>

    <PromoBanner banner={activeBanner} onShop={onShop} />
    <ProductRail title="Best Sellers in Nairobi" eyebrow="The tried & loved edit" products={bestSellers} addToBag={addToBag} setQuickView={setQuickView} />
    <ProductRail title="Budget Deals Under KSh 1,500" eyebrow="Glow more, spend less" products={deals} addToBag={addToBag} setQuickView={setQuickView} />
    <TrustStrip />
    <ProductRail title="New Arrivals" eyebrow="Fresh on the shelf" products={newArrivals} addToBag={addToBag} setQuickView={setQuickView} />
    <VisitStore />
  </main>;
}

function PromoBanner({ banner, onShop }: { banner: Banner; onShop: () => void }) {
  return <section className="container promo-wrap" id="offers"><div className="promo-banner glass-panel"><div className="promo-glow" /><span className="eyebrow"><Tag size={14} /> Boutique offer</span><h2>{banner.title}</h2><p>{banner.text}</p><button className="button button-light" onClick={onShop}>{banner.button} <ArrowRight size={16} /></button><div className="promo-seal">BOB<br /><span>edit</span></div></div></section>;
}

function ProductRail({ title, eyebrow, products, addToBag, setQuickView }: { title: string; eyebrow: string; products: Product[]; addToBag: (product: Product, quantity?: number) => void; setQuickView: (product: Product) => void }) {
  const [offset, setOffset] = useState(0);
  const visible = products.slice(offset, offset + 4);
  return <section className="container product-section"><div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div><div className="rail-actions"><button className="icon-button" onClick={() => setOffset(Math.max(0, offset - 1))} disabled={offset === 0}><ChevronLeft size={18} /></button><button className="icon-button" onClick={() => setOffset(Math.min(Math.max(0, products.length - 4), offset + 1))} disabled={offset >= products.length - 4}><ChevronRight size={18} /></button></div></div><div className="product-grid">{visible.map((product) => <ProductCard key={product.id} product={product} addToBag={addToBag} setQuickView={setQuickView} />)}</div></section>;
}

function ProductCard({ product, addToBag, setQuickView }: { product: Product; addToBag: (product: Product, quantity?: number) => void; setQuickView: (product: Product) => void }) {
  const discount = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;
  return <article className="product-card"><div className="product-image" onClick={() => setQuickView(product)}><div className="product-badges">{discount > 0 && <span className="sale-badge">-{discount}%</span>}<span className="soft-badge">{product.size}</span></div><button className="heart-button" aria-label={`Save ${product.name}`}><Heart size={16} /></button><Mockup product={product} /></div><div className="product-details"><div className="product-meta"><span>{product.brand}</span><span>{product.category}</span></div><button className="product-name" onClick={() => setQuickView(product)}>{product.name}</button><div className="price-row"><strong>{formatKES(product.price)}</strong>{product.originalPrice && <del>{formatKES(product.originalPrice)}</del>}</div><div className="product-actions"><button className="button button-primary small" onClick={() => addToBag(product)}><Plus size={15} /> Add to bag</button><a className="quick-whatsapp" href={createWhatsAppLink(`Hi Beauty On A Budget, I would like to order: ${product.name} - ${formatKES(product.price)}.`)} target="_blank" rel="noreferrer" aria-label={`Order ${product.name} on WhatsApp`}><MessageCircle size={16} /></a></div></div></article>;
}

function Mockup({ product, large = false, secondary = false }: { product: Product; large?: boolean; secondary?: boolean }) {
  return <div className={`mockup mockup-${product.mockup} tone-${product.tone} ${large ? 'large' : ''} ${secondary ? 'secondary' : ''}`}><div className="mockup-cap" /><div className="mockup-label"><small>{product.brand}</small><b>{product.name.split(' ').slice(0, 2).join(' ')}</b><span>{product.size}</span></div><div className="mockup-shine" /></div>;
}

function TrustStrip() {
  const items = [[ShieldCheck, '100% Authentic Products', 'Genuine beauty, always'], [Truck, 'Same-Day Nairobi Delivery', 'Fast from Utawala'], [MapPin, 'Walk-In Utawala Shop', 'Come say hi in person'], [MessageCircle, 'M-Pesa & WhatsApp Checkout', 'Easy, familiar, local']];
  return <section className="trust-section"><div className="container trust-grid">{items.map(([Icon, title, detail]) => <div className="trust-item" key={title as string}><span className="trust-icon"><Icon size={19} /></span><div><b>{title as string}</b><small>{detail as string}</small></div></div>)}</div></section>;
}

function VisitStore() {
  return <section className="container visit-section" id="visit-store"><div className="visit-copy"><span className="eyebrow"><MapPin size={14} /> Visit us in person</span><h2>Your beauty shelf, IRL.</h2><p>Find your next favourite in our Utawala shop, get help choosing your routine, and leave with something that makes you feel good.</p><div className="hours-list">{store.shopHours.map((hours) => <span key={hours}><Clock3 size={15} /> {hours}</span>)}</div><div className="visit-contact"><a href={`tel:${store.primaryWhatsApp}`}><Phone size={15} /> {store.primaryPhoneLabel}</a><a href={createWhatsAppLink('Hi Beauty On A Budget, I am visiting the Utawala shop.', store.customerCareWhatsApp)} target="_blank" rel="noreferrer"><MessageCircle size={15} /> {store.customerCarePhoneLabel}</a></div></div><div className="map-card glass-panel"><div className="map-grid" /><div className="map-pin"><MapPin size={23} fill="currentColor" /></div><div className="map-card-content"><span>Beauty On A Budget</span><b>Utawala, Eastern Bypass</b><a href={store.mapsUrl} target="_blank" rel="noreferrer">Open in Google Maps <ExternalLink size={14} /></a></div></div></section>;
}

function ShopPage({ products, search, setSearch, activeCategory, setActiveCategory, addToBag, setQuickView }: { products: Product[]; search: string; setSearch: (value: string) => void; activeCategory: Product['category'] | 'All'; setActiveCategory: (category: Product['category'] | 'All') => void; addToBag: (product: Product, quantity?: number) => void; setQuickView: (product: Product) => void }) {
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(5000);
  const [stockOnly, setStockOnly] = useState(false);
  const [sort, setSort] = useState('Featured');
  const [mobileFilters, setMobileFilters] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);
  const filtered = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const result = products.filter((product) => {
      const matchesSearch = !normalizedSearch || `${product.name} ${product.brand} ${product.category}`.toLowerCase().includes(normalizedSearch);
      const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
      const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(product.brand);
      return matchesSearch && matchesCategory && matchesBrand && product.price <= maxPrice && (!stockOnly || product.stock);
    });
    return [...result].sort((a, b) => sort === 'Price: Low to High' ? a.price - b.price : sort === 'Price: High to Low' ? b.price - a.price : sort === 'Best Selling' ? Number(b.bestSeller) - Number(a.bestSeller) : Number(b.featured) - Number(a.featured));
  }, [products, search, activeCategory, selectedBrands, maxPrice, stockOnly, sort]);

  const toggleBrand = (brand: string) => setSelectedBrands((current) => current.includes(brand) ? current.filter((item) => item !== brand) : [...current, brand]);
  return <main className="shop-page container"><div className="shop-heading"><div><span className="eyebrow">The full beauty edit</span><h1>Shop all products</h1><p>Curated essentials, genuine brands, and little luxuries for every budget.</p></div><div className="shop-top-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products, brands or categories" /></div></div><div className="shop-layout"><aside className={`filter-panel glass-panel ${mobileFilters ? 'open' : ''}`}><div className="filter-heading"><b>Refine your edit</b><button onClick={() => setMobileFilters(false)} className="mobile-only"><X size={18} /></button></div><label className="filter-label">Category</label><div className="filter-list"><button className={activeCategory === 'All' ? 'active' : ''} onClick={() => setActiveCategory('All')}>All products <span>{products.length}</span></button>{categories.map((category) => <button className={activeCategory === category ? 'active' : ''} key={category} onClick={() => setActiveCategory(category)}>{category}<span>{products.filter((product) => product.category === category).length}</span></button>)}</div><label className="filter-label">Brands</label><div className="brand-checks">{brands.map((brand) => <label key={brand}><input type="checkbox" checked={selectedBrands.includes(brand)} onChange={() => toggleBrand(brand)} /><span>{brand}</span></label>)}</div><label className="filter-label">Price up to <b>{formatKES(maxPrice)}</b></label><input className="price-range" type="range" min="500" max="5000" step="50" value={maxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))} /><label className="toggle-row"><span>In stock only</span><input type="checkbox" checked={stockOnly} onChange={(event) => setStockOnly(event.target.checked)} /><i /></label></aside><div className="shop-results"><div className="results-toolbar"><button className="filter-trigger" onClick={() => setMobileFilters(true)}><SlidersHorizontal size={16} /> Filters</button><span>{filtered.length} products</span><label>Sort by <select value={sort} onChange={(event) => setSort(event.target.value)}><option>Featured</option><option>Best Selling</option><option>Price: Low to High</option><option>Price: High to Low</option></select><ChevronDown size={14} /></label></div>{filtered.length > 0 ? <><div className="product-grid shop-grid">{filtered.slice(0, visibleCount).map((product) => <ProductCard key={product.id} product={product} addToBag={addToBag} setQuickView={setQuickView} />)}</div>{visibleCount < filtered.length && <button className="load-more" onClick={() => setVisibleCount((count) => count + 12)}>Load more products <ArrowRight size={16} /></button>}</> : <div className="empty-state"><Sparkles size={25} /><h3>Nothing found in this edit</h3><p>Try another search or widen your filters.</p><button className="button button-primary" onClick={() => { setSearch(''); setActiveCategory('All'); setSelectedBrands([]); setMaxPrice(5000); }}>Clear filters</button></div>}</div></div></main>;
}

function QuickView({ product, onClose, addToBag }: { product: Product; onClose: () => void; addToBag: (product: Product, quantity?: number) => void }) {
  const [quantity, setQuantity] = useState(1);
  return <div className="modal-backdrop" onClick={onClose}><section className="quick-view glass-panel" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={onClose}><X size={20} /></button><div className="quick-image product-image"><Mockup product={product} large /></div><div className="quick-content"><span className="eyebrow">{product.brand} · {product.category}</span><h2>{product.name}</h2><p className="quick-description">{product.description}</p><div className="quick-price"><strong>{formatKES(product.price)}</strong>{product.originalPrice && <del>{formatKES(product.originalPrice)}</del>}</div><div className="quick-tags"><span>{product.size}</span><span>{product.type}</span><span><Check size={13} /> In stock</span></div><div className="quick-info"><div><b>Why you’ll love it</b><ul>{product.benefits.map((benefit) => <li key={benefit}><CircleCheck size={14} /> {benefit}</li>)}</ul></div><div><b>How to use</b><p>{product.use}</p></div></div><div className="quick-actions"><div className="quantity-control"><button onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={15} /></button><b>{quantity}</b><button onClick={() => setQuantity(quantity + 1)}><Plus size={15} /></button></div><button className="button button-primary" onClick={() => { addToBag(product, quantity); onClose(); }}>Add to bag <ShoppingBag size={16} /></button><a className="button button-whatsapp" href={createWhatsAppLink(`Hi Beauty On A Budget, I would like to order ${quantity} x ${product.name} for ${formatKES(product.price * quantity)}.`)} target="_blank" rel="noreferrer"><MessageCircle size={16} /> WhatsApp</a></div></div></section></div>;
}

function BagDrawer({ cart, setCart, setOrders, onClose, checkoutOpen, setCheckoutOpen }: { cart: CartLine[]; setCart: Dispatch<SetStateAction<CartLine[]>>; setOrders: Dispatch<SetStateAction<Order[]>>; onClose: () => void; checkoutOpen: boolean; setCheckoutOpen: (open: boolean) => void }) {
  const [promo, setPromo] = useState('');
  const [promoApplied, setPromoApplied] = useState('');
  const [deliveryId, setDeliveryId] = useState('pickup');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const subtotal = cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const discountRate = promoApplied === 'GLOW10' ? 0.1 : promoApplied === 'UTAWALA15' ? 0.15 : 0;
  const discount = Math.round(subtotal * discountRate);
  const delivery = deliveryOptions.find((option) => option.id === deliveryId) ?? deliveryOptions[0];
  const total = subtotal - discount + (subtotal >= 3500 ? 0 : delivery.price);
  const updateQuantity = (id: string, delta: number) => setCart((current) => current.map((line) => line.product.id === id ? { ...line, quantity: Math.max(0, line.quantity + delta) } : line).filter((line) => line.quantity > 0));
  const applyPromo = () => { const normalized = promo.trim().toUpperCase(); if (normalized === 'GLOW10' || normalized === 'UTAWALA15') setPromoApplied(normalized); else setPromoApplied(''); };
  const handleCheckout = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const itemText = cart.map((line) => `${line.quantity} x ${line.product.name}`).join('\n');
    const message = `Hi Beauty On A Budget, I would like to place an order.\n\n${itemText}\n\nDelivery: ${delivery.label}\nName: ${customerName}\nPhone: ${customerPhone}\nNote: ${customerNote || 'None'}\nTotal: ${formatKES(total)}`;
    setOrders((current) => [{ id: `order-${Date.now()}`, createdAt: new Date().toISOString(), customerName, customerPhone, delivery: delivery.label, total, status: 'Pending', items: cart }, ...current]);
    window.open(createWhatsAppLink(message), '_blank', 'noopener,noreferrer');
  };
  return <div className="drawer-backdrop" onClick={onClose}><aside className="bag-drawer" onClick={(event) => event.stopPropagation()}><div className="drawer-header"><div><span className="eyebrow">Your edit</span><h2>Shopping bag</h2></div><button className="modal-close" onClick={onClose}><X size={20} /></button></div>{cart.length === 0 ? <div className="bag-empty"><ShoppingBag size={34} /><h3>Your bag is waiting</h3><p>Add something lovely and it will appear here.</p><button className="button button-primary" onClick={onClose}>Continue shopping</button></div> : <><div className="bag-lines">{cart.map((line) => <div className="bag-line" key={line.product.id}><div className="bag-thumb"><Mockup product={line.product} /></div><div className="bag-line-content"><b>{line.product.name}</b><span>{line.product.size}</span><strong>{formatKES(line.product.price * line.quantity)}</strong><div className="quantity-control"><button onClick={() => updateQuantity(line.product.id, -1)}><Minus size={13} /></button><b>{line.quantity}</b><button onClick={() => updateQuantity(line.product.id, 1)}><Plus size={13} /></button></div></div></div>)}</div><div className="bag-summary"><div className="promo-input"><input value={promo} onChange={(event) => setPromo(event.target.value)} placeholder="Promo code" /><button onClick={applyPromo}>Apply</button></div>{promoApplied && <span className="promo-success"><Check size={13} /> {promoApplied} applied</span>}<div className="summary-row"><span>Subtotal</span><b>{formatKES(subtotal)}</b></div>{discount > 0 && <div className="summary-row discount-row"><span>Offer discount</span><b>-{formatKES(discount)}</b></div>}<div className="summary-row"><span>Delivery</span><b>{subtotal >= 3500 ? 'Free' : formatKES(delivery.price)}</b></div><div className="delivery-select"><label>How would you like it?</label>{deliveryOptions.map((option) => <label className="delivery-option" key={option.id}><input type="radio" checked={deliveryId === option.id} onChange={() => setDeliveryId(option.id)} name="delivery" /><span><b>{option.label}</b><small>{subtotal >= 3500 ? 'Free delivery unlocked' : option.detail}</small></span></label>)}</div><div className="summary-total"><span>Total</span><strong>{formatKES(total)}</strong></div>{checkoutOpen ? <form className="checkout-form" onSubmit={handleCheckout}><div className="checkout-title"><b>Almost yours</b><span>Share your details and send the order securely on WhatsApp.</span></div><input required value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Your name" /><input required value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} placeholder="Phone number" type="tel" /><textarea value={customerNote} onChange={(event) => setCustomerNote(event.target.value)} placeholder="Delivery landmark or note" rows={3} /><button className="button button-primary full" type="submit">Send Order on WhatsApp <MessageCircle size={16} /></button></form> : <button className="button button-primary full" onClick={() => setCheckoutOpen(true)}>Continue to checkout <ArrowRight size={16} /></button>}</div></>}</aside></div>;
}

function Footer({ navigate }: { navigate: (path: string) => void }) {
  return <footer className="site-footer"><div className="container footer-top"><div className="footer-brand"><img src="/Beauty_on_a_budget_logo.png" alt="Beauty On A Budget" /><p>Authentic beauty and cosmetics for every budget, proudly serving Nairobi from Utawala.</p><div className="social-row"><a href={store.instagramUrl} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={17} /></a><a href={store.tiktokUrl} target="_blank" rel="noreferrer" aria-label="TikTok"><span className="tiktok-mark">♪</span></a><a href={createWhatsAppLink('Hi Beauty On A Budget, I need customer care.', store.customerCareWhatsApp)} target="_blank" rel="noreferrer" aria-label="WhatsApp"><MessageCircle size={17} /></a></div></div><div className="footer-links"><div><b>Explore</b><button onClick={() => navigate('/')}>Home</button><button onClick={() => navigate('/shop')}>Shop all products</button><button onClick={() => navigate('/shop')}>Deals & bundles</button></div><div><b>Visit</b><span>Utawala, Eastern Bypass</span><span>Mon–Sat: 8:30 AM – 8 PM</span><span>Sun: 11 AM – 6 PM</span><a href={store.mapsUrl} target="_blank" rel="noreferrer">Get directions <ExternalLink size={13} /></a></div><div><b>Talk to us</b><a href={`tel:${store.primaryWhatsApp}`}>{store.primaryPhoneLabel}</a><a href={createWhatsAppLink('Hi Beauty On A Budget, I need help.', store.customerCareWhatsApp)} target="_blank" rel="noreferrer">WhatsApp customer care</a><a href="mailto:hello@beautyonabudget.co.ke">hello@beautyonabudget.co.ke</a></div></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} Beauty On A Budget. Made for Nairobi.</span><button onClick={() => navigate('/admin')}><LayoutDashboard size={14} /> Staff access</button></div></footer>;
}

function AdminScreen({ products, setProducts, orders, setOrders, banners, setBanners, offers, setOffers, navigate }: { products: Product[]; setProducts: Dispatch<SetStateAction<Product[]>>; orders: Order[]; setOrders: Dispatch<SetStateAction<Order[]>>; banners: Banner[]; setBanners: Dispatch<SetStateAction<Banner[]>>; offers: Offer[]; setOffers: Dispatch<SetStateAction<Offer[]>>; navigate: (path: string) => void }) {
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [tab, setTab] = useState<'products' | 'offers' | 'orders'>('products');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newProduct, setNewProduct] = useState({ name: '', brand: '', category: 'Skincare' as Product['category'], price: '', description: '' });

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => data.subscription.unsubscribe();
  }, []);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthMessage('');
    if (!supabase) {
      setAuthMessage('Staff sign-in is ready, but the Supabase project is not connected to this workspace yet.');
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthMessage(error.message);
  };

  const signOut = async () => { if (supabase) await supabase.auth.signOut(); setSession(null); };
  if (!session) return <div className="admin-auth"><div className="admin-auth-card glass-panel"><button className="admin-back" onClick={() => navigate('/')}><ChevronLeft size={16} /> Back to store</button><img src="/Beauty_on_a_budget_logo.png" alt="Beauty On A Budget" /><span className="eyebrow"><ShieldCheck size={14} /> Staff workspace</span><h1>Welcome behind the shelf.</h1><p>Sign in with your store account to manage products, offers, banners, images, and incoming orders.</p><form onSubmit={signIn}><label>Email address<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="staff@beautyonabudget.co.ke" /></label><label>Password<input type="password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" /></label>{authMessage && <div className="form-alert">{authMessage}</div>}<button className="button button-primary full" type="submit">Sign in to admin <ArrowRight size={16} /></button></form><small>Staff access is secured through Supabase email and password sign-in.</small></div></div>;

  return <div className="admin-shell"><aside className="admin-sidebar"><button className="admin-logo" onClick={() => navigate('/')}><img src="/Beauty_on_a_budget_logo.png" alt="Beauty On A Budget" /></button><span className="admin-label">Management</span><button className={tab === 'products' ? 'admin-nav active' : 'admin-nav'} onClick={() => setTab('products')}><Package size={17} /> Products</button><button className={tab === 'offers' ? 'admin-nav active' : 'admin-nav'} onClick={() => setTab('offers')}><Tag size={17} /> Offers & banners</button><button className={tab === 'orders' ? 'admin-nav active' : 'admin-nav'} onClick={() => setTab('orders')}><Truck size={17} /> Orders <span>{orders.filter((order) => order.status === 'Pending').length}</span></button><div className="admin-side-bottom"><button onClick={() => navigate('/')}><ExternalLink size={16} /> View store</button><button onClick={signOut}><LogOut size={16} /> Sign out</button></div></aside><main className="admin-content"><div className="admin-topbar"><div><span className="eyebrow">Beauty On A Budget</span><h1>{tab === 'products' ? 'Product manager' : tab === 'offers' ? 'Offers & banners' : 'Order desk'}</h1></div><div className="admin-status"><span className="status-dot" /> Live workspace</div></div>{tab === 'products' && <ProductManager products={products} setProducts={setProducts} editingId={editingId} setEditingId={setEditingId} newProduct={newProduct} setNewProduct={setNewProduct} />}{tab === 'offers' && <OfferManager banners={banners} setBanners={setBanners} offers={offers} setOffers={setOffers} />}{tab === 'orders' && <OrderManager orders={orders} setOrders={setOrders} />}</main></div>;
}

function ProductManager({ products, setProducts, editingId, setEditingId, newProduct, setNewProduct }: { products: Product[]; setProducts: Dispatch<SetStateAction<Product[]>>; editingId: string | null; setEditingId: (id: string | null) => void; newProduct: { name: string; brand: string; category: Product['category']; price: string; description: string }; setNewProduct: Dispatch<SetStateAction<{ name: string; brand: string; category: Product['category']; price: string; description: string }>> }) {
  const [search, setSearch] = useState('');
  const visibleProducts = products.filter((product) => `${product.name} ${product.brand}`.toLowerCase().includes(search.toLowerCase()));
  const saveProduct = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (editingId) {
      setProducts((current) => current.map((product) => product.id === editingId ? { ...product, name: newProduct.name, brand: newProduct.brand, category: newProduct.category, price: Number(newProduct.price), description: newProduct.description } : product));
      setEditingId(null);
    } else {
      const product: Product = { id: `custom-${Date.now()}`, name: newProduct.name, brand: newProduct.brand, category: newProduct.category, price: Number(newProduct.price), size: 'New size', stock: true, description: newProduct.description, benefits: ['Authentic retail product', 'Curated for everyday beauty routines'], use: 'Use as directed on clean, dry skin or hair.', type: 'All skin types', mockup: 'bottle', tone: 'pink', newArrival: true };
      setProducts((current) => [product, ...current]);
    }
    setNewProduct({ name: '', brand: '', category: 'Skincare', price: '', description: '' });
  };
  const beginEdit = (product: Product) => {
    setEditingId(product.id);
    setNewProduct({ name: product.name, brand: product.brand, category: product.category, price: String(product.price), description: product.description });
  };
  return (
    <div className="admin-grid">
      <section className="admin-card glass-panel">
        <div className="admin-card-heading"><div><span className="eyebrow">Catalog control</span><h2>{editingId ? 'Edit product' : 'Add a product'}</h2></div><Upload size={18} /></div>
        <form className="admin-form" onSubmit={saveProduct}>
          <label>Product name<input required value={newProduct.name} onChange={(event) => setNewProduct((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. CeraVe Foaming Cleanser" /></label>
          <div className="form-row"><label>Brand<input required value={newProduct.brand} onChange={(event) => setNewProduct((current) => ({ ...current, brand: event.target.value }))} placeholder="Brand" /></label><label>Price in KSh<input required type="number" value={newProduct.price} onChange={(event) => setNewProduct((current) => ({ ...current, price: event.target.value }))} placeholder="2450" /></label></div>
          <label>Category<select value={newProduct.category} onChange={(event) => setNewProduct((current) => ({ ...current, category: event.target.value as Product['category'] }))}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
          <label>Description<textarea required rows={4} value={newProduct.description} onChange={(event) => setNewProduct((current) => ({ ...current, description: event.target.value }))} placeholder="What makes this product special?" /></label>
          <div className="upload-drop"><Upload size={18} /><span>Drop a product photo here</span><small>Photo uploads connect to your product image library</small></div>
          <button className="button button-primary full" type="submit">{editingId ? 'Save product' : 'Add product'} <Check size={16} /></button>
          {editingId && <button className="button button-quiet full" type="button" onClick={() => { setEditingId(null); setNewProduct({ name: '', brand: '', category: 'Skincare', price: '', description: '' }); }}>Cancel edit</button>}
        </form>
      </section>
      <section className="admin-card glass-panel product-manager-list">
        <div className="admin-card-heading"><div><span className="eyebrow">{products.length} products</span><h2>Current catalog</h2></div><div className="admin-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search catalog" /></div></div>
        <div className="admin-product-list">{visibleProducts.map((product) => <div className="admin-product-row" key={product.id}><div className="admin-product-thumb"><Mockup product={product} /></div><div className="admin-product-info"><b>{product.name}</b><span>{product.brand} · {formatKES(product.price)}</span></div><button className={`stock-pill ${product.stock ? 'in-stock' : 'out-stock'}`} onClick={() => setProducts((current) => current.map((item) => item.id === product.id ? { ...item, stock: !item.stock } : item))}>{product.stock ? 'In stock' : 'Out of stock'}</button><button className="icon-button" onClick={() => beginEdit(product)} aria-label={`Edit ${product.name}`}><Pencil size={15} /></button><button className="icon-button danger" onClick={() => setProducts((current) => current.filter((item) => item.id !== product.id))} aria-label={`Delete ${product.name}`}><Trash2 size={15} /></button></div>)}</div>
        <button className="csv-button"><Upload size={15} /> Bulk import from POS (CSV)</button>
      </section>
    </div>
  );
}

function OfferManager({ banners, setBanners, offers, setOffers }: { banners: Banner[]; setBanners: Dispatch<SetStateAction<Banner[]>>; offers: Offer[]; setOffers: Dispatch<SetStateAction<Offer[]>> }) {
  return <div className="admin-grid"><section className="admin-card glass-panel"><div className="admin-card-heading"><div><span className="eyebrow">Conversion tools</span><h2>Offers</h2></div><Sparkles size={18} /></div><div className="manage-list">{offers.map((offer) => <div className="manage-row" key={offer.id}><div><b>{offer.title}</b><span>{offer.detail} · <strong>{offer.code}</strong></span></div><button className={`toggle-pill ${offer.active ? 'active' : ''}`} onClick={() => setOffers((current) => current.map((item) => item.id === offer.id ? { ...item, active: !item.active } : item))}>{offer.active ? 'Live' : 'Hidden'}</button></div>)}</div><button className="button button-soft full" onClick={() => setOffers((current) => [...current, { id: `offer-${Date.now()}`, title: 'New store offer', detail: 'Add offer details', code: 'NEW10', active: false }])}><Plus size={16} /> Add offer</button></section><section className="admin-card glass-panel"><div className="admin-card-heading"><div><span className="eyebrow">Homepage storytelling</span><h2>Promotional banners</h2></div><Sparkles size={18} /></div><div className="banner-manager">{banners.map((banner) => <div className={`banner-manager-row ${banner.active ? 'active' : ''}`} key={banner.id}><div><span className="banner-preview-label">{banner.active ? 'Visible on home' : 'Hidden'}</span><b>{banner.title}</b><p>{banner.text}</p></div><button className="toggle-pill" onClick={() => setBanners((current) => current.map((item) => item.id === banner.id ? { ...item, active: !item.active } : item))}>{banner.active ? 'Hide' : 'Show'}</button></div>)}</div><button className="button button-soft full" onClick={() => setBanners((current) => [...current, { id: `banner-${Date.now()}`, title: 'New campaign banner', text: 'Add a clear reason to shop today.', button: 'Shop now', active: false }])}><Plus size={16} /> Add banner</button></section></div>;
}

function OrderManager({ orders, setOrders }: { orders: Order[]; setOrders: Dispatch<SetStateAction<Order[]>> }) {
  return <section className="admin-card glass-panel order-manager"><div className="admin-card-heading"><div><span className="eyebrow">Customer care</span><h2>Incoming orders</h2></div><Truck size={18} /></div>{orders.length === 0 ? <div className="admin-empty"><Package size={26} /><h3>No orders yet</h3><p>New WhatsApp checkout orders will appear here.</p></div> : <div className="order-list">{orders.map((order) => <div className="order-row" key={order.id}><div className="order-main"><b>{order.customerName}</b><span>{order.items.reduce((sum, item) => sum + item.quantity, 0)} items · {order.delivery}</span><small>{new Date(order.createdAt).toLocaleString('en-KE')}</small></div><strong>{formatKES(order.total)}</strong><select value={order.status} onChange={(event) => setOrders((current) => current.map((item) => item.id === order.id ? { ...item, status: event.target.value as Order['status'] } : item))}><option>Pending</option><option>Paid</option><option>Dispatched</option></select></div>)}</div>}</section>;
}

export default App;
