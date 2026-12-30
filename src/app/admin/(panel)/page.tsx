"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Glasses,
  FolderKanban,
  ShoppingBag,
  DollarSign,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  Truck,
  Activity,
  CreditCard,
} from "lucide-react";
import { useAdminAuth } from "@/components/admin/AdminAuthContext";
import PermissionGate from "@/components/admin/ui/PermissionGate";
import { DashboardSkeleton } from "@/components/admin/ui/Skeleton";
import EmptyState from "@/components/admin/ui/EmptyState";
import SalesAnalyticsChart, {
  type SalesChartPoint,
} from "@/components/admin/SalesAnalyticsChart";
import { adminFetch } from "@/lib/admin/client";
import {
  formatCurrency,
  formatDate,
  formatRelativeTime,
  orderStatusBadgeClass,
  paymentStatusBadgeClass,
} from "@/lib/admin/utils";
import type {
  ActivityRecord,
  OrderRecord,
  PaymentRecord,
  ProductRecord,
} from "@/lib/admin/types";

type RangeType = "weekly" | "monthly" | "yearly";

interface DashboardPayload {
  range: RangeType;
  metrics: {
    totalProducts: number;
    activeProducts: number;
    totalCategories: number;
    activeCategories: number;
    totalOrders: number;
    totalSales: number;
    verifiedRevenue: number;
    pendingOrders: number;
    completedOrders: number;
    lowStockCount: number;
    currency: string;
  };
  salesSeries: SalesChartPoint[];
  recentOrders: OrderRecord[];
  recentTransactions: PaymentRecord[];
  lowStockProducts: ProductRecord[];
  latestActivities: ActivityRecord[];
  deliveryOverview: {
    total: number;
    available: number;
    busy: number;
    assignedOrders: number;
  };
}

