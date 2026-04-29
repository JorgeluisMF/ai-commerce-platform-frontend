import { useEffect, useRef, useState } from 'react';

import {
  adminCreateProduct,
  adminListProducts,
  adminUpdateProduct,
  adminUploadProductImage,
} from '@/services/admin.service';
import type { Product } from '@/shared/types/api';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { EmptyState } from '@/shared/components/EmptyState';
import { Input } from '@/shared/ui/Input';
import { Skeleton } from '@/shared/components/Skeleton';
import { useToast } from '@/shared/ui/Toast';
import { getApiErrorMessage } from '@/shared/utils/errors';

type ProductFormState = {
  name: string;
  sku: string;
  price: string;
  stock: string;
  description: string;
  imageUrls: string;
};

const initialProductForm: ProductFormState = {
  name: '',
  sku: '',
  price: '',
  stock: '',
  description: '',
  imageUrls: '',
};

function parseImageUrls(raw: string): string[] {
  return raw
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function AdminProductsPage() {
  const { show } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeProductId, setActiveProductId] = useState<number | null>(null);
  const [form, setForm] = useState<ProductFormState>(initialProductForm);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const formCardRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const isEditing = activeProductId !== null;
  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    if (!normalizedSearch) return true;
    return (
      product.name.toLowerCase().includes(normalizedSearch) ||
      product.sku.toLowerCase().includes(normalizedSearch) ||
      String(product.id).includes(normalizedSearch)
    );
  });

  async function loadProducts() {
    setLoading(true);
    try {
      const data = await adminListProducts({ page: 1, page_size: 10 });
      setProducts(data.items);
    } catch (e) {
      show(getApiErrorMessage(e, 'Could not load admin catalog.'), 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProducts();
  }, []);

  function resetForm() {
    setActiveProductId(null);
    setForm(initialProductForm);
    setImageFiles([]);
  }

  async function onSubmitProduct(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (isEditing && activeProductId) {
        await adminUpdateProduct(activeProductId, {
          name: form.name.trim(),
          sku: form.sku.trim(),
          price: form.price.trim(),
          stock: Number(form.stock),
          description: form.description.trim() || null,
        });
        if (imageFiles.length > 0) {
          await Promise.all(imageFiles.map((file) => adminUploadProductImage(activeProductId, file)));
        }
        show('Product actualizado.');
      } else {
        const createdProduct = await adminCreateProduct({
          name: form.name.trim(),
          sku: form.sku.trim(),
          price: form.price.trim(),
          stock: Number(form.stock),
          description: form.description.trim() || null,
          is_active: true,
          images: parseImageUrls(form.imageUrls),
        });
        if (imageFiles.length > 0) {
          await Promise.all(imageFiles.map((file) => adminUploadProductImage(createdProduct.id, file)));
        }
        show('Product creado correctamente.');
      }
      resetForm();
      await loadProducts();
    } catch (e) {
      show(getApiErrorMessage(e, isEditing ? 'Could not update the product.' : 'Could not create the product.'), 'error');
    } finally {
      setSaving(false);
    }
  }

  function startEdit(product: Product) {
    setActiveProductId(product.id);
    setForm({
      name: product.name,
      sku: product.sku,
      price: product.price,
      stock: String(product.stock),
      description: product.description ?? '',
      imageUrls: product.images.join('\n'),
    });
    setImageFiles([]);
    window.requestAnimationFrame(() => {
      formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => nameInputRef.current?.focus(), 200);
    });
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">Products</h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Manage catalog, stock, and visual content.</p>
        </div>
        <Button type="button" onClick={resetForm} icon={<span aria-hidden>+</span>}>
          New product
        </Button>
      </section>

      <div ref={formCardRef}>
        <Card variant="elevated">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-tight text-[var(--color-text-primary)]">
            {isEditing ? `Edit product #${activeProductId}` : 'Create new product'}
          </h2>
          {isEditing ? (
            <Button type="button" variant="ghost" onClick={resetForm}>
              New product
            </Button>
          ) : null}
        </div>
        <form className="mt-6 grid gap-4 md:grid-cols-2" onSubmit={(e) => void onSubmitProduct(e)}>
          <Input
            ref={nameInputRef}
            label="Name"
            placeholder="Ej: Zapatillas Urban Pro"
            required
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          />
          <Input
            label="SKU"
            placeholder="SKU-001"
            required
            value={form.sku}
            onChange={(e) => setForm((prev) => ({ ...prev, sku: e.target.value }))}
          />
          <Input
            label="Precio"
            placeholder="199.99"
            required
            value={form.price}
            onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
          />
          <Input
            label="Stock"
            placeholder="0"
            required
            type="number"
            min={0}
            value={form.stock}
            onChange={(e) => setForm((prev) => ({ ...prev, stock: e.target.value }))}
          />
          <Input
            className="md:col-span-2"
            label="Description"
            placeholder="Describe the product in one short sentence"
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
          />
          <div className="md:col-span-2 flex flex-col gap-1.5">
            <label htmlFor="product-images" className="text-xs font-medium uppercase tracking-wide text-[var(--color-text-secondary)]">
              URLs de imagenes {isEditing ? 'actuales' : '(una por linea)'}
            </label>
            <textarea
              id="product-images"
              className={`min-h-28 w-full rounded-xl border px-4 py-3 text-sm transition-shadow duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 ${
                isEditing
                  ? 'border-[var(--color-border)] bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent)]/20'
              }`}
              placeholder={'https://...\nhttps://...'}
              value={form.imageUrls}
              readOnly={isEditing}
              onChange={(e) => setForm((prev) => ({ ...prev, imageUrls: e.target.value }))}
            />
            {isEditing ? <p className="text-xs text-[var(--color-text-muted)]">The listed URLs are the current product images.</p> : null}
          </div>
          <div className="md:col-span-2 flex flex-col gap-1.5">
            <label htmlFor="product-files" className="text-xs font-medium uppercase tracking-wide text-[var(--color-text-secondary)]">
              {isEditing ? 'Add new images' : 'Upload images from your device'} (JPG, PNG, WebP)
            </label>
            <label
              htmlFor="product-files"
              className="flex min-h-24 cursor-pointer items-center justify-center rounded-xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-secondary)] px-4 text-sm text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface-tertiary)]"
            >
              Drag images here or click to select
            </label>
            <input id="product-files" type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(e) => setImageFiles(Array.from(e.target.files ?? []))} />
            {imageFiles.length > 0 ? (
              <p className="text-xs text-[var(--color-text-muted)]">{imageFiles.length} archivo(s) seleccionado(s).</p>
            ) : null}
            <p className="text-xs text-[var(--color-text-muted)]">If you do not add images now, you can do it later.</p>
          </div>
          <div className="flex gap-2 md:col-span-2">
            <Button type="submit" loading={saving}>
              {isEditing ? 'Update product' : 'Save product'}
            </Button>
            {isEditing ? (
              <Button type="button" variant="ghost" onClick={resetForm}>
                Cancel edicion
              </Button>
            ) : null}
          </div>
        </form>
        </Card>
      </div>

      <Card variant="elevated">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-tight text-[var(--color-text-primary)]">Recent products</h2>
          <div className="w-full sm:w-80">
            <Input
              id="search-products"
              label="Search"
              placeholder="Search by name, SKU, or ID"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        {loading ? (
          <div className="mt-6 space-y-2">
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <EmptyState
            variant="search"
            title={searchTerm ? 'No products found' : 'No products yet'}
            description={
              searchTerm
                ? 'Try another name, SKU, or ID.'
                : 'Create your first product to start building the catalog.'
            }
          />
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-left text-xs font-medium uppercase tracking-wide text-[var(--color-text-secondary)]">
                  <th className="py-3 pr-3">Product</th>
                  <th className="py-3 pr-3">SKU</th>
                  <th className="py-3 pr-3">Precio</th>
                  <th className="py-3 pr-3">Stock</th>
                  <th className="py-3 pr-3">Images</th>
                  <th className="py-3 pr-3">Status</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="group border-b border-[var(--color-border)]/70 transition-colors hover:bg-[var(--color-surface-secondary)]">
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)]">
                          {product.images[0] ? (
                            <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" loading="lazy" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-xs text-[var(--color-text-muted)]">N/A</div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-[var(--color-text-primary)]">{product.name}</p>
                          <p className="text-xs text-[var(--color-text-muted)]">ID #{product.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-[var(--color-text-secondary)]">{product.sku}</td>
                    <td className="py-3 pr-3 font-tabular font-semibold text-[var(--color-text-primary)]">${product.price}</td>
                    <td className="py-3 pr-3 font-tabular text-[var(--color-text-secondary)]">{product.stock}</td>
                    <td className="py-3 pr-3 text-[var(--color-text-secondary)]">{product.images.length}</td>
                    <td className="py-3 pr-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          product.stock > 0
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                            : 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400'
                        }`}
                      >
                        {product.stock > 0 ? 'In stock' : 'Out of stock'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="opacity-80 transition-opacity group-hover:opacity-100"
                        onClick={() => startEdit(product)}
                      >
                        Editar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
