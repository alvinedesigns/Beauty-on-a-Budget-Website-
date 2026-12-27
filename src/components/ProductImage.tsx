import { useEffect, useState } from 'react';
import type { Product } from '../types';

type ProductImageProps = {
  product: Product;
  className?: string;
  alt?: string;
  loading?: 'lazy' | 'eager';
};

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

  if (!product.image || failed) {
    return (
      <span
        className={`product-image-fallback ${className}`.trim()}
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
      >
        <small>{product.brand}</small>
        <b>{product.name}</b>
      </span>
    );
  }

  return (
    <img
      src={product.image}
      alt={alt}
      className={className}
      loading={loading}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