export default function AdminDashboardPage() {
  const { can } = useAdminAuth();
  const [range, setRange] = useState<RangeType>("monthly");
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const hasAccess = can("dashboard.view");

  const loadDashboard = useCallback(async (selectedRange: RangeType) => {
    setLoading(true);
    setError("");
    try {
      const payload = await adminFetch<DashboardPayload>(
        `/api/admin/dashboard?range=${selectedRange}`
      );
      setData(payload);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load dashboard metrics."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!hasAccess) {
      setLoading(false);
      return;
    }
    void loadDashboard(range);
  }, [hasAccess, range, loadDashboard]);

  if (!hasAccess) {
    return <PermissionGate moduleName="Dashboard Analytics" />;
  }

  if (loading && !data) {
    return <DashboardSkeleton />;
  }

  if (error && !data) {
    return (
      <div className="ql-glass rounded-[22px] p-10 text-center">
        <p className="text-sm font-semibold text-[#8E2A2A]">{error}</p>
        <button
          type="button"
          onClick={() => void loadDashboard(range)}
          className="mt-4 rounded-full bg-[#191C19] px-5 py-2 text-xs font-semibold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!data) return null;

  const { metrics } = data;
  const statCards = [
    {
      label: "Total Products",
      value: String(metrics.totalProducts),
      sub: `${metrics.activeProducts} active in catalog`,
      icon: Glasses,
      tint: "bg-[#E6EFE7] text-[#3F6347]",
      href: "/admin/products",
    },
    {
      label: "Total Categories",
      value: String(metrics.totalCategories),
      sub: `${metrics.activeCategories} active categories`,
      icon: FolderKanban,
      tint: "bg-[#EDE8F7] text-[#554283]",
      href: "/admin/categories",
    },
    {
      label: "Total Orders",
      value: String(metrics.totalOrders),
      sub: metrics.totalOrders === 0 ? "No orders placed yet" : "Across all statuses",
      icon: ShoppingBag,
      tint: "bg-[#E3EEF8] text-[#2C5882]",
      href: "/admin/orders",
    },
    {
      label: "Total Sales",
      value: formatCurrency(metrics.totalSales, metrics.currency),
      sub: `Verified paid: ${formatCurrency(metrics.verifiedRevenue, metrics.currency)}`,
      icon: DollarSign,
      tint: "bg-[#FAF2D6] text-[#7D6116]",
      href: "/admin/payments",
    },
    {
      label: "Pending Orders",
      value: String(metrics.pendingOrders),
      sub: "Awaiting fulfillment",
      icon: Clock,
      tint: "bg-[#FAF2D6] text-[#7D6116]",
      href: "/admin/orders",
    },
    {
      label: "Completed Orders",
      value: String(metrics.completedOrders),
      sub: "Delivered successfully",
      icon: CheckCircle2,
      tint: "bg-[#E6EFE7] text-[#3F6347]",
      href: "/admin/orders",
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Metric Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="ql-glass ql-glass-hover group flex flex-col justify-between rounded-[22px] p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl ${card.tint}`}
                >
                  <Icon size={20} strokeWidth={1.8} />
                </span>
                <ArrowUpRight
                  size={16}
                  className="text-[#191C19]/30 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#191C19]"
                />
              </div>
              <div className="mt-5">
                <p className="text-xs font-medium text-[#191C19]/55">
                  {card.label}
                </p>
                <p className="ql-tabular mt-1 text-2xl font-bold tracking-tight text-[#191C19]">
                  {card.value}
                </p>
                <p className="mt-1 text-[11px] text-[#191C19]/50">{card.sub}</p>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Sales Chart + Delivery / Low Stock Summary */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="ql-glass rounded-[22px] p-5 sm:p-6 xl:col-span-2">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-[#191C19]">
                Sales Analytics
              </h2>
              <p className="mt-0.5 text-xs text-[#191C19]/50">
                Real-time revenue calculated from non-cancelled storefront orders
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-full bg-black/[0.04] p-1">
              {(["weekly", "monthly", "yearly"] as RangeType[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setRange(item)}
                  className={`rounded-full px-3.5 py-1.5 text-[11px] font-semibold capitalize transition-all ${
                    range === item
                      ? "bg-[#191C19] text-white shadow-sm"
                      : "text-[#191C19]/60 hover:text-[#191C19]"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <SalesAnalyticsChart
            data={data.salesSeries}
            currency={metrics.currency}
          />
        </div>

        {/* Low Stock Products Card */}
        <div className="ql-glass rounded-[22px] p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FAF2D6] text-[#7D6116]">
                <AlertTriangle size={15} />
              </span>
              <h2 className="text-base font-semibold tracking-tight text-[#191C19]">
                Low Stock
              </h2>
            </div>
            <Link
              href="/admin/products"
              className="text-[11px] font-semibold text-[#4C6E54] hover:underline"
            >
              Manage
            </Link>
          </div>

          {data.lowStockProducts.length === 0 ? (
            <EmptyState
              icon={Glasses}
              title="Stock looks healthy"
              description="No frames are currently below their low-stock threshold."
            />
          ) : (
            <div className="space-y-2.5">
              {data.lowStockProducts.map((product) => (
                <Link
                  key={product.id}
                  href="/admin/products"
                  className="flex items-center gap-3 rounded-2xl bg-white/65 p-2.5 transition-colors hover:bg-white"
                >
                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-white p-1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-[#191C19]">
                      {product.name}
                    </p>
                    <p className="text-[11px] text-[#191C19]/50">
                      {product.category}
                    </p>
                  </div>
                  <span
                    className={`ql-tabular rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                      product.stock === 0
                        ? "border-[#F2C7C7] bg-[#FCE6E6] text-[#8E2A2A]"
                        : "border-[#EBDDAA] bg-[#FAF2D6] text-[#7D6116]"
                    }`}
                  >
                    {product.stock} left
                  </span>
                </Link>
              ))}
            </div>
          )}

          {/* Delivery quick snapshot */}
          <div className="mt-5 rounded-2xl bg-[#E3EEF8]/65 p-3.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-semibold text-[#27517B]">
                <Truck size={14} />
                Delivery Team
              </span>
              <Link
                href="/admin/delivery-partners"
                className="text-[10px] font-semibold text-[#27517B] hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-white/75 py-2">
                <p className="ql-tabular text-sm font-bold text-[#191C19]">
                  {data.deliveryOverview.total}
                </p>
                <p className="text-[10px] text-[#191C19]/50">Partners</p>
              </div>
              <div className="rounded-xl bg-white/75 py-2">
                <p className="ql-tabular text-sm font-bold text-[#3F6347]">
                  {data.deliveryOverview.available}
                </p>
                <p className="text-[10px] text-[#191C19]/50">Available</p>
              </div>
              <div className="rounded-xl bg-white/75 py-2">
                <p className="ql-tabular text-sm font-bold text-[#27517B]">
                  {data.deliveryOverview.assignedOrders}
                </p>
                <p className="text-[10px] text-[#191C19]/50">Assigned</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Orders + Recent Transactions + Latest Activities */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Recent Orders */}
        <div className="ql-glass rounded-[22px] p-5 sm:p-6 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-[#191C19]">
                Recent Orders
              </h2>
              <p className="text-xs text-[#191C19]/50">
                Latest orders placed on Quick Lense
              </p>
            </div>
            <Link
              href="/admin/orders"
              className="rounded-full bg-white/80 px-3.5 py-1.5 text-[11px] font-semibold text-[#191C19] shadow-sm transition-colors hover:bg-white"
            >
              View All
            </Link>
          </div>

          {data.recentOrders.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="No orders yet"
              description="When customers check out on the Quick Lense storefront, their real orders will appear here."
            />
          ) : (
            <div className="ql-scroll overflow-x-auto">
              <table className="w-full min-w-[540px] text-left">
                <thead>
                  <tr className="border-b border-black/[0.06] text-[11px] font-semibold uppercase tracking-wider text-[#191C19]/45">
                    <th className="pb-3 pr-3">Order</th>
                    <th className="pb-3 pr-3">Customer</th>
                    <th className="pb-3 pr-3">Date</th>
                    <th className="pb-3 pr-3">Total</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.045] text-xs">
                  {data.recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="transition-colors hover:bg-white/60"
                    >
                      <td className="py-3 pr-3 font-semibold text-[#191C19]">
                        {order.orderNumber}
                      </td>
                      <td className="py-3 pr-3">
                        <p className="font-medium text-[#191C19]">
                          {order.customerName}
                        </p>
                        <p className="text-[11px] text-[#191C19]/50">
                          {order.customerPhone}
                        </p>
                      </td>
                      <td className="py-3 pr-3 text-[#191C19]/60">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="ql-tabular py-3 pr-3 font-semibold text-[#191C19]">
                        {formatCurrency(order.totalAmount, metrics.currency)}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${orderStatusBadgeClass(order.orderStatus)}`}
                        >
                          {order.orderStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Latest Activities */}
        <div className="ql-glass rounded-[22px] p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EDE8F7] text-[#554283]">
              <Activity size={15} />
            </span>
            <h2 className="text-base font-semibold tracking-tight text-[#191C19]">
              Latest Activities
            </h2>
          </div>

          {data.latestActivities.length === 0 ? (
            <EmptyState
              icon={Activity}
              title="No activity recorded"
              description="Admin actions and storefront events will appear in this timeline."
            />
          ) : (
            <div className="ql-scroll max-h-72 space-y-3 overflow-y-auto pr-1">
              {data.latestActivities.map((act) => (
                <div
                  key={act.id}
                  className="rounded-2xl bg-white/60 p-3 text-xs transition-colors hover:bg-white/90"
                >
                  <p className="leading-snug text-[#191C19]/85">{act.summary}</p>
                  <p className="mt-1.5 flex items-center justify-between text-[10px] text-[#191C19]/45">
                    <span>{act.actorName}</span>
                    <span>{formatRelativeTime(act.createdAt)}</span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recent Transactions */}
      <section className="ql-glass rounded-[22px] p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E6EFE7] text-[#3F6347]">
              <CreditCard size={15} />
            </span>
            <div>
              <h2 className="text-base font-semibold tracking-tight text-[#191C19]">
                Recent Transactions
              </h2>
              <p className="text-xs text-[#191C19]/50">
                Server-tracked payment records linked to real orders
              </p>
            </div>
          </div>
          <Link
            href="/admin/payments"
            className="rounded-full bg-white/80 px-3.5 py-1.5 text-[11px] font-semibold text-[#191C19] shadow-sm transition-colors hover:bg-white"
          >
            View Payments
          </Link>
        </div>

        {data.recentTransactions.length === 0 ? (
          <EmptyState
            icon={CreditCard}
            title="No transactions yet"
            description="Transactions are recorded automatically when customers submit orders."
          />
        ) : (
          <div className="ql-scroll overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead>
                <tr className="border-b border-black/[0.06] text-[11px] font-semibold uppercase tracking-wider text-[#191C19]/45">
                  <th className="pb-3 pr-3">Transaction ID</th>
                  <th className="pb-3 pr-3">Order</th>
                  <th className="pb-3 pr-3">Customer</th>
                  <th className="pb-3 pr-3">Method</th>
                  <th className="pb-3 pr-3">Amount</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.045] text-xs">
                {data.recentTransactions.map((tx) => (
                  <tr
                    key={tx.id}
                    className="transition-colors hover:bg-white/60"
                  >
                    <td className="py-3 pr-3 font-mono text-[11px] font-semibold text-[#191C19]">
                      {tx.transactionId}
                    </td>
                    <td className="py-3 pr-3 text-[#191C19]/75">
                      {tx.orderNumber}
                    </td>
                    <td className="py-3 pr-3 text-[#191C19]/85">
                      {tx.customerName}
                    </td>
                    <td className="py-3 pr-3 text-[#191C19]/60">
                      {tx.paymentMethod}
                    </td>
                    <td className="ql-tabular py-3 pr-3 font-semibold text-[#191C19]">
                      {formatCurrency(tx.amount, metrics.currency)}
                    </td>
                    <td className="py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${paymentStatusBadgeClass(tx.status)}`}
                      >
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
