"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Glasses,
  Star,
  Loader2,
  X,
} from "lucide-react";
import { useAdminAuth } from "@/components/admin/AdminAuthContext";
import { useToast } from "@/components/admin/ToastProvider";
import PermissionGate from "@/components/admin/ui/PermissionGate";
import EmptyState from "@/components/admin/ui/EmptyState";
import { TableSkeleton } from "@/components/admin/ui/Skeleton";
import { ConfirmDialog, GlassModal } from "@/components/admin/ui/GlassModal";
import ImageUploadField from "@/components/admin/ui/ImageUploadField";
import { adminFetch } from "@/lib/admin/client";
import { formatCurrency } from "@/lib/admin/utils";
import { collections } from "@/data/collections";
import type { ProductColorRecord, ProductRecord } from "@/lib/admin/types";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
  status: string;
}

interface ProductFormState {
  name: string;
  description: string;
  category: string;
  price: string;
  originalPrice: string;
  stock: string;
  lowStockThreshold: string;
  images: string[];
  sizesText: string;
  defaultSize: string;
  colors: ProductColorRecord[];
  frameShape: string;
  frameMaterial: string;
  badge: string;
  imageStyle: "contain" | "cover";
  collectionSlugs: string[];
  status: "active" | "inactive";
  featured: boolean;
}

const EMPTY_FORM: ProductFormState = {
  name: "",
  description: "",
  category: "",
  price: "",
  originalPrice: "",
  stock: "20",
  lowStockThreshold: "8",
  images: [],
  sizesText: "48, 50, 52, 54, 56",
  defaultSize: "52",
  colors: [{ name: "Matte Black", hex: "#111111" }],
  frameShape: "",
  frameMaterial: "",
  badge: "NEW",
  imageStyle: "cover",
  collectionSlugs: [],
  status: "active",
  featured: false,
};

