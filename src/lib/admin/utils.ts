import type { OrderStatus, PaymentStatus } from "@/lib/admin/types";

export function formatCurrency(amount: number, currency = "USD"): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number.isFinite(amount) ? amount : 0);
  } catch {
    return `$${(Number.isFinite(amount) ? amount : 0).toFixed(2)}`;
  }
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(iso);
}

export function orderStatusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case "Delivered":
      return "bg-[#E4F0E5] text-[#2B5A34] border-[#C8DEC9]";
    case "Shipped":
    case "Out for Delivery":
      return "bg-[#E6EFF8] text-[#27517B] border-[#C7DAEC]";
    case "Confirmed":
    case "Processing":
      return "bg-[#EDE8F7] text-[#513D82] border-[#D6CBEB]";
    case "Pending":
      return "bg-[#FAF2D6] text-[#7D6116] border-[#EBDDAA]";
    case "Cancelled":
      return "bg-[#FCE6E6] text-[#8E2A2A] border-[#F2C7C7]";
  }
}

export function paymentStatusBadgeClass(status: PaymentStatus): string {
  switch (status) {
    case "Successful":
      return "bg-[#E4F0E5] text-[#2B5A34] border-[#C8DEC9]";
    case "Pending":
      return "bg-[#FAF2D6] text-[#7D6116] border-[#EBDDAA]";
    case "Failed":
      return "bg-[#FCE6E6] text-[#8E2A2A] border-[#F2C7C7]";
    case "Refunded":
      return "bg-[#EDE8F7] text-[#513D82] border-[#D6CBEB]";
  }
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "A";
}

export function isSafeImageUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith("/") && !url.startsWith("//")) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
