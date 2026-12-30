"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  FolderKanban,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { useAdminAuth } from "@/components/admin/AdminAuthContext";
import { useToast } from "@/components/admin/ToastProvider";
import PermissionGate from "@/components/admin/ui/PermissionGate";
import EmptyState from "@/components/admin/ui/EmptyState";
import { TableSkeleton } from "@/components/admin/ui/Skeleton";
import { ConfirmDialog, GlassModal } from "@/components/admin/ui/GlassModal";
import ImageUploadField from "@/components/admin/ui/ImageUploadField";
import { adminFetch } from "@/lib/admin/client";
import type { CategoryRecord } from "@/lib/admin/types";

interface CategoryWithCount extends CategoryRecord {
  productCount: number;
}

const PAGE_SIZE = 6;

export default function AdminCategoriesPage() {
  const { can, globalSearch } = useAdminAuth();
  const { showToast } = useToast();

  const canView = can("categories.view");
  const canAdd = can("categories.add");
  const canEdit = can("categories.edit");
  const canDelete = can("categories.delete");

  const [categories, setCategories] = useState<CategoryWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(globalSearch);
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryWithCount | null>(null);
  const [formName, setFormName] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formImage, setFormImage] = useState("");
  const [formStatus, setFormStatus] = useState<"active" | "inactive">("active");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<CategoryWithCount | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{ categories: CategoryWithCount[] }>(
        "/api/admin/categories"
      );
      setCategories(res.categories);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load categories.",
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
    void loadCategories();
  }, [canView, loadCategories]);

  useEffect(() => {
    setSearch(globalSearch);
    setPage(1);
  }, [globalSearch]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (
        q &&
        !`${c.name} ${c.description} ${c.slug}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [categories, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const openAddModal = () => {
    setEditing(null);
    setFormName("");
    setFormDesc("");
    setFormImage("");
    setFormStatus("active");
    setModalOpen(true);
  };

  const openEditModal = (cat: CategoryWithCount) => {
    setEditing(cat);
    setFormName(cat.name);
    setFormDesc(cat.description);
    setFormImage(cat.image);
    setFormStatus(cat.status);
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      showToast("Category name is required.", "error");
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await adminFetch(`/api/admin/categories/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify({
            name: formName.trim(),
            description: formDesc.trim(),
            image: formImage.trim(),
            status: formStatus,
          }),
        });
        showToast("Category updated.");
      } else {
        await adminFetch("/api/admin/categories", {
          method: "POST",
          body: JSON.stringify({
            name: formName.trim(),
            description: formDesc.trim(),
            image: formImage.trim(),
            status: formStatus,
          }),
        });
        showToast("Category created.");
      }
      setModalOpen(false);
      await loadCategories();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to save category.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (cat: CategoryWithCount) => {
    if (!canEdit) return;
    try {
      const next = cat.status === "active" ? "inactive" : "active";
      await adminFetch(`/api/admin/categories/${cat.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });
      showToast(`"${cat.name}" marked as ${next}.`);
      await loadCategories();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update status.",
        "error"
      );
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminFetch(`/api/admin/categories/${deleteTarget.id}`, {
        method: "DELETE",
      });
      showToast(`Category "${deleteTarget.name}" deleted.`);
      setDeleteTarget(null);
      await loadCategories();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to delete category.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  if (!canView) {
    return <PermissionGate moduleName="Categories" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#191C19]">
            Categories
          </h2>
          <p className="mt-1 text-xs text-[#191C19]/55">
            Organize Quick Lense optical frames, sunglasses, and filter tabs.
          </p>
        </div>

        {canAdd && (
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-full bg-[#191C19] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_8px_20px_-6px_rgba(25,28,25,0.4)] transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus size={15} />
            Add Category
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="ql-glass flex flex-col gap-3 rounded-[22px] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#191C19]/40"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search categories..."
            className="ql-input h-10 w-full rounded-full pl-10 pr-4 text-xs text-[#191C19]"
          />
        </div>

        <div className="flex items-center gap-2">
          {(["all", "active", "inactive"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`rounded-full px-3.5 py-1.5 text-[11px] font-semibold capitalize transition-all ${
                statusFilter === st
                  ? "bg-[#191C19] text-white"
                  : "bg-black/[0.04] text-[#191C19]/65 hover:bg-black/[0.08]"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="ql-glass overflow-hidden rounded-[22px]">
        {loading ? (
          <TableSkeleton rows={5} />
        ) : pageItems.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No categories found"
            description={
              search || statusFilter !== "all"
                ? "Try adjusting your search or status filter."
                : "Create your first eyewear category to organize products."
            }
            action={
              canAdd && !search && statusFilter === "all" ? (
                <button
                  type="button"
                  onClick={openAddModal}
                  className="inline-flex items-center gap-2 rounded-full bg-[#191C19] px-5 py-2.5 text-xs font-semibold text-white"
                >
                  <Plus size={14} />
                  Add Category
                </button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="ql-scroll overflow-x-auto">
              <table className="w-full min-w-[680px] text-left">
                <thead>
                  <tr className="border-b border-black/[0.06] bg-white/40 text-[11px] font-semibold uppercase tracking-wider text-[#191C19]/45">
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Description</th>
                    <th className="px-4 py-3.5">Linked Frames</th>
                    <th className="px-4 py-3.5">Status</th>
                    {(canEdit || canDelete) && (
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.045] text-xs">
                  {pageItems.map((cat) => (
                    <tr
                      key={cat.id}
                      className="transition-colors hover:bg-white/60"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3.5">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-2xl border border-white bg-[#EFEEEA] shadow-sm">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={cat.image}
                              alt={cat.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-semibold text-[#191C19]">
                              {cat.name}
                            </p>
                            <p className="text-[11px] text-[#191C19]/45">
                              /{cat.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="max-w-xs px-4 py-3.5 text-[#191C19]/65">
                        <p className="line-clamp-2">
                          {cat.description || "No description provided."}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="ql-tabular inline-flex rounded-full bg-[#E3EEF8] px-3 py-1 text-[11px] font-semibold text-[#27517B]">
                          {cat.productCount}{" "}
                          {cat.productCount === 1 ? "frame" : "frames"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          disabled={!canEdit}
                          onClick={() => void handleToggleStatus(cat)}
                          className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-semibold capitalize transition-all disabled:cursor-default ${
                            cat.status === "active"
                              ? "border-[#C8DEC9] bg-[#E4F0E5] text-[#2B5A34]"
                              : "border-black/10 bg-black/[0.04] text-[#191C19]/55"
                          }`}
                        >
                          {cat.status}
                        </button>
                      </td>
                      {(canEdit || canDelete) && (
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-2">
                            {canEdit && (
                              <button
                                type="button"
                                onClick={() => openEditModal(cat)}
                                aria-label={`Edit ${cat.name}`}
                                className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/80 text-[#191C19]/75 shadow-sm transition-all hover:scale-105 hover:bg-white hover:text-[#191C19]"
                              >
                                <Pencil size={14} />
                              </button>
                            )}
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(cat)}
                                aria-label={`Delete ${cat.name}`}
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

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] bg-white/35 px-5 py-3 text-xs text-[#191C19]/60">
              <span className="ql-tabular">
                Showing {(currentPage - 1) * PAGE_SIZE + 1}–
                {Math.min(currentPage * PAGE_SIZE, filtered.length)} of{" "}
                {filtered.length}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-[#191C19] shadow-sm disabled:opacity-40"
                >
                  <ChevronLeft size={14} />
                </button>
                <span className="ql-tabular px-2 font-semibold text-[#191C19]">
                  {currentPage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-[#191C19] shadow-sm disabled:opacity-40"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Add/Edit Modal */}
      <GlassModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Category" : "Add New Category"}
        subtitle="Changes sync directly with Quick Lense storefront filter tabs."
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
              form="ql-category-form"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-[#191C19] px-6 py-2.5 text-xs font-semibold text-white transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              {saving && <Loader2 size={14} className="animate-spin" />}
              {editing ? "Save Changes" : "Create Category"}
            </button>
          </>
        }
      >
        <form
          id="ql-category-form"
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
              Category Name *
            </label>
            <input
              type="text"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="e.g. Blue Light Glasses"
              className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
              Description
            </label>
            <textarea
              rows={3}
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              placeholder="Short editorial description for this category..."
              className="ql-input w-full rounded-2xl p-3.5 text-sm"
            />
          </div>

          <ImageUploadField
            label="Category Image"
            value={formImage}
            onChange={setFormImage}
          />

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
              Status
            </label>
            <div className="flex items-center gap-2">
              {(["active", "inactive"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFormStatus(st)}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold capitalize transition-all ${
                    formStatus === st
                      ? "border-[#191C19] bg-[#191C19] text-white"
                      : "border-black/10 bg-white/70 text-[#191C19]/70"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </form>
      </GlassModal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        loading={deleting}
        title="Delete Category"
        description={`Are you sure you want to delete "${deleteTarget?.name ?? ""}"? Linked products will remain in the catalog.`}
        confirmLabel="Delete Category"
      />
    </div>
  );
}
