import { useState } from 'react';
import { Clock3, MapPin, Menu, MessageCircle, Phone, ShoppingBag, X } from 'lucide-react';
import { createWhatsAppLink, store } from '../config/store';
import { categories } from '../data/products';
import { useEscapeClose, useLockBodyScroll } from '../lib/hooks';
import type { Category } from '../types';

type HeaderProps = {
  bagCount: number;
  isShop: boolean;
  onHome: () => void;
  onShopAll: () => void;
  onCategory: (category: Category) => void;
  onVisit: () => void;
  onBag: () => void;
};

const primaryLinks: Category[] = ['Skincare', 'Makeup', 'Haircare', 'Fragrances'];

export function Header({ bagCount, isShop, onHome, onShopAll, onCategory, onVisit, onBag }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="announcement">
        <div className="container announcement-inner">
          <span>
            <MapPin size={13} aria-hidden="true" /> Walk-in shop in Utawala, Nairobi
          </span>
          <span className="announcement-dot" aria-hidden="true" />
          <span>Free delivery over KSh 3,500</span>
          <span className="announcement-dot" aria-hidden="true" />
          <a href={`tel:${store.primaryWhatsApp}`}>
            <Phone size={12} aria-hidden="true" /> {store.primaryPhoneLabel}
          </a>
        </div>
      </div>

      <header className="site-header">
        <div className="container header-inner glass-panel">
          <button type="button" className="brand" onClick={onHome} aria-label="Beauty On A Budget — home">
            <img src="/Beauty_on_a_budget_logo.png" alt="Beauty On A Budget" width={146} height={40} />
          </button>

          <nav className="desktop-nav" aria-label="Main navigation">
            <button type="button" className={isShop ? 'active' : ''} aria-current={isShop ? 'page' : undefined} onClick={onShopAll}>
              Shop all
            </button>
            {primaryLinks.map((category) => (
              <button key={category} type="button" onClick={() => onCategory(category)}>
                {category}
              </button>
            ))}
            <button type="button" onClick={onVisit}>
              Visit us
            </button>
          </nav>

          <div className="header-actions">
            <a
              className="btn btn-whatsapp btn-sm header-whatsapp"
              href={createWhatsAppLink('Hi Beauty On A Budget, I would like to place an order.')}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={15} aria-hidden="true" /> Order on WhatsApp
            </a>
            <button
              type="button"
              className="bag-button"
              onClick={onBag}
              aria-label={`Open shopping bag, ${bagCount} ${bagCount === 1 ? 'item' : 'items'}`}
            >
              <ShoppingBag size={18} aria-hidden="true" />
              <span>Bag</span>
              <b>{bagCount}</b>
            </button>
            <button
              type="button"
              className="menu-button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-haspopup="dialog"
            >
              <Menu size={22} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <MobileMenu
          onClose={closeMenu}
          onHome={() => {
            closeMenu();
            onHome();
          }}
          onShopAll={() => {
            closeMenu();
            onShopAll();
          }}
          onCategory={(category) => {
            closeMenu();
            onCategory(category);
          }}
          onVisit={() => {
            closeMenu();
            onVisit();
          }}
        />
      )}
    </>
  );
}

function MobileMenu({
  onClose,
  onHome,
  onShopAll,
  onCategory,
  onVisit,
}: {
  onClose: () => void;
  onHome: () => void;
  onShopAll: () => void;
  onCategory: (category: Category) => void;
  onVisit: () => void;
}) {
  useEscapeClose(onClose);
  useLockBodyScroll(true);

  return (
    <div className="mobile-menu-backdrop" onClick={onClose}>
      <aside
        className="mobile-menu glass-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mobile-menu-top">
          <span>Menu</span>
          <button type="button" onClick={onClose} aria-label="Close menu" autoFocus>
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav className="mobile-menu-links" aria-label="Mobile navigation">
          <button type="button" onClick={onHome}>
            Home
          </button>
          <button type="button" onClick={onShopAll}>
            Shop all products
          </button>
          {categories.map((category) => (
            <button key={category} type="button" onClick={() => onCategory(category)}>
              {category}
            </button>
          ))}
          <button type="button" onClick={onVisit}>
            Visit the Utawala shop
          </button>
        </nav>

        <div className="mobile-menu-contact">
          <span className="mobile-menu-hours">
            <Clock3 size={14} aria-hidden="true" /> {store.shopHours[0]}
          </span>
          <a
            className="btn btn-whatsapp"
            href={createWhatsAppLink('Hi Beauty On A Budget, I would like help choosing a product.')}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={17} aria-hidden="true" /> Chat on WhatsApp
          </a>
          <div className="mobile-menu-phones">
            <a href={`tel:${store.primaryWhatsApp}`}>
              <Phone size={14} aria-hidden="true" /> {store.primaryPhoneLabel}
            </a>
            <a href={`tel:${store.customerCareWhatsApp}`}>
              <Phone size={14} aria-hidden="true" /> {store.customerCarePhoneLabel}
            </a>
          </div>
        </div>
      </aside>
    </div>
  );
}
