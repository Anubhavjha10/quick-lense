import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { readDb } from "@/lib/admin/db";

type ChartRange = "weekly" | "monthly" | "yearly";

interface ChartPoint {
  label: string;
  revenue: number;
  orders: number;
}

function buildSalesSeries(
  orders: { createdAt: string; totalAmount: number; orderStatus: string; paymentStatus: string }[],
  range: ChartRange
): ChartPoint[] {
  const validOrders = orders.filter((o) => o.orderStatus !== "Cancelled");
  const now = new Date();

  if (range === "weekly") {
    const points: ChartPoint[] = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date(now);
      day.setHours(0, 0, 0, 0);
      day.setDate(day.getDate() - i);
      const nextDay = new Date(day);
      nextDay.setDate(nextDay.getDate() + 1);

      const matches = validOrders.filter((o) => {
        const t = new Date(o.createdAt).getTime();
        return t >= day.getTime() && t < nextDay.getTime();
      });

      points.push({
        label: day.toLocaleDateString("en-US", { weekday: "short" }),
        revenue: matches.reduce((sum, o) => sum + o.totalAmount, 0),
        orders: matches.length,
      });
    }
    return points;
  }

  if (range === "monthly") {
    const points: ChartPoint[] = [];
    for (let i = 11; i >= 0; i--) {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextMonth = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);

      const matches = validOrders.filter((o) => {
        const t = new Date(o.createdAt).getTime();
        return t >= month.getTime() && t < nextMonth.getTime();
      });

      points.push({
        label: month.toLocaleDateString("en-US", { month: "short" }),
        revenue: matches.reduce((sum, o) => sum + o.totalAmount, 0),
        orders: matches.length,
      });
    }
    return points;
  }

  // yearly (last 5 years)
  const points: ChartPoint[] = [];
  for (let i = 4; i >= 0; i--) {
    const year = now.getFullYear() - i;
    const matches = validOrders.filter(
      (o) => new Date(o.createdAt).getFullYear() === year
    );
    points.push({
      label: String(year),
      revenue: matches.reduce((sum, o) => sum + o.totalAmount, 0),
      orders: matches.length,
    });
  }
  return points;
}

export async function GET(request: Request) {
  const auth = await requireAdminApi("dashboard.view");
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const rawRange = url.searchParams.get("range");
  const range: ChartRange =
    rawRange === "weekly" || rawRange === "monthly" || rawRange === "yearly"
      ? rawRange
      : "monthly";

  const db = await readDb();

  const totalProducts = db.products.length;
  const activeProducts = db.products.filter((p) => p.status === "active").length;
  const totalCategories = db.categories.length;
  const activeCategories = db.categories.filter((c) => c.status === "active").length;
  const totalOrders = db.orders.length;
  const pendingOrders = db.orders.filter(
    (o) =>
      o.orderStatus === "Pending" ||
      o.orderStatus === "Confirmed" ||
      o.orderStatus === "Processing"
  ).length;
  const completedOrders = db.orders.filter(
    (o) => o.orderStatus === "Delivered"
  ).length;

  const totalSales = db.orders
    .filter((o) => o.orderStatus !== "Cancelled")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const verifiedRevenue = db.payments
    .filter((p) => p.status === "Successful")
    .reduce((sum, p) => sum + p.amount, 0);

  const salesSeries = buildSalesSeries(db.orders, range);

  const recentOrders = [...db.orders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);

  const recentTransactions = [...db.payments]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);

  const lowStockProducts = db.products
    .filter((p) => p.stock <= p.lowStockThreshold)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 6);

  const latestActivities = [...db.activities].slice(0, 10);

  const deliveryOverview = {
    total: db.deliveryPartners.length,
    available: db.deliveryPartners.filter(
      (p) => p.status === "active" && p.availability === "available"
    ).length,
    busy: db.deliveryPartners.filter(
      (p) => p.status === "active" && p.availability === "busy"
    ).length,
    assignedOrders: db.orders.filter(
      (o) =>
        o.deliveryPartnerId &&
        o.orderStatus !== "Delivered" &&
        o.orderStatus !== "Cancelled"
    ).length,
  };

  return NextResponse.json({
    range,
    metrics: {
      totalProducts,
      activeProducts,
      totalCategories,
      activeCategories,
      totalOrders,
      totalSales,
      verifiedRevenue,
      pendingOrders,
      completedOrders,
      lowStockCount: lowStockProducts.length,
      currency: db.settings.currency,
    },
    salesSeries,
    recentOrders,
    recentTransactions,
    lowStockProducts,
    latestActivities,
    deliveryOverview,
    unreadNotifications: db.notifications.filter((n) => !n.read).length,
  });
}
