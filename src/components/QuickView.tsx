import { useState } from 'react';
import { Check, CircleCheck, MessageCircle, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { createWhatsAppLink } from '../config/store';
import { formatKES } from '../lib/format';
import { useEscapeClose } from '../lib/hooks';
import type { Product } from '../types';
import { ProductImage } from './ProductImage';

type QuickViewProps = {
  product: Product;
  onClose: () => void;
  addToBag: (product: Product, quantity?: number) => void;
};

export function QuickView({ product, onClose, addToBag }: QuickViewProps) {
  const [quantity, setQuantity] = useState(1);
  useEscapeClose(onClose);

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;
  const stockState = !product.stock ? 'out' : product.lowStock ? 'low' : 'in';
  const stockLabel = !product.stock ? 'Sold out' : product.lowStock ? 'Low stock' : 'In stock';
  const orderMessage = product.stock
    ? `Hi Beauty On A Budget, I would like to order ${quantity} x ${product.name} for ${formatKES(product.price * quantity)}.`
    : `Hi Beauty On A Budget, please let me know when ${product.name} is back in stock.`;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        className="quick-view glass-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close quick view" autoFocus>
          <X size={20} aria-hidden="true" />
        </button>

        <div className="quick-media">
          <ProductImage product={product} className="quick-photo" loading="eager" />
          {discount > 0 && <span className="sale-badge quick-sale">-{discount}%</span>}
        </div>

        <div className="quick-content">
          <span className="eyebrow">
            {product.brand} · {product.category}
          </span>
          <h2 id="quick-view-title">{product.name}</h2>
          <p className="quick-description">{product.description}</p>

          <div className="quick-price">
            <strong>{formatKES(product.price)}</strong>
            {product.originalPrice ? <del>{formatKES(product.originalPrice)}</del> : null}
          </div>

          <div className="quick-tags">
            <span>{product.size}</span>
            <span>{product.type}</span>
            <span className={`quick-stock quick-stock-${stockState}`}>
              <Check size={13} aria-hidden="true" /> {stockLabel}
            </span>
          </div>

          <div className="quick-info">
            <div>
              <b>Why you&apos;ll love it</b>
              <ul>
                {product.benefits.map((benefit) => (
                  <li key={benefit}>
                    <CircleCheck size={14} aria-hidden="true" /> {benefit}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <b>How to use</b>
              <p>{product.use}</p>
            </div>
          </div>

          <div className="quick-actions">
            <div className="quantity-control">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                aria-label="Decrease quantity"
              >
                <Minus size={15} aria-hidden="true" />
              </button>
              <b aria-live="polite">{quantity}</b>
              <button type="button" onClick={() => setQuantity(quantity + 1)} aria-label="Increase quantity">
                <Plus size={15} aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!product.stock}
              onClick={() => {
                addToBag(product, quantity);
                onClose();
              }}
            >
              {product.stock ? 'Add to bag' : 'Sold out'} <ShoppingBag size={16} aria-hidden="true" />
            </button>
            <a className="btn btn-whatsapp" href={createWhatsAppLink(orderMessage)} target="_blank" rel="noreferrer">
              <MessageCircle size={16} aria-hidden="true" /> {product.stock ? 'Order on WhatsApp' : 'Ask about restock'}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
