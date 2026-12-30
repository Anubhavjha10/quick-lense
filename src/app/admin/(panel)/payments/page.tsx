"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CreditCard,
  Search,
  DollarSign,
  CheckCircle2,
  Clock,
  XCircle,
  RotateCcw,
  ShieldAlert,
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
  formatDateTime,
  paymentStatusBadgeClass,
} from "@/lib/admin/utils";
import {
  PAYMENT_STATUSES,
  type PaymentRecord,
  type PaymentStatus,
} from "@/lib/admin/types";

interface PaymentSummary {
  totalRevenue: number;
  successfulCount: number;
  successfulAmount: number;
  pendingCount: number;
  pendingAmount: number;
  failedCount: number;
  failedAmount: number;
  refundedCount: number;
  refundedAmount: number;
}

export default function AdminPaymentsPage() {
  const { can, globalSearch } = useAdminAuth();
  const { showToast } = useToast();

  const canView = can("payments.view");
  const canReconcile = can("orders.edit");

  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [summary, setSummary] = useState<PaymentSummary | null>(null);
  const [currency, setCurrency] = useState("USD");
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(globalSearch);
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [selected, setSelected] = useState<PaymentRecord | null>(null);
  const [nextStatus, setNextStatus] = useState<PaymentStatus>("Pending");
  const [gatewayRef, setGatewayRef] = useState("");
  const [refundReason, setRefundReason] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{
        payments: PaymentRecord[];
        summary: PaymentSummary;
        currency: string;
      }>("/api/admin/payments");
      setPayments(res.payments);
      setSummary(res.summary);
      setCurrency(res.currency || "USD");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load payments.",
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
    void loadPayments();
  }, [canView, loadPayments]);

  useEffect(() => {
    setSearch(globalSearch);
  }, [globalSearch]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (dateFrom) {
        const fromTime = new Date(dateFrom).setHours(0, 0, 0, 0);
        if (new Date(p.createdAt).getTime() < fromTime) return false;
      }
      if (dateTo) {
        const toTime = new Date(dateTo).setHours(23, 59, 59, 999);
        if (new Date(p.createdAt).getTime() > toTime) return false;
      }
      if (q) {
        const hay = [
          p.transactionId,
          p.orderNumber,
          p.customerName,
          p.customerEmail,
          p.paymentMethod,
          p.gatewayReference ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [payments, search, statusFilter, dateFrom, dateTo]);

  const openReconcile = (p: PaymentRecord) => {
    setSelected(p);
    setNextStatus(p.status);
    setGatewayRef(p.gatewayReference ?? "");
    setRefundReason(p.refundReason ?? "");
    setNotes(p.notes ?? "");
  };

  const handleSavePayment = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await adminFetch(`/api/admin/payments/${selected.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: nextStatus,
          gatewayReference: gatewayRef,
          refundReason,
          notes,
        }),
      });
      showToast(`Transaction ${selected.transactionId} updated.`);
      setSelected(null);
      await loadPayments();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update payment.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  if (!canView) {
    return <PermissionGate moduleName="Payments" />;
  }

  const statCards = [
    {
      label: "Total Verified Revenue",
      value: formatCurrency(summary?.totalRevenue ?? 0, currency),
      sub: `${summary?.successfulCount ?? 0} settled payment(s)`,
      icon: DollarSign,
      tint: "bg-[#E6EFE7] text-[#3F6347]",
    },
    {
      label: "Successful Payments",
      value: String(summary?.successfulCount ?? 0),
      sub: formatCurrency(summary?.successfulAmount ?? 0, currency),
      icon: CheckCircle2,
      tint: "bg-[#E6EFE7] text-[#3F6347]",
    },
    {
      label: "Pending Payments",
      value: String(summary?.pendingCount ?? 0),
      sub: formatCurrency(summary?.pendingAmount ?? 0, currency),
      icon: Clock,
      tint: "bg-[#FAF2D6] text-[#7D6116]",
    },
    {
      label: "Failed Payments",
      value: String(summary?.failedCount ?? 0),
      sub: formatCurrency(summary?.failedAmount ?? 0, currency),
      icon: XCircle,
      tint: "bg-[#FCE6E6] text-[#8E2A2A]",
    },
    {
      label: "Refunded",
      value: String(summary?.refundedCount ?? 0),
      sub: formatCurrency(summary?.refundedAmount ?? 0, currency),
      icon: RotateCcw,
      tint: "bg-[#EDE8F7] text-[#554283]",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#191C19]">
          Payments
        </h2>
        <p className="mt-1 text-xs text-[#191C19]/55">
          Track transaction statuses, settlements, and refunds linked to Quick Lense orders.
        </p>
      </div>

      {/* Security note */}
      <div className="flex items-start gap-2.5 rounded-[20px] border border-[#EBDDAA] bg-[#FAF2D6]/75 px-4 py-3 text-xs text-[#6B5110] backdrop-blur-md">
        <ShieldAlert size={15} className="mt-0.5 shrink-0" />
        <p>
          Storefront checkout never marks orders paid directly. Connect a verified payment gateway webhook (Stripe / Razorpay) for automated confirmation, or reconcile verified offline payments below.
        </p>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {statCards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="ql-glass ql-glass-hover rounded-[22px] p-4"
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl ${c.tint}`}
              >
                <Icon size={17} />
              </span>
              <p className="mt-3 text-[11px] font-medium text-[#191C19]/55">
                {c.label}
              </p>
              <p className="ql-tabular mt-0.5 text-xl font-bold text-[#191C19]">
                {c.value}
              </p>
              <p className="ql-tabular mt-0.5 text-[10px] text-[#191C19]/45">
                {c.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="ql-glass grid grid-cols-1 gap-3 rounded-[22px] p-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="relative">
          <Search
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#191C19]/40"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Transaction ID, order, customer..."
            className="ql-input h-10 w-full rounded-full pl-10 pr-4 text-xs"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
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
          className="ql-input h-10 rounded-full px-4 text-xs"
        />
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className="ql-input h-10 rounded-full px-4 text-xs"
        />
      </div>

      {/* Table */}
      <div className="ql-glass overflow-hidden rounded-[22px]">
        {loading ? (
          <TableSkeleton rows={5} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={CreditCard}
            title="No payment transactions found"
            description="Transactions are created server-side whenever a customer places an order."
          />
        ) : (
          <div className="ql-scroll overflow-x-auto">
            <table className="w-full min-w-[820px] text-left">
              <thead>
                <tr className="border-b border-black/[0.06] bg-white/40 text-[11px] font-semibold uppercase tracking-wider text-[#191C19]/45">
                  <th className="px-5 py-3.5">Transaction ID</th>
                  <th className="px-4 py-3.5">Order ID</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Method</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Status</th>
                  {canReconcile && (
                    <th className="px-5 py-3.5 text-right">Action</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.045] text-xs">
                {filtered.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-white/60">
                    <td className="px-5 py-3.5 font-mono text-[11px] font-semibold text-[#191C19]">
                      {p.transactionId}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[#191C19]/80">
                      {p.orderNumber}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#191C19]">
                        {p.customerName}
                      </p>
                      <p className="text-[10px] text-[#191C19]/50">
                        {p.customerEmail}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-[#191C19]/70">
                      {p.paymentMethod}
                    </td>
                    <td className="ql-tabular px-4 py-3.5 font-semibold text-[#191C19]">
                      {formatCurrency(p.amount, currency)}
                    </td>
                    <td className="px-4 py-3.5 text-[#191C19]/60">
                      {formatDateTime(p.createdAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${paymentStatusBadgeClass(p.status)}`}
                      >
                        {p.status}
                      </span>
                    </td>
                    {canReconcile && (
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openReconcile(p)}
                          className="rounded-full bg-white/85 px-3.5 py-1.5 text-[11px] font-semibold text-[#191C19] shadow-sm hover:bg-white"
                        >
                          Update
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Reconcile Modal */}
      <GlassModal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Reconcile Payment Record"
        subtitle={
          selected
            ? `${selected.transactionId} · ${selected.orderNumber}`
            : undefined
        }
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="rounded-full bg-black/[0.05] px-5 py-2.5 text-xs font-semibold text-[#191C19]/75"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSavePayment()}
              className="inline-flex items-center gap-2 rounded-full bg-[#191C19] px-6 py-2.5 text-xs font-semibold text-white disabled:opacity-60"
            >
              {saving && <Loader2 size={14} className="animate-spin" />}
              Save Record
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
              Payment Status
            </label>
            <select
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value as PaymentStatus)}
              className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
            >
              {PAYMENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
              Gateway / Bank Reference
            </label>
            <input
              type="text"
              value={gatewayRef}
              onChange={(e) => setGatewayRef(e.target.value)}
              placeholder="Optional reference ID"
              className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
            />
          </div>
          {nextStatus === "Refunded" && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Refund Reason
              </label>
              <input
                type="text"
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="Reason for refund"
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
              />
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
              Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="ql-input w-full rounded-2xl p-3.5 text-sm"
            />
          </div>
        </div>
      </GlassModal>
    </div>
  );
}
