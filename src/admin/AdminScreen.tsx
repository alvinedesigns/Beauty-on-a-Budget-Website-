import { useEffect, useState, type Dispatch, type FormEvent, type SetStateAction } from 'react';
import type { AuthError, Session } from '@supabase/supabase-js';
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
import { isStaffUser, supabase } from '../lib/supabase';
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

const STAFF_ONLY_MESSAGE = 'That account does not have staff access to this workspace.';

function describeAuthError(error: AuthError): string {
  if (error.status === 429 || error.code === 'over_request_rate_limit') {
    return 'Too many sign-in attempts. Wait a minute and try again.';
  }
  if (error.code === 'email_not_confirmed') {
    return 'This email address has not been confirmed yet. Ask the store owner to confirm the staff account, then try again.';
  }
  if (error.code === 'weak_password') {
    return 'That password is too weak. Use at least 8 characters with a mix of letters and numbers.';
  }
  if (
    error.code === 'invalid_credentials' ||
    error.code === 'invalid_grant' ||
    error.code === 'user_not_found' ||
    error.status === 400 ||
    error.status === 401
  ) {
    return 'Invalid email or password.';
  }
  console.error('Unexpected staff sign-in error:', error.code ?? error.name);
  return 'Sign-in is unavailable right now. Please try again.';
}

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
  const [checkingSession, setCheckingSession] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [tab, setTab] = useState<'products' | 'offers' | 'orders'>('products');

  useEffect(() => {
    if (!supabase) {
      setCheckingSession(false);
      return;
    }
    const client = supabase;
    let active = true;

    const acceptSession = (nextSession: Session | null, announce: boolean) => {
      if (!active) return;
      if (nextSession && !isStaffUser(nextSession.user)) {
        setSession(null);
        if (announce) setAuthMessage(STAFF_ONLY_MESSAGE);
        // Defer sign-out until after the auth callback so the client's lock is released.
        setTimeout(() => void client.auth.signOut(), 0);
        return;
      }
      setSession(nextSession);
    };

    client.auth.getSession().then(({ data }) => {
      acceptSession(data.session, true);
      if (active) setCheckingSession(false);
    });

    const { data } = client.auth.onAuthStateChange((_event, nextSession) => {
      acceptSession(nextSession, false);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthMessage('');
    if (!supabase) {
      setAuthMessage('Admin sign-in is not configured for this environment yet.');
      return;
    }
    setSigningIn(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setAuthMessage(describeAuthError(error));
        return;
      }
      if (!isStaffUser(data.user)) {
        await supabase.auth.signOut();
        setSession(null);
        setAuthMessage(STAFF_ONLY_MESSAGE);
        return;
      }
      setPassword('');
      setSession(data.session);
    } finally {
      setSigningIn(false);
    }
  };

  const signOut = async () => {
    setAuthMessage('');
    if (supabase) await supabase.auth.signOut();
    setSession(null);
  };

  if (checkingSession) {
    return (
      <div className="admin-auth">
        <div className="admin-auth-card glass-panel" role="status" aria-live="polite">
          <img src="/Beauty_on_a_budget_logo.png" alt="Beauty On A Budget" width={150} height={42} />
          <p>Checking your staff session...</p>
        </div>
      </div>
    );
  }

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
            <button className="btn btn-primary full" type="submit" disabled={signingIn}>
              {signingIn ? 'Signing in...' : 'Sign in to admin'} <ArrowRight size={16} aria-hidden="true" />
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
