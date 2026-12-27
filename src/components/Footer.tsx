import { ExternalLink, Instagram, LayoutDashboard, MessageCircle, Music2 } from 'lucide-react';
import { createWhatsAppLink, store } from '../config/store';
import { categories } from '../data/products';
import type { Category } from '../types';

type FooterProps = {
  onHome: () => void;
  onShopAll: () => void;
  onCategory: (category: Category) => void;
  onVisit: () => void;
  onAdmin: () => void;
};

export function Footer({ onHome, onShopAll, onCategory, onVisit, onAdmin }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-panel glass-panel">
          <div className="footer-brand">
            <button type="button" className="footer-logo" onClick={onHome} aria-label="Beauty On A Budget — home">
              <img src="/Beauty_on_a_budget_logo.png" alt="Beauty On A Budget" width={160} height={44} />
            </button>
            <p>100% authentic beauty and cosmetics for every budget, proudly serving Nairobi from Utawala.</p>
            <div className="social-row">
              <a href={store.instagramUrl} target="_blank" rel="noreferrer" aria-label="Beauty On A Budget on Instagram">
                <Instagram size={17} aria-hidden="true" />
              </a>
              <a href={store.tiktokUrl} target="_blank" rel="noreferrer" aria-label="Beauty On A Budget on TikTok">
                <Music2 size={17} aria-hidden="true" />
              </a>
              <a
                href={createWhatsAppLink('Hi Beauty On A Budget, I need customer care.', store.customerCareWhatsApp)}
                target="_blank"
                rel="noreferrer"
                aria-label="Chat with Beauty On A Budget on WhatsApp"
              >
                <MessageCircle size={17} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="footer-links">
            <div>
              <b>Shop</b>
              <button type="button" onClick={onShopAll}>
                Shop all
              </button>
              {categories.map((category) => (
                <button key={category} type="button" onClick={() => onCategory(category)}>
                  {category}
                </button>
              ))}
            </div>
            <div>
              <b>Visit</b>
              <span>{store.location}</span>
              {store.shopHours.map((hours) => (
                <span key={hours}>{hours}</span>
              ))}
              <a href={store.mapsUrl} target="_blank" rel="noreferrer">
                Get directions <ExternalLink size={13} aria-hidden="true" />
              </a>
              <button type="button" onClick={onVisit}>
                Store details
              </button>
            </div>
            <div>
              <b>Talk to us</b>
              <a href={`tel:${store.primaryWhatsApp}`}>{store.primaryPhoneLabel}</a>
              <a href={`tel:${store.customerCareWhatsApp}`}>{store.customerCarePhoneLabel}</a>
              <a
                href={createWhatsAppLink('Hi Beauty On A Budget, I need help with an order.', store.customerCareWhatsApp)}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp customer care
              </a>
              <a href={`mailto:${store.email}`}>{store.email}</a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Beauty On A Budget. Made for Nairobi.</span>
          <button type="button" onClick={onAdmin}>
            <LayoutDashboard size={14} aria-hidden="true" /> Staff access
          </button>
        </div>
      </div>
    </footer>
  );
}
