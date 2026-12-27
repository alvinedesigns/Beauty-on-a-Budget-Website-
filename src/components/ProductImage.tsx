import { useEffect, useState } from 'react';
import type { Product } from '../types';

type ProductImageProps = {
  product: Product;
  className?: string;
  alt?: string;
  loading?: 'lazy' | 'eager';
};

type Vessel = 'dropper' | 'pump' | 'jar' | 'flacon' | 'wand' | 'tube';

function vesselFor(product: Product): Vessel {
  const name = product.name.toLowerCase();
  if (product.category === 'Fragrances') return 'flacon';
  if (/spray/.test(name)) return 'pump';
  if (/lip|gloss|mascara|liner/.test(name)) return 'wand';
  if (/serum|oil|dropper|booster/.test(name)) return 'dropper';
  if (/cleanser|wash|shampoo|lotion|toner|sunscreen|spf|foundation|concealer/.test(name)) return 'pump';
  if (/cream|butter|smoothie|masque|mask|gel|soap|bar|powder/.test(name)) return 'jar';
  return 'tube';
}

export function ProductImage({
  product,
  className = '',
  alt = `${product.brand} ${product.name}`,
  loading = 'lazy',
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [product.image]);

  const shellClass = `product-image-shell aspect-[4/5] overflow-hidden rounded-[24px] bg-[#F8F8FA] ${className}`.trim();

  if (!product.image || failed) {
    const hasDescription = Boolean(alt);
    return (
      <span
        className={`${shellClass} product-image-fallback`}
        role={hasDescription ? 'img' : undefined}
        aria-label={hasDescription ? `${alt} — ${product.size}, ${product.category} (studio card)` : undefined}
        aria-hidden={hasDescription ? undefined : true}
      >
        <span className="studio-stage" aria-hidden="true">
          <span className={`studio-vessel studio-vessel-${vesselFor(product)}`}>
            <span className="studio-cap" />
            <span className="studio-body" />
          </span>
          <span className="studio-plinth" />
        </span>
        <span className="studio-copy">
          <small>{product.brand}</small>
          <b>{product.name}</b>
          <span className="studio-meta">
            {product.size} · {product.category}
          </span>
        </span>
      </span>
    );
  }

  return (
    <span className={shellClass}>
      <img
        src={product.image}
        alt={alt}
        className="h-full w-full object-cover"
        loading={loading}
        decoding="async"
        onError={() => setFailed(true)}
      />
    </span>
  );
}
