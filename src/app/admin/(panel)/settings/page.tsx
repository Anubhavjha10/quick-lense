"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Settings, Save, Loader2, ShieldAlert } from "lucide-react";
import { useAdminAuth } from "@/components/admin/AdminAuthContext";
import { useToast } from "@/components/admin/ToastProvider";
import PermissionGate from "@/components/admin/ui/PermissionGate";
import { SkeletonBlock } from "@/components/admin/ui/Skeleton";
import { adminFetch } from "@/lib/admin/client";
import type { StoreSettingsRecord } from "@/lib/admin/types";

export default function AdminSettingsPage() {
  const { can } = useAdminAuth();
  const { showToast } = useToast();
  const hasAccess = can("settings.access");

  const [form, setForm] = useState<StoreSettingsRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!hasAccess) {
      setLoading(false);
      return;
    }
    adminFetch<{ settings: StoreSettingsRecord }>("/api/admin/settings")
      .then((res) => setForm(res.settings))
      .catch((err) =>
        showToast(
          err instanceof Error ? err.message : "Failed to load settings.",
          "error"
        )
      )
      .finally(() => setLoading(false));
  }, [hasAccess, showToast]);

  if (!hasAccess) {
    return <PermissionGate moduleName="Settings" />;
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      const res = await adminFetch<{ settings: StoreSettingsRecord }>(
        "/api/admin/settings",
        {
          method: "PATCH",
          body: JSON.stringify(form),
        }
      );
      setForm(res.settings);
      showToast("Store settings saved.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to save settings.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#191C19]">
          Settings
        </h2>
        <p className="mt-1 text-xs text-[#191C19]/55">
          Configure store details, inventory alerts, and shipping defaults.
        </p>
      </div>

      {loading || !form ? (
        <div className="ql-glass space-y-4 rounded-[22px] p-6">
          <SkeletonBlock className="h-10 w-1/3" />
          <SkeletonBlock className="h-12 w-full" />
          <SkeletonBlock className="h-12 w-full" />
        </div>
      ) : (
        <form onSubmit={handleSave} className="ql-glass rounded-[22px] p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E6EFE7] text-[#3F6347]">
              <Settings size={17} />
            </span>
            <div>
              <h3 className="text-base font-semibold text-[#191C19]">
                General Storefront Configuration
              </h3>
              <p className="text-xs text-[#191C19]/50">
                Shipping rules are applied server-side on new orders.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Store Name
              </label>
              <input
                type="text"
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Currency Code
              </label>
              <select
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
              >
                <option value="USD">USD ($)</option>
                <option value="INR">INR (₹)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Support Email
              </label>
              <input
                type="email"
                placeholder="Not configured yet"
                value={form.supportEmail}
                onChange={(e) =>
                  setForm({ ...form, supportEmail: e.target.value })
                }
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Support Phone
              </label>
              <input
                type="tel"
                placeholder="Not configured yet"
                value={form.supportPhone}
                onChange={(e) =>
                  setForm({ ...form, supportPhone: e.target.value })
                }
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Default Low Stock Threshold
              </label>
              <input
                type="number"
                min={0}
                value={form.lowStockDefault}
                onChange={(e) =>
                  setForm({
                    ...form,
                    lowStockDefault: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Default Shipping Fee
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={form.defaultShippingFee}
                onChange={(e) =>
                  setForm({
                    ...form,
                    defaultShippingFee: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Free Shipping Threshold (0 = disabled)
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={form.freeShippingThreshold}
                onChange={(e) =>
                  setForm({
                    ...form,
                    freeShippingThreshold: Math.max(
                      0,
                      Number(e.target.value) || 0
                    ),
                  })
                }
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
              />
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl bg-[#E3EEF8]/65 px-4 py-3 text-xs text-[#27517B]">
            <ShieldAlert size={15} className="mt-0.5 shrink-0" />
            <p>
              No external payment gateway (Stripe / Razorpay) is configured yet.
              Orders placed from the storefront remain{" "}
              <span className="font-semibold">Pending</span> until verified by a
              trusted backend gateway webhook or authorized admin reconciliation.
            </p>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-[#191C19] px-6 py-2.5 text-xs font-semibold text-white transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Save size={14} />
              )}
              Save Settings
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
