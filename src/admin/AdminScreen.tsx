import { useEffect, useState, type Dispatch, type FormEvent, type SetStateAction } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  ArrowRight,
  ChevronLeft,
  ExternalLink,
  LogOut,
  Package,
  ShieldCheck,
  Tag,
  Truck,
} from 'lucide-react';
import type { Banner, Offer, Order, Product } from '../types';
import { supabase } from '../lib/supabase';
import { OfferManager } from './OfferManager';
import { OrderManager } from './OrderManager';
import { ProductManager } from './ProductManager';

type AdminScreenProps = {
  products: Product[];
  setProducts: Dispatch<SetStateAction<Product[]>>;
  orders: Order[];
  setOrders: Dispatch<SetStateAction<Order[]>>;
  banners: Banner[];
  setBanners: Dispatch<SetStateAction<Banner[]>>;
  offers: Offer[];
  setOffers: Dispatch<SetStateAction<Offer[]>>;
  navigate: (path: string) => void;
};

const tabs = [
  { id: 'products', label: 'Products', icon: Package },
  { id: 'offers', label: 'Offers & banners', icon: Tag },
  { id: 'orders', label: 'Orders', icon: Truck },
] as const;

export function AdminScreen({
  products,
  setProducts,
  orders,
  setOrders,
  banners,
  setBanners,
  offers,
  setOffers,
  navigate,
}: AdminScreenProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [tab, setTab] = useState<'products' | 'offers' | 'orders'>('products');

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

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut();
    setSession(null);
  };

  if (!session) {
    return (
      <div className="admin-auth">
        <div className="admin-auth-card glass-panel">
          <button type="button" className="admin-back" onClick={() => navigate('/')}>
            <ChevronLeft size={16} aria-hidden="true" /> Back to store
          </button>
          <img src="/Beauty_on_a_budget_logo.png" alt="Beauty On A Budget" width={150} height={42} />
          <span className="eyebrow">
            <ShieldCheck size={14} aria-hidden="true" /> Staff workspace
          </span>
          <h1>Welcome behind the shelf.</h1>
          <p>Sign in with your store account to manage products, offers, banners, images, and incoming orders.</p>
          <form onSubmit={signIn}>
            <label>
              Email address
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="staff@beautyonabudget.co.ke"
                autoComplete="email"
              />
            </label>
            <label>
              Password
              <input
                type="password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Your password"
                autoComplete="current-password"
              />
            </label>
            {authMessage && (
              <div className="form-alert" role="alert">
                {authMessage}
              </div>
            )}
            <button className="btn btn-primary full" type="submit">
              Sign in to admin <ArrowRight size={16} aria-hidden="true" />
            </button>
          </form>
          <small>Staff access is secured through Supabase email and password sign-in.</small>
        </div>
      </div>
    );
  }

  const pendingOrders = orders.filter((order) => order.status === 'Pending').length;
  const pageTitle = tab === 'products' ? 'Product manager' : tab === 'offers' ? 'Offers & banners' : 'Order desk';

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <button type="button" className="admin-logo" onClick={() => navigate('/')} aria-label="Beauty On A Budget — view store">
          <img src="/Beauty_on_a_budget_logo.png" alt="Beauty On A Budget" width={136} height={38} />
        </button>
        <span className="admin-label">Management</span>
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`admin-nav${tab === id ? ' active' : ''}`}
            aria-current={tab === id ? 'page' : undefined}
            onClick={() => setTab(id)}
          >
            <Icon size={17} aria-hidden="true" /> {label}
            {id === 'orders' && pendingOrders > 0 && <span>{pendingOrders}</span>}
          </button>
        ))}
        <div className="admin-side-bottom">
          <button type="button" onClick={() => navigate('/')}>
            <ExternalLink size={16} aria-hidden="true" /> View store
          </button>
          <button type="button" onClick={signOut}>
            <LogOut size={16} aria-hidden="true" /> Sign out
          </button>
        </div>
      </aside>

      <main className="admin-content">
        <div className="admin-topbar">
          <div>
            <span className="eyebrow">Beauty On A Budget</span>
            <h1>{pageTitle}</h1>
          </div>
          <div className="admin-status">
            <span className="status-dot" aria-hidden="true" /> Live workspace
          </div>
        </div>

        {tab === 'products' && <ProductManager products={products} setProducts={setProducts} />}
        {tab === 'offers' && (
          <OfferManager banners={banners} setBanners={setBanners} offers={offers} setOffers={setOffers} />
        )}
        {tab === 'orders' && <OrderManager orders={orders} setOrders={setOrders} />}
      </main>
    </div>
  );
}
