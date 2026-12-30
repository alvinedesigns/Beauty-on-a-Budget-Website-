import { useEffect, useRef } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { categories } from '../data/products';
import type { CategoryFilter } from '../types';

export type SortKey = 'featured' | 'best-sellers' | 'price-asc' | 'price-desc';

type FilterBarProps = {
  activeCategory: CategoryFilter;
  onCategory: (category: CategoryFilter) => void;
  search: string;
  onSearch: (value: string) => void;
  sort: SortKey;
  onSort: (value: SortKey) => void;
  resultCount: number;
};

const tabs: CategoryFilter[] = ['All', ...categories];

export function SearchField({
  value,
  onChange,
  className = '',
}: {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={`filter-search ${className}`.trim()}>
      <Search size={16} aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search products or brands"
        aria-label="Search products"
        autoComplete="off"
      />
      {value && (
        <button type="button" className="search-clear" onClick={() => onChange('')} aria-label="Clear search">
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function SortSelect({ value, onChange }: { value: SortKey; onChange: (value: SortKey) => void }) {
  return (
    <label className="sort-control">
      <span className="sr-only">Sort products</span>
      <select value={value} onChange={(event) => onChange(event.target.value as SortKey)}>
        <option value="featured">Featured</option>
        <option value="best-sellers">Best sellers</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
      </select>
      <ChevronDown size={14} aria-hidden="true" />
    </label>
  );
}

export function FilterBar({
  activeCategory,
  onCategory,
  search,
  onSearch,
  sort,
  onSort,
  resultCount,
}: FilterBarProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = scrollRef.current;
    const active = container?.querySelector<HTMLButtonElement>('.category-chip.active');
    if (!container || !active) return;
    const target = active.offsetLeft - (container.clientWidth - active.offsetWidth) / 2;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    container.scrollTo({ left: Math.max(0, target), behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [activeCategory]);

  return (
    <section className="filter-bar" id="catalog" aria-label="Shop filters">
      <div className="container">
        <div className="filter-pill glass-panel">
          <SearchField value={search} onChange={onSearch} className="filter-search-desktop" />

          <div ref={scrollRef} className="category-scroll" role="group" aria-label="Shop by category">
            {tabs.map((tab) => {
              const active = activeCategory === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  className={`category-chip${active ? ' active' : ''}`}
                  aria-pressed={active}
                  onClick={() => onCategory(tab)}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="filter-tools">
            <span className="result-count" aria-live="polite">
              {resultCount} {resultCount === 1 ? 'item' : 'items'}
            </span>
            <SortSelect value={sort} onChange={onSort} />
          </div>
        </div>
      </div>
    </section>
  );
}
