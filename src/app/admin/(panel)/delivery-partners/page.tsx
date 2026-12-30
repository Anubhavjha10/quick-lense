"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Plus,
  Search,
  Truck,
  Pencil,
  Trash2,
  Phone,
  Mail,
  MapPin,
  PackageCheck,
  Loader2,
  Info,
} from "lucide-react";
import { useAdminAuth } from "@/components/admin/AdminAuthContext";
import { useToast } from "@/components/admin/ToastProvider";
import PermissionGate from "@/components/admin/ui/PermissionGate";
import EmptyState from "@/components/admin/ui/EmptyState";
import { TableSkeleton } from "@/components/admin/ui/Skeleton";
import { ConfirmDialog, GlassModal } from "@/components/admin/ui/GlassModal";
import { adminFetch } from "@/lib/admin/client";
import {
  formatCurrency,
  formatDate,
  orderStatusBadgeClass,
} from "@/lib/admin/utils";
import type { DeliveryPartnerRecord, OrderRecord } from "@/lib/admin/types";

interface PartnerWithOrders extends DeliveryPartnerRecord {
  assignedCount: number;
  activeCount: number;
  deliveredCount: number;
  assignedOrders: OrderRecord[];
}

export default function AdminDeliveryPartnersPage() {
  const { can, globalSearch } = useAdminAuth();
  const { showToast } = useToast();

  const canView = can("delivery.view");
  const canAdd = can("delivery.add");
  const canEdit = can("delivery.edit");
  const canDelete = can("delivery.delete");
  const canEditOrders = can("orders.edit");

  const [partners, setPartners] = useState<PartnerWithOrders[]>([]);
  const [unassignedOrders, setUnassignedOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(globalSearch);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PartnerWithOrders | null>(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    vehicleInfo: "",
    availability: "available" as "available" | "busy" | "offline",
    status: "active" as "active" | "inactive",
  });
  const [saving, setSaving] = useState(false);

  const [ordersModalPartner, setOrdersModalPartner] =
    useState<PartnerWithOrders | null>(null);
  const [assignOrderId, setAssignOrderId] = useState("");
  const [assigning, setAssigning] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<PartnerWithOrders | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{
        partners: PartnerWithOrders[];
        unassignedOrders: OrderRecord[];
      }>("/api/admin/delivery-partners");
      setPartners(res.partners);
      setUnassignedOrders(res.unassignedOrders);
      setOrdersModalPartner((prev) =>
        prev ? res.partners.find((p) => p.id === prev.id) ?? null : null
      );
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : "Failed to load delivery partners.",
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
    void loadData();
  }, [canView, loadData]);

  useEffect(() => {
    setSearch(globalSearch);
  }, [globalSearch]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return partners.filter((p) => {
      if (!q) return true;
      return [p.name, p.phone, p.email, p.address, p.vehicleInfo]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [partners, search]);

  const openAdd = () => {
    setEditing(null);
    setForm({
      name: "",
      phone: "",
      email: "",
      address: "",
      vehicleInfo: "",
      availability: "available",
      status: "active",
    });
    setModalOpen(true);
  };

  const openEdit = (p: PartnerWithOrders) => {
    setEditing(p);
    setForm({
      name: p.name,
      phone: p.phone,
      email: p.email,
      address: p.address,
      vehicleInfo: p.vehicleInfo,
      availability: p.availability,
      status: p.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await adminFetch(`/api/admin/delivery-partners/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(form),
        });
        showToast("Delivery partner updated.");
      } else {
        await adminFetch("/api/admin/delivery-partners", {
          method: "POST",
          body: JSON.stringify(form),
        });
        showToast("Delivery partner added.");
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to save delivery partner.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAssignOrder = async () => {
    if (!ordersModalPartner || !assignOrderId) return;
    setAssigning(true);
    try {
      await adminFetch(`/api/admin/orders/${assignOrderId}`, {
        method: "PATCH",
        body: JSON.stringify({ deliveryPartnerId: ordersModalPartner.id }),
      });
      setAssignOrderId("");
      showToast(`Order assigned to ${ordersModalPartner.name}.`);
      await loadData();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to assign order.",
        "error"
      );
    } finally {
      setAssigning(false);
    }
  };

  const handleUnassignOrder = async (orderId: string) => {
    try {
      await adminFetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        body: JSON.stringify({ deliveryPartnerId: null }),
      });
      showToast("Order unassigned.");
      await loadData();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to unassign order.",
        "error"
      );
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminFetch(`/api/admin/delivery-partners/${deleteTarget.id}`, {
        method: "DELETE",
      });
      showToast(`Removed delivery partner "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to delete partner.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  if (!canView) {
    return <PermissionGate moduleName="Delivery Partners" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#191C19]">
            Delivery Partners
          </h2>
          <p className="mt-1 text-xs text-[#191C19]/55">
            Manage courier partners, availability, order assignments, and delivery history.
          </p>
        </div>

        {canAdd && (
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-full bg-[#191C19] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_8px_20px_-6px_rgba(25,28,25,0.4)] transition-transform hover:scale-[1.02]"
          >
            <Plus size={15} />
            Add Partner
          </button>
        )}
      </div>

      {/* Honest status notice */}
      <div className="flex items-start gap-2.5 rounded-[20px] border border-[#C7DAEC] bg-[#E3EEF8]/70 px-4 py-3 text-xs text-[#27517B] backdrop-blur-md">
        <Info size={15} className="mt-0.5 shrink-0" />
        <p>
          Delivery progress is tracked through order fulfillment statuses (Shipped, Out for Delivery, Delivered). Live GPS tracking is not configured in this project.
        </p>
      </div>

      {/* Search */}
      <div className="ql-glass flex flex-wrap items-center justify-between gap-3 rounded-[22px] p-4">
        <div className="relative w-full sm:max-w-sm">
          <Search
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#191C19]/40"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search partners by name, phone, area..."
            className="ql-input h-10 w-full rounded-full pl-10 pr-4 text-xs"
          />
        </div>
        <span className="rounded-full bg-white/75 px-3.5 py-1.5 text-xs font-semibold text-[#191C19]/75">
          {unassignedOrders.length} unassigned active{" "}
          {unassignedOrders.length === 1 ? "order" : "orders"}
        </span>
      </div>

      {/* Grid */}
      <div className="ql-glass overflow-hidden rounded-[22px]">
        {loading ? (
          <TableSkeleton rows={4} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Truck}
            title="No delivery partners yet"
            description="Add courier partners to assign storefront orders and review delivery history."
            action={
              canAdd ? (
                <button
                  type="button"
                  onClick={openAdd}
                  className="inline-flex items-center gap-2 rounded-full bg-[#191C19] px-5 py-2.5 text-xs font-semibold text-white"
                >
                  <Plus size={14} />
                  Add First Partner
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((p) => {
              const availStyle =
                p.availability === "available"
                  ? "bg-[#E4F0E5] text-[#2B5A34] border-[#C8DEC9]"
                  : p.availability === "busy"
                    ? "bg-[#FAF2D6] text-[#7D6116] border-[#EBDDAA]"
                    : "bg-black/[0.05] text-[#191C19]/55 border-black/10";
              return (
                <div
                  key={p.id}
                  className="ql-glass-hover flex flex-col justify-between rounded-[20px] border border-white/80 bg-white/65 p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[#191C19]">
                          {p.name}
                        </h3>
                        {p.vehicleInfo && (
                          <p className="text-[11px] text-[#191C19]/50">
                            {p.vehicleInfo}
                          </p>
                        )}
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold capitalize ${availStyle}`}
                      >
                        {p.availability}
                      </span>
                    </div>

                    <div className="mt-4 space-y-1.5 text-xs text-[#191C19]/70">
                      <p className="flex items-center gap-2">
                        <Phone size={12} className="text-[#5F7F66]" />
                        {p.phone}
                      </p>
                      {p.email && (
                        <p className="flex items-center gap-2">
                          <Mail size={12} className="text-[#5F7F66]" />
                          {p.email}
                        </p>
                      )}
                      {p.address && (
                        <p className="flex items-start gap-2">
                          <MapPin
                            size={12}
                            className="mt-0.5 shrink-0 text-[#5F7F66]"
                          />
                          <span>{p.address}</span>
                        </p>
                      )}
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px]">
                      <div className="rounded-xl bg-[#E3EEF8]/70 py-2">
                        <p className="ql-tabular font-bold text-[#191C19]">
                          {p.assignedCount}
                        </p>
                        <p className="text-[10px] text-[#191C19]/55">Total</p>
                      </div>
                      <div className="rounded-xl bg-[#FAF2D6]/75 py-2">
                        <p className="ql-tabular font-bold text-[#7D6116]">
                          {p.activeCount}
                        </p>
                        <p className="text-[10px] text-[#191C19]/55">Active</p>
                      </div>
                      <div className="rounded-xl bg-[#E4F0E5]/75 py-2">
                        <p className="ql-tabular font-bold text-[#2B5A34]">
                          {p.deliveredCount}
                        </p>
                        <p className="text-[10px] text-[#191C19]/55">Done</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-black/[0.06] pt-3.5">
                    <button
                      type="button"
                      onClick={() => setOrdersModalPartner(p)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#191C19] px-3.5 py-1.5 text-[11px] font-semibold text-white transition-transform hover:scale-[1.02]"
                    >
                      <PackageCheck size={13} />
                      Manage Orders
                    </button>

                    <div className="flex items-center gap-1.5">
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          aria-label={`Edit ${p.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#191C19]/75 shadow-sm hover:scale-105"
                        >
                          <Pencil size={13} />
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          aria-label={`Delete ${p.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FCE5E5] text-[#9B2F2F] hover:scale-105"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add/Edit Partner Modal */}
      <GlassModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Delivery Partner" : "Add Delivery Partner"}
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-full bg-black/[0.05] px-5 py-2.5 text-xs font-semibold text-[#191C19]/75"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="ql-partner-form"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-[#191C19] px-6 py-2.5 text-xs font-semibold text-white disabled:opacity-60"
            >
              {saving && <Loader2 size={14} className="animate-spin" />}
              {editing ? "Save Changes" : "Add Partner"}
            </button>
          </>
        }
      >
        <form id="ql-partner-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Partner Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Vehicle / Zone Info
              </label>
              <input
                type="text"
                value={form.vehicleInfo}
                onChange={(e) =>
                  setForm({ ...form, vehicleInfo: e.target.value })
                }
                placeholder="e.g. Electric Scooter · Downtown"
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
              Address
            </label>
            <textarea
              rows={2}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="ql-input w-full rounded-2xl p-3.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Availability
              </label>
              <select
                value={form.availability}
                onChange={(e) =>
                  setForm({
                    ...form,
                    availability: e.target.value as
                      | "available"
                      | "busy"
                      | "offline",
                  })
                }
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
              >
                <option value="available">Available</option>
                <option value="busy">Busy</option>
                <option value="offline">Offline</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Account Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as "active" | "inactive",
                  })
                }
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </form>
      </GlassModal>

      {/* Partner-wise Orders & Assignment Modal */}
      <GlassModal
        open={Boolean(ordersModalPartner)}
        onClose={() => setOrdersModalPartner(null)}
        title={
          ordersModalPartner
            ? `${ordersModalPartner.name} — Assigned Orders`
            : "Assigned Orders"
        }
        size="lg"
      >
        {ordersModalPartner && (
          <div className="space-y-5">
            {canEditOrders && ordersModalPartner.status === "active" && (
              <div className="flex flex-col gap-2.5 rounded-2xl bg-[#E6EFE7]/55 p-4 sm:flex-row sm:items-center">
                <select
                  value={assignOrderId}
                  onChange={(e) => setAssignOrderId(e.target.value)}
                  className="ql-input h-10 flex-1 rounded-xl px-3 text-xs"
                >
                  <option value="">
                    Select an unassigned order to assign...
                  </option>
                  {unassignedOrders.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.orderNumber} — {o.customerName} (
                      {formatCurrency(o.totalAmount)})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!assignOrderId || assigning}
                  onClick={() => void handleAssignOrder()}
                  className="h-10 rounded-full bg-[#191C19] px-5 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {assigning ? "Assigning..." : "Assign Order"}
                </button>
              </div>
            )}

            {ordersModalPartner.assignedOrders.length === 0 ? (
              <EmptyState
                icon={PackageCheck}
                title="No orders assigned yet"
                description="Assign an active order above or from the Orders page."
              />
            ) : (
              <div className="space-y-2.5">
                {ordersModalPartner.assignedOrders.map((o) => (
                  <div
                    key={o.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/70 p-3.5 text-xs"
                  >
                    <div>
                      <p className="font-mono font-bold text-[#191C19]">
                        {o.orderNumber}
                      </p>
                      <p className="text-[#191C19]/65">
                        {o.customerName} · {formatDate(o.createdAt)} ·{" "}
                        {formatCurrency(o.totalAmount)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${orderStatusBadgeClass(o.orderStatus)}`}
                      >
                        {o.orderStatus}
                      </span>
                      {canEditOrders && (
                        <button
                          type="button"
                          onClick={() => void handleUnassignOrder(o.id)}
                          className="rounded-full bg-[#FCE5E5] px-3 py-1 text-[10px] font-semibold text-[#9B2F2F]"
                        >
                          Unassign
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </GlassModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        loading={deleting}
        title="Delete Delivery Partner"
        description={`Remove "${deleteTarget?.name ?? ""}"? Any assigned orders will become unassigned safely.`}
        confirmLabel="Delete Partner"
      />
    </div>
  );
}
