import { useRef, useState, type ChangeEvent, type Dispatch, type FormEvent, type SetStateAction } from 'react';
import { Check, Pencil, Search, Trash2, Upload } from 'lucide-react';
import { ProductImage } from '../components/ProductImage';
import { categories, createProduct, defaultCatalogImages } from '../data/products';
import { productsFromCsv } from '../lib/csv';
import { formatKES } from '../lib/format';
import { fileToCompressedDataUrl } from '../lib/images';
import type { Category, Product } from '../types';

type Draft = {
  name: string;
  brand: string;
  category: Category;
  price: string;
  size: string;
  description: string;
  image: string;
};

const emptyDraft: Draft = {
  name: '',
  brand: '',
  category: 'Skincare',
  price: '',
  size: '',
  description: '',
  image: '',
};

type ProductManagerProps = {
  products: Product[];
  setProducts: Dispatch<SetStateAction<Product[]>>;
};

export function ProductManager({ products, setProducts }: ProductManagerProps) {
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formMessage, setFormMessage] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [importMessage, setImportMessage] = useState('');
  const photoInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  const visibleProducts = products.filter((product) =>
    `${product.name} ${product.brand} ${product.category}`.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const resetForm = () => {
    setDraft(emptyDraft);
    setEditingId(null);
    setUploadError('');
    setFormMessage('');
  };

  const beginEdit = (product: Product) => {
    setEditingId(product.id);
    setDraft({
      name: product.name,
      brand: product.brand,
      category: product.category,
      price: String(product.price),
      size: product.size,
      description: product.description,
      image: product.image ?? '',
    });
    setUploadError('');
    setFormMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const saveProduct = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const price = Number(draft.price);
    if (!draft.name.trim() || !draft.brand.trim() || !Number.isFinite(price) || price <= 0) {
      setFormMessage('Add a product name, brand and a valid price in KSh.');
      return;
    }

    const image = draft.image.trim() || (editingId ? defaultCatalogImages[editingId] : undefined) || undefined;
    if (editingId) {
      setProducts((current) =>
        current.map((product) =>
          product.id === editingId
            ? {
                ...product,
                name: draft.name.trim(),
                brand: draft.brand.trim(),
                category: draft.category,
                price,
                size: draft.size.trim() || product.size,
                description: draft.description.trim(),
                image,
              }
            : product,
        ),
      );
      setFormMessage(`Updated ${draft.name.trim()}.`);
      setEditingId(null);
    } else {
      const product = createProduct({
        id: `custom-${Date.now()}`,
        name: draft.name.trim(),
        brand: draft.brand.trim(),
        category: draft.category,
        price,
        size: draft.size.trim(),
        description: draft.description.trim(),
        image,
        stock: true,
        newArrival: true,
      });
      setProducts((current) => [product, ...current]);
      setFormMessage(`Added ${product.name} to the catalog.`);
    }
    setDraft(emptyDraft);
    setUploadError('');
  };

  const catalogPhoto = editingId ? defaultCatalogImages[editingId] : '';
  const usingCatalogPhoto = Boolean(catalogPhoto) && draft.image === catalogPhoto;

  const resetPhoto = () => {
    setDraft((current) => ({ ...current, image: catalogPhoto }));
    setUploadError('');
  };

  const handlePhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploadError('');
    try {
      const dataUrl = await fileToCompressedDataUrl(file);
      setDraft((current) => ({ ...current, image: dataUrl }));
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'We could not process that photo.');
    }
  };

  const handleCsv = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const { products: incoming, skipped } = productsFromCsv(await file.text());
      if (incoming.length === 0) {
        setImportMessage('No valid rows found. Make sure the CSV has name and price columns.');
        return;
      }
      setProducts((current) => {
        const next = [...current];
        for (const item of incoming) {
          const matchIndex = next.findIndex(
            (product) => product.name.trim().toLowerCase() === item.name.trim().toLowerCase(),
          );
          if (matchIndex >= 0) next[matchIndex] = { ...item, id: next[matchIndex].id };
          else next.unshift(item);
        }
        return next;
      });
      setImportMessage(
        `Imported ${incoming.length} product${incoming.length === 1 ? '' : 's'}${
          skipped ? ` · ${skipped} row${skipped === 1 ? '' : 's'} skipped` : ''
        }.`,
      );
    } catch {
      setImportMessage('We could not read that CSV file. Please check the format and try again.');
    }
  };

  const downloadSampleCsv = () => {
    const sample = [
      'name,brand,category,price,size,description,image,stock',
      '"CeraVe Foaming Facial Cleanser",CeraVe,Skincare,2450,236ml,"Gentle foaming cleanser with ceramides.",,true',
    ].join('\n');
    const url = URL.createObjectURL(new Blob([sample], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'beauty-on-a-budget-pos-import.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="admin-grid">
      <section className="admin-card glass-panel">
        <div className="admin-card-heading">
          <div>
            <span className="eyebrow">Catalog control</span>
            <h2>{editingId ? 'Edit product' : 'Add a product'}</h2>
          </div>
          <Upload size={18} aria-hidden="true" />
        </div>

        <form className="admin-form" onSubmit={saveProduct}>
          <label>
            Product name
            <input
              required
              value={draft.name}
              onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
              placeholder="e.g. CeraVe Foaming Cleanser"
            />
          </label>
          <div className="form-row">
            <label>
              Brand
              <input
                required
                value={draft.brand}
                onChange={(event) => setDraft((current) => ({ ...current, brand: event.target.value }))}
                placeholder="Brand"
              />
            </label>
            <label>
              Price in KSh
              <input
                required
                type="number"
                min="1"
                value={draft.price}
                onChange={(event) => setDraft((current) => ({ ...current, price: event.target.value }))}
                placeholder="2450"
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              Category
              <select
                value={draft.category}
                onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value as Category }))}
              >
                {categories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>
            <label>
              Size
              <input
                value={draft.size}
                onChange={(event) => setDraft((current) => ({ ...current, size: event.target.value }))}
                placeholder="e.g. 236ml"
              />
            </label>
          </div>
          <label>
            Description
            <textarea
              required
              rows={4}
              value={draft.description}
              onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))}
              placeholder="What makes this product special?"
            />
          </label>

          <div className="upload-field">
            <input
              ref={photoInputRef}
              id="product-photo"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handlePhoto}
            />
            {draft.image ? (
              <div className="upload-preview">
                <img src={draft.image} alt="Product photo preview" />
                <div>
                  <b>{usingCatalogPhoto ? 'Catalog photo' : 'Custom photo ready'}</b>
                  <small>
                    {usingCatalogPhoto
                      ? 'Upload a file or paste a link to replace it on the storefront.'
                      : 'Saved with this product and shown on the storefront.'}
                  </small>
                </div>
                <button
                  type="button"
                  className="btn btn-quiet btn-sm"
                  onClick={() => photoInputRef.current?.click()}
                >
                  Replace
                </button>
                <button
                  type="button"
                  className="icon-button danger"
                  onClick={resetPhoto}
                  aria-label={catalogPhoto ? 'Reset to catalog photo' : 'Remove product photo'}
                  title={catalogPhoto ? 'Reset to catalog photo' : 'Remove product photo'}
                >
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button type="button" className="upload-drop" onClick={() => photoInputRef.current?.click()}>
                <Upload size={18} aria-hidden="true" />
                <span>Upload a product photo</span>
                <small>JPG, PNG or WebP up to 8MB · resized automatically</small>
              </button>
            )}
            {uploadError && (
              <p className="form-error" role="alert">
                {uploadError}
              </p>
            )}
          </div>
          <label>
            Image URL
            <input
              type="url"
              inputMode="url"
              value={draft.image.startsWith('data:') ? '' : draft.image}
              onChange={(event) => setDraft((current) => ({ ...current, image: event.target.value.trim() }))}
              placeholder="https://example.com/product-photo.jpg"
            />
            <small className="field-help">
              Paste a photo link or upload a file — either one replaces the catalog photo on the storefront.
            </small>
          </label>

          <button className="btn btn-primary full" type="submit">
            {editingId ? 'Save product' : 'Add product'} <Check size={16} aria-hidden="true" />
          </button>
          {editingId && (
            <button type="button" className="btn btn-quiet full" onClick={resetForm}>
              Cancel edit
            </button>
          )}
          {formMessage && (
            <p className="admin-note" role="status">
              {formMessage}
            </p>
          )}
        </form>
      </section>

      <section className="admin-card glass-panel product-manager-list">
        <div className="admin-card-heading">
          <div>
            <span className="eyebrow">{products.length} products</span>
            <h2>Current catalog</h2>
          </div>
          <div className="admin-search">
            <Search size={15} aria-hidden="true" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search catalog"
              aria-label="Search catalog"
            />
          </div>
        </div>

        <div className="admin-product-list">
          {visibleProducts.map((product) => (
            <div className="admin-product-row" key={product.id}>
              <div className="admin-product-thumb">
                <ProductImage product={product} alt="" />
              </div>
              <div className="admin-product-info">
                <b>{product.name}</b>
                <span>
                  {product.brand} · {formatKES(product.price)}
                </span>
              </div>
              <button
                type="button"
                className={`stock-pill ${product.stock ? 'in-stock' : 'out-stock'}`}
                onClick={() =>
                  setProducts((current) =>
                    current.map((item) => (item.id === product.id ? { ...item, stock: !item.stock } : item)),
                  )
                }
              >
                {product.stock ? 'In stock' : 'Out of stock'}
              </button>
              <button
                type="button"
                className="icon-button"
                onClick={() => beginEdit(product)}
                aria-label={`Edit ${product.name}`}
              >
                <Pencil size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-button danger"
                onClick={() => setProducts((current) => current.filter((item) => item.id !== product.id))}
                aria-label={`Delete ${product.name}`}
              >
                <Trash2 size={15} aria-hidden="true" />
              </button>
            </div>
          ))}
          {visibleProducts.length === 0 && (
            <p className="admin-empty-line">No products match “{search}”.</p>
          )}
        </div>

        <input
          ref={csvInputRef}
          type="file"
          accept=".csv,text/csv"
          className="sr-only"
          onChange={handleCsv}
          aria-label="Import products from CSV"
        />
        <div className="csv-actions">
          <button type="button" className="csv-button" onClick={() => csvInputRef.current?.click()}>
            <Upload size={15} aria-hidden="true" /> Bulk import from POS (CSV)
          </button>
          <button type="button" className="csv-link" onClick={downloadSampleCsv}>
            Download sample CSV
          </button>
        </div>
        <p className="csv-help">
          Columns: <code>name, brand, category, price</code>. Optional:{' '}
          <code>size, description, image, stock</code>. Products with an existing name are updated.
        </p>
        {importMessage && (
          <p className="admin-note" role="status">
            {importMessage}
          </p>
        )}
      </section>
    </div>
  );
}
