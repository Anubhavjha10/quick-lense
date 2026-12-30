"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  ShoppingBag,
  Eye,
  Printer,
  Truck,
  Clock,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { useAdminAuth } from "@/components/admin/AdminAuthContext";
import { useToast } from "@/components/admin/ToastProvider";
import PermissionGate from "@/components/admin/ui/PermissionGate";
import EmptyState from "@/components/admin/ui/EmptyState";
import { TableSkeleton } from "@/components/admin/ui/Skeleton";
import { GlassModal } from "@/components/admin/ui/GlassModal";
import { adminFetch } from "@/lib/admin/client";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  orderStatusBadgeClass,
  paymentStatusBadgeClass,
} from "@/lib/admin/utils";
import {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  type DeliveryPartnerRecord,
  type OrderRecord,
  type OrderStatus,
} from "@/lib/admin/types";

interface OrderWithPartner extends OrderRecord {
  deliveryPartner: DeliveryPartnerRecord | null;
}

export default function AdminOrdersPage() {
  const { can, globalSearch } = useAdminAuth();
  const { showToast } = useToast();

  const canView = can("orders.view");
  const canEdit = can("orders.edit");

  const [orders, setOrders] = useState<OrderWithPartner[]>([]);
  const [partners, setPartners] = useState<DeliveryPartnerRecord[]>([]);
  const [currency, setCurrency] = useState("USD");
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(globalSearch);
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [selected, setSelected] = useState<OrderWithPartner | null>(null);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [nextStatus, setNextStatus] = useState<OrderStatus>("Pending");
  const [nextPartnerId, setNextPartnerId] = useState<string>("");
  const [statusNote, setStatusNote] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{
        orders: OrderWithPartner[];
        deliveryPartners: DeliveryPartnerRecord[];
        currency: string;
      }>("/api/admin/orders");
      setOrders(res.orders);
      setPartners(res.deliveryPartners);
      setCurrency(res.currency || "USD");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load orders.",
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
    void loadOrders();
  }, [canView, loadOrders]);

  useEffect(() => {
    setSearch(globalSearch);
  }, [globalSearch]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.orderStatus !== statusFilter) return false;
      if (paymentFilter !== "all" && o.paymentStatus !== paymentFilter) return false;
      if (dateFrom) {
        const fromTime = new Date(dateFrom).setHours(0, 0, 0, 0);
        if (new Date(o.createdAt).getTime() < fromTime) return false;
      }
      if (dateTo) {
        const toTime = new Date(dateTo).setHours(23, 59, 59, 999);
        if (new Date(o.createdAt).getTime() > toTime) return false;
      }
      if (q) {
        const hay = [
          o.orderNumber,
          o.customerName,
          o.customerEmail,
          o.customerPhone,
          o.shippingAddress,
          ...o.items.map((i) => i.name),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, search, statusFilter, paymentFilter, dateFrom, dateTo]);

  const openDetails = (order: OrderWithPartner) => {
    setSelected(order);
    setNextStatus(order.orderStatus);
    setNextPartnerId(order.deliveryPartnerId ?? "");
    setDeliveryNotes(order.deliveryNotes ?? "");
    setStatusNote("");
    setInvoiceOpen(false);
  };

  const handleSaveOrder = async () => {
    if (!selected || !canEdit) return;
    setSaving(true);
    try {
      const res = await adminFetch<{ order: OrderWithPartner }>(
        `/api/admin/orders/${selected.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            orderStatus: nextStatus,
            deliveryPartnerId: nextPartnerId || null,
            deliveryNotes,
            note: statusNote,
          }),
        }
      );
      setSelected(res.order);
      setStatusNote("");
      showToast(`Order ${selected.orderNumber} updated.`);
      await loadOrders();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update order.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  if (!canView) {
    return <PermissionGate moduleName="Orders" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#191C19]">
          Orders
        </h2>
        <p className="mt-1 text-xs text-[#191C19]/55">
          Inspect customer orders, update delivery statuses, assign partners, and view receipts.
        </p>
      </div>

      {/* Filters */}
      <div className="ql-glass grid grid-cols-1 gap-3 rounded-[22px] p-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="relative sm:col-span-2 xl:col-span-1">
          <Search
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#191C19]/40"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order ID, name, phone..."
            className="ql-input h-10 w-full rounded-full pl-10 pr-4 text-xs"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="ql-input h-10 rounded-full px-4 text-xs font-medium"
        >
          <option value="all">All Order Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="ql-input h-10 rounded-full px-4 text-xs font-medium"
        >
          <option value="all">All Payment Statuses</option>
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          aria-label="Filter from date"
          className="ql-input h-10 rounded-full px-4 text-xs"
        />

        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          aria-label="Filter to date"
          className="ql-input h-10 rounded-full px-4 text-xs"
        />
      </div>

      {/* Table */}
      <div className="ql-glass overflow-hidden rounded-[22px]">
        {loading ? (
          <TableSkeleton rows={5} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="No orders found"
            description={
              orders.length === 0
                ? "Orders placed by customers on the Quick Lense storefront will appear here automatically."
                : "No orders matched your current search or filters."
            }
          />
        ) : (
          <div className="ql-scroll overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr className="border-b border-black/[0.06] bg-white/40 text-[11px] font-semibold uppercase tracking-wider text-[#191C19]/45">
                  <th className="px-5 py-3.5">Order ID</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Products</th>
                  <th className="px-4 py-3.5">Total</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5">Delivery</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.045] text-xs">
                {filtered.map((order) => (
                  <tr
                    key={order.id}
                    className="transition-colors hover:bg-white/60"
                  >
                    <td className="px-5 py-3.5 font-mono text-[11px] font-bold text-[#191C19]">
                      {order.orderNumber}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#191C19]">
                        {order.customerName}
                      </p>
                      <p className="text-[11px] text-[#191C19]/50">
                        {order.customerPhone}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-[#191C19]/65">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="max-w-[210px] px-4 py-3.5 text-[#191C19]/75">
                      <p className="truncate">
                        {order.items[0]?.name}
                        {order.items.length > 1
                          ? ` +${order.items.length - 1} more`
                          : ""}
                      </p>
                      <p className="text-[10px] text-[#191C19]/45">
                        {order.items.reduce((s, i) => s + i.quantity, 0)} item(s)
                      </p>
                    </td>
                    <td className="ql-tabular px-4 py-3.5 font-semibold text-[#191C19]">
                      {formatCurrency(order.totalAmount, currency)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${paymentStatusBadgeClass(order.paymentStatus)}`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col items-start gap-1">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${orderStatusBadgeClass(order.orderStatus)}`}
                        >
                          {order.orderStatus}
                        </span>
                        {order.deliveryPartner && (
                          <span className="inline-flex items-center gap-1 text-[10px] text-[#191C19]/50">
                            <Truck size={10} />
                            {order.deliveryPartner.name}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openDetails(order)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-1.5 text-[11px] font-semibold text-[#191C19] shadow-sm transition-all hover:scale-105 hover:bg-white"
                      >
                        <Eye size={13} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Detail / Invoice Modal */}
      <GlassModal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Order ${selected.orderNumber}` : "Order Details"}
        subtitle={
          selected
            ? `Placed on ${formatDateTime(selected.createdAt)}`
            : undefined
        }
        size="lg"
        footer={
          selected && (
            <>
              <button
                type="button"
                onClick={() => setInvoiceOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-4 py-2.5 text-xs font-semibold text-[#191C19] shadow-sm hover:bg-white"
              >
                <Printer size={14} />
                {invoiceOpen ? "Back to Manage" : "Invoice / Receipt"}
              </button>
              {!invoiceOpen && canEdit && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSaveOrder()}
                  className="inline-flex items-center gap-2 rounded-full bg-[#191C19] px-6 py-2.5 text-xs font-semibold text-white transition-transform hover:scale-[1.02] disabled:opacity-60"
                >
                  {saving && <Loader2 size={14} className="animate-spin" />}
                  Save Order Changes
                </button>
              )}
            </>
          )
        }
      >
        {selected && !invoiceOpen && (
          <div className="space-y-5">
            {/* Customer & Summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-white/60 p-4 text-xs">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#191C19]/45">
                  Customer Information
                </p>
                <p className="mt-2 text-sm font-semibold text-[#191C19]">
                  {selected.customerName}
                </p>
                <p className="mt-0.5 text-[#191C19]/65">
                  {selected.customerEmail}
                </p>
                <p className="mt-0.5 text-[#191C19]/65">
                  {selected.customerPhone}
                </p>
                <p className="mt-2 text-[#191C19]/75">
                  {selected.shippingAddress}
                </p>
              </div>

              <div className="rounded-2xl bg-white/60 p-4 text-xs">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#191C19]/45">
                  Payment & Total
                </p>
                <div className="mt-2 space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-[#191C19]/60">Method</span>
                    <span className="font-medium text-[#191C19]">
                      {selected.paymentMethod}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#191C19]/60">Payment Status</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${paymentStatusBadgeClass(selected.paymentStatus)}`}
                    >
                      {selected.paymentStatus}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#191C19]/60">Subtotal</span>
                    <span className="ql-tabular font-medium">
                      {formatCurrency(selected.subtotal, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#191C19]/60">Shipping</span>
                    <span className="ql-tabular font-medium">
                      {formatCurrency(selected.shippingFee, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-black/[0.06] pt-1.5 text-sm font-bold text-[#191C19]">
                    <span>Total</span>
                    <span className="ql-tabular">
                      {formatCurrency(selected.totalAmount, currency)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Line Items */}
            <div className="rounded-2xl bg-white/60 p-4">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[#191C19]/45">
                Ordered Items
              </p>
              <div className="space-y-2.5">
                {selected.items.map((item, idx) => (
                  <div
                    key={`${item.productId}-${idx}`}
                    className="flex items-center gap-3 rounded-xl bg-white/80 p-2.5 text-xs"
                  >
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-white p-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-[#191C19]">{item.name}</p>
                      <p className="text-[11px] text-[#191C19]/50">
                        {item.size}mm · {item.colorName} · Qty {item.quantity}
                      </p>
                    </div>
                    <p className="ql-tabular font-semibold text-[#191C19]">
                      {formatCurrency(item.price * item.quantity, currency)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Status & Delivery Assignment */}
            {canEdit && (
              <div className="grid grid-cols-1 gap-4 rounded-2xl bg-[#E6EFE7]/55 p-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/80">
                    Order Status
                  </label>
                  <select
                    value={nextStatus}
                    onChange={(e) =>
                      setNextStatus(e.target.value as OrderStatus)
                    }
                    className="ql-input h-10 w-full rounded-xl px-3 text-xs font-medium"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/80">
                    Assign Delivery Partner
                  </label>
                  <select
                    value={nextPartnerId}
                    onChange={(e) => setNextPartnerId(e.target.value)}
                    className="ql-input h-10 w-full rounded-xl px-3 text-xs font-medium"
                  >
                    <option value="">Unassigned</option>
                    {partners.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.availability})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/80">
                    History Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="e.g. Packed and handed to courier"
                    className="ql-input h-10 w-full rounded-xl px-3 text-xs"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/80">
                    Delivery Notes
                  </label>
                  <input
                    type="text"
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="Drop-off instructions"
                    className="ql-input h-10 w-full rounded-xl px-3 text-xs"
                  />
                </div>
              </div>
            )}

            {/* Order History */}
            <div>
              <p className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#191C19]/45">
                <Clock size={12} />
                Order History
              </p>
              <div className="space-y-2">
                {selected.history.map((h, i) => (
                  <div
                    key={`${h.timestamp}-${i}`}
                    className="flex items-start justify-between gap-3 rounded-xl bg-white/60 px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2
                        size={14}
                        className="mt-0.5 shrink-0 text-[#5F7F66]"
                      />
                      <div>
                        <p className="font-semibold text-[#191C19]">
                          {h.status}
                        </p>
                        <p className="text-[11px] text-[#191C19]/60">{h.note}</p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right text-[10px] text-[#191C19]/45">
                      <p>{h.changedBy}</p>
                      <p>{formatDateTime(h.timestamp)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Printable Receipt View */}
        {selected && invoiceOpen && (
          <div className="rounded-2xl border border-black/10 bg-white p-6 text-[#191C19]">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/10 pb-5">
              <div>
                <p className="text-xl font-bold tracking-tight">Quick Lense</p>
                <p className="text-xs text-[#191C19]/55">Order Invoice / Receipt</p>
              </div>
              <div className="text-right text-xs">
                <p className="font-mono text-sm font-bold">
                  {selected.orderNumber}
                </p>
                <p className="text-[#191C19]/55">
                  {formatDateTime(selected.createdAt)}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
              <div>
                <p className="font-semibold uppercase tracking-wider text-[#191C19]/45">
                  Billed To
                </p>
                <p className="mt-1 font-semibold">{selected.customerName}</p>
                <p>{selected.customerEmail}</p>
                <p>{selected.customerPhone}</p>
                <p className="mt-1 text-[#191C19]/70">
                  {selected.shippingAddress}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="font-semibold uppercase tracking-wider text-[#191C19]/45">
                  Payment
                </p>
                <p className="mt-1">{selected.paymentMethod}</p>
                <p className="font-semibold">Status: {selected.paymentStatus}</p>
                <p>Fulfillment: {selected.orderStatus}</p>
              </div>
            </div>

            <table className="mt-6 w-full text-left text-xs">
              <thead>
                <tr className="border-b border-black/10 text-[10px] uppercase tracking-wider text-[#191C19]/50">
                  <th className="py-2">Item</th>
                  <th className="py-2">Variant</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Price</th>
                  <th className="py-2 text-right">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {selected.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 font-medium">{item.name}</td>
                    <td className="py-2.5 text-[#191C19]/60">
                      {item.size}mm / {item.colorName}
                    </td>
                    <td className="ql-tabular py-2.5 text-right">
                      {item.quantity}
                    </td>
                    <td className="ql-tabular py-2.5 text-right">
                      {formatCurrency(item.price, currency)}
                    </td>
                    <td className="ql-tabular py-2.5 text-right font-semibold">
                      {formatCurrency(item.price * item.quantity, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-5 flex justify-end">
              <div className="w-60 space-y-1.5 border-t border-black/10 pt-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#191C19]/60">Subtotal</span>
                  <span className="ql-tabular">
                    {formatCurrency(selected.subtotal, currency)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#191C19]/60">Shipping</span>
                  <span className="ql-tabular">
                    {formatCurrency(selected.shippingFee, currency)}
                  </span>
                </div>
                <div className="flex justify-between pt-1 text-sm font-bold">
                  <span>Total</span>
                  <span className="ql-tabular">
                    {formatCurrency(selected.totalAmount, currency)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-full bg-[#191C19] px-5 py-2 text-xs font-semibold text-white"
              >
                <Printer size={14} />
                Print Receipt
              </button>
            </div>
          </div>
        )}
      </GlassModal>
    </div>
  );
}
