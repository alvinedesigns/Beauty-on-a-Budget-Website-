import { Clock3, ExternalLink, MapPin, MessageCircle, Phone } from 'lucide-react';
import { createWhatsAppLink, store } from '../config/store';

export function StoreBanner() {
  return (
    <section className="store-section container" id="visit" aria-labelledby="visit-title">
      <div className="store-banner glass-panel">
        <div className="map-tile">
          <iframe
            src={store.mapEmbedUrl}
            title="Map showing Utawala, Eastern Bypass, Nairobi"
            loading="lazy"
            tabIndex={-1}
            aria-hidden="true"
          />
          <a
            className="map-tile-link"
            href={store.mapsUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Open Beauty On A Budget in Utawala on Google Maps"
          >
            <span className="map-pin">
              <MapPin size={18} aria-hidden="true" />
            </span>
            <span className="map-tile-label">Utawala · Eastern Bypass</span>
          </a>
        </div>

        <div className="store-copy">
          <span className="eyebrow">
            <MapPin size={14} aria-hidden="true" /> Visit the shop
          </span>
          <h2 id="visit-title">Come see us in Utawala.</h2>
          <p>
            You&apos;ll find us on Eastern Bypass, Utawala, Nairobi. Pick up your order in person or let our team
            help you build the right routine.
          </p>
          <div className="store-hours">
            {store.shopHours.map((hours) => (
              <span key={hours}>
                <Clock3 size={15} aria-hidden="true" /> {hours}
              </span>
            ))}
          </div>
        </div>

        <div className="store-actions">
          <a
            className="btn btn-whatsapp"
            href={createWhatsAppLink('Hi Beauty On A Budget, I would like to place an order.')}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={17} aria-hidden="true" /> Order on WhatsApp
          </a>
          <a className="btn btn-glass" href={store.mapsUrl} target="_blank" rel="noreferrer">
            Open in Google Maps <ExternalLink size={15} aria-hidden="true" />
          </a>
          <div className="store-phones">
            <a href={`tel:${store.primaryWhatsApp}`}>
              <Phone size={14} aria-hidden="true" /> {store.primaryPhoneLabel}
            </a>
            <a href={`tel:${store.customerCareWhatsApp}`}>
              <Phone size={14} aria-hidden="true" /> {store.customerCarePhoneLabel}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
