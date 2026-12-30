"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Lock,
} from "lucide-react";
import { useAdminAuth } from "@/components/admin/AdminAuthContext";
import { useToast } from "@/components/admin/ToastProvider";
import PermissionGate from "@/components/admin/ui/PermissionGate";
import EmptyState from "@/components/admin/ui/EmptyState";
import { TableSkeleton } from "@/components/admin/ui/Skeleton";
import { ConfirmDialog, GlassModal } from "@/components/admin/ui/GlassModal";
import { adminFetch } from "@/lib/admin/client";
import { formatDateTime, getInitials } from "@/lib/admin/utils";
import {
  ALL_PERMISSIONS,
  PERMISSION_GROUPS,
  type PermissionKey,
  type PublicAdminUser,
} from "@/lib/admin/types";

export default function AdminSubadminsPage() {
  const { can, user: currentUser } = useAdminAuth();
  const { showToast } = useToast();

  const canManage = can("subadmins.manage");

  const [accounts, setAccounts] = useState<PublicAdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PublicAdminUser | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [roleTitle, setRoleTitle] = useState("Operations Manager");
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [permissions, setPermissions] = useState<PermissionKey[]>([
    "dashboard.view",
    "orders.view",
  ]);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<PublicAdminUser | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{ subadmins: PublicAdminUser[] }>(
        "/api/admin/subadmins"
      );
      setAccounts(res.subadmins);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load sub-admins.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!canManage) {
      setLoading(false);
      return;
    }
    void loadAccounts();
  }, [canManage, loadAccounts]);

  const openAdd = () => {
    setEditing(null);
    setName("");
    setEmail("");
    setUsername("");
    setPassword("");
    setRoleTitle("Store Manager");
    setStatus("active");
    setPermissions(["dashboard.view", "products.view", "orders.view"]);
    setModalOpen(true);
  };

  const openEdit = (acc: PublicAdminUser) => {
    setEditing(acc);
    setName(acc.name);
    setEmail(acc.email);
    setUsername(acc.username);
    setPassword("");
    setRoleTitle(acc.roleTitle);
    setStatus(acc.status);
    setPermissions([...acc.permissions]);
    setModalOpen(true);
  };

  const togglePerm = (perm: PermissionKey) => {
    setPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const toggleGroup = (keys: PermissionKey[]) => {
    const allSelected = keys.every((k) => permissions.includes(k));
    if (allSelected) {
      setPermissions((prev) => prev.filter((k) => !keys.includes(k)));
    } else {
      setPermissions((prev) => Array.from(new Set([...prev, ...keys])));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await adminFetch(`/api/admin/subadmins/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify({
            name,
            email,
            roleTitle,
            status,
            password: password || undefined,
            permissions,
          }),
        });
        showToast(`Updated "${name}".`);
      } else {
        await adminFetch("/api/admin/subadmins", {
          method: "POST",
          body: JSON.stringify({
            name,
            email,
            username,
            password,
            roleTitle,
            status,
            permissions,
          }),
        });
        showToast(`Sub-admin "${name}" created.`);
      }
      setModalOpen(false);
      await loadAccounts();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to save sub-admin.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminFetch(`/api/admin/subadmins/${deleteTarget.id}`, {
        method: "DELETE",
      });
      showToast(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await loadAccounts();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to delete sub-admin.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  if (!canManage) {
    return <PermissionGate moduleName="Sub-admin Management" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#191C19]">
            Sub-admins & Permissions
          </h2>
          <p className="mt-1 text-xs text-[#191C19]/55">
            Create staff accounts with granular permissions enforced strictly on the server.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-full bg-[#191C19] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_8px_20px_-6px_rgba(25,28,25,0.4)] transition-transform hover:scale-[1.02]"
        >
          <Plus size={15} />
          Add Sub-admin
        </button>
      </div>

      <div className="ql-glass overflow-hidden rounded-[22px]">
        {loading ? (
          <TableSkeleton rows={4} />
        ) : accounts.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title="No administrator accounts found"
            description="Create sub-admin accounts to delegate catalog or order management."
          />
        ) : (
          <div className="ql-scroll overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-black/[0.06] bg-white/40 text-[11px] font-semibold uppercase tracking-wider text-[#191C19]/45">
                  <th className="px-5 py-3.5">Account</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Permissions</th>
                  <th className="px-4 py-3.5">Last Login</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.045] text-xs">
                {accounts.map((acc) => {
                  const isRoot = acc.role === "super_admin";
                  const isProtectedFromActor =
                    isRoot && currentUser.role !== "super_admin";

                  return (
                    <tr
                      key={acc.id}
                      className="transition-colors hover:bg-white/60"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#191C19] text-xs font-semibold text-white">
                            {getInitials(acc.name)}
                          </span>
                          <div>
                            <p className="font-semibold text-[#191C19]">
                              {acc.name}
                            </p>
                            <p className="text-[11px] text-[#191C19]/50">
                              @{acc.username} · {acc.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            isRoot
                              ? "bg-[#191C19] text-white"
                              : "bg-[#EDE8F7] text-[#554283]"
                          }`}
                        >
                          {isRoot && <Lock size={10} />}
                          {acc.roleTitle}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-[#191C19]/70">
                        {isRoot
                          ? "All permissions (protected)"
                          : `${acc.permissions.length} / ${ALL_PERMISSIONS.length} enabled`}
                      </td>
                      <td className="px-4 py-3.5 text-[#191C19]/60">
                        {formatDateTime(acc.lastLoginAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold capitalize ${
                            acc.status === "active"
                              ? "border-[#C8DEC9] bg-[#E4F0E5] text-[#2B5A34]"
                              : "border-black/10 bg-black/[0.04] text-[#191C19]/55"
                          }`}
                        >
                          {acc.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          {!isProtectedFromActor && (
                            <button
                              type="button"
                              onClick={() => openEdit(acc)}
                              aria-label={`Edit ${acc.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/80 text-[#191C19]/75 shadow-sm hover:scale-105 hover:bg-white"
                            >
                              <Pencil size={14} />
                            </button>
                          )}
                          {!isRoot && acc.id !== currentUser.id && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(acc)}
                              aria-label={`Delete ${acc.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FCE5E5]/70 text-[#9B2F2F] hover:scale-105 hover:bg-[#FCE5E5]"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <GlassModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : "Create Sub-admin"}
        subtitle="Sub-admins can only access pages and API endpoints explicitly granted below."
        size="lg"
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
              form="ql-subadmin-form"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-[#191C19] px-6 py-2.5 text-xs font-semibold text-white disabled:opacity-60"
            >
              {saving && <Loader2 size={14} className="animate-spin" />}
              {editing ? "Save Changes" : "Create Account"}
            </button>
          </>
        }
      >
        <form id="ql-subadmin-form" onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Username *
              </label>
              <input
                type="text"
                required
                disabled={Boolean(editing)}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm disabled:opacity-60"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                {editing ? "Reset Password (optional)" : "Password *"}
              </label>
              <input
                type="password"
                required={!editing}
                minLength={editing ? undefined : 6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  editing ? "Leave blank to keep current" : "Min 6 characters"
                }
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Role Title
              </label>
              <input
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="e.g. Order Specialist"
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                Account Status
              </label>
              <select
                value={status}
                disabled={editing?.role === "super_admin"}
                onChange={(e) =>
                  setStatus(e.target.value as "active" | "inactive")
                }
                className="ql-input h-11 w-full rounded-2xl px-4 text-sm disabled:opacity-60"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {editing?.role !== "super_admin" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#191C19]">
                  Granular Permissions
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setPermissions(
                      permissions.length === ALL_PERMISSIONS.length
                        ? []
                        : [...ALL_PERMISSIONS]
                    )
                  }
                  className="text-[11px] font-semibold text-[#4C6E54] hover:underline"
                >
                  {permissions.length === ALL_PERMISSIONS.length
                    ? "Clear all"
                    : "Select all"}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {PERMISSION_GROUPS.map((group) => {
                  const keys = group.items.map((i) => i.key);
                  const allChecked = keys.every((k) => permissions.includes(k));
                  return (
                    <div
                      key={group.label}
                      className="rounded-2xl border border-black/[0.06] bg-white/60 p-3.5"
                    >
                      <div className="mb-2 flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-[#191C19]">
                            {group.label}
                          </p>
                          <p className="text-[10px] text-[#191C19]/50">
                            {group.description}
                          </p>
                        </div>
                        {keys.length > 1 && (
                          <button
                            type="button"
                            onClick={() => toggleGroup(keys)}
                            className="text-[10px] font-semibold text-[#4C6E54] hover:underline"
                          >
                            {allChecked ? "None" : "All"}
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {group.items.map((item) => {
                          const checked = permissions.includes(item.key);
                          return (
                            <label
                              key={item.key}
                              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition-all ${
                                checked
                                  ? "border-[#5F7F66] bg-[#E6EFE7] text-[#2F5237]"
                                  : "border-black/10 bg-white text-[#191C19]/65"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => togglePerm(item.key)}
                                className="sr-only"
                              />
                              <span>{item.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </form>
      </GlassModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        loading={deleting}
        title="Delete Sub-admin"
        description={`Delete "${deleteTarget?.name ?? ""}" (@${deleteTarget?.username ?? ""})? Their active sessions will be revoked immediately.`}
        confirmLabel="Delete Account"
      />
    </div>
  );
}