export default function AdminProductsPage() {
  const { can, globalSearch } = useAdminAuth();
  const { showToast } = useToast();

  const canView = can("products.view");
  const canAdd = can("products.add");
  const canEdit = can("products.edit");
  const canDelete = can("products.delete");

  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(globalSearch);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductRecord | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [colorNameDraft, setColorNameDraft] = useState("");
  const [colorHexDraft, setColorHexDraft] = useState("#5F7F66");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ProductRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{
        products: ProductRecord[];
        categories: CategoryOption[];
      }>("/api/admin/products");
      setProducts(res.products);
      setCategories(res.categories);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load products.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!canView) {
      setLoading(false);
      return;
    }
    void loadProducts();
  }, [canView, loadProducts]);

  useEffect(() => {
    setSearch(globalSearch);
  }, [globalSearch]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (
        categoryFilter !== "all" &&
        p.category !== categoryFilter &&
        !p.filterTags.includes(categoryFilter)
      ) {
        return false;
      }
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (stockFilter === "low" && !(p.stock > 0 && p.stock <= p.lowStockThreshold)) {
        return false;
      }
      if (stockFilter === "out" && p.stock > 0) return false;
      if (stockFilter === "featured" && !p.featured) return false;
      if (q) {
        const hay = [
          p.name,
          p.category,
          p.description,
          p.frameShape,
          p.frameMaterial,
          p.badge,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, search, categoryFilter, statusFilter, stockFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      category: categories[0]?.name ?? "Optical Frames",
    });
    setModalOpen(true);
  };

  const openEdit = (p: ProductRecord) => {
    setEditing(p);
    setForm({
      name: p.name,
      description: p.description,
      category: p.category,
      price: String(p.price),
      originalPrice: p.originalPrice !== null ? String(p.originalPrice) : "",
      stock: String(p.stock),
      lowStockThreshold: String(p.lowStockThreshold),
      images: p.images.length > 0 ? p.images : [p.image],
      sizesText: p.sizes.join(", "),
      defaultSize: p.defaultSize,
      colors: p.colors.length > 0 ? p.colors : [{ name: "Matte Black", hex: "#111111" }],
      frameShape: p.frameShape,
      frameMaterial: p.frameMaterial,
      badge: p.badge,
      imageStyle: p.imageStyle,
      collectionSlugs: p.collectionSlugs,
      status: p.status,
      featured: p.featured,
    });
    setModalOpen(true);
  };

  const handleAddColor = () => {
    const name = colorNameDraft.trim();
    if (!name) return;
    setForm((prev) => ({
      ...prev,
      colors: [...prev.colors, { name, hex: colorHexDraft }],
    }));
    setColorNameDraft("");
  };

  const toggleCollection = (slug: string) => {
    setForm((prev) => ({
      ...prev,
      collectionSlugs: prev.collectionSlugs.includes(slug)
        ? prev.collectionSlugs.filter((s) => s !== slug)
        : [...prev.collectionSlugs, slug],
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast("Product name is required.", "error");
      return;
    }
    if (form.images.length === 0) {
      showToast("Please upload or add at least one product image.", "error");
      return;
    }
    const price = Number(form.price);
    if (!Number.isFinite(price) || price <= 0) {
      showToast("Selling price must be greater than 0.", "error");
      return;
    }

    const sizes = form.sizesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category || categories[0]?.name || "Optical Frames",
      price,
      originalPrice: form.originalPrice.trim() ? Number(form.originalPrice) : null,
      stock: Math.max(0, Math.floor(Number(form.stock) || 0)),
      lowStockThreshold: Math.max(0, Math.floor(Number(form.lowStockThreshold) || 8)),
      image: form.images[0],
      images: form.images,
      sizes: sizes.length > 0 ? sizes : ["52"],
      defaultSize: form.defaultSize.trim() || sizes[0] || "52",
      colors: form.colors.length > 0 ? form.colors : [{ name: "Matte Black", hex: "#111111" }],
      frameShape: form.frameShape.trim(),
      frameMaterial: form.frameMaterial.trim(),
      badge: form.badge.trim(),
      imageStyle: form.imageStyle,
      collectionSlugs: form.collectionSlugs,
      status: form.status,
      featured: form.featured,
    };

    setSaving(true);
    try {
      if (editing) {
        await adminFetch(`/api/admin/products/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        showToast("Product updated and synced to storefront.");
      } else {
        await adminFetch("/api/admin/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("Product added and live on storefront.");
      }
      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to save product.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async (p: ProductRecord) => {
    if (!canEdit) return;
    try {
      await adminFetch(`/api/admin/products/${p.id}`, {
        method: "PATCH",
        body: JSON.stringify({ featured: !p.featured }),
      });
      showToast(
        !p.featured
          ? `"${p.name}" marked as featured.`
          : `"${p.name}" removed from featured.`
      );
      await loadProducts();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update featured flag.",
        "error"
      );
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminFetch(`/api/admin/products/${deleteTarget.id}`, {
        method: "DELETE",
      });
      showToast(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await loadProducts();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to delete product.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  if (!canView) {
    return <PermissionGate moduleName="Products" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#191C19]">
            Products
          </h2>
          <p className="mt-1 text-xs text-[#191C19]/55">
            Manage Quick Lense frames, pricing, variants, stock, and featured status.
          </p>
        </div>

        {canAdd && (
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-full bg-[#191C19] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_8px_20px_-6px_rgba(25,28,25,0.4)] transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus size={15} />
            Add Product
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="ql-glass grid grid-cols-1 gap-3 rounded-[22px] p-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="relative sm:col-span-2">
          <Search
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#191C19]/40"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search frames, shapes, materials..."
            className="ql-input h-10 w-full rounded-full pl-10 pr-4 text-xs"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="ql-input h-10 rounded-full px-4 text-xs font-medium"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="ql-input h-10 rounded-full px-4 text-xs font-medium"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value)}
          className="ql-input h-10 rounded-full px-4 text-xs font-medium"
        >
          <option value="all">All Stock & Highlights</option>
          <option value="featured">Featured Only</option>
          <option value="low">Low Stock</option>
          <option value="out">Out of Stock</option>
        </select>
      </div>

      {/* Product Table */}
      <div className="ql-glass overflow-hidden rounded-[22px]">
        {loading ? (
          <TableSkeleton rows={6} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Glasses}
            title="No products matched"
            description="Adjust your filters or add a new eyewear frame to Quick Lense."
            action={
              canAdd ? (
                <button
                  type="button"
                  onClick={openAdd}
                  className="inline-flex items-center gap-2 rounded-full bg-[#191C19] px-5 py-2.5 text-xs font-semibold text-white"
                >
                  <Plus size={14} />
                  Add Product
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="ql-scroll overflow-x-auto">
            <table className="w-full min-w-[820px] text-left">
              <thead>
                <tr className="border-b border-black/[0.06] bg-white/40 text-[11px] font-semibold uppercase tracking-wider text-[#191C19]/45">
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Stock</th>
                  <th className="px-4 py-3.5">Featured</th>
                  <th className="px-4 py-3.5">Status</th>
                  {(canEdit || canDelete) && (
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.045] text-xs">
                {filtered.map((p) => (
                  <tr
                    key={p.id}
                    className="transition-colors hover:bg-white/60"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3.5">
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-white bg-white shadow-sm">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.image}
                            alt={p.name}
                            className={`h-full w-full ${
                              p.imageStyle === "cover"
                                ? "object-cover object-top"
                                : "object-contain p-1.5"
                            }`}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="truncate font-semibold text-[#191C19]">
                              {p.name}
                            </p>
                            {p.badge && (
                              <span className="rounded-full bg-[#191C19] px-2 py-0.5 text-[9px] font-bold tracking-wider text-white">
                                {p.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] text-[#191C19]/50">
                            #{p.id} ·{" "}
                            {[p.frameShape, p.frameMaterial]
                              .filter(Boolean)
                              .join(" · ") || "Eyewear"}
                          </p>
                          <div className="mt-1 flex items-center gap-1">
                            {p.colors.slice(0, 5).map((c) => (
                              <span
                                key={`${p.id}-${c.hex}-${c.name}`}
                                title={c.name}
                                className="h-2.5 w-2.5 rounded-full border border-black/15"
                                style={{ backgroundColor: c.hex }}
                              />
                            ))}
                            <span className="ml-1 text-[10px] text-[#191C19]/45">
                              {p.sizes.length} sizes
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[#191C19]/75">
                      {p.category}
                    </td>
                    <td className="ql-tabular px-4 py-3.5">
                      <p className="font-semibold text-[#191C19]">
                        {formatCurrency(p.price)}
                      </p>
                      {p.originalPrice && (
                        <p className="text-[11px] text-[#191C19]/40 line-through">
                          {formatCurrency(p.originalPrice)}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`ql-tabular inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                          p.stock === 0
                            ? "border-[#F2C7C7] bg-[#FCE6E6] text-[#8E2A2A]"
                            : p.stock <= p.lowStockThreshold
                              ? "border-[#EBDDAA] bg-[#FAF2D6] text-[#7D6116]"
                              : "border-[#C8DEC9] bg-[#E4F0E5] text-[#2B5A34]"
                        }`}
                      >
                        {p.stock === 0 ? "Out of stock" : `${p.stock} in stock`}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        disabled={!canEdit}
                        onClick={() => void handleToggleFeatured(p)}
                        aria-label={`Toggle featured for ${p.name}`}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-xl transition-all disabled:cursor-default ${
                          p.featured
                            ? "bg-[#FAF2D6] text-[#B58209]"
                            : "bg-black/[0.04] text-[#191C19]/30 hover:text-[#191C19]/70"
                        }`}
                      >
                        <Star
                          size={15}
                          className={p.featured ? "fill-[#B58209]" : ""}
                        />
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold capitalize ${
                          p.status === "active"
                            ? "border-[#C8DEC9] bg-[#E4F0E5] text-[#2B5A34]"
                            : "border-black/10 bg-black/[0.04] text-[#191C19]/55"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    {(canEdit || canDelete) && (
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => openEdit(p)}
                              aria-label={`Edit ${p.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/80 text-[#191C19]/75 shadow-sm transition-all hover:scale-105 hover:bg-white"
                            >
                              <Pencil size={14} />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(p)}
                              aria-label={`Delete ${p.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FCE5E5]/70 text-[#9B2F2F] transition-all hover:scale-105 hover:bg-[#FCE5E5]"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Product Modal */}
      <GlassModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : "Add New Eyewear Product"}
        subtitle="Active products immediately reflect on the Quick Lense public shop catalog."
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-full bg-black/[0.05] px-5 py-2.5 text-xs font-semibold text-[#191C19]/75 hover:bg-black/[0.09]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="ql-product-form"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-[#191C19] px-6 py-2.5 text-xs font-semibold text-white transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              {saving && <Loader2 size={14} className="animate-spin" />}
              {editing ? "Save Product" : "Publish Product"}
            </button>
          </>
        }
      >
        <form
          id="ql-product-form"
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Horizon Titanium Frame"
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Describe the frame silhouette, bridge, hinges, and lens comfort..."
              className="ql-input w-full rounded-2xl p-3.5 text-sm"
            />
          </div>

          <ImageUploadField
            multiple
            label="Product Images (first image is used as the primary card photo)"
            value={form.images}
            onChange={(images) => setForm({ ...form, images })}
          />

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Selling Price *
              </label>
              <input
                type="number"
                required
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="ql-input h-11 w-full rounded-2xl px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Original Price
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.originalPrice}
                onChange={(e) =>
                  setForm({ ...form, originalPrice: e.target.value })
                }
                placeholder="Optional"
                className="ql-input h-11 w-full rounded-2xl px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Stock Quantity
              </label>
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="ql-input h-11 w-full rounded-2xl px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Low Stock Alert
              </label>
              <input
                type="number"
                min="0"
                value={form.lowStockThreshold}
                onChange={(e) =>
                  setForm({ ...form, lowStockThreshold: e.target.value })
                }
                className="ql-input h-11 w-full rounded-2xl px-3.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Frame Shape
              </label>
              <input
                type="text"
                value={form.frameShape}
                onChange={(e) =>
                  setForm({ ...form, frameShape: e.target.value })
                }
                placeholder="e.g. Aviator, Square"
                className="ql-input h-10 w-full rounded-2xl px-3.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Frame Material
              </label>
              <input
                type="text"
                value={form.frameMaterial}
                onChange={(e) =>
                  setForm({ ...form, frameMaterial: e.target.value })
                }
                placeholder="e.g. Polished Acetate"
                className="ql-input h-10 w-full rounded-2xl px-3.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Badge Label
              </label>
              <input
                type="text"
                value={form.badge}
                onChange={(e) => setForm({ ...form, badge: e.target.value })}
                placeholder="NEW, POPULAR, ICONIC"
                className="ql-input h-10 w-full rounded-2xl px-3.5 text-xs"
              />
            </div>
          </div>

          {/* Variants: Sizes & Colors */}
          <div className="grid grid-cols-1 gap-4 rounded-2xl bg-white/55 p-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Lens Width Sizes (mm, comma-separated)
              </label>
              <input
                type="text"
                value={form.sizesText}
                onChange={(e) =>
                  setForm({ ...form, sizesText: e.target.value })
                }
                className="ql-input h-10 w-full rounded-xl px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Default Size
              </label>
              <input
                type="text"
                value={form.defaultSize}
                onChange={(e) =>
                  setForm({ ...form, defaultSize: e.target.value })
                }
                className="ql-input h-10 w-full rounded-xl px-3 text-xs"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Color Variants
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {form.colors.map((c, idx) => (
                  <span
                    key={`${c.name}-${idx}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-2.5 py-1 text-[11px] font-medium"
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/15"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                    {form.colors.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            colors: form.colors.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-[#191C19]/40 hover:text-[#9B2F2F]"
                      >
                        <X size={11} />
                      </button>
                    )}
                  </span>
                ))}
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <input
                  type="color"
                  value={colorHexDraft}
                  onChange={(e) => setColorHexDraft(e.target.value)}
                  className="h-9 w-11 cursor-pointer rounded-xl border border-black/10 bg-white p-1"
                />
                <input
                  type="text"
                  value={colorNameDraft}
                  onChange={(e) => setColorNameDraft(e.target.value)}
                  placeholder="Color name (e.g. Tortoise)"
                  className="ql-input h-9 flex-1 rounded-xl px-3 text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddColor}
                  className="h-9 rounded-xl bg-black/[0.06] px-3.5 text-xs font-semibold text-[#191C19] hover:bg-black/[0.1]"
                >
                  Add Color
                </button>
              </div>
            </div>
          </div>

          {/* Collections & Display */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-[#191C19]/75">
              Storefront Collections
            </label>
            <div className="flex flex-wrap gap-2">
              {collections.map((col) => {
                const active = form.collectionSlugs.includes(col.slug);
                return (
                  <button
                    key={col.slug}
                    type="button"
                    onClick={() => toggleCollection(col.slug)}
                    className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-all ${
                      active
                        ? "border-[#5F7F66] bg-[#E6EFE7] text-[#2F5237]"
                        : "border-black/10 bg-white/60 text-[#191C19]/65"
                    }`}
                  >
                    {col.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 rounded-2xl bg-white/55 px-4 py-3.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#191C19]/75">
                Status:
              </span>
              {(["active", "inactive"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setForm({ ...form, status: st })}
                  className={`rounded-full px-3.5 py-1 text-[11px] font-semibold capitalize ${
                    form.status === st
                      ? "bg-[#191C19] text-white"
                      : "bg-black/[0.05] text-[#191C19]/65"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#191C19]/75">
                Card Fit:
              </span>
              {(["cover", "contain"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setForm({ ...form, imageStyle: mode })}
                  className={`rounded-full px-3.5 py-1 text-[11px] font-semibold capitalize ${
                    form.imageStyle === mode
                      ? "bg-[#191C19] text-white"
                      : "bg-black/[0.05] text-[#191C19]/65"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#191C19]/80">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) =>
                  setForm({ ...form, featured: e.target.checked })
                }
                className="h-4 w-4 accent-[#5F7F66]"
              />
              Featured Product
            </label>
          </div>
        </form>
      </GlassModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        loading={deleting}
        title="Delete Product"
        description={`Are you sure you want to delete "${deleteTarget?.name ?? ""}"? It will be removed from the storefront catalog immediately.`}
        confirmLabel="Delete Product"
      />
    </div>
  );
}
