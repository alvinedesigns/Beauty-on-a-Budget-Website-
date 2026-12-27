import { useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import { MessageCircle, Sparkles } from 'lucide-react';
import { createWhatsAppLink } from '../config/store';
import { useLockBodyScroll } from '../lib/hooks';
import type { CategoryFilter, CartLine, Order, Product } from '../types';
import { BagDrawer } from './BagDrawer';
import { FilterBar, SearchField, SortSelect, type SortKey } from './FilterBar';
import { Footer } from './Footer';
import { Header } from './Header';
import { Hero } from './Hero';
import { ProductCard } from './ProductCard';
import { QuickView } from './QuickView';
import { StoreBanner } from './StoreBanner';

type StorefrontProps = {
  products: Product[];
  cart: CartLine[];
  setCart: Dispatch<SetStateAction<CartLine[]>>;
  setOrders: Dispatch<SetStateAction<Order[]>>;
  isShop: boolean;
  navigate: (path: string) => void;
};

export function Storefront({ products, cart, setCart, setOrders, isShop, navigate }: StorefrontProps) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');
  const [sort, setSort] = useState<SortKey>('featured');
  const [bagOpen, setBagOpen] = useState(false);
  const [quickView, setQuickView] = useState<Product | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useLockBodyScroll(bagOpen || Boolean(quickView));

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const result = products.filter((product) => {
      const haystack = `${product.name} ${product.brand} ${product.category} ${product.description}`.toLowerCase();
      const matchesSearch = !query || haystack.includes(query);
      const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
      return matchesSearch && matchesCategory;
    });

    return result.sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      if (sort === 'best-sellers') {
        return Number(b.bestSeller) - Number(a.bestSeller) || Number(b.stock) - Number(a.stock);
      }
      return (
        Number(b.featured) - Number(a.featured) ||
        Number(b.bestSeller) - Number(a.bestSeller) ||
        Number(b.stock) - Number(a.stock)
      );
    });
  }, [products, search, activeCategory, sort]);

  const bagCount = cart.reduce((sum, line) => sum + line.quantity, 0);

  const addToBag = (product: Product, quantity = 1) => {
    setCart((current) => {
      const existing = current.find((line) => line.product.id === product.id);
      if (existing) {
        return current.map((line) =>
          line.product.id === product.id ? { ...line, quantity: line.quantity + quantity } : line,
        );
      }
      return [...current, { product, quantity }];
    });
    setBagOpen(true);
  };

  const closeBag = () => {
    setBagOpen(false);
    setCheckoutOpen(false);
  };

  const scrollToCatalog = () => {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const goVisit = () => {
    document.getElementById('visit')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const goHome = () => {
    if (isShop) navigate('/');
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goShopAll = () => {
    setSearch('');
    setActiveCategory('All');
    if (isShop) window.scrollTo({ top: 0, behavior: 'smooth' });
    else navigate('/shop');
  };

  const goCategory = (category: CategoryFilter) => {
    setActiveCategory(category);
    requestAnimationFrame(scrollToCatalog);
  };

  const clearFilters = () => {
    setSearch('');
    setActiveCategory('All');
  };

  return (
    <div className="app-shell">
      <Header
        bagCount={bagCount}
        isShop={isShop}
        onHome={goHome}
        onShopAll={goShopAll}
        onCategory={goCategory}
        onVisit={goVisit}
        onBag={() => setBagOpen(true)}
      />

      {!isShop && <Hero products={products} onShop={scrollToCatalog} />}

      <main className="store-main">
        {isShop && (
          <section className="shop-intro container" aria-labelledby="shop-title">
            <span className="eyebrow">
              <Sparkles size={14} aria-hidden="true" /> The full beauty edit
            </span>
            <h1 id="shop-title">Every beauty find, one shelf.</h1>
            <p>
              Genuine skincare, makeup, haircare, fragrance and body care — all priced in KSh and ready to order
              online or on WhatsApp.
            </p>
          </section>
        )}

        <FilterBar
          activeCategory={activeCategory}
          onCategory={setActiveCategory}
          search={search}
          onSearch={setSearch}
          sort={sort}
          onSort={setSort}
          resultCount={filtered.length}
        />

        <section className="catalog container" aria-label="Products">
          <div className="mobile-catalog-tools">
            <SearchField value={search} onChange={setSearch} />
            <div className="mobile-catalog-meta">
              <span className="result-count" aria-live="polite">
                {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
              </span>
              <SortSelect value={sort} onChange={setSort} />
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="product-grid">
              {filtered.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  addToBag={addToBag}
                  onQuickView={setQuickView}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state glass-panel">
              <Sparkles size={24} aria-hidden="true" />
              <h3>Nothing in this edit yet</h3>
              <p>Try a different search or clear your filters to see the full collection.</p>
              <button type="button" className="btn btn-primary" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          )}
        </section>
      </main>

      <StoreBanner />

      <Footer
        onHome={goHome}
        onShopAll={goShopAll}
        onCategory={goCategory}
        onVisit={goVisit}
        onAdmin={() => navigate('/admin')}
      />

      <a
        className="whatsapp-fab"
        href={createWhatsAppLink('Hi Beauty On A Budget, I would like help placing an order.')}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Beauty On A Budget on WhatsApp"
      >
        <MessageCircle size={20} aria-hidden="true" />
        <span>WhatsApp</span>
      </a>

      {quickView && <QuickView product={quickView} onClose={() => setQuickView(null)} addToBag={addToBag} />}
      {bagOpen && (
        <BagDrawer
          cart={cart}
          setCart={setCart}
          setOrders={setOrders}
          onClose={closeBag}
          checkoutOpen={checkoutOpen}
          setCheckoutOpen={setCheckoutOpen}
        />
      )}
    </div>
  );
}
