import { MessageCircle, Plus } from 'lucide-react';
import type { Product } from '../types';
import { createWhatsAppLink } from '../config/store';
import { formatKES } from '../lib/format';
import { ProductImage } from './ProductImage';

type ProductCardProps = {
  product: Product;
  addToBag: (product: Product, quantity?: number) => void;
  onQuickView: (product: Product) => void;
};

export function ProductCard({ product, addToBag, onQuickView }: ProductCardProps) {
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;
  const stockState = !product.stock ? 'out' : product.lowStock ? 'low' : 'in';
  const stockLabel = !product.stock ? 'Sold out' : product.lowStock ? 'Low stock' : 'In stock';
  const orderHref = createWhatsAppLink(
    product.stock
      ? `Hi Beauty On A Budget, I would like to order: ${product.name} (${product.size}) - ${formatKES(product.price)}.`
      : `Hi Beauty On A Budget, please let me know when ${product.name} is back in stock.`,
  );

  return (
    <article className="product-card glass-panel">
      <button
        type="button"
        className="product-media"
        onClick={() => onQuickView(product)}
        aria-label={`Quick view: ${product.name}`}
      >
        <ProductImage product={product} className="product-photo" />
        <span className={`stock-badge stock-${stockState}`}>
          <i aria-hidden="true" />
          {stockLabel}
        </span>
        {discount > 0 && <span className="sale-badge">-{discount}%</span>}
        <span className="size-badge">{product.size}</span>
      </button>

      <div className="product-body">
        <div className="product-meta">
          <span>{product.brand}</span>
          <span>{product.category}</span>
        </div>
        <h3 className="product-name">
          <button type="button" onClick={() => onQuickView(product)}>
            {product.name}
          </button>
        </h3>
        <p className="product-desc">{product.description}</p>

        <div className="product-price">
          <strong>{formatKES(product.price)}</strong>
          {product.originalPrice ? <del>{formatKES(product.originalPrice)}</del> : null}
        </div>

        <div className="product-actions">
          <button
            type="button"
            className="btn btn-primary btn-card"
            onClick={() => addToBag(product)}
            disabled={!product.stock}
          >
            <Plus size={15} aria-hidden="true" />
            {product.stock ? 'Add to cart' : 'Sold out'}
          </button>
          <a
            className="wa-icon-btn"
            href={orderHref}
            target="_blank"
            rel="noreferrer"
            aria-label={
              product.stock ? `Order ${product.name} on WhatsApp` : `Ask about ${product.name} on WhatsApp`
            }
            title={product.stock ? 'Order on WhatsApp' : 'Ask about restock'}
          >
            <MessageCircle size={18} aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}
