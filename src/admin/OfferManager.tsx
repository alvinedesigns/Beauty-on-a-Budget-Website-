import type { Dispatch, SetStateAction } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import type { Banner, Offer } from '../types';

type OfferManagerProps = {
  banners: Banner[];
  setBanners: Dispatch<SetStateAction<Banner[]>>;
  offers: Offer[];
  setOffers: Dispatch<SetStateAction<Offer[]>>;
};

export function OfferManager({ banners, setBanners, offers, setOffers }: OfferManagerProps) {
  return (
    <div className="admin-grid">
      <section className="admin-card glass-panel">
        <div className="admin-card-heading">
          <div>
            <span className="eyebrow">Conversion tools</span>
            <h2>Offers</h2>
          </div>
          <Sparkles size={18} aria-hidden="true" />
        </div>
        <div className="manage-list">
          {offers.map((offer) => (
            <div className="manage-row" key={offer.id}>
              <div>
                <b>{offer.title}</b>
                <span>
                  {offer.detail} · <strong>{offer.code}</strong>
                </span>
              </div>
              <button
                type="button"
                className={`toggle-pill${offer.active ? ' active' : ''}`}
                onClick={() =>
                  setOffers((current) =>
                    current.map((item) => (item.id === offer.id ? { ...item, active: !item.active } : item)),
                  )
                }
              >
                {offer.active ? 'Live' : 'Hidden'}
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-soft full"
          onClick={() =>
            setOffers((current) => [
              ...current,
              { id: `offer-${Date.now()}`, title: 'New store offer', detail: 'Add offer details', code: 'NEW10', active: false },
            ])
          }
        >
          <Plus size={16} aria-hidden="true" /> Add offer
        </button>
      </section>

      <section className="admin-card glass-panel">
        <div className="admin-card-heading">
          <div>
            <span className="eyebrow">Homepage storytelling</span>
            <h2>Promotional banners</h2>
          </div>
          <Sparkles size={18} aria-hidden="true" />
        </div>
        <div className="banner-manager">
          {banners.map((banner) => (
            <div className={`banner-manager-row${banner.active ? ' active' : ''}`} key={banner.id}>
              <div>
                <span className="banner-preview-label">{banner.active ? 'Visible on home' : 'Hidden'}</span>
                <b>{banner.title}</b>
                <p>{banner.text}</p>
              </div>
              <button
                type="button"
                className="toggle-pill"
                onClick={() =>
                  setBanners((current) =>
                    current.map((item) => (item.id === banner.id ? { ...item, active: !item.active } : item)),
                  )
                }
              >
                {banner.active ? 'Hide' : 'Show'}
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-soft full"
          onClick={() =>
            setBanners((current) => [
              ...current,
              {
                id: `banner-${Date.now()}`,
                title: 'New campaign banner',
                text: 'Add a clear reason to shop today.',
                button: 'Shop now',
                active: false,
              },
            ])
          }
        >
          <Plus size={16} aria-hidden="true" /> Add banner
        </button>
      </section>
    </div>
  );
}
