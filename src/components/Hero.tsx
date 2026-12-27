import { ArrowRight, MapPin, MessageCircle, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { createWhatsAppLink } from '../config/store';
import { formatKES } from '../lib/format';
import type { Product } from '../types';
import { ProductImage } from './ProductImage';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=900&h=1125&q=80';

type HeroProps = {
  products: Product[];
  onShop: () => void;
};

export function Hero({ products, onShop }: HeroProps) {
  const heroProduct =
    products.find((product) => product.name.startsWith('CeraVe Hydrating')) ??
    products.find((product) => product.featured) ??
    products[0];

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container">
        <div className="hero-banner glass-panel">
          <div className="hero-copy">
            <span className="eyebrow">
              <Sparkles size={14} aria-hidden="true" /> Nairobi&apos;s beauty edit
            </span>
            <h1 id="hero-title">
              Beauty that fits
              <br />
              <em>your budget.</em>
            </h1>
            <p className="hero-lead">
              100% authentic skincare, makeup, haircare and fragrance from the brands you love — curated in
              Utawala and delivered across Nairobi.
            </p>
            <div className="hero-actions">
              <button type="button" className="btn btn-primary" onClick={onShop}>
                Shop the collection <ArrowRight size={17} aria-hidden="true" />
              </button>
              <a
                className="btn btn-glass"
                href={createWhatsAppLink('Hi Beauty On A Budget, I would like to order via WhatsApp.')}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={17} aria-hidden="true" /> Order on WhatsApp
              </a>
            </div>
            <ul className="hero-perks">
              <li>
                <Truck size={16} aria-hidden="true" /> Same-day Nairobi delivery
              </li>
              <li>
                <MapPin size={16} aria-hidden="true" /> Utawala walk-in shop
              </li>
              <li>
                <ShieldCheck size={16} aria-hidden="true" /> M-Pesa &amp; WhatsApp checkout
              </li>
            </ul>
          </div>

          <div className="hero-visual">
            <div className="hero-photo">
              <img
                src={HERO_IMAGE}
                alt="Woman with glowing, voluminous curls against a soft pink backdrop"
                width={900}
                height={1125}
                loading="eager"
                decoding="async"
              />
            </div>
            <span className="hero-badge glass-panel">
              <ShieldCheck size={14} aria-hidden="true" /> 100% authentic
            </span>
            {heroProduct && (
              <button
                type="button"
                className="hero-product glass-panel"
                onClick={onShop}
                aria-label={`Shop ${heroProduct.name}`}
              >
                <span className="hero-product-thumb">
                  <ProductImage product={heroProduct} alt="" />
                </span>
                <span className="hero-product-copy">
                  <small>Most loved right now</small>
                  <b>{heroProduct.name}</b>
                  <strong>{formatKES(heroProduct.price)}</strong>
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
